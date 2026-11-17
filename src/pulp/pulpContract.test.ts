/// <reference types="node" />
import { existsSync, readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import signInExamples from '../../api/components/examples/auth.sign-in.json'
import { PULP_PATHS } from '../api/mock/pulpMock'
import { SCREENS } from '../modules/registry'
import type { CheckId, FieldDef, Lookup } from '../spec/types'
import { CHECK_PATHS, SPECIAL_GRADES_PATH } from './pulpClient'

// The contract (api/) and the app have to say the same thing. The contract is checked by Redocly (npm run api:lint); this file checks what Redocly cannot: that
// the contract matches the screens of src/modules and the paths of the client.
const read = (file: string) => readFileSync(resolve(process.cwd(), file), 'utf8')
const schema = (name: string) => read('api/components/schemas/' + name + '.yaml')
const openapi = read('api/openapi.yaml')

// The keys that a schema file lists under "properties:", in order. A schema file has it at the top.
function propertyKeys(text: string): string[] {
  const lines = text.split('\n')
  const start = lines.findIndex((line) => line === 'properties:')
  if (start < 0) return []
  const keys: string[] = []
  for (const line of lines.slice(start + 1)) {
    if (/^\S/.test(line)) break
    const found = /^ {2}([A-Za-z][A-Za-z0-9]*):\s*$/.exec(line)
    if (found?.[1] !== undefined) keys.push(found[1])
  }
  return keys
}
// The items of a list at the top of a schema file ("required:").
function listUnder(text: string, key: string): string[] {
  const lines = text.split('\n')
  const start = lines.findIndex((line) => line === key + ':')
  if (start < 0) return []
  const items: string[] = []
  for (const line of lines.slice(start + 1)) {
    const found = /^ {2}- (.+)$/.exec(line)
    if (found?.[1] === undefined) break
    items.push(found[1].replace(/^'(.*)'$/, '$1'))
  }
  return items
}
// The enum of one property of a schema file.
function enumOf(text: string, property: string): string[] {
  const lines = text.split('\n')
  const start = lines.findIndex((line) => line === '  ' + property + ':')
  if (start < 0) return []
  const items: string[] = []
  let inEnum = false
  for (const line of lines.slice(start + 1)) {
    if (/^ {2}\S/.test(line)) break
    if (/^ {4}enum:\s*$/.test(line)) inEnum = true
    else if (inEnum) {
      const found = /^ {6}- (.+)$/.exec(line)
      if (found?.[1] === undefined) break
      items.push(found[1].replace(/^'(.*)'$/, '$1'))
    }
  }
  return items
}

const HEADER_SCHEMA: Record<number, string> = {
  1: 'LoadingHeaderIwi',
  2: 'LoadingHeaderLcrBreakbulk',
  3: 'LoadingHeaderLcrContainer',
}
const CHECK_SCHEMA: Record<CheckId, string> = {
  material: 'MaterialCheckRequest',
  batch: 'BatchCheckRequest',
  iwi: 'IwiCheckRequest',
  materialInIwi: 'MaterialInIwiCheckRequest',
  batchesByIwi: 'IwiBatchesRequest',
}

type Use = { lookup: Lookup; own: string | null; where: string }
function usesOf(): Use[] {
  return SCREENS.flatMap((screen) => {
    const found: Use[] = screen.fields.flatMap((field: FieldDef) =>
      field.lookup === undefined
        ? []
        : [{ lookup: field.lookup, own: field.id, where: screen.id + ' ' + field.id }],
    )
    if (screen.scanList.mode === 'scan') {
      const input = screen.scanList.input
      found.push({ lookup: input.lookup, own: input.id, where: screen.id + ' ' + input.id })
    } else {
      found.push({ lookup: screen.scanList.load, own: null, where: screen.id + ' load' })
    }
    return found
  })
}
const pathFile = (path: string): string | undefined => {
  const found = new RegExp(
    '^ {2}' + path.replace(/[/.-]/g, '\\$&') + ':\\n {4}\\$ref: \\./paths/(.+)$',
    'm',
  ).exec(openapi)
  return found?.[1]
}

describe('the paths of the contract and of the app', () => {
  const all: [string, string][] = [
    ...(Object.entries(CHECK_PATHS) as [string, string][]),
    ['special grades', SPECIAL_GRADES_PATH],
    ...SCREENS.map((screen): [string, string] => [screen.id + ' post', screen.post.path]),
  ]
  it.each(all)('%s: %s is a path of the contract, with a file of its own', (_what, path) => {
    const file = pathFile(path)
    expect(file).toBeDefined()
    expect(existsSync(resolve(process.cwd(), 'api/paths/' + file))).toBe(true)
  })
  it('has a file for the path that begins with the tag of the path: Pulp, or Master', () => {
    for (const path of Object.values(CHECK_PATHS)) expect(pathFile(path)).toMatch(/^pulp\./)
    expect(pathFile(SPECIAL_GRADES_PATH)).toMatch(/^master\./)
  })
  it('has the same paths in the client and in the mock, so that the mock answers what the client asks', () => {
    expect(new Set(Object.values(PULP_PATHS))).toEqual(
      new Set([
        ...Object.values(CHECK_PATHS),
        SPECIAL_GRADES_PATH,
        ...SCREENS.map((screen) => screen.post.path),
      ]),
    )
  })
  it('has each check as a POST that needs the token, and the special grades as a GET that needs it', () => {
    for (const path of Object.values(CHECK_PATHS)) {
      const text = read('api/paths/' + pathFile(path))
      expect(text).toMatch(/^post:$/m)
      expect(text).toContain('  security:\n    - bearerAuth: []')
    }
    const grades = read('api/paths/' + pathFile(SPECIAL_GRADES_PATH))
    expect(grades).toMatch(/^get:$/m)
    expect(grades).toContain('  security:\n    - bearerAuth: []')
  })
  it('has the posting as a POST that needs the token and the idempotency key', () => {
    const text = read('api/paths/' + pathFile(SCREENS[0]?.post.path ?? ''))
    expect(text).toMatch(/^post:$/m)
    expect(text).toContain('  security:\n    - bearerAuth: []')
    expect(text).toContain('name: Idempotency-Key')
    expect(text).toMatch(/in: header\n\s+required: true/)
  })
  it('has the responses that the client reads: 409 for the posting, and 200 and 201', () => {
    const text = read('api/paths/' + pathFile(SCREENS[0]?.post.path ?? ''))
    for (const code of ["'200'", "'201'", "'409'"]) expect(text).toContain('    ' + code + ':')
    expect(text).toContain('BATCH_CONFLICT')
    expect(text).toContain('IDEMPOTENCY_KEY_REUSED')
  })
})

describe('the header of a posting and the screen that it is for', () => {
  it.each(SCREENS.map((screen) => [screen.id, screen] as const))(
    '%s has a header with the fields of its form, no more and no less',
    (_id, screen) => {
      const text = schema(HEADER_SCHEMA[screen.post.loadingType] ?? 'missing')
      const ids = screen.fields.map((field) => field.id)
      expect(propertyKeys(text)).toEqual(ids)
      expect(listUnder(text, 'required')).toEqual(ids)
      expect(text).toContain('additionalProperties: false')
    },
  )
  it('has a header for every loading type of the screens, and a member of the request for each', () => {
    const request = schema('LoadingRequest')
    for (const screen of SCREENS) {
      expect(HEADER_SCHEMA[screen.post.loadingType]).toBeDefined()
      expect(request).toContain('const: ' + screen.post.loadingType)
      expect(request).toContain('./' + HEADER_SCHEMA[screen.post.loadingType] + '.yaml')
    }
    expect((request.match(/const: \d/g) ?? []).length).toBe(SCREENS.length)
  })
  it.each(SCREENS.map((screen) => [screen.id, screen] as const))(
    '%s has the choices of its dropdowns, in the order of the screen',
    (_id, screen) => {
      const text = schema(HEADER_SCHEMA[screen.post.loadingType] ?? 'missing')
      for (const field of screen.fields) {
        if (field.kind === 'select' && field.options.from === 'static') {
          expect({ field: field.id, choices: enumOf(text, field.id) }).toEqual({
            field: field.id,
            choices: field.options.options.map((option) => option.value),
          })
        } else {
          expect(enumOf(text, field.id)).toEqual([])
        }
      }
    },
  )
  it('has the pattern of the Quantity field, where a screen has one', () => {
    for (const screen of SCREENS) {
      const text = schema(HEADER_SCHEMA[screen.post.loadingType] ?? 'missing')
      for (const field of screen.fields) {
        if (field.kind === 'text' && field.pattern !== undefined) {
          expect(text).toContain("pattern: '" + field.pattern + "'")
        }
      }
    }
  })
  it('says that every value is text, so that a typed number keeps its leading zeros', () => {
    for (const type of [1, 2, 3]) {
      const text = schema(HEADER_SCHEMA[type] ?? 'missing')
      const keys = propertyKeys(text)
      expect((text.match(/^ {4}type: string$/gm) ?? []).length).toBe(keys.length)
    }
  })
})

describe('the request of a check and the lookup that asks it', () => {
  const uses = usesOf()
  it('has lookups to look at', () => {
    expect(uses.length).toBe(7)
  })
  it.each(uses.map((use) => [use.where, use] as const))(
    '%s: the request has the params of the lookup and the value that is checked',
    (_where, use) => {
      const text = schema(CHECK_SCHEMA[use.lookup.check])
      const keys = use.own === null ? [...use.lookup.params] : [...use.lookup.params, use.own]
      expect(propertyKeys(text)).toEqual(keys)
      expect(listUnder(text, 'required')).toEqual(keys)
      expect(text).toContain('additionalProperties: false')
    },
  )
  it('has a request schema for every check, each used by the path of its check', () => {
    for (const [check, name] of Object.entries(CHECK_SCHEMA)) {
      const path = CHECK_PATHS[check as CheckId]
      expect(read('api/paths/' + pathFile(path))).toContain('schemas/' + name + '.yaml')
    }
  })
  it('has the message of the app next to each check in the description of its path, so that the backend knows what the app says', () => {
    for (const use of uses) {
      if (use.own === null) continue
      const text = read('api/paths/' + pathFile(CHECK_PATHS[use.lookup.check]))
      expect(text).toContain('"' + use.lookup.notFound.en + '"')
    }
  })
})

describe('the sign-in answer and the profile of the user', () => {
  const user = schema('SessionUser')
  it('lists the three members of the profile, and requires them', () => {
    expect(propertyKeys(user)).toEqual(expect.arrayContaining(['whCode', 'whLoc', 'loading']))
    expect(listUnder(user, 'required')).toEqual(
      expect.arrayContaining(['whCode', 'whLoc', 'loading']),
    )
  })
  it('makes the loading flag a boolean, because the conventions of the contract ask for a flag to be true or false', () => {
    expect(user).toMatch(/^ {2}loading:\n {4}type: boolean$/m)
    expect(read('api/README.md')).toContain('Flags are `true` or `false`')
  })
  it('makes the warehouse code and the location text', () => {
    expect(user).toMatch(/^ {2}whCode:\n {4}type: string$/m)
    expect(user).toMatch(/^ {2}whLoc:\n {4}type: string$/m)
  })
  it('has the profile in the example that the mock and the tests use', () => {
    const value = signInExamples.success.value.user as unknown as Record<string, unknown>
    expect(typeof value.whCode).toBe('string')
    expect(typeof value.whLoc).toBe('string')
    expect(typeof value.loading).toBe('boolean')
  })
})

describe('the version of the contract', () => {
  const version = /^ {2}version: (\S+)$/m.exec(openapi)?.[1]
  it('is 0.2.0 or later, because the sign-in answer and the paths changed', () => {
    expect(version).toBeDefined()
    expect(Number((version ?? '0.0.0').split('.')[1])).toBeGreaterThanOrEqual(2)
  })
  it('is the newest entry of the changelog', () => {
    const newest = /^## \[(\S+)\]/m.exec(read('api/CHANGELOG.md'))?.[1]
    expect(newest).toBe(version)
  })
  it('is the one that the README says', () => {
    expect(read('api/README.md')).toContain('Status: draft ' + version)
  })
  it('declares the tags that the new operations use, each with a description', () => {
    for (const tag of ['Master', 'Pulp'])
      expect(openapi).toMatch(new RegExp('- name: ' + tag + '\\n    description: \\S'))
  })
  it('registers every schema file, which the contract convention asks for', () => {
    for (const name of [
      ...Object.values(HEADER_SCHEMA),
      ...Object.values(CHECK_SCHEMA),
      'LoadingRequest',
      'LoadingPosted',
      'BatchConflictProblem',
      'ValidationResult',
      'SpecialGradeList',
      'IwiBatchList',
    ]) {
      expect(openapi).toContain(
        '    ' + name + ':\n      $ref: ./components/schemas/' + name + '.yaml',
      )
    }
  })
})
