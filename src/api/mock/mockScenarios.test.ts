/// <reference types="node" />
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { NOW_FOR_TESTS, repliesFor } from './mockTestSupport'
import { MOCK_SCENARIOS, findScenario } from './mockScenarios'

const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8')
const serverText = read('tools/mock-api/scenarios.mjs')
const found = (pattern: RegExp) =>
  Array.from(serverText.matchAll(pattern), (match) => match[1] ?? '').sort()

describe('the scenarios of the mock in the app', () => {
  it('have user names that are lower case and used once', () => {
    const names = MOCK_SCENARIOS.map((scenario) => scenario.userName)
    expect(names.every((name) => name === name.toLowerCase() && name !== '')).toBe(true)
    expect(new Set(names).size).toBe(names.length)
  })
  it('have the same user names as the mock server of unit 1.2, which is the table that they copy', () => {
    expect(MOCK_SCENARIOS.map((scenario) => scenario.userName).sort()).toEqual(
      found(/userName: '(\w+)'/g),
    )
  })
  it('use the same contract examples as the mock server', () => {
    const used = MOCK_SCENARIOS.flatMap((scenario) =>
      scenario.outcome === 'problem' ? [scenario.example] : [],
    )
    expect(used.sort()).toEqual(found(/example: '(\w+)'/g))
  })
  it('find a scenario by its user name in any letter case, and nothing for another name', () => {
    expect(findScenario('operator')?.userName).toBe('operator')
    expect(findScenario('OPERATOR')?.userName).toBe('operator')
    expect(findScenario('Admin')?.userName).toBe('admin')
    expect(findScenario('nobody')).toBeUndefined()
    expect(findScenario('')).toBeUndefined()
  })
  it('can all be answered from the contract examples that exist now, so that a changed contract fails here and not in the app', () => {
    for (const scenario of MOCK_SCENARIOS) {
      const reply = repliesFor(scenario.userName, NOW_FOR_TESTS)
      expect(typeof reply.status).toBe('number')
      expect(reply.delayMs >= 0).toBe(true)
    }
  })
})

describe('the README of the mock in the app', () => {
  const readme = read('src/api/README.md')
  it('says how to choose the mode', () => {
    expect(readme).toContain('EXPO_PUBLIC_API_MODE')
    expect(readme).toContain('npx expo start --clear')
  })
  it.each(MOCK_SCENARIOS.map((scenario) => scenario.userName))('names the user name %s', (name) => {
    expect(readme).toContain(name)
  })
  it('is pointed to by the README of the mock server', () => {
    expect(read('tools/mock-api/README.md')).toContain('src/api/README.md')
  })
})
