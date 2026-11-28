// What the menu builder server accepts as a plan, and what it refuses.
// The page sends the steps that src/devtools/menuBuilder/emitPlan.ts made. The server never runs what it is given as it is: it checks every step against the lists
// below, builds each step again from the parts that it knows, and only then writes the plan file for the phase-runner. A step that is not on a list is refused with
// the number of the step and the reason, and nothing is written.

const NAME = '[a-z][A-Za-z0-9]*'
// Pulp is written by hand and the generated menu has its own file: the builder never writes into either of them as a category.
const RESERVED_CATEGORIES = ['pulp', 'generated']
const SCREEN_FILE = new RegExp('^src/modules/(' + NAME + ')/' + NAME + '\\.screen\\.ts$')
const PRD_FILE = new RegExp('^src/modules/(' + NAME + ')/prdExpectations\\.ts$')
const TEST_FILE = new RegExp('^src/modules/(' + NAME + ')/(' + NAME + ')Screens\\.test\\.ts$')

export const GENERATED_FILE = 'src/modules/generated/generatedMenus.ts'
export const PROGRESS_FILE = 'docs/PROGRESS.md'
export const REGISTRY_FILE = 'src/modules/registry.ts'
export const MAIN_BRANCH_MARK = '__MAIN_BRANCH_REGEX__'

const BRANCH_COMMAND = 'git branch --show-current'
const PRETTIER_COMMAND = 'npx prettier --check ' + PROGRESS_FILE
const VERIFY_COMMANDS = [
  'npm run typecheck',
  'npm run lint',
  'npm run format:check',
  'npm test -- --maxWorkers=2',
]
const JEST_FOLDERS = ['src/modules', 'src/spec', 'src/devtools']
const JEST_COMMAND = /^npx jest (\S+(?: \S+)*) --runInBand$/
const COMMIT_MESSAGE = /^(feat|fix|refactor|test)(\([^)\n]{1,30}\))?: [^\n]{3,200}$/
const PLAN_FILE = /^phase\d+(\.\d+[a-z]?)?-menu-[a-z0-9]+(-[a-z0-9]+)*\.plan\.mjs$/
const OPENING = '{' + '{'
const ALLOWED_MARKS = [OPENING + 'hash.feat}}', OPENING + 'hash.test}}']

const MAX_STEPS = 300
const MAX_CONTENT = 200000
const MAX_TITLE = 300
const MAX_LIST = 200

const isRecord = (value) => typeof value === 'object' && value !== null && !Array.isArray(value)
const fail = (error) => ({ ok: false, error })

// A file that the builder writes: a screen, the PRD entries or the test of a category (not of Pulp), and the generated menu.
export function isBuilderFile(file) {
  if (typeof file !== 'string') return false
  if (file === GENERATED_FILE) return true
  const screen = SCREEN_FILE.exec(file)
  if (screen !== null) return !RESERVED_CATEGORIES.includes(screen[1])
  const prd = PRD_FILE.exec(file)
  if (prd !== null) return !RESERVED_CATEGORIES.includes(prd[1])
  const test = TEST_FILE.exec(file)
  return test !== null && test[1] === test[2] && !RESERVED_CATEGORIES.includes(test[1])
}
const isCommitFile = (file) => isBuilderFile(file) || file === PROGRESS_FILE
const isReadFile = (file) => isCommitFile(file) || file === REGISTRY_FILE

function hasControl(text, allowLineBreaks) {
  for (let at = 0; at < text.length; at++) {
    const code = text.charCodeAt(at)
    if (code < 32 && !(allowLineBreaks && (code === 9 || code === 10 || code === 13))) return true
  }
  return false
}

// A short text (a title): one line, no control character, and no mark that the runner would fill in.
function shortText(value, what) {
  if (typeof value !== 'string') return { error: what + ' must be text' }
  if (value.length > MAX_TITLE)
    return { error: what + ' is longer than ' + MAX_TITLE + ' characters' }
  if (hasControl(value, false)) return { error: what + ' has a line break or a control character' }
  if (value.includes(OPENING))
    return {
      error:
        what +
        ' has two opening braces in a row, which the phase-runner reads as a mark to fill in',
    }
  return { text: value }
}

// A longer text (the text of a file, an entry of the progress file): lines are allowed, and so are the marks of a hash where the entry says so.
function longText(value, what, max, marks) {
  if (typeof value !== 'string') return { error: what + ' must be text' }
  if (value.length > max) return { error: what + ' is longer than ' + max + ' characters' }
  if (hasControl(value, true)) return { error: what + ' has a control character' }
  const found = value.match(/\{\{[^}\n]*\}\}/g) ?? []
  for (const mark of found) {
    if (!marks.includes(mark))
      return { error: what + ' has the mark ' + mark + ', which the phase-runner would fill in' }
  }
  if (found.length === 0 && value.includes(OPENING))
    return {
      error:
        what +
        ' has two opening braces in a row, which the phase-runner reads as a mark to fill in',
    }
  return { text: value }
}

function listOf(value, what, check) {
  const items = typeof value === 'string' ? [value] : value
  if (!Array.isArray(items)) return { error: what + ' must be text or a list of texts' }
  if (items.length > MAX_LIST) return { error: what + ' has more than ' + MAX_LIST + ' items' }
  const clean = []
  for (const item of items) {
    const made = check(item)
    if (made.error !== undefined) return { error: what + ': ' + made.error }
    clean.push(made.value)
  }
  return { list: clean, single: typeof value === 'string' }
}

function extraKey(step, allowed) {
  const extra = Object.keys(step).find((key) => !allowed.includes(key))
  return extra === undefined ? null : 'it has ' + extra + ', which this step does not take'
}

function titleOf(step, out) {
  if (step.title === undefined) return null
  const made = shortText(step.title, 'the title')
  if (made.error !== undefined) return made.error
  out.title = made.text
  return null
}

function jestPathsAreAllowed(command) {
  const found = JEST_COMMAND.exec(command)
  if (found === null) return false
  return found[1]
    .split(' ')
    .every((path) => JEST_FOLDERS.includes(path) || (TEST_FILE.test(path) && isBuilderFile(path)))
}

function cleanRun(step) {
  const wrong = extraKey(step, ['type', 'title', 'cmd', 'tail', 'expectFail', 'failOn'])
  if (wrong !== null) return { error: wrong }
  if (typeof step.cmd !== 'string') return { error: 'cmd must be text' }
  const out = { type: 'run' }
  const badTitle = titleOf(step, out)
  if (badTitle !== null) return { error: badTitle }
  if (step.cmd === BRANCH_COMMAND) {
    // The page cannot send a regular expression: the server puts the one that stops a run on main.
    out.cmd = step.cmd
    out.failOn = MAIN_BRANCH_MARK
  } else if (step.cmd === PRETTIER_COMMAND || jestPathsAreAllowed(step.cmd)) {
    if (step.failOn !== undefined) return { error: 'failOn is for the branch check only' }
    out.cmd = step.cmd
  } else {
    return { error: 'the command is not on the list: ' + step.cmd.slice(0, 120) }
  }
  if (step.tail !== undefined) {
    if (!Number.isInteger(step.tail) || step.tail < 1 || step.tail > 50)
      return { error: 'tail must be a whole number from 1 to 50' }
    out.tail = step.tail
  }
  if (step.expectFail !== undefined) {
    if (typeof step.expectFail !== 'boolean') return { error: 'expectFail must be true or false' }
    if (step.expectFail && !jestPathsAreAllowed(step.cmd))
      return { error: 'expectFail is for the tests only' }
    out.expectFail = step.expectFail
  }
  return { step: out }
}

function cleanExpect(step) {
  const wrong = extraKey(step, ['type', 'title', 'file', 'contains', 'notContains', 'exists'])
  if (wrong !== null) return { error: wrong }
  if (!isReadFile(step.file))
    return { error: 'the file ' + String(step.file) + ' is not one that the builder may look at' }
  const out = { type: 'expect', file: step.file }
  const badTitle = titleOf(step, out)
  if (badTitle !== null) return { error: badTitle }
  for (const key of ['contains', 'notContains']) {
    if (step[key] === undefined) continue
    const made = listOf(step[key], key, (item) => {
      const text = longText(item, 'a text', 600, [])
      return text.error === undefined ? { value: text.text } : { error: text.error }
    })
    if (made.error !== undefined) return { error: made.error }
    out[key] = made.single ? made.list[0] : made.list
  }
  if (step.exists !== undefined) {
    if (typeof step.exists !== 'boolean') return { error: 'exists must be true or false' }
    out.exists = step.exists
  }
  return { step: out }
}

function cleanCreate(step) {
  const wrong = extraKey(step, ['type', 'title', 'file', 'content', 'overwrite'])
  if (wrong !== null) return { error: wrong }
  if (!isBuilderFile(step.file))
    return { error: 'the file ' + String(step.file) + ' is not one that the builder may write' }
  const content = longText(step.content, 'the content', MAX_CONTENT, [])
  if (content.error !== undefined) return { error: content.error }
  const out = { type: 'create', file: step.file, content: content.text }
  const badTitle = titleOf(step, out)
  if (badTitle !== null) return { error: badTitle }
  if (step.overwrite !== undefined) {
    if (typeof step.overwrite !== 'boolean') return { error: 'overwrite must be true or false' }
    out.overwrite = step.overwrite
  }
  return { step: out }
}

function filesOf(value, allowed, what) {
  const made = listOf(value, what, (item) =>
    allowed(item)
      ? { value: item }
      : {
          error:
            'the file ' +
            String(item) +
            ' is not one that the builder may ' +
            (what === 'files' ? 'write' : 'use'),
        },
  )
  if (made.error !== undefined) return { error: made.error }
  if (made.list.length === 0) return { error: what + ' is empty' }
  return { files: made.list }
}

function cleanRemove(step) {
  const wrong = extraKey(step, ['type', 'title', 'files'])
  if (wrong !== null) return { error: wrong }
  const made = filesOf(step.files, isBuilderFile, 'files')
  if (made.error !== undefined) return { error: made.error }
  const out = { type: 'remove', files: made.files }
  const badTitle = titleOf(step, out)
  return badTitle === null ? { step: out } : { error: badTitle }
}

function cleanCommit(step) {
  const wrong = extraKey(step, ['type', 'id', 'message', 'files'])
  if (wrong !== null) return { error: wrong }
  if (!['feat', 'test', 'record'].includes(step.id))
    return { error: 'the id of a commit must be feat, test or record' }
  if (
    typeof step.message !== 'string' ||
    !COMMIT_MESSAGE.test(step.message) ||
    hasControl(step.message, false) ||
    step.message.includes(OPENING)
  ) {
    return { error: 'the message must start with feat, fix, refactor or test, and be one line' }
  }
  const made = filesOf(step.files, isCommitFile, 'files')
  if (made.error !== undefined) return { error: made.error }
  return { step: { type: 'commit', id: step.id, message: step.message, files: made.files } }
}

function cleanProgress(step) {
  const wrong = extraKey(step, ['type', 'title', 'file', 'entry'])
  if (wrong !== null) return { error: wrong }
  if (step.file !== PROGRESS_FILE)
    return { error: 'the progress step is for ' + PROGRESS_FILE + ' only' }
  const entry = longText(step.entry, 'the entry', 30000, ALLOWED_MARKS)
  if (entry.error !== undefined) return { error: entry.error }
  const out = { type: 'progress', file: PROGRESS_FILE, entry: entry.text }
  const badTitle = titleOf(step, out)
  return badTitle === null ? { step: out } : { error: badTitle }
}

function cleanSimple(step, allowed, type, extra) {
  const wrong = extraKey(step, allowed)
  if (wrong !== null) return { error: wrong }
  const out = { type }
  const badTitle = titleOf(step, out)
  if (badTitle !== null) return { error: badTitle }
  return extra(out)
}

function cleanStep(step) {
  if (!isRecord(step)) return { error: 'it is not an object' }
  switch (step.type) {
    case 'note':
      return cleanSimple(step, ['type', 'title', 'text'], 'note', (out) => {
        const text = longText(step.text, 'the text', 2000, [])
        if (text.error !== undefined) return { error: text.error }
        out.text = text.text
        return { step: out }
      })
    case 'format':
      return cleanSimple(step, ['type', 'title'], 'format', (out) => ({ step: out }))
    case 'verify':
      return cleanSimple(step, ['type', 'title', 'commands'], 'verify', (out) => {
        const same =
          Array.isArray(step.commands) &&
          step.commands.length === VERIFY_COMMANDS.length &&
          step.commands.every((command, at) => command === VERIFY_COMMANDS[at])
        if (!same) return { error: 'the checks must be exactly: ' + VERIFY_COMMANDS.join(', ') }
        out.commands = [...VERIFY_COMMANDS]
        return { step: out }
      })
    case 'run':
      return cleanRun(step)
    case 'expect':
      return cleanExpect(step)
    case 'create':
      return cleanCreate(step)
    case 'remove':
      return cleanRemove(step)
    case 'commit':
      return cleanCommit(step)
    case 'progress':
      return cleanProgress(step)
    default:
      return {
        error:
          'the step type ' +
          JSON.stringify(step.type)?.slice(0, 40) +
          ' is not one that the builder uses',
      }
  }
}

// body: { fileName, name?, steps, dryRun? }. Gives { ok: true, plan: { fileName, name, steps, files, dryRun } } or { ok: false, error }.
export function checkApplyBody(body) {
  if (!isRecord(body)) return fail('The body must be a JSON object.')
  if (
    typeof body.fileName !== 'string' ||
    !PLAN_FILE.test(body.fileName) ||
    body.fileName.length > 100
  ) {
    return fail('fileName must look like phase11.2-menu-apr-screens.plan.mjs.')
  }
  let name = body.fileName.replace(/\.plan\.mjs$/, '')
  if (body.name !== undefined) {
    const made = shortText(body.name, 'name')
    if (made.error !== undefined) return fail(made.error)
    name = made.text
  }
  if (body.dryRun !== undefined && typeof body.dryRun !== 'boolean')
    return fail('dryRun must be true or false.')
  if (!Array.isArray(body.steps) || body.steps.length === 0)
    return fail('steps must be a list with at least one step.')
  if (body.steps.length > MAX_STEPS) return fail('A plan has at most ' + MAX_STEPS + ' steps.')

  const steps = []
  let verified = false
  for (let at = 0; at < body.steps.length; at++) {
    const raw = body.steps[at]
    const made = cleanStep(raw)
    const label =
      'steps[' +
      at +
      ']' +
      (isRecord(raw) && typeof raw.type === 'string' ? ' (' + raw.type.slice(0, 20) + ')' : '')
    if (made.error !== undefined) return fail(label + ': ' + made.error + '.')
    if (made.step.type === 'verify') verified = true
    if (made.step.type === 'commit' && !verified)
      return fail(label + ': a commit comes before the checks (the verify step).')
    steps.push(made.step)
  }
  if (!steps.some((step) => step.type === 'run' && step.cmd === BRANCH_COMMAND))
    return fail('The plan has no check that stops it on main.')

  const files = []
  for (const step of steps) {
    const names =
      step.type === 'create'
        ? [step.file]
        : step.type === 'remove'
          ? step.files
          : step.type === 'progress'
            ? [step.file]
            : []
    for (const file of names) if (!files.includes(file)) files.push(file)
  }
  return {
    ok: true,
    plan: { fileName: body.fileName, name, steps, files, dryRun: body.dryRun === true },
  }
}

// The text of the plan file: the steps as JSON, which the phase-runner imports, with the regular expression of the branch check put back.
export function planSource(name, steps) {
  const json = JSON.stringify({ name, steps }, null, 2)
    .split('"' + MAIN_BRANCH_MARK + '"')
    .join('/^main\\s*$/m')
  return [
    '// Made by the menu builder server (tools/menu-builder) from a draft of the menu builder page. It is the same kind of plan as the others:',
    '//   node .phase-runner/run.mjs .phase-runner/plans/<this file> --dry-run',
    'export default ' + json,
    '',
  ].join('\n')
}
