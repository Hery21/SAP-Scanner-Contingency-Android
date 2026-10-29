/**
 * Repairs the Phase 0.6 plan itself.
 *
 * Run from the repository root:
 *   node .phase-runner/fixes/fix-phase0.6-plan.mjs
 */

import fs from 'node:fs'
import path from 'node:path'

const target = path.resolve(
  '.phase-runner/plans/phase0.6-dependency-security-baseline.plan.mjs',
)

if (!fs.existsSync(target)) {
  throw new Error(`Plan file not found: ${target}`)
}

const source = fs.readFileSync(target, 'utf8')
const title = "title: 'PLAN.md: add the dependency security checkpoint'"
const titleAt = source.indexOf(title)

if (titleAt < 0) {
  throw new Error('Could not find the PLAN.md checkpoint step in the Phase 0.6 plan')
}

const stepStart = source.lastIndexOf('    {', titleAt)
const nextStep = source.indexOf('\n    {', titleAt + title.length)

if (stepStart < 0 || nextStep < 0) {
  throw new Error('Could not determine the checkpoint step boundaries')
}

const replacement = `    {
      type: 'progress',
      title: 'PLAN.md: add the dependency security checkpoint',
      file: PLAN,
      before: '#### Phase 1 — Login',
      entry: \`
        ##### 0.6 — Dependency security baseline — done

        - Applied only compatible npm remediation without --force.
        - Kept Expo SDK 57 and Expo Router 57 aligned.
        - Documented transitive findings that require incompatible SDK changes.
      \`,
    },`

const updated = source.slice(0, stepStart) + replacement + source.slice(nextStep)
fs.writeFileSync(target, updated, 'utf8')

console.log(`Fixed: ${path.relative(process.cwd(), target)}`)
console.log('Changed the fragile heading regex into a progress insertion before Phase 1.')
