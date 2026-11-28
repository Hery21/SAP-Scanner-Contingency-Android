import { buildPlan, type BuiltPlan, type PlanRequest } from './emitPlan'
import { hasErrors, validateState, type Problem, type Surroundings } from './validate'

// A draft that is ready to be applied, or what stops it: the problems of the check (errors stop it, warnings do not), or the words of the plan maker (a unit that
// is not a number, nothing to do).
export type PlanAttempt =
  | {
      readonly ok: true
      readonly plan: BuiltPlan
      readonly name: string
      readonly warnings: readonly Problem[]
    }
  | { readonly ok: false; readonly problems: readonly Problem[]; readonly error: string | null }

// The server takes a plan file with this name only (tools/menu-builder/validatePlan.mjs). The plan maker makes the name from the title and keeps 40 characters of it, so
// a title with no letter or digit, or one that is cut at a dash, gives a name that the server would refuse: that is said here, before anything is sent.
const SERVER_FILE_NAME = /^phase\d+(\.\d+[a-z]?)?-menu-[a-z0-9]+(-[a-z0-9]+)*\.plan\.mjs$/

export function planFor(request: PlanRequest, around: Surroundings): PlanAttempt {
  const problems = validateState(request.after, around)
  if (hasErrors(problems)) return { ok: false, problems, error: null }
  try {
    const plan = buildPlan(request)
    if (!SERVER_FILE_NAME.test(plan.fileName)) {
      return {
        ok: false,
        problems,
        error:
          'The title gives the file name ' +
          plan.fileName +
          ', which the server does not take. Use a title with a letter or a digit, and change it if its first 40 characters end at a dash.',
      }
    }
    return {
      ok: true,
      plan,
      name: 'Phase ' + request.unit + ': ' + request.title,
      warnings: problems,
    }
  } catch (error) {
    return { ok: false, problems, error: error instanceof Error ? error.message : String(error) }
  }
}

// What is sent to the server (tools/menu-builder): the steps as plain data. A regular expression becomes {}: the server puts its own in the branch check.
export type ApplyBody = {
  readonly fileName: string
  readonly name: string
  readonly steps: readonly Record<string, unknown>[]
  readonly dryRun?: boolean
}
export function bodyOf(plan: BuiltPlan, name: string, dryRun?: boolean): ApplyBody {
  const steps = JSON.parse(JSON.stringify(plan.steps)) as Record<string, unknown>[]
  return dryRun === undefined
    ? { fileName: plan.fileName, name, steps }
    : { fileName: plan.fileName, name, steps, dryRun }
}
