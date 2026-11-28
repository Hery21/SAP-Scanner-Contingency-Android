/// <reference types="node" />
import { runInNewContext } from 'node:vm'
import type { ScreenSpec } from '../../spec/types'
import { buildPlan, type BuiltPlan, type PlanStep } from './emitPlan'
import { aprLoadingExample, aprLoadingTwo, aprState } from './menuBuilder.fixtures'
import { GENERATED_FILE, type BuilderState } from './model'

const COMMIT = /^(\w+)(\([^)]+\))?!?: .+/
// The marks of a hash, made in two parts: a file with two opening braces in a row would be read by the runner as a mark.
const HASH = (id: string): string => '{' + '{hash.' + id + '}' + '}'
const STEP_TYPES = [
  'note',
  'run',
  'expect',
  'create',
  'remove',
  'format',
  'verify',
  'commit',
  'progress',
]

const only = (plan: BuiltPlan, type: string): PlanStep[] =>
  plan.steps.filter((step) => step.type === type)
const titles = (steps: readonly PlanStep[]): string[] =>
  steps.map((step) => String(step.title ?? step.file ?? step.cmd ?? step.type))
const files = (steps: readonly PlanStep[]): string[] => steps.map((step) => String(step.file))
const make = (before: BuilderState, after: BuilderState, unit = '11.2', title = 'APR screens') =>
  buildPlan({ unit, title, before, after })

// The state of the fixtures with the example screen changed.
function aprWith(patch: Partial<ScreenSpec>): BuilderState {
  return [
    {
      id: 'apr',
      title: { en: 'APR', id: 'APR' },
      children: [
        { kind: 'screen', spec: { ...aprLoadingExample, ...patch } },
        {
          kind: 'group',
          id: 'more',
          title: { en: 'More', id: 'Lainnya' },
          children: [{ kind: 'screen', spec: aprLoadingTwo }],
        },
      ],
    },
  ]
}
const aprWithoutTwo: BuilderState = [
  {
    id: 'apr',
    title: { en: 'APR', id: 'APR' },
    children: [{ kind: 'screen', spec: aprLoadingExample }],
  },
]

describe('buildPlan: a category that is new', () => {
  const plan = make([], aprState)

  it('says what it creates', () => {
    expect(plan.created).toEqual(['apr.loadingExample', 'apr.loadingTwo'])
    expect(plan.edited).toEqual([])
    expect(plan.removed).toEqual([])
  })

  it('is named after the unit and the title', () => {
    expect(plan.fileName).toBe('phase11.2-menu-apr-screens.plan.mjs')
  })

  it('writes the tests before the screens, and the tests must fail first', () => {
    const order = titles(plan.steps)
    const red = plan.steps.findIndex((step) => step.expectFail === true)
    const firstScreen = plan.steps.findIndex(
      (step) => step.file === 'src/modules/apr/loadingExample.screen.ts' && step.type === 'create',
    )
    const prd = plan.steps.findIndex((step) => step.file === 'src/modules/apr/prdExpectations.ts')
    expect(prd).toBeGreaterThan(-1)
    expect(red).toBeGreaterThan(prd)
    expect(firstScreen).toBeGreaterThan(red)
    expect(order.some((title) => title.startsWith('RED'))).toBe(true)
  })

  it('runs the tests of the category in the red step, and the tests of the modules, the specs and the builder in the green one', () => {
    const red = plan.steps.find((step) => step.expectFail === true)
    expect(red?.cmd).toBe('npx jest src/modules/apr/aprScreens.test.ts --runInBand')
    const green = plan.steps.find((step) => String(step.title).startsWith('GREEN'))
    expect(green?.cmd).toBe('npx jest src/modules src/spec src/devtools --runInBand')
  })

  it('creates the two screens without overwriting anything, the PRD and the test of the category, and the file of the menu', () => {
    const creates = only(plan, 'create')
    const byFile = (file: string) => creates.find((step) => step.file === file)
    expect(byFile('src/modules/apr/loadingExample.screen.ts')?.overwrite).toBeUndefined()
    expect(byFile('src/modules/apr/loadingTwo.screen.ts')?.overwrite).toBeUndefined()
    expect(byFile('src/modules/apr/prdExpectations.ts')?.overwrite).toBe(true)
    expect(byFile('src/modules/apr/aprScreens.test.ts')?.overwrite).toBe(true)
    expect(byFile(GENERATED_FILE)?.overwrite).toBe(true)
  })

  it('stops if a file of a new screen is already there, and if the menu is not as the builder left it', () => {
    const expects = only(plan, 'expect')
    expect(
      expects.some(
        (step) => step.file === 'src/modules/apr/loadingExample.screen.ts' && step.exists === false,
      ),
    ).toBe(true)
    expect(
      expects.some(
        (step) => step.file === 'src/modules/registry.ts' && step.contains === 'GENERATED_SCREENS',
      ),
    ).toBe(true)
    expect(
      expects.some((step) => step.file === GENERATED_FILE && Array.isArray(step.notContains)),
    ).toBe(true)
  })

  it('checks the whole project, then makes a feat, a test and a record commit, in that order', () => {
    const verify = only(plan, 'verify')[0]
    expect(verify?.commands).toEqual([
      'npm run typecheck',
      'npm run lint',
      'npm run format:check',
      'npm test -- --maxWorkers=2',
    ])
    const commits = only(plan, 'commit')
    expect(commits.map((step) => step.id)).toEqual(['feat', 'test', 'record'])
    for (const commit of commits) {
      const message = String(commit.message)
      expect(COMMIT.test(message)).toBe(true)
      expect(['feat', 'fix', 'refactor', 'test']).toContain(message.split(/[(:]/)[0])
    }
    expect(String(commits[0]?.message)).toBe('feat(11.2): APR screens')
  })

  it('records the unit, and says that the PRD was not checked', () => {
    const progress = only(plan, 'progress')[0]
    expect(String(progress?.entry)).toContain('#### 11.2 — APR screens — done')
    expect(String(progress?.entry)).toContain('NOT checked against the PRD')
    expect(String(progress?.entry)).toContain('src/modules/apr/prdExpectations.ts')
  })

  it('uses only steps that the phase-runner has, and only the placeholders that it fills', () => {
    for (const step of plan.steps) expect(STEP_TYPES).toContain(step.type)
    const found = JSON.stringify(plan.steps).match(/\{\{[^}]*\}\}/g) ?? []
    for (const placeholder of found) expect([HASH('feat'), HASH('test')]).toContain(placeholder)
  })
})

describe('buildPlan: the text of the plan', () => {
  const plan = make([], aprState)
  // The text is JavaScript that the runner imports: run it the way the runner reads it.
  const read = (): { name: string; steps: PlanStep[] } => {
    const module = { exports: {} as { default?: { name: string; steps: PlanStep[] } } }
    runInNewContext(plan.source.replace('export default ', 'module.exports.default = '), { module })
    if (module.exports.default === undefined) throw new Error('the plan has no default export')
    return module.exports.default
  }

  it('is a plan that the runner can import, with the same steps that were built', () => {
    const loaded = read()
    expect(loaded.name).toBe('Phase 11.2: APR screens')
    expect(loaded.steps).toHaveLength(plan.steps.length)
    expect(loaded.steps.map((step) => step.type)).toEqual(plan.steps.map((step) => step.type))
  })

  it('has the text of each file as it was written, and the regular expression of the branch check', () => {
    const loaded = read()
    const create = loaded.steps.find(
      (step) => step.file === 'src/modules/apr/loadingExample.screen.ts',
    )
    const built = plan.steps.find(
      (step) => step.file === 'src/modules/apr/loadingExample.screen.ts',
    )
    expect(String(create?.content)).toBe(String(built?.content))
    const branch = loaded.steps.find((step) => step.cmd === 'git branch --show-current')
    expect((branch?.failOn as RegExp).test('main')).toBe(true)
    expect((branch?.failOn as RegExp).test('trial/x')).toBe(false)
  })

  it('says how to run it', () => {
    expect(plan.source).toContain(
      'node .phase-runner/run.mjs .phase-runner/plans/<this file> --dry-run',
    )
  })
})

describe('buildPlan: a screen that is rewritten', () => {
  it('rewrites its file over the old one, and sees the tests fail first when the PRD records the change', () => {
    const plan = make(
      aprState,
      aprWith({ title: { en: 'Loading Example 2', id: 'Muat Contoh 2' } }),
    )
    expect(plan.edited).toEqual(['apr.loadingExample'])
    expect(plan.created).toEqual([])
    const write = only(plan, 'create').find(
      (step) => step.file === 'src/modules/apr/loadingExample.screen.ts',
    )
    expect(write?.overwrite).toBe(true)
    expect(plan.steps.some((step) => step.expectFail === true)).toBe(true)
    expect(
      only(plan, 'expect').some(
        (step) => step.file === 'src/modules/apr/loadingExample.screen.ts' && step.exists === true,
      ),
    ).toBe(true)
  })

  it('has no red step for a change that the PRD does not record, because the test could not fail', () => {
    const plan = make(aprState, aprWith({ visibleWhen: [{ user: 'whCode', equals: 'A02' }] }))
    expect(plan.edited).toEqual(['apr.loadingExample'])
    expect(plan.steps.some((step) => step.expectFail === true)).toBe(false)
    expect(only(plan, 'commit').map((step) => step.id)).toEqual(['feat', 'record'])
  })
})

describe('buildPlan: a screen, and a category, that are deleted', () => {
  it('deletes the file of a screen, and writes its category again without it', () => {
    const plan = make(aprState, aprWithoutTwo)
    expect(plan.removed).toEqual(['apr.loadingTwo'])
    const remove = only(plan, 'remove')
    expect(files(remove.map((step) => ({ file: (step.files as string[])[0] })))).toEqual([
      'src/modules/apr/loadingTwo.screen.ts',
    ])
    expect(plan.steps.some((step) => step.expectFail === true)).toBe(false)
    const menu = only(plan, 'create').find((step) => step.file === GENERATED_FILE)
    expect(String(menu?.content)).not.toContain('loadingTwo')
  })

  it('deletes everything of a category that is gone, and the menu is written without it', () => {
    const plan = make(aprState, [])
    expect(plan.removed).toEqual(['apr.loadingExample', 'apr.loadingTwo'])
    const all = only(plan, 'remove').flatMap((step) => step.files as string[])
    expect(all).toContain('src/modules/apr/loadingExample.screen.ts')
    expect(all).toContain('src/modules/apr/prdExpectations.ts')
    expect(all).toContain('src/modules/apr/aprScreens.test.ts')
    const menu = only(plan, 'create').find((step) => step.file === GENERATED_FILE)
    expect(String(menu?.content)).toContain('GENERATED_CATEGORIES: readonly MenuNode[] = []')
  })
})

describe('buildPlan: a change of the menu only', () => {
  it('writes the file of the menu and nothing else when only a group is renamed', () => {
    const renamed: BuilderState = [
      {
        id: 'apr',
        title: { en: 'APR', id: 'APR' },
        children: [
          { kind: 'screen', spec: aprLoadingExample },
          {
            kind: 'group',
            id: 'more',
            title: { en: 'Other', id: 'Lain' },
            children: [{ kind: 'screen', spec: aprLoadingTwo }],
          },
        ],
      },
    ]
    const plan = make(aprState, renamed)
    expect(plan.created).toEqual([])
    expect(plan.edited).toEqual([])
    expect(plan.removed).toEqual([])
    expect(only(plan, 'create').map((step) => step.file)).toEqual([GENERATED_FILE])
    expect(only(plan, 'commit').map((step) => step.id)).toEqual(['feat', 'record'])
  })
})

describe('buildPlan: what it refuses', () => {
  it('has nothing to do when the draft is what is on the disk', () => {
    expect(() => make(aprState, aprState)).toThrow()
  })

  it('does not take a unit that is not a number, or a title that the shell could read as something else', () => {
    expect(() => make([], aprState, 'eleven')).toThrow()
    expect(() => make([], aprState, '11.2', 'APR $(rm -rf x)')).toThrow()
    expect(() => make([], aprState, '11.2', 'ab')).toThrow()
    expect(() => make([], aprState, '11.2', 'two\nlines')).toThrow()
  })

  it('takes a unit with a letter', () => {
    expect(make([], aprState, '11.2a').fileName).toContain('phase11.2a-')
  })
})
