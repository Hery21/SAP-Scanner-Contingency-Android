/// <reference types="node" />
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { enMessages } from '../i18n/locales/en'
import { idMessages } from '../i18n/locales/id'
import { TABS, tabOf } from './tabs'

const routeFile = (name: string) => resolve(process.cwd(), 'src/app/(tabs)/' + name + '.tsx')

describe('the tabs', () => {
  it('are the first tab, Scan in the middle, and Settings, in that order', () => {
    expect(TABS.map((tab) => tab.name)).toEqual(['index', 'scan', 'settings'])
  })
  it('have one raised tab, and it is the one in the middle, because the raised button is drawn in the middle of the bar', () => {
    expect(TABS.filter((tab) => tab.raised)).toHaveLength(1)
    expect(TABS.length % 2).toBe(1)
    expect(TABS.findIndex((tab) => tab.raised)).toBe(Math.floor(TABS.length / 2))
    expect(tabOf('scan')?.raised).toBe(true)
  })
  it.each(TABS.map((tab) => tab.name))('has a route file in src/app/(tabs) for %s', (name) => {
    expect(existsSync(routeFile(name))).toBe(true)
  })
  it('has a layout in the tabs group', () => {
    expect(existsSync(routeFile('_layout'))).toBe(true)
  })
  it('has no index route outside the group, which would take the same path as the first tab', () => {
    expect(existsSync(resolve(process.cwd(), 'src/app/index.tsx'))).toBe(false)
  })
  it.each(TABS.map((tab) => tab.label))('has a text for %s in both languages', (label) => {
    expect(idMessages.tabs[label].trim()).not.toBe('')
    expect(enMessages.tabs[label].trim()).not.toBe('')
  })
  it('says Data in both languages for the first tab, as decided with the owner', () => {
    expect(idMessages.tabs.data).toBe('Data')
    expect(enMessages.tabs.data).toBe('Data')
  })
  it('finds a tab by the name of its route, and nothing for another name', () => {
    expect(tabOf('settings')?.icon).toBe('settings')
    expect(tabOf('index')?.label).toBe('data')
    expect(tabOf('nothing')).toBeUndefined()
  })
})
