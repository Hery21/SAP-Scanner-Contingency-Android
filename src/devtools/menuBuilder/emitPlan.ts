import type { ScreenSpec } from '../../spec/types'
import {
  emitCategoryTestFile,
  emitGeneratedFile,
  emitPrdFile,
  emitScreenFile,
  prdEntryOf,
} from './emit'
import {
  GENERATED_FILE,
  categoryTestFileOf,
  deepEqual,
  prdFileOf,
  screenFileOf,
  screensOf,
  screensOfCategory,
  type BuilderCategory,
  type BuilderState,
} from './model'

// A plan of the phase-runner (.phase-runner/run.mjs) that makes the change from the state that is on the disk (before) to the state that the developer built
// (after): it writes, rewrites and deletes the files of the screens, writes the file that holds the menu, runs the tests red and then green, and commits.
// The plan is text. The page of the builder gives it to the developer, who runs it from the repository root like every other plan.
export type PlanRequest = {
  // The number of the unit in docs/PROGRESS.md, like 11.2 or 11.2a.
  readonly unit: string
  // One line, in plain words: what the change is. It goes in the commit messages and in docs/PROGRESS.md.
  readonly title: string
  readonly before: BuilderState
  readonly after: BuilderState
}
export type PlanStep = Record<string, unknown>
export type BuiltPlan = {
  readonly fileName: string
  readonly source: string
  readonly steps: readonly PlanStep[]
  readonly created: readonly string[]
  readonly edited: readonly string[]
  readonly removed: readonly string[]
}

// The runner puts the hash of a commit where the plan has the mark of it, between two pairs of braces. The marks are made here, so that no file has two opening
// braces in a row: the runner would read that as a mark when it writes the file.
const hash = (id: string): string => '{' + '{hash.' + id + '}' + '}'

const UNIT = /^\d+(\.\d+[a-z]?)?$/
const TITLE = /^[A-Za-z0-9 .,:/()+-]{3,90}$/

const slug = (title: string): string =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40)

const byId = (specs: readonly ScreenSpec[]): Map<string, ScreenSpec> =>
  new Map(specs.map((spec) => [spec.id, spec]))
const categoryOf = (state: BuilderState, id: string): BuilderCategory | undefined =>
  state.find((category) => category.id === id)

// The steps are written out as the JavaScript that the runner imports. A text of many lines becomes lines that are joined, so that a developer can read the file.
function literal(input: unknown, depth: number): string {
  const pad = '  '.repeat(depth)
  const inner = '  '.repeat(depth + 1)
  if (input instanceof RegExp) return String(input)
  if (typeof input === 'string') {
    if (!input.includes('\n')) return JSON.stringify(input)
    const lines = input.split('\n')
    return (
      '[\n' +
      lines.map((line) => inner + JSON.stringify(line) + ',').join('\n') +
      '\n' +
      pad +
      "].join('\\n')"
    )
  }
  if (typeof input === 'number' || typeof input === 'boolean' || input === null)
    return String(input)
  if (Array.isArray(input)) {
    if (input.length === 0) return '[]'
    return (
      '[\n' +
      input.map((item) => inner + literal(item, depth + 1) + ',').join('\n') +
      '\n' +
      pad +
      ']'
    )
  }
  const record = input as Record<string, unknown>
  const keys = Object.keys(record).filter((key) => record[key] !== undefined)
  return (
    '{\n' +
    keys
      .map(
        (key) =>
          inner +
          (/^[A-Za-z_$][\w$]*$/.test(key) ? key : JSON.stringify(key)) +
          ': ' +
          literal(record[key], depth + 1) +
          ',',
      )
      .join('\n') +
    '\n' +
    pad +
    '}'
  )
}

export function buildPlan(request: PlanRequest): BuiltPlan {
  if (!UNIT.test(request.unit))
    throw new Error('The unit must be a number like 11.2 or 11.2a: ' + request.unit)
  if (!TITLE.test(request.title))
    throw new Error(
      'The title is 3 to 90 characters of letters, digits, spaces and . , : / ( ) + -',
    )

  const before = byId(screensOf(request.before))
  const after = byId(screensOf(request.after))
  const created = [...after.values()].filter((spec) => !before.has(spec.id))
  const removed = [...before.values()].filter((spec) => !after.has(spec.id))
  const edited = [...after.values()].filter((spec) => {
    const old = before.get(spec.id)
    return old !== undefined && !deepEqual(old, spec)
  })

  // The files of the PRD and the tests of a category are written again when the category is new or its screens changed, and deleted when the category is gone.
  const rewritten = request.after.filter((category) => {
    const old = categoryOf(request.before, category.id)
    return (
      old === undefined ||
      emitPrdFile(old) !== emitPrdFile(category) ||
      emitCategoryTestFile(old) !== emitCategoryTestFile(category)
    )
  })
  const gone = request.before.filter(
    (category) => categoryOf(request.after, category.id) === undefined,
  )
  const generatedChanged = emitGeneratedFile(request.before) !== emitGeneratedFile(request.after)
  if (
    created.length + removed.length + edited.length === 0 &&
    !generatedChanged &&
    rewritten.length === 0
  ) {
    throw new Error('There is nothing to do: the draft is the same as what is on the disk.')
  }

  const prdFiles = rewritten.map((category) => prdFileOf(category.id))
  const testFiles = rewritten.map((category) => categoryTestFileOf(category.id))
  const goneFiles = gone.flatMap((category) => [
    prdFileOf(category.id),
    categoryTestFileOf(category.id),
  ])
  const screenFiles = [...created, ...edited].map((spec) => screenFileOf(spec.id))
  const removedScreenFiles = removed.map((spec) => screenFileOf(spec.id))

  // A test can be seen failing before the code only when the code is not there yet (a screen that is new), or when the entry of the PRD changed for a screen
  // that is already there. A change that the PRD does not record (who may see a screen, a text of an error) cannot be red.
  const redPossible =
    created.length > 0 ||
    edited.some((spec) => {
      const old = before.get(spec.id)
      return old !== undefined && prdEntryOf(old) !== prdEntryOf(spec)
    })
  const jest = (files: readonly string[]) => 'npx jest ' + files.join(' ') + ' --runInBand'

  const steps: PlanStep[] = []
  steps.push({
    type: 'note',
    title: 'what this does',
    text:
      'Made by the menu builder. ' +
      request.title +
      '. Writes ' +
      created.length +
      ' screen(s), rewrites ' +
      edited.length +
      ', deletes ' +
      removed.length +
      ', and writes the file of the menu.',
  })
  steps.push({
    type: 'run',
    title: 'the branch is not main',
    cmd: 'git branch --show-current',
    failOn: /^main\s*$/m,
    tail: 2,
  })
  steps.push({
    type: 'expect',
    title: 'docs/PROGRESS.md is there and has no ' + request.unit + ' yet',
    file: 'docs/PROGRESS.md',
    contains: 'Last updated:',
    notContains: '#### ' + request.unit + ' ',
  })
  steps.push({
    type: 'expect',
    title: 'the registry reads the file of the menu builder (unit 11.0)',
    file: 'src/modules/registry.ts',
    contains: 'GENERATED_SCREENS',
  })
  steps.push({
    type: 'expect',
    title:
      'the file of the menu is as the builder last wrote it: it has the screens that the draft started from',
    file: GENERATED_FILE,
    contains: screensOf(request.before).map((spec) =>
      screenFileOf(spec.id)
        .replace(/^src\/modules\//, '../')
        .replace(/\.ts$/, ''),
    ),
    notContains: created.map((spec) =>
      screenFileOf(spec.id)
        .replace(/^src\/modules\//, '../')
        .replace(/\.ts$/, ''),
    ),
  })
  for (const spec of created)
    steps.push({
      type: 'expect',
      title: 'the file of ' + spec.id + ' is new',
      file: screenFileOf(spec.id),
      exists: false,
    })
  for (const spec of [...edited, ...removed])
    steps.push({
      type: 'expect',
      title: 'the file of ' + spec.id + ' is there',
      file: screenFileOf(spec.id),
      exists: true,
    })

  // The tests first.
  for (const category of rewritten) {
    steps.push({
      type: 'create',
      file: prdFileOf(category.id),
      content: emitPrdFile(category),
      overwrite: true,
    })
    steps.push({
      type: 'create',
      file: categoryTestFileOf(category.id),
      content: emitCategoryTestFile(category),
      overwrite: true,
    })
  }
  if (goneFiles.length > 0)
    steps.push({
      type: 'remove',
      title: 'the PRD entries and the tests of the categories that are gone',
      files: goneFiles,
    })
  if (redPossible && testFiles.length > 0) {
    steps.push({ type: 'format', title: 'prettier on the test files' })
    steps.push({
      type: 'run',
      title: 'RED: the tests fail, because the screens are not written yet',
      cmd: jest(testFiles),
      expectFail: true,
      tail: 12,
    })
  }

  // Then the code.
  for (const spec of created)
    steps.push({ type: 'create', file: screenFileOf(spec.id), content: emitScreenFile(spec) })
  for (const spec of edited)
    steps.push({
      type: 'create',
      file: screenFileOf(spec.id),
      content: emitScreenFile(spec),
      overwrite: true,
    })
  if (removedScreenFiles.length > 0)
    steps.push({
      type: 'remove',
      title: 'the files of the screens that are deleted',
      files: removedScreenFiles,
    })
  steps.push({
    type: 'create',
    file: GENERATED_FILE,
    content: emitGeneratedFile(request.after),
    overwrite: true,
  })
  steps.push({ type: 'format', title: 'prettier on the changed files' })
  steps.push({
    type: 'run',
    title: 'GREEN: the tests of the modules, the specs and the builder pass',
    cmd: 'npx jest src/modules src/spec src/devtools --runInBand',
    tail: 14,
  })
  steps.push({
    type: 'verify',
    title: 'npm run validate, all four checks (the whole suite, two workers)',
    commands: [
      'npm run typecheck',
      'npm run lint',
      'npm run format:check',
      'npm test -- --maxWorkers=2',
    ],
  })

  const featFiles = [...screenFiles, ...removedScreenFiles, GENERATED_FILE]
  const testCommitFiles = [...prdFiles, ...testFiles, ...goneFiles]
  steps.push({
    type: 'commit',
    id: 'feat',
    message: 'feat(' + request.unit + '): ' + request.title,
    files: featFiles,
  })
  if (testCommitFiles.length > 0) {
    steps.push({
      type: 'commit',
      id: 'test',
      message: 'test(' + request.unit + '): guard ' + request.title,
      files: testCommitFiles,
    })
  }

  // The record.
  const unchecked = rewritten.filter((category) => screensOfCategory(category).length > 0)
  const entry = [
    '#### ' + request.unit + ' — ' + request.title + ' — done',
    '| What | Files | Commits |',
    '| --- | --- | --- |',
    '| ' +
      created.length +
      ' screen(s) written, ' +
      edited.length +
      ' rewritten, ' +
      removed.length +
      ' deleted, and the menu | ' +
      [...screenFiles, ...removedScreenFiles, GENERATED_FILE].join(', ') +
      ' | ' +
      hash('feat') +
      ' (feat) |',
    ...(testCommitFiles.length > 0
      ? [
          '| The entries of the PRD and the tests of the categories | ' +
            testCommitFiles.join(', ') +
            ' | ' +
            hash('test') +
            ' (test) |',
        ]
      : []),
    '- Made by the menu builder (src/devtools/menuBuilder) and written by this plan. Created: ' +
      (created.map((spec) => spec.id).join(', ') || 'none') +
      '. Rewritten: ' +
      (edited.map((spec) => spec.id).join(', ') || 'none') +
      '. Deleted: ' +
      (removed.map((spec) => spec.id).join(', ') || 'none') +
      '.',
    ...(unchecked.length > 0
      ? [
          '- NOT checked against the PRD: the entries of ' +
            unchecked.map((category) => prdFileOf(category.id)).join(', ') +
            ' were made from the draft, so their tests compare a screen with its own draft. Compare each entry with its table in PRD.md, correct it, and delete the UNCHECKED mark.',
        ]
      : []),
    '- What you see on a screen: the menu of the categories that this unit changed, and the screens under them, drawn by the generic screens. A category with no icon of its own is drawn without one.',
    '- Not verified: no device, no emulator, neither theme on a screen. The mock inside the app answers the Pulp calls only, so a screen with another path is not answered yet.',
    '- Automated checks: typecheck, lint, format check and all tests (two workers) pass.',
  ].join('\n')
  steps.push({
    type: 'progress',
    title: 'docs/PROGRESS.md: the ' + request.unit + ' entry, the date and the totals',
    file: 'docs/PROGRESS.md',
    entry,
  })
  steps.push({ type: 'format', title: 'prettier on the progress file' })
  steps.push({
    type: 'run',
    title: 'the progress file is formatted',
    cmd: 'npx prettier --check docs/PROGRESS.md',
    tail: 3,
  })
  steps.push({
    type: 'commit',
    id: 'record',
    message: 'fix(housekeeping): record ' + request.unit + ' in docs/PROGRESS.md',
    files: ['docs/PROGRESS.md'],
  })

  const name = 'Phase ' + request.unit + ': ' + request.title
  const source = [
    '// Made by the menu builder (src/devtools/menuBuilder). Run it from the repository root, on the branch you work on, with a clean tree:',
    '//   node .phase-runner/run.mjs .phase-runner/plans/<this file> --dry-run',
    '//   node .phase-runner/run.mjs .phase-runner/plans/<this file>',
    'export default ' + literal({ name, steps }, 0),
    '',
  ].join('\n')
  return {
    fileName: 'phase' + request.unit + '-menu-' + slug(request.title) + '.plan.mjs',
    source,
    steps,
    created: created.map((spec) => spec.id),
    edited: edited.map((spec) => spec.id),
    removed: removed.map((spec) => spec.id),
  }
}
