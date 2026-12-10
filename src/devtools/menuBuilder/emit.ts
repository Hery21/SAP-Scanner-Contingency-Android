import { F, lookup } from '../../spec/fields'
import type { FieldDef, Lookup, ScanList, ScreenSpec } from '../../spec/types'
import {
  deepEqual,
  prdConstOf,
  screenConstOf,
  screenFileOf,
  screensOfCategory,
  splitScreenId,
  type BuilderCategory,
  type BuilderNode,
  type BuilderState,
} from './model'

// The text of the files that the menu builder writes. Nothing here touches the disk: a plan of the phase-runner (emitPlan.ts) puts the text in the files.
// Prettier puts the text in order when the plan formats it, so what matters here is that the text is right.

export const PRD_UNCHECKED_MARK = '// UNCHECKED AGAINST THE PRD'

const KEY_ORDER = [
  'id',
  'section',
  'kind',
  'value',
  'label',
  'keyboard',
  'secure',
  'min',
  'max',
  'pattern',
  'default',
  'options',
  'lookup',
  'check',
  'params',
  'notFound',
  'from',
  'key',
  'table',
  'mode',
  'input',
  'load',
  'target',
  'path',
  'loadingType',
  'docPrefix',
  'success',
  'user',
  'equals',
]
const orderKeys = (keys: string[]): string[] =>
  [...keys].sort((a, b) => {
    const left = KEY_ORDER.indexOf(a)
    const right = KEY_ORDER.indexOf(b)
    if (left >= 0 && right >= 0) return left - right
    if (left >= 0) return -1
    if (right >= 0) return 1
    return a < b ? -1 : 1
  })

const quote = (text: string): string =>
  "'" + text.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n') + "'"
const keyOf = (key: string): string => (/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(key) ? key : quote(key))
const pad = (depth: number): string => '  '.repeat(depth)

type Used = { F: boolean; lookup: boolean }

// A group of "key: value" parts as an object: on one line when it is short, and on lines of its own when it is not.
function object(parts: string[], depth: number): string {
  if (parts.length === 0) return '{}'
  const flat = '{ ' + parts.join(', ') + ' }'
  if (!parts.some((part) => part.includes('\n')) && flat.length <= 72) return flat
  return (
    '{\n' + parts.map((part) => pad(depth + 1) + part + ',').join('\n') + '\n' + pad(depth) + '}'
  )
}
function list(items: string[], depth: number): string {
  if (items.length === 0) return '[]'
  const flat = '[' + items.join(', ') + ']'
  if (!items.some((item) => item.includes('\n')) && flat.length <= 72) return flat
  return (
    '[\n' + items.map((item) => pad(depth + 1) + item + ',').join('\n') + '\n' + pad(depth) + ']'
  )
}

function value(input: unknown, depth: number): string {
  if (typeof input === 'string') return quote(input)
  if (typeof input === 'number' || typeof input === 'boolean' || input === null)
    return String(input)
  if (Array.isArray(input))
    return list(
      input.map((item) => value(item, depth + 1)),
      depth,
    )
  const record = input as Record<string, unknown>
  const defined = Object.keys(record).filter((key) => record[key] !== undefined)
  // A text in both languages is written as the files of Pulp write it: English first.
  const keys =
    defined.length === 2 && defined.includes('en') && defined.includes('id')
      ? ['en', 'id']
      : orderKeys(defined)
  return object(
    keys.map((key) => keyOf(key) + ': ' + value(record[key], depth + 1)),
    depth,
  )
}

const LIBRARY_LOOKUPS = Object.keys(lookup) as (keyof typeof lookup)[]
function printLookup(input: Lookup, depth: number, used: Used): string {
  const known = LIBRARY_LOOKUPS.find((key) => deepEqual(lookup[key], input))
  if (known !== undefined) {
    used.lookup = true
    return 'lookup.' + known
  }
  return value(input, depth)
}

const LIBRARY_FIELDS = Object.keys(F) as (keyof typeof F)[]
// A field of the library is written as F.name. A field that is the same with a few things changed is written as { ...F.name, what: changed }. Any other is written out.
function printField(field: FieldDef, depth: number, used: Used): string {
  const same = LIBRARY_FIELDS.find((key) => deepEqual(F[key], field))
  if (same !== undefined) {
    used.F = true
    return 'F.' + same
  }
  const record = field as unknown as Record<string, unknown>
  const partOf = (key: string): string =>
    keyOf(key) +
    ': ' +
    (key === 'lookup'
      ? printLookup(record[key] as Lookup, depth + 1, used)
      : value(record[key], depth + 1))
  const base = LIBRARY_FIELDS.find((key) => F[key].id === field.id)
  if (base !== undefined) {
    const library = F[base] as unknown as Record<string, unknown>
    const dropped = Object.keys(library).some((key) => record[key] === undefined)
    if (!dropped) {
      used.F = true
      const changed = orderKeys(
        Object.keys(record).filter((key) => !deepEqual(record[key], library[key])),
      )
      return object(['...F.' + base, ...changed.map(partOf)], depth)
    }
  }
  const keys = orderKeys(Object.keys(record).filter((key) => record[key] !== undefined))
  return object(keys.map(partOf), depth)
}

function printScanList(scan: ScanList, depth: number, used: Used): string {
  if (scan.mode === 'retrieve') {
    return object(
      ['mode: ' + quote('retrieve'), 'load: ' + printLookup(scan.load, depth + 1, used)],
      depth,
    )
  }
  const input = object(
    [
      'id: ' + quote(scan.input.id),
      'label: ' + value(scan.input.label, depth + 2),
      'lookup: ' + printLookup(scan.input.lookup, depth + 2, used),
    ],
    depth + 1,
  )
  const target = scan.target === undefined ? [] : ['target: ' + quote(scan.target)]
  return object(['mode: ' + quote('scan'), 'input: ' + input, ...target], depth)
}

// The file of one screen: about 20 lines, like the files of Pulp that are written by hand.
export function emitScreenFile(spec: ScreenSpec): string {
  const used: Used = { F: false, lookup: false }
  const parts = ['id: ' + quote(spec.id), 'title: ' + value(spec.title, 1)]
  if (spec.visibleWhen !== undefined) parts.push('visibleWhen: ' + value(spec.visibleWhen, 1))
  parts.push(
    'fields: ' +
      list(
        spec.fields.map((field) => printField(field, 2, used)),
        1,
      ),
  )
  parts.push('scanList: ' + printScanList(spec.scanList, 1, used))
  parts.push('post: ' + value(spec.post, 1))
  const names = [used.F ? 'F' : '', used.lookup ? 'lookup' : ''].filter((name) => name !== '')
  const lines: string[] = []
  if (names.length > 0) lines.push('import { ' + names.join(', ') + " } from '../../spec/fields'")
  lines.push("import type { ScreenSpec } from '../../spec/types'", '')
  lines.push(
    '// Written by the menu builder (src/devtools/menuBuilder). A change made by hand stays until the builder writes this screen again.',
  )
  lines.push('export const ' + screenConstOf(spec.id) + ': ScreenSpec = {')
  for (const part of parts) lines.push(pad(1) + part.split('\n').join('\n') + ',')
  lines.push('}')
  return lines.join('\n') + '\n'
}

function printNode(node: BuilderNode, depth: number): string {
  if (node.kind === 'screen') {
    const constant = screenConstOf(node.spec.id)
    const parts = [
      'id: ' + quote(splitScreenId(node.spec.id)?.name ?? ''),
      'title: ' + constant + '.title',
    ]
    if (node.spec.visibleWhen !== undefined) parts.push('visibleWhen: ' + constant + '.visibleWhen')
    parts.push('screen: ' + constant + '.id')
    return object(parts, depth)
  }
  return object(
    [
      'id: ' + quote(node.id),
      'title: ' + value(node.title, depth + 1),
      'children: ' +
        list(
          node.children.map((child) => printNode(child, depth + 2)),
          depth + 1,
        ),
    ],
    depth,
  )
}

// The file that holds everything that the builder made: the screens, and the categories of the menu. The registry reads it (src/modules/registry.ts).
export function emitGeneratedFile(state: BuilderState): string {
  const screens = state.flatMap((category) => screensOfCategory(category))
  const lines = ["import type { MenuNode, ScreenSpec } from '../../spec/types'"]
  for (const spec of screens) {
    const path = screenFileOf(spec.id)
      .replace(/^src\/modules\//, '../')
      .replace(/\.ts$/, '')
    lines.push('import { ' + screenConstOf(spec.id) + " } from '" + path + "'")
  }
  lines.push('')
  lines.push(
    '// Written by the menu builder (src/devtools/menuBuilder), and written again by each plan of the builder. Do not edit it by hand.',
  )
  lines.push(
    '// The screens, and the categories of the menu: a category takes the place of the hand-written node with its id (src/modules/registry.ts).',
  )
  lines.push(
    'export const GENERATED_SCREENS: readonly ScreenSpec[] = ' +
      list(
        screens.map((spec) => screenConstOf(spec.id)),
        0,
      ),
  )
  lines.push('')
  const categories = state.map((category) =>
    object(
      [
        'id: ' + quote(category.id),
        'title: ' + value(category.title, 2),
        'children: ' +
          list(
            category.children.map((child) => printNode(child, 3)),
            2,
          ),
      ],
      1,
    ),
  )
  lines.push('export const GENERATED_CATEGORIES: readonly MenuNode[] = ' + list(categories, 0))
  return lines.join('\n') + '\n'
}

// What one field says in the PRD tables: its name, its kind, where its choices come from, and what it starts as.
function prdField(field: FieldDef, depth: number): string {
  const parts = ['label: ' + quote(field.label.en), 'kind: ' + quote(field.kind)]
  if (field.kind === 'select') {
    parts.push('source: ' + quote(field.options.from))
    if (field.options.from === 'static') {
      parts.push(
        'options: ' +
          list(
            field.options.options.map((option) => quote(option.value)),
            depth + 1,
          ),
      )
    }
  }
  if (field.default !== undefined) parts.push('default: ' + quote(field.default))
  return object(parts, depth)
}

// One entry of the PRD, made from a spec.
export function prdEntryOf(spec: ScreenSpec): string {
  return object(
    [
      'id: ' + quote(spec.id),
      'title: ' + quote(spec.title.en),
      'loadingType: ' + String(spec.post.loadingType),
      'list: ' +
        quote(
          spec.scanList.mode === 'scan' && spec.scanList.target === undefined
            ? 'scan-open'
            : spec.scanList.mode,
        ),
      'successEn: ' + quote(spec.post.success.en),
      'fields: ' +
        list(
          spec.fields.map((field) => prdField(field, 3)),
          2,
        ),
    ],
    1,
  )
}

// The entries of the PRD for one category, made from the draft. They were NOT copied from the PRD, so the file says so, and the test that uses them compares
// a spec with its own draft until somebody compares the entries with the PRD tables by hand and deletes the mark.
export function emitPrdFile(category: BuilderCategory): string {
  const entries = screensOfCategory(category).map(prdEntryOf)
  return (
    [
      "import type { PrdScreen } from '../pulp/prdExpectations'",
      '',
      PRD_UNCHECKED_MARK +
        ': made by the menu builder from its draft, and not copied from the PRD.',
      '// Compare each entry with its table in PRD.md, correct what differs, and delete this mark.',
      'export const ' + prdConstOf(category.id) + ': readonly PrdScreen[] = ' + list(entries, 0),
    ].join('\n') + '\n'
  )
}

// The test of one category: it has an entry of the PRD for each screen and no other, and each screen agrees with its entry.
export function emitCategoryTestFile(category: BuilderCategory): string {
  const screens = screensOfCategory(category)
  const prd = prdConstOf(category.id)
  const lines = ["import { compareToPrd } from '../pulp/prdExpectations'"]
  lines.push('import { ' + prd + " } from './prdExpectations'")
  for (const spec of screens) {
    lines.push(
      'import { ' +
        screenConstOf(spec.id) +
        " } from './" +
        (splitScreenId(spec.id)?.name ?? '') +
        ".screen'",
    )
  }
  lines.push('')
  lines.push(
    'const SCREENS_OF_CATEGORY = ' +
      list(
        screens.map((spec) => screenConstOf(spec.id)),
        0,
      ),
  )
  lines.push('')
  lines.push("describe('the screens of " + category.id + " against the PRD', () => {")
  lines.push("  it('has an entry of the PRD for each screen, and no other', () => {")
  lines.push(
    '    expect(' +
      prd +
      '.map((entry) => entry.id)).toEqual(SCREENS_OF_CATEGORY.map((spec) => spec.id))',
  )
  lines.push('  })')
  lines.push('')
  lines.push('  for (const spec of SCREENS_OF_CATEGORY) {')
  lines.push("    it(spec.id + ' agrees with its entry', () => {")
  lines.push('      const entry = ' + prd + '.find((candidate) => candidate.id === spec.id)')
  lines.push(
    "      expect(entry === undefined ? ['no entry of the PRD'] : compareToPrd(spec, entry)).toEqual([])",
  )
  lines.push('    })')
  lines.push('  }')
  lines.push('})')
  return lines.join('\n') + '\n'
}
