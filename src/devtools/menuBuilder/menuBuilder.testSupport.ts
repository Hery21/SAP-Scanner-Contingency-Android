/// <reference types="node" />
import { runInNewContext } from 'node:vm'
import { ModuleKind, ScriptTarget, transpileModule } from 'typescript'

// Helper of the tests of the menu builder only. Nothing in the app imports this file.
export type Loaded = Record<string, unknown>

// Runs a file that the builder wrote, as the app would: the text is turned into JavaScript, and what it imports is given from a table of files.
export function loadModule(source: string, files: Record<string, unknown>): Loaded {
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
