/// <reference types="node" />
import { runInNewContext } from 'node:vm'
import { ModuleKind, ScriptTarget, transpileModule } from 'typescript'
import { loadingIwi } from '../../modules/pulp/loadingIwi.screen'
import { loadingLcrBreakbulk } from '../../modules/pulp/loadingLcrBreakbulk.screen'
import { loadingLcrContainer } from '../../modules/pulp/loadingLcrContainer.screen'
import * as fields from '../../spec/fields'
import type { ScreenSpec } from '../../spec/types'
import {
  PRD_UNCHECKED_MARK,
  emitCategoryTestFile,
  emitGeneratedFile,
  emitPrdFile,
  emitScreenFile,
} from './emit'
import { aprLoadingExample, aprLoadingTwo, aprState } from './menuBuilder.fixtures'
import { compareToPrd } from '../../modules/pulp/prdExpectations'

type Loaded = Record<string, unknown>
type Entry = Parameters<typeof compareToPrd>[1]

// Runs a file that the builder wrote, as the app would: the text is turned into JavaScript, and what it imports is given from a table.
function load(source: string, files: Record<string, unknown>): Loaded {
  const js = transpileModule(source, {
    compilerOptions: { module: ModuleKind.CommonJS, target: ScriptTarget.ES2020 },
  }).outputText
  const module = { exports: {} as Loaded }
  const needs = (path: string): unknown => {
    if (!(path in files))
      throw new Error('the file imports ' + path + ', which the test does not know')
    return files[path]
  }
  runInNewContext(js, { module, exports: module.exports, require: needs })
  return module.exports
}

const FIELD_LIBRARY = { '../../spec/fields': fields }

const ROUND_TRIP: [string, ScreenSpec][] = [
  ['loadingIwi', loadingIwi],
  ['loadingLcrBreakbulk', loadingLcrBreakbulk],
  ['loadingLcrContainer', loadingLcrContainer],
  ['aprLoadingExample', aprLoadingExample],
  ['aprLoadingTwo', aprLoadingTwo],
]

describe('emitScreenFile: a screen that is written out is the same screen when it is read again', () => {
  for (const [name, spec] of ROUND_TRIP) {
    it(name, () => {
      const loaded = load(emitScreenFile(spec), FIELD_LIBRARY)
      const values = Object.values(loaded)
      expect(values).toHaveLength(1)
      expect(values[0]).toEqual(spec)
    })
  }
})

describe('emitScreenFile: how the file reads', () => {
  it('uses the field library for a field that is in it, a spread for one that is a little different, and writes out the rest', () => {
    const source = emitScreenFile(aprLoadingExample)
    expect(source).toContain('F.whCode,')
    expect(source).toContain("{ ...F.sloc, default: '7201' }")
    expect(source).toContain("id: 'shift'")
    expect(source).toContain('lookup: lookup.batch')
    expect(source).toContain("import { F, lookup } from '../../spec/fields'")
  })

  it('imports only what it uses', () => {
    expect(emitScreenFile(aprLoadingTwo)).toContain("import { F } from '../../spec/fields'")
    expect(emitScreenFile(aprLoadingTwo)).not.toContain('lookup }')
  })

  it('names the constant after the category and the name, and says that the builder wrote it', () => {
    const source = emitScreenFile(aprLoadingExample)
    expect(source).toContain('export const aprLoadingExample: ScreenSpec = {')
    expect(source).toContain('Written by the menu builder')
  })

  it('writes the texts of both languages with English first, and keeps {docId}', () => {
    const source = emitScreenFile(aprLoadingExample)
    expect(source).toContain("title: { en: 'Loading Example', id: 'Muat Contoh' }")
    expect(source).toContain('{docId}')
  })

  it('escapes a quote in a text, so that the file still reads', () => {
    const source = emitScreenFile(aprLoadingExample)
    expect(source).toContain("Operator\\'s shift")
  })
})

describe('emitGeneratedFile', () => {
  const screens = {
    '../apr/loadingExample.screen': { aprLoadingExample },
    '../apr/loadingTwo.screen': { aprLoadingTwo },
  }

  it('is a file that lists the screens, and the categories with their groups and screens, as the menu wants them', () => {
    const loaded = load(emitGeneratedFile(aprState), screens)
    expect(loaded.GENERATED_SCREENS).toEqual([aprLoadingExample, aprLoadingTwo])
    expect(loaded.GENERATED_CATEGORIES).toEqual([
      {
        id: 'apr',
        title: { en: 'APR', id: 'APR' },
        children: [
          {
            id: 'loadingExample',
            title: aprLoadingExample.title,
            visibleWhen: aprLoadingExample.visibleWhen,
            screen: 'apr.loadingExample',
          },
          {
            id: 'more',
            title: { en: 'More', id: 'Lainnya' },
            children: [{ id: 'loadingTwo', title: aprLoadingTwo.title, screen: 'apr.loadingTwo' }],
          },
        ],
      },
    ])
  })

  it('has no screens and no categories when the builder made nothing', () => {
    const loaded = load(emitGeneratedFile([]), {})
    expect(loaded.GENERATED_SCREENS).toEqual([])
    expect(loaded.GENERATED_CATEGORIES).toEqual([])
  })

  it('says that nobody edits it by hand', () => {
    expect(emitGeneratedFile(aprState)).toContain('Do not edit it by hand')
  })
})

describe('emitPrdFile and emitCategoryTestFile', () => {
  const category = aprState[0]
  if (category === undefined) throw new Error('the fixture has a category')

  it('writes one entry for each screen, with the mark that says that it was not copied from the PRD', () => {
    const source = emitPrdFile(category)
    expect(source).toContain(PRD_UNCHECKED_MARK)
    const loaded = load(source, {})
    const entries = loaded.PRD_APR as { id: string }[]
    expect(entries.map((entry) => entry.id)).toEqual(['apr.loadingExample', 'apr.loadingTwo'])
  })

  it('writes entries that a spec agrees with, because they come from the same draft', () => {
    const loaded = load(emitPrdFile(category), {})
    const [first, second] = loaded.PRD_APR as [Entry, Entry]
    expect(compareToPrd(aprLoadingExample, first)).toEqual([])
    expect(compareToPrd(aprLoadingTwo, second)).toEqual([])
  })

  it('writes entries that find a spec that is changed afterwards', () => {
    const loaded = load(emitPrdFile(category), {})
    const [first] = loaded.PRD_APR as [Entry, Entry]
    const changed = { ...aprLoadingExample, title: { en: 'Something else', id: 'Lainnya' } }
    expect(compareToPrd(changed, first)).toHaveLength(1)
  })

  it('names the constant of the PRD after the category, with a break at each capital', () => {
    const named = { ...category, id: 'aprSmg' }
    expect(emitPrdFile(named)).toContain('export const PRD_APR_SMG:')
  })

  it('writes a test that imports each screen of the category and compares it with the PRD', () => {
    const source = emitCategoryTestFile(category)
    expect(source).toContain("import { aprLoadingExample } from './loadingExample.screen'")
    expect(source).toContain("import { aprLoadingTwo } from './loadingTwo.screen'")
    expect(source).toContain('compareToPrd(spec, entry)')
  })
})

describe('what every file has in common', () => {
  const category = aprState[0]
  const texts = [
    emitScreenFile(aprLoadingExample),
    emitScreenFile(aprLoadingTwo),
    emitGeneratedFile(aprState),
    category === undefined ? '' : emitPrdFile(category),
    category === undefined ? '' : emitCategoryTestFile(category),
  ]

  it('has no two opening braces in a row, which the phase-runner reads as a placeholder', () => {
    for (const text of texts) expect(text.includes('{' + '{')).toBe(false)
  })

  it('ends with one line break, and has no tab', () => {
    for (const text of texts) {
      expect(text.endsWith('\n')).toBe(true)
      expect(text.endsWith('\n\n')).toBe(false)
      expect(text.includes('\t')).toBe(false)
    }
  })
})
