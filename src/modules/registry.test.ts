/// <reference types="node" />
import { readFileSync, readdirSync } from 'node:fs'
import { join, relative, resolve, sep } from 'node:path'
import { visibleMenu } from '../spec/engine'
import type { Localized, MenuNode } from '../spec/types'
import { MENU, SCREENS, screenById } from './registry'

const MODULES = resolve(process.cwd(), 'src/modules')
const REGISTRY_SOURCE = readFileSync(join(MODULES, 'registry.ts'), 'utf8')

function screenFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name)
    if (entry.isDirectory()) return screenFiles(path)
    return entry.name.endsWith('.screen.ts') ? [path] : []
  })
}
const FILES = screenFiles(MODULES).map((file) => relative(MODULES, file).split(sep).join('/'))

const walk = (node: MenuNode): MenuNode[] => [node, ...(node.children ?? []).flatMap(walk)]
const bilingual = (text: Localized) => text.en.trim() !== '' && text.id.trim() !== ''
const USER = { whCode: 'A01', whLoc: 'L01', loading: 'X' }

describe('the registry and the screen files on disk', () => {
  it('finds the screen files', () => {
    expect(FILES.length).toBeGreaterThan(0)
  })
  it('has one screen for each *.screen.ts file, and no other', () => {
    expect(SCREENS).toHaveLength(FILES.length)
  })
  it.each(FILES)('imports %s', (file) => {
    expect(REGISTRY_SOURCE).toContain("from './" + file.replace(/\.ts$/, '') + "'")
  })
  it.each(FILES)('%s is in the folder that its id starts with', (file) => {
    const folder = file.split('/')[0] ?? ''
    expect(SCREENS.some((screen) => screen.id.startsWith(folder + '.'))).toBe(true)
  })
  it('puts every screen in the folder of its menu', () => {
    for (const screen of SCREENS) {
      const folder = screen.id.split('.')[0] ?? ''
      expect(FILES.some((file) => file.startsWith(folder + '/'))).toBe(true)
    }
  })
  it('finds a screen by its id, and nothing for an id that is not there', () => {
    for (const screen of SCREENS) expect(screenById(screen.id)).toBe(screen)
    expect(screenById('nothing.here')).toBeUndefined()
  })
})

describe('the menu', () => {
  const nodes = walk(MENU)
  it('starts at Home, with the title of the PRD', () => {
    expect(MENU.id).toBe('home')
    expect(MENU.title.en).toBe('Homepage')
  })
  it('has no two nodes with the same id, because the id is the path in the address', () => {
    const ids = nodes.map((node) => node.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('has an id that can be in an address', () => {
    for (const node of nodes) expect(node.id).toMatch(/^[a-z][A-Za-z0-9]*$/)
  })
  it('has a title in both languages on every node', () => {
    for (const node of nodes) expect(bilingual(node.title)).toBe(true)
  })
  it('opens a screen, holds a menu, or is marked as not available yet, and is never two of these or none', () => {
    for (const node of nodes.filter((candidate) => candidate.id !== 'home')) {
      const kinds = [node.screen !== undefined, node.children !== undefined, node.soon === true]
      expect(kinds.filter(Boolean)).toHaveLength(1)
    }
  })
  it('shows all six categories of the Home page, and only Pulp has screens', () => {
    expect((MENU.children ?? []).map((node) => node.id)).toEqual([
      'pulp',
      'apr',
      'aprSmg',
      'apy',
      'binToBin',
      'ihp',
    ])
    expect((MENU.children ?? []).filter((node) => node.soon === true)).toHaveLength(5)
  })
  it('has no menu with no children', () => {
    for (const node of nodes)
      if (node.children !== undefined) expect(node.children.length).toBeGreaterThan(0)
  })
  it('opens only screens that exist', () => {
    for (const node of nodes)
      if (node.screen !== undefined) expect(screenById(node.screen)).toBeDefined()
  })
  it('can reach every screen, once: a screen that no menu opens could never be used', () => {
    const opened = nodes.flatMap((node) => (node.screen === undefined ? [] : [node.screen]))
    expect(opened.slice().sort()).toEqual(SCREENS.map((screen) => screen.id).sort())
  })
  it('shows a node with the same visibility as the screen it opens, so that a button is never shown for a screen that the user may not use', () => {
    for (const node of nodes) {
      if (node.screen === undefined) continue
      expect(node.visibleWhen).toEqual(screenById(node.screen)?.visibleWhen)
    }
  })
  it('shows a user with warehouse A01 and the Loading flag X Home, Pulp with the three loadings, and the five categories not available yet', () => {
    expect(walk(visibleMenu(MENU, USER) as MenuNode).map((node) => node.id)).toEqual([
      'home',
      'pulp',
      'loadingIwi',
      'loadingLcrBreakbulk',
      'loadingLcrContainer',
      'apr',
      'aprSmg',
      'apy',
      'binToBin',
      'ihp',
    ])
  })
  it('shows a user from another warehouse, or who may not load, everything except Pulp', () => {
    for (const user of [
      { ...USER, whCode: 'B02' },
      { ...USER, loading: '' },
    ]) {
      const ids = (visibleMenu(MENU, user)?.children ?? []).map((node) => node.id)
      expect(ids).toEqual(['apr', 'aprSmg', 'apy', 'binToBin', 'ihp'])
    }
  })
})
