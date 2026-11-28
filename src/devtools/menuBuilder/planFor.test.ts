import { aprLoadingExample, aprLoadingTwo, aprState } from './menuBuilder.fixtures'
import type { BuilderState } from './model'
import { bodyOf, planFor } from './planFor'
import type { Surroundings } from './validate'

const AROUND: Surroundings = {
  handwrittenScreenIds: ['pulp.loadingIwi'],
  handwrittenCategoryIds: ['pulp'],
  iconNames: ['pulp', 'apr'],
}
const request = (
  after: BuilderState,
  before: BuilderState = [],
  unit = '11.5',
  title = 'APR screens',
) => ({
  unit,
  title,
  before,
  after,
})
const first = aprState[0]
if (first === undefined) throw new Error('the fixture has a category')

describe('planFor: a draft that is ready', () => {
  const attempt = planFor(request(aprState), AROUND)

  it('gives the plan of the menu builder, and the name that the progress file will use', () => {
    expect(attempt.ok).toBe(true)
    if (!attempt.ok) return
    expect(attempt.plan.fileName).toBe('phase11.5-menu-apr-screens.plan.mjs')
    expect(attempt.plan.created).toEqual(['apr.loadingExample', 'apr.loadingTwo'])
    expect(attempt.name).toBe('Phase 11.5: APR screens')
  })

  it('has no warning when the draft has none', () => {
    expect(attempt.ok && attempt.warnings).toEqual([])
  })

  it('gives the warnings of the check, and still gives the plan', () => {
    const noIcon: BuilderState = [
      {
        ...first,
        id: 'apr2',
        children: [{ kind: 'screen', spec: { ...aprLoadingTwo, id: 'apr2.two' } }],
      },
    ]
    const warned = planFor(request(noIcon), AROUND)
    expect(warned.ok).toBe(true)
    expect(warned.ok ? warned.warnings.map((problem) => problem.level) : []).toEqual(['warning'])
  })

  it('gives the plan of a change, from the draft that was read to the draft that was edited', () => {
    const changed: BuilderState = [
      {
        ...first,
        children: [
          { kind: 'screen', spec: { ...aprLoadingExample, title: { en: 'Renamed', id: 'Ganti' } } },
          ...first.children.slice(1),
        ],
      },
    ]
    const changedAttempt = planFor(request(changed, aprState, '11.6', 'Rename a screen'), AROUND)
    expect(changedAttempt.ok && changedAttempt.plan.edited).toEqual(['apr.loadingExample'])
  })
})

describe('planFor: what stops a draft', () => {
  it('stops at an error of the check, gives the problems, and makes no plan', () => {
    const broken: BuilderState = [
      {
        ...first,
        children: [
          {
            kind: 'screen',
            spec: { ...aprLoadingExample, title: { en: 'Loading Example', id: '' } },
          },
        ],
      },
    ]
    const attempt = planFor(request(broken), AROUND)
    expect(attempt.ok).toBe(false)
    if (attempt.ok) return
    expect(attempt.error).toBeNull()
    expect(
      attempt.problems.some(
        (problem) => problem.level === 'error' && problem.message.includes('no id text'),
      ),
    ).toBe(true)
  })

  it('stops a screen with the id of one that is written by hand', () => {
    const clash: BuilderState = [
      {
        ...first,
        children: [{ kind: 'screen', spec: { ...aprLoadingExample, id: 'pulp.loadingIwi' } }],
      },
    ]
    const attempt = planFor(request(clash), AROUND)
    expect(attempt.ok).toBe(false)
  })

  it('says that there is nothing to do when the draft is what is on the disk', () => {
    const attempt = planFor(request(aprState, aprState), AROUND)
    expect(attempt.ok).toBe(false)
    expect(attempt.ok ? '' : attempt.error).toContain('nothing to do')
    expect(attempt.ok ? [] : attempt.problems).toEqual([])
  })

  it('says that a title gives a file name that the server would refuse, before anything is sent', () => {
    const noLetter = planFor(request(aprState, [], '11.5', '...'), AROUND)
    expect(noLetter.ok).toBe(false)
    expect(noLetter.ok ? '' : noLetter.error).toContain('phase11.5-menu-.plan.mjs')
    // Forty characters of this title end at a dash, so the name would end with one too.
    const cutAtDash = planFor(request(aprState, [], '11.5', 'a'.repeat(39) + ' b'), AROUND)
    expect(cutAtDash.ok).toBe(false)
    expect(cutAtDash.ok ? '' : cutAtDash.error).toContain('does not take')
    const fine = planFor(request(aprState, [], '11.5', 'a'.repeat(38) + ' b'), AROUND)
    expect(fine.ok).toBe(true)
  })

  it('says what is wrong with the number of the unit and with the title, and keeps the warnings', () => {
    const unit = planFor(request(aprState, [], 'eleven'), AROUND)
    expect(unit.ok ? '' : unit.error).toContain('The unit must be a number')
    const title = planFor(request(aprState, [], '11.5', 'ab'), AROUND)
    expect(title.ok ? '' : title.error).toContain('The title is 3 to 90 characters')
  })
})

describe('bodyOf: what is sent to the server', () => {
  const attempt = planFor(request(aprState), AROUND)
  if (!attempt.ok) throw new Error('the draft is ready')

  it('has the file name, the name and the steps of the plan', () => {
    const body = bodyOf(attempt.plan, attempt.name)
    expect(body.fileName).toBe(attempt.plan.fileName)
    expect(body.name).toBe('Phase 11.5: APR screens')
    expect(body.steps).toHaveLength(attempt.plan.steps.length)
    expect(body.steps.map((step) => step.type)).toEqual(attempt.plan.steps.map((step) => step.type))
  })

  it('has no dry run unless it is asked for, and has it when it is', () => {
    expect('dryRun' in bodyOf(attempt.plan, attempt.name)).toBe(false)
    expect(bodyOf(attempt.plan, attempt.name, true).dryRun).toBe(true)
    expect(bodyOf(attempt.plan, attempt.name, false).dryRun).toBe(false)
  })

  it('is plain data: it comes back the same from JSON, and the regular expression of the branch check is not in it', () => {
    const body = bodyOf(attempt.plan, attempt.name, true)
    expect(JSON.parse(JSON.stringify(body))).toEqual(body)
    const branch = body.steps.find((step) => step.cmd === 'git branch --show-current')
    expect(branch?.failOn instanceof RegExp).toBe(false)
  })

  it('does not share the steps of the plan: a change to the body does not reach the plan', () => {
    const body = bodyOf(attempt.plan, attempt.name)
    const copy = JSON.stringify(attempt.plan.steps)
    const note = body.steps[0]
    if (note !== undefined) note.text = 'changed'
    expect(JSON.stringify(attempt.plan.steps)).toBe(copy)
  })
})
