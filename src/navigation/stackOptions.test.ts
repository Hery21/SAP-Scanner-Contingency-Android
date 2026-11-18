import appJson from '../../app.json'
import { darkTheme, lightTheme } from '../theme/theme'
import { APP_TITLE, createStackOptions } from './stackOptions'

describe('stack options', () => {
  it('shows the display name of the app as the title', () => {
    expect(APP_TITLE).toBe(appJson.expo.name)
  })
  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ])('takes the header and the background colours of the %s theme', (_name, theme) => {
    const options = createStackOptions(theme)
    expect(options.headerStyle.backgroundColor).toBe(theme.colors.surface)
    expect(options.headerTintColor).toBe(theme.colors.text)
    expect(options.headerTitleStyle.color).toBe(theme.colors.text)
    expect(options.contentStyle.backgroundColor).toBe(theme.colors.background)
  })
  it('has no line under the header, so that it is one block of colour', () => {
    expect(createStackOptions(lightTheme).headerShadowVisible).toBe(false)
  })
  it.each([
    ['light', lightTheme],
    ['dark', darkTheme],
  ])('takes the font of the %s theme', (_name, theme) => {
    expect(createStackOptions(theme).headerTitleStyle.fontFamily).toBe(
      theme.typography.family.semibold,
    )
  })
  it('has different colours in the light and in the dark theme', () => {
    expect(createStackOptions(lightTheme).contentStyle.backgroundColor).not.toBe(
      createStackOptions(darkTheme).contentStyle.backgroundColor,
    )
  })
})
