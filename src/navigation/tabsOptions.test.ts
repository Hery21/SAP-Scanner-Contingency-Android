import { darkTheme, lightTheme } from '../theme/theme'
import { createTabsScreenOptions } from './tabsOptions'

describe('the header of the tabs', () => {
  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ])('takes its colours and its font from the %s theme', (_name, theme) => {
    const options = createTabsScreenOptions(theme)
    expect(options.headerStyle.backgroundColor).toBe(theme.colors.surface)
    expect(options.headerTintColor).toBe(theme.colors.text)
    expect(options.headerTitleStyle.fontFamily).toBe(theme.typography.family.semibold)
  })
  it('has different colours in the light and in the dark theme', () => {
    expect(createTabsScreenOptions(lightTheme).headerStyle.backgroundColor).not.toBe(
      createTabsScreenOptions(darkTheme).headerStyle.backgroundColor,
    )
  })
})
