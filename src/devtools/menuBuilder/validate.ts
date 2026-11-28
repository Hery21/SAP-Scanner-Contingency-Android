import { groupBySection } from '../../spec/engine'
import type { Condition, FieldDef, Localized, Lookup, ScreenSpec } from '../../spec/types'
import {
  screenConstOf,
  screenFileOf,
  splitScreenId,
  type BuilderNode,
  type BuilderState,
} from './model'

// What is wrong with a draft, said before any file is written. An error stops the plan from being made. A warning is shown, and the plan can still be made.
export type Problem = {
  readonly level: 'error' | 'warning'
  readonly where: string
  readonly message: string
}

// What the builder cannot know from the draft alone: the screens and the categories that are written by hand, and the icons that exist.
export type Surroundings = {
  // The ids of the screens that are not made by the builder (Pulp).
  readonly handwrittenScreenIds: readonly string[]
  // The ids of the categories that are written by hand and are not "soon" placeholders (pulp). A builder category cannot take their place.
  readonly handwrittenCategoryIds: readonly string[]
  // The names of the icons in src/components/Icon/Icon.tsx. The tile of a category has the icon that is named like its id.
  readonly iconNames: readonly string[]
}

const NODE_ID = /^[a-z][A-Za-z0-9]*$/
const USER_KEYS = ['whCode', 'whLoc', 'loading']
const CHECK_IDS = ['material', 'materialInIwi', 'iwi', 'batch', 'batchesByIwi']
const PLACEHOLDER = '{' + '{'

export function validateState(state: BuilderState, around: Surroundings): Problem[] {
  const problems: Problem[] = []
  const add = (level: Problem['level'], where: string, message: string) =>
    problems.push({ level, where, message })

  // A text that the plan will carry must not hold the mark that the runner treats as a placeholder.
  const text = (where: string, label: string, localized: Localized) => {
    for (const language of ['en', 'id'] as const) {
      const shown = localized[language]
      if (shown.trim() === '') add('error', where, label + ' has no ' + language + ' text')
      else if (shown !== shown.trim())
        add('error', where, label + ' (' + language + ') has a space at its start or its end')
      if (shown.includes(PLACEHOLDER))
        add(
          'error',
          where,
          label +
            ' (' +
            language +
            ') has two opening braces in a row, which the phase-runner reads as a placeholder',
        )
    }
  }

  const categoryIds = new Set<string>()
  const screenIds = new Set<string>(around.handwrittenScreenIds)
  const constants = new Set<string>()
  const files = new Set<string>()
  const loadingTypes = new Map<number, string>()

  for (const category of state) {
    const here = 'category ' + category.id
    if (!NODE_ID.test(category.id))
      add('error', here, 'the id must start with a small letter and have letters and digits only')
    if (categoryIds.has(category.id)) add('error', here, 'another category has this id')
    categoryIds.add(category.id)
    if (around.handwrittenCategoryIds.includes(category.id))
      add('error', here, 'a category that is written by hand has this id')
    text(here, 'the title', category.title)
    if (!around.iconNames.includes(category.id)) {
      add(
        'warning',
        here,
        'no icon is named ' +
          category.id +
          ': the tile is drawn without an icon until the developer adds one to src/components/Icon/Icon.tsx',
      )
    }
    if (category.children.length === 0)
      add('error', here, 'a category with nothing in it would not show')
    visitNodes(category.children, category.id, here, new Set<string>())
  }

  function visitNodes(
    nodes: readonly BuilderNode[],
    category: string,
    path: string,
    siblings: Set<string>,
  ) {
    for (const node of nodes) {
      if (node.kind === 'group') {
        const where = path + ' / group ' + node.id
        if (!NODE_ID.test(node.id))
          add(
            'error',
            where,
            'the id must start with a small letter and have letters and digits only',
          )
        if (siblings.has(node.id)) add('error', where, 'another item next to it has this id')
        siblings.add(node.id)
        text(where, 'the title', node.title)
        if (node.children.length === 0)
          add('error', where, 'a group with nothing in it would not show')
        visitNodes(node.children, category, where, new Set<string>())
        continue
      }
      const name = splitScreenId(node.spec.id)?.name ?? ''
      const where = 'screen ' + node.spec.id
      if (siblings.has(name)) add('error', where, 'another item next to it has the name ' + name)
      siblings.add(name)
      const parts = splitScreenId(node.spec.id)
      if (parts === null)
        add(
          'error',
          where,
          'the id must be <category>.<name>, with letters and digits only, both starting with a small letter',
        )
      else if (parts.category !== category)
        add(
          'error',
          where,
          'the category of the id is ' +
            parts.category +
            ', but the screen is in the category ' +
            category,
        )
      if (screenIds.has(node.spec.id)) add('error', where, 'another screen has this id')
      screenIds.add(node.spec.id)
      const constant = screenConstOf(node.spec.id)
      if (constants.has(constant))
        add(
          'error',
          where,
          'its name in the code (' + constant + ') is the same as another screen has',
        )
      constants.add(constant)
      const file = screenFileOf(node.spec.id)
      if (files.has(file)) add('error', where, 'its file is the same as another screen has')
      files.add(file)
      validateScreen(node.spec, where)
    }
  }

  function conditions(where: string, list: readonly Condition[] | undefined) {
    for (const condition of list ?? []) {
      if (!USER_KEYS.includes(condition.user))
        add(
          'error',
          where,
          'who may see it: ' + condition.user + ' is not whCode, whLoc or loading',
        )
      if (condition.equals.trim() === '')
        add('error', where, 'who may see it: the value of ' + condition.user + ' is empty')
    }
  }

  function lookupOf(
    where: string,
    label: string,
    check: Lookup,
    ids: ReadonlySet<string>,
    above: ReadonlySet<string> | null,
  ) {
    if (!CHECK_IDS.includes(check.check))
      add('error', where, label + ': ' + check.check + ' is not a check that exists')
    text(where, label + ' (not found)', check.notFound)
    for (const param of check.params) {
      if (!ids.has(param))
        add('error', where, label + ': it sends ' + param + ', which is not a field of the screen')
      else if (above !== null && !above.has(param))
        add(
          'warning',
          where,
          label +
            ': it sends ' +
            param +
            ', which is drawn below it: a check only uses fields drawn above it',
        )
    }
  }

  function validateScreen(spec: ScreenSpec, where: string) {
    text(where, 'the title', spec.title)
    conditions(where, spec.visibleWhen)
    if (spec.fields.length === 0) add('error', where, 'a screen needs at least one field')
    const ids = new Set<string>()
    for (const field of spec.fields) {
      if (ids.has(field.id)) add('error', where, 'two fields have the id ' + field.id)
      ids.add(field.id)
    }
    // The order that the fields are drawn in: the cards, top to bottom, and the order of the spec inside a card.
    const drawn = groupBySection(spec.fields).flatMap((group) =>
      group.fields.map((field) => field.id),
    )
    for (const field of spec.fields) validateField(field, ids, drawn, where)
    const scan = spec.scanList
    if (scan.mode === 'scan') {
      const target = spec.fields.find((field) => field.id === scan.target)
      if (target === undefined)
        add(
          'error',
          where,
          'the list counts the batches against ' +
            scan.target +
            ', which is not a field of the screen',
        )
      else if (target.kind !== 'text')
        add(
          'error',
          where,
          'the list counts the batches against ' + scan.target + ', which is not a text field',
        )
      if (ids.has(scan.input.id))
        add(
          'error',
          where,
          'the scan field has the id ' + scan.input.id + ', which a field of the screen has',
        )
      text(where, 'the label of the scan field', scan.input.label)
      lookupOf(
        where,
        'the check of a scan',
        scan.input.lookup,
        new Set([...ids, scan.input.id]),
        null,
      )
    } else {
      lookupOf(where, 'the list that the server gives', scan.load, ids, null)
    }
    if (!spec.post.path.startsWith('/api/v1/'))
      add('error', where, 'the path of the posting must start with /api/v1/')
    else if (spec.post.path !== '/api/v1/pulp/loadings')
      add(
        'warning',
        where,
        'the path ' +
          spec.post.path +
          ' is not in the contract yet: write it in api/ first, or the mock will not answer it',
      )
    if (![1, 2, 3, 4, 5].includes(spec.post.loadingType))
      add('error', where, 'the loading type must be 1 to 5')
    const used = loadingTypes.get(spec.post.loadingType)
    if (used !== undefined)
      add(
        'warning',
        where,
        'the loading type ' +
          spec.post.loadingType +
          ' is used by ' +
          used +
          ' too: the server would not tell the two apart',
      )
    else loadingTypes.set(spec.post.loadingType, spec.id)
    text(where, 'the success text', spec.post.success)
    for (const language of ['en', 'id'] as const) {
      if (!spec.post.success[language].includes('{docId}'))
        add(
          'error',
          where,
          'the success text (' +
            language +
            ') must have {docId}, where the number of the document goes',
        )
    }
  }

  function validateField(
    field: FieldDef,
    ids: ReadonlySet<string>,
    drawn: readonly string[],
    where: string,
  ) {
    const here = where + ' / field ' + field.id
    if (!/^[a-z][A-Za-z0-9]*$/.test(field.id))
      add('error', here, 'the id must start with a small letter and have letters and digits only')
    text(here, 'the label', field.label)
    if (field.kind === 'select' && field.options.from === 'static') {
      if (field.options.options.length === 0)
        add('error', here, 'a dropdown with its own list needs at least one choice')
      const values = new Set<string>()
      for (const option of field.options.options) {
        if (option.value.trim() === '') add('error', here, 'a choice has no value')
        if (values.has(option.value))
          add('error', here, 'two choices have the value ' + option.value)
        values.add(option.value)
        text(here, 'the choice ' + option.value, option.label)
      }
    }
    if (
      field.kind === 'text' &&
      field.min !== undefined &&
      field.max !== undefined &&
      field.min > field.max
    )
      add('error', here, 'the least length is more than the most')
    if (field.kind === 'text' && field.pattern !== undefined) {
      try {
        void new RegExp(field.pattern)
      } catch {
        add('error', here, 'the pattern is not a regular expression')
      }
    }
    if (field.lookup !== undefined) {
      const before = new Set(drawn.slice(0, drawn.indexOf(field.id)))
      lookupOf(here, 'its check', field.lookup, ids, before)
    }
  }

  return problems
}

export const hasErrors = (problems: readonly Problem[]): boolean =>
  problems.some((problem) => problem.level === 'error')
