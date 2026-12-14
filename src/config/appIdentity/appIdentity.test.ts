import appJson from '../../../app.json'
import pkg from '../../../package.json'
import { lightPalette } from '../../theme/tokens'

// An Android package: dot-separated parts, each starting with a lowercase letter, then letters, digits or underscores.
// A hyphen is not allowed, and Gradle fails on one.
const ANDROID_PACKAGE = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/

const app = appJson.expo

function splashBackground(): string | undefined {
  const plugins: unknown[] = app.plugins
  const splash = plugins.find(
    (plugin): plugin is [string, { backgroundColor?: string }] =>
      Array.isArray(plugin) && plugin[0] === 'expo-splash-screen',
  )
  return splash?.[1].backgroundColor
}

describe('app identity', () => {
  it('names the project once: package name and Expo slug are the same', () => {
    expect(pkg.name).toBe('css-hana_contigency-mobile')
    expect(app.slug).toBe(pkg.name)
  })

  it('uses a slug that Expo accepts', () => {
    expect(app.slug).toMatch(/^[a-zA-Z0-9_-]+$/)
  })

  it('shows the display name under the app icon', () => {
    expect(app.name).toBe('SAP HANA Contingency')
  })

  it('uses a valid URL scheme for deep links', () => {
    expect(app.scheme).toBe('hana-contigency')
    expect(app.scheme).toMatch(/^[a-z][a-z0-9+.-]*$/)
  })

  it('uses an Android package that Gradle accepts', () => {
    expect(app.android.package).toBe('com.rapp.hana_contigency')
    expect(app.android.package).toMatch(ANDROID_PACKAGE)
  })

  it.each(['com.rapp.hana-contigency', 'rapp', 'com.1rapp.app', 'Com.rapp.app', 'com..app'])(
    'the Android package rule rejects %s',
    (value) => {
      expect(value).not.toMatch(ANDROID_PACKAGE)
    },
  )

  it('paints the splash screen with the theme primary colour', () => {
    expect(splashBackground()?.toLowerCase()).toBe(lightPalette.primary.toLowerCase())
  })
})
