/**
 * Repairs Phase 0.6 so npm audit fix may exit 1 when unfixable findings remain.
 * The later shell-quote assertion remains the required remediation gate.
 *
 * Run from repository root:
 *   node .phase-runner/fixes/fix-phase0.6-audit-exit.mjs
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
const title = "title: 'apply compatible non-breaking npm audit remediation'"
const titleAt = source.indexOf(title)

if (titleAt < 0) {
  throw new Error('Could not find the npm audit fix step')
}

const stepStart = source.lastIndexOf('    {', titleAt)
const stepEnd = source.indexOf('\n    },', titleAt)

if (stepStart < 0 || stepEnd < 0) {
  throw new Error('Could not determine the npm audit fix step boundaries')
}

const existingStep = source.slice(stepStart, stepEnd + '\n    },'.length)

if (existingStep.includes('optional: true')) {
  console.log('No change needed: npm audit fix is already optional')
  process.exit(0)
}

const patchedStep = existingStep.replace(
  "      cmd: 'npm audit fix',\n",
  "      cmd: 'npm audit fix',\n      optional: true,\n",
)

if (patchedStep === existingStep) {
  throw new Error('Found the step but could not patch its command')
}

const updated = source.slice(0, stepStart) + patchedStep + source.slice(stepEnd + '\n    },'.length)
fs.writeFileSync(target, updated, 'utf8')

console.log(`Fixed: ${path.relative(process.cwd(), target)}`)
console.log('npm audit fix may now exit 1 when incompatible findings remain.')
console.log('The later shell-quote assertion still fails the phase unless the critical finding is cleared.')
