import { TAB_ICON_PATHS, TAB_ICON_VIEW_BOX } from './tabIcons'

const NAMES = ['data', 'scan', 'settings'] as const

describe('the tab icons', () => {
  it('are the three that the tabs need', () => {
    expect(Object.keys(TAB_ICON_PATHS).sort()).toEqual([...NAMES].sort())
  })
  it('are drawn on a 24 by 24 grid', () => {
    expect(TAB_ICON_VIEW_BOX).toBe('0 0 24 24')
  })
  it.each(NAMES)('has paths for the %s icon, each a plain path that starts with a move', (name) => {
    const paths = TAB_ICON_PATHS[name]
    expect(paths.length).toBeGreaterThan(0)
    for (const path of paths) {
      expect(path.startsWith('M')).toBe(true)
      // Only the commands that react-native-svg draws without surprises: move, line, horizontal, vertical, arc and close.
      expect(path).toMatch(/^[MmLlHhVvAaZz0-9\s.,-]+$/)
    }
  })
  it('are different from each other', () => {
    const first = NAMES.map((name) => TAB_ICON_PATHS[name].join('|'))
    expect(new Set(first).size).toBe(NAMES.length)
  })
})
