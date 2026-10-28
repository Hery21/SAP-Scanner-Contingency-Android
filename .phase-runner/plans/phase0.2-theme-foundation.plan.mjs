/**
 * Phase 0.2: typed light/dark theme foundation.
 *
 * Adds only the design foundation agreed in docs/PLAN.md: the table-template palette and compact enterprise feel,
 * typed light/dark themes, semantic status colours, system/light/dark preference, a manual toggle API and useAppTheme.
 * Tests are written and observed red before implementation. Font loading, splash handling and preference persistence are
 * deliberately deferred (0.3 and Phase 5 respectively).
 *
 * Run from the repo root, with a clean tree after Phase 0.1:
 *   node .phase-runner/run.mjs .phase-runner/plans/phase0.2-theme-foundation.plan.mjs --dry-run
 *   node .phase-runner/run.mjs .phase-runner/plans/phase0.2-theme-foundation.plan.mjs
 */
const PLAN = 'docs/PLAN.md'
const PROGRESS = 'docs/PROGRESS.md'
const TOKENS = 'src/theme/tokens.ts'
const THEME = 'src/theme/theme.ts'
const PROVIDER = 'src/theme/ThemeProvider.tsx'
const HOOK = 'src/theme/useAppTheme.ts'
const TOKENS_TEST = 'src/theme/tokens.test.ts'
const PROVIDER_TEST = 'src/theme/ThemeProvider.test.tsx'

export default {
  name: 'Phase 0.2: typed light/dark theme foundation',
  steps: [
    {
      type: 'note',
      title: 'what this does',
      text: 'Writes the 0.2 tests first and proves they fail, then adds tokens, typed light/dark themes, ThemeProvider and useAppTheme, runs all checks, commits implementation before tests, and records the result.',
    },

    // ---- preconditions
    {
      type: 'expect',
      title: 'Phase 0.1 is recorded as done',
      file: PROGRESS,
      contains: '#### 0.1 — Clean baseline — done',
    },
    {
      type: 'expect',
      title: 'the first-test gap is fixed',
      file: 'package.json',
      contains: '"test": "jest --passWithNoTests"',
    },
    {
      type: 'expect',
      title: 'strict TypeScript is active',
      file: 'tsconfig.json',
      contains: ['"strict": true', '"noUnusedLocals": true'],
    },
    {
      type: 'expect',
      title: 'the theme does not exist yet',
      file: TOKENS,
      exists: false,
    },

    // ---- red: tests first
    {
      type: 'create',
      file: TOKENS_TEST,
      content: `
        import {
          darkPalette,
          lightPalette,
          resolveStatusKey,
          spacing,
        } from './tokens'
        import { darkTheme, lightTheme } from './theme'

        type Rgb = readonly [red: number, green: number, blue: number]

        function hexToRgb(hex: string): Rgb {
          const value = hex.replace('#', '')
          if (!/^[0-9a-f]{6}$/i.test(value)) throw new Error(\`Expected a six-digit hex colour, received \${hex}\`)
          return [
            Number.parseInt(value.slice(0, 2), 16),
            Number.parseInt(value.slice(2, 4), 16),
            Number.parseInt(value.slice(4, 6), 16),
          ]
        }

        function luminance(hex: string): number {
          const channels = hexToRgb(hex).map((channel) => {
            const value = channel / 255
            return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
          })
          return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2]
        }

        function contrast(foreground: string, background: string): number {
          const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a)
          return (values[0] + 0.05) / (values[1] + 0.05)
        }

        describe('theme tokens', () => {
          it('keeps the light and dark palettes structurally identical', () => {
            expect(Object.keys(darkPalette)).toEqual(Object.keys(lightPalette))
          })

          it.each([
            ['light text on background', lightPalette.text, lightPalette.background],
            ['light text on surface', lightPalette.text, lightPalette.surface],
            ['light secondary text on surface', lightPalette.textSecondary, lightPalette.surface],
            ['light on-primary text', lightPalette.onPrimary, lightPalette.primary],
            ['dark text on background', darkPalette.text, darkPalette.background],
            ['dark text on surface', darkPalette.text, darkPalette.surface],
            ['dark secondary text on surface', darkPalette.textSecondary, darkPalette.surface],
            ['dark on-primary text', darkPalette.onPrimary, darkPalette.primary],
          ])('%s meets WCAG AA contrast for normal text', (_name, foreground, background) => {
            expect(contrast(foreground, background)).toBeGreaterThanOrEqual(4.5)
          })

          it.each([
            [' success ', 'SUCCESS'],
            ['WARNING', 'WARNING'],
            ['Error', 'ERROR'],
          ])('normalises %p to %s', (input, expected) => {
            expect(resolveStatusKey(input)).toBe(expected)
          })

          it.each(['', 'blue', null, undefined, 7, {}, []])('maps %p to UNKNOWN', (value) => {
            expect(resolveStatusKey(value)).toBe('UNKNOWN')
          })

          it('uses an increasing spacing scale made only of multiples of four', () => {
            const values = Object.values(spacing)
            expect(values.every((value) => value % 4 === 0)).toBe(true)
            expect(values.every((value, index) => index === 0 || value > values[index - 1])).toBe(true)
          })
        })

        describe('app themes', () => {
          it('marks only the dark theme as dark', () => {
            expect(lightTheme.dark).toBe(false)
            expect(darkTheme.dark).toBe(true)
          })

          it('keeps both themes structurally identical', () => {
            expect(Object.keys(darkTheme)).toEqual(Object.keys(lightTheme))
            expect(Object.keys(darkTheme.colors)).toEqual(Object.keys(lightTheme.colors))
          })
        })
      `,
    },
    {
      type: 'create',
      file: PROVIDER_TEST,
      content: `
        import { fireEvent, render, screen } from '@testing-library/react-native'
        import { Text, TouchableOpacity, View } from 'react-native'

        import { ThemeProvider, type ThemePreference } from './ThemeProvider'
        import { useAppTheme } from './useAppTheme'

        let deviceScheme: 'light' | 'dark' | null | undefined | 'unspecified' = 'light'

        jest.mock('react-native/Libraries/Utilities/useColorScheme', () => ({
          __esModule: true,
          default: () => deviceScheme,
        }))

        function Consumer() {
          const { preference, setPreference, theme, toggleTheme } = useAppTheme()

          const choose = (value: ThemePreference) => () => setPreference(value)

          return (
            <View>
              <Text testID="mode">{theme.dark ? 'dark' : 'light'}</Text>
              <Text testID="preference">{preference}</Text>
              <TouchableOpacity accessibilityRole="button" onPress={choose('system')}>
                <Text>System</Text>
              </TouchableOpacity>
              <TouchableOpacity accessibilityRole="button" onPress={choose('light')}>
                <Text>Light</Text>
              </TouchableOpacity>
              <TouchableOpacity accessibilityRole="button" onPress={choose('dark')}>
                <Text>Dark</Text>
              </TouchableOpacity>
              <TouchableOpacity accessibilityRole="button" onPress={toggleTheme}>
                <Text>Toggle</Text>
              </TouchableOpacity>
            </View>
          )
        }

        function renderProvider() {
          return render(
            <ThemeProvider>
              <Consumer />
            </ThemeProvider>,
          )
        }

        beforeEach(() => {
          deviceScheme = 'light'
        })

        describe('ThemeProvider', () => {
          it.each([
            ['light', 'light'],
            ['dark', 'dark'],
          ] as const)('follows the %s device scheme in system mode', (scheme, expected) => {
            deviceScheme = scheme
            renderProvider()

            expect(screen.getByTestId('preference')).toHaveTextContent('system')
            expect(screen.getByTestId('mode')).toHaveTextContent(expected)
          })

          it.each([null, undefined, 'unspecified'] as const)(
            'falls back to light when the device scheme is %p',
            (scheme) => {
              deviceScheme = scheme
              renderProvider()

              expect(screen.getByTestId('mode')).toHaveTextContent('light')
            },
          )

          it('lets an explicit preference override the device', () => {
            deviceScheme = 'dark'
            renderProvider()

            fireEvent.press(screen.getByRole('button', { name: 'Light' }))
            expect(screen.getByTestId('mode')).toHaveTextContent('light')

            deviceScheme = 'light'
            fireEvent.press(screen.getByRole('button', { name: 'Dark' }))
            expect(screen.getByTestId('mode')).toHaveTextContent('dark')
          })

          it('toggles the theme currently on screen, including from system mode', () => {
            deviceScheme = 'dark'
            renderProvider()

            fireEvent.press(screen.getByRole('button', { name: 'Toggle' }))
            expect(screen.getByTestId('preference')).toHaveTextContent('light')
            expect(screen.getByTestId('mode')).toHaveTextContent('light')
          })

          it('follows a device-scheme change while the preference is system', () => {
            const view = renderProvider()
            expect(screen.getByTestId('mode')).toHaveTextContent('light')

            deviceScheme = 'dark'
            view.rerender(
              <ThemeProvider>
                <Consumer />
              </ThemeProvider>,
            )

            expect(screen.getByTestId('mode')).toHaveTextContent('dark')
          })

          it('throws a useful error outside ThemeProvider', () => {
            expect(() => render(<Consumer />)).toThrow('useAppTheme must be used within ThemeProvider')
          })
        })
      `,
    },
    {
      type: 'run',
      title: 'TDD red: the theme tests fail before the theme exists',
      cmd: 'npx jest src/theme/tokens.test.ts src/theme/ThemeProvider.test.tsx --runInBand',
      expectFail: true,
      tail: 12,
    },

    // ---- green: smallest implementation that satisfies the tests
    {
      type: 'create',
      file: TOKENS,
      content: `
        /** Raw design values. Components consume an AppTheme, never this file directly. */
        export const lightPalette = {
          primary: '#1f417a',
          primaryPressed: '#18335f',
          onPrimary: '#ffffff',
          secondary: '#673ab7',
          onSecondary: '#ffffff',
          background: '#f8fafc',
          surface: '#ffffff',
          surfaceRaised: '#ffffff',
          border: '#e3e8ef',
          text: '#121926',
          textSecondary: '#58677a',
          textDisabled: '#9aa5b5',
          success: '#18864e',
          warning: '#946800',
          error: '#c9271a',
          info: '#2f6fbb',
          successContainer: '#e6faf0',
          warningContainer: '#fff8dc',
          errorContainer: '#fff0ee',
          infoContainer: '#eaf3ff',
          overlay: 'rgba(11, 18, 32, 0.4)',
        } as const

        export const darkPalette: Readonly<Record<keyof typeof lightPalette, string>> = {
          primary: '#7fa8e0',
          primaryPressed: '#9bb9e4',
          onPrimary: '#0b1220',
          secondary: '#b39ddb',
          onSecondary: '#0b1220',
          background: '#0b1220',
          surface: '#111936',
          surfaceRaised: '#1a223f',
          border: '#29314f',
          text: '#f1f5f9',
          textSecondary: '#aab4c3',
          textDisabled: '#5b6578',
          success: '#4ecb86',
          warning: '#f2c75c',
          error: '#f27b72',
          info: '#7fb3ea',
          successContainer: '#153c2b',
          warningContainer: '#3e3216',
          errorContainer: '#42201e',
          infoContainer: '#182f48',
          overlay: 'rgba(0, 0, 0, 0.6)',
        }

        export const spacing = {
          none: 0,
          xs: 4,
          sm: 8,
          md: 12,
          lg: 16,
          xl: 24,
          xxl: 32,
          xxxl: 40,
        } as const

        export const radius = {
          none: 0,
          input: 4,
          small: 6,
          medium: 8,
          large: 12,
          pill: 999,
        } as const

        export const typography = {
          family: {
            regular: 'Inter_400Regular',
            medium: 'Inter_500Medium',
            semibold: 'Inter_600SemiBold',
            bold: 'Inter_700Bold',
          },
          size: {
            caption: 12,
            bodySmall: 13,
            body: 14,
            bodyLarge: 16,
            titleSmall: 18,
            title: 20,
            heading: 24,
            display: 32,
          },
          lineHeight: {
            caption: 16,
            bodySmall: 18,
            body: 20,
            bodyLarge: 24,
            titleSmall: 24,
            title: 28,
            heading: 32,
            display: 40,
          },
        } as const

        export const layout = {
          screenPadding: spacing.lg,
          sectionGap: spacing.xl,
          fieldHeight: 44,
          buttonHeight: 44,
          compactButtonHeight: 36,
          headerHeight: 56,
          iconSmall: 16,
          iconMedium: 20,
          iconLarge: 24,
          touchTargetMinimum: 44,
        } as const

        export const elevation = {
          flat: 0,
          card: 1,
          floating: 8,
        } as const

        export const opacity = {
          disabled: 0.45,
          muted: 0.65,
          pressed: 0.8,
          overlay: 0.4,
        } as const

        export type StatusKey = 'SUCCESS' | 'WARNING' | 'ERROR' | 'UNKNOWN'

        export const statusColors: Record<StatusKey, { light: string; dark: string }> = {
          SUCCESS: { light: lightPalette.success, dark: darkPalette.success },
          WARNING: { light: lightPalette.warning, dark: darkPalette.warning },
          ERROR: { light: lightPalette.error, dark: darkPalette.error },
          UNKNOWN: { light: lightPalette.textDisabled, dark: darkPalette.textDisabled },
        }

        export function resolveStatusKey(raw: unknown): StatusKey {
          if (typeof raw !== 'string') return 'UNKNOWN'
          const value = raw.trim().toUpperCase()
          return value === 'SUCCESS' || value === 'WARNING' || value === 'ERROR'
            ? value
            : 'UNKNOWN'
        }
      `,
    },
    {
      type: 'create',
      file: THEME,
      content: `
        import {
          darkPalette,
          elevation,
          layout,
          lightPalette,
          opacity,
          radius,
          spacing,
          typography,
        } from './tokens'

        export type AppTheme = {
          dark: boolean
          colors: Readonly<Record<keyof typeof lightPalette, string>>
          spacing: typeof spacing
          radius: typeof radius
          typography: typeof typography
          layout: typeof layout
          elevation: typeof elevation
          opacity: typeof opacity
        }

        const sharedTheme = { spacing, radius, typography, layout, elevation, opacity } as const

        export const lightTheme: AppTheme = {
          dark: false,
          colors: lightPalette,
          ...sharedTheme,
        }

        export const darkTheme: AppTheme = {
          dark: true,
          colors: darkPalette,
          ...sharedTheme,
        }
      `,
    },
    {
      type: 'create',
      file: PROVIDER,
      content: `
        import { createContext, type PropsWithChildren, useState } from 'react'
        import { useColorScheme } from 'react-native'

        import { darkTheme, lightTheme, type AppTheme } from './theme'

        export type ThemePreference = 'system' | 'light' | 'dark'

        type ThemeContextValue = {
          theme: AppTheme
          preference: ThemePreference
          setPreference: (preference: ThemePreference) => void
          toggleTheme: () => void
        }

        export const ThemeContext = createContext<ThemeContextValue | undefined>(undefined)

        export function ThemeProvider({ children }: PropsWithChildren) {
          const systemScheme = useColorScheme()
          const [preference, setPreference] = useState<ThemePreference>('system')
          const systemIsDark = systemScheme === 'dark'
          const dark = preference === 'system' ? systemIsDark : preference === 'dark'
          const theme = dark ? darkTheme : lightTheme

          function toggleTheme() {
            setPreference(theme.dark ? 'light' : 'dark')
          }

          return (
            <ThemeContext.Provider value={{ preference, setPreference, theme, toggleTheme }}>
              {children}
            </ThemeContext.Provider>
          )
        }
      `,
    },
    {
      type: 'create',
      file: HOOK,
      content: `
        import { useContext } from 'react'

        import { ThemeContext } from './ThemeProvider'

        export function useAppTheme() {
          const context = useContext(ThemeContext)
          if (!context) throw new Error('useAppTheme must be used within ThemeProvider')
          return context
        }
      `,
    },
    {
      type: 'run',
      title: 'TDD green: the targeted theme tests pass',
      cmd: 'npx jest src/theme/tokens.test.ts src/theme/ThemeProvider.test.tsx --runInBand',
      tail: 12,
    },

    // ---- full quality gate
    { type: 'format', title: 'prettier on the theme files' },
    {
      type: 'verify',
      title: 'all tests, typecheck, lint and format',
      commands: ['npm run validate'],
    },

    // Commit implementation before tests, while both have already passed together in the working tree.
    {
      type: 'commit',
      id: 'theme',
      files: [TOKENS, THEME, PROVIDER, HOOK],
      message: 'feat(phase0.2): add typed light and dark themes with system and manual preference',
    },
    {
      type: 'commit',
      id: 'tests',
      files: [TOKENS_TEST, PROVIDER_TEST],
      message: 'test(phase0.2): cover theme tokens, contrast, status resolution and preference behavior',
    },

    // ---- plan and progress records
    {
      type: 'replace',
      title: 'PLAN.md: Phase 0.2 is done',
      file: PLAN,
      find: '| 0.2 | Theme: tokens, light and dark themes, ThemeProvider with a system / light / dark preference and a manual switch, useAppTheme. TDD. | next |',
      with: '| 0.2 | Theme: tokens, light and dark themes, ThemeProvider with a system / light / dark preference and a manual switch, useAppTheme. TDD. | done |',
    },
    {
      type: 'replace',
      title: 'PLAN.md: Phase 0.3 is next',
      file: PLAN,
      find: '| 0.3 | Fonts (Inter) and the root layout: providers, status bar, the splash screen held until fonts are ready and always released. | not started |',
      with: '| 0.3 | Fonts (Inter) and the root layout: providers, status bar, the splash screen held until fonts are ready and always released. | next |',
    },
    {
      type: 'progress',
      title: 'record Phase 0.2 in docs/PROGRESS.md',
      file: PROGRESS,
      before: '### Phase 1',
      entry: `
        #### 0.2 — Typed light/dark theme foundation — done
        | Unit | Location | Commits |
        | --- | --- | --- |
        | Raw design tokens, semantic status resolver, typed light and dark themes | src/theme/tokens.ts, src/theme/theme.ts | {{hash.theme}} (feat), {{hash.tests}} (test) |
        | System/light/dark preference, manual toggle API and guarded hook | src/theme/ThemeProvider.tsx, src/theme/useAppTheme.ts | {{hash.theme}} (feat), {{hash.tests}} (test) |
        - The theme carries the table template's navy/purple enterprise identity, Inter family names, semantic colours, spacing, radii, layout sizes, opacity and elevation. Raw visual values exist only in tokens.ts.
        - System mode follows the device; null, undefined and unspecified device schemes fall back to light. Light and dark may be selected explicitly, and toggleTheme flips the theme currently on screen.
        - Contrast tests guard the normal-text combinations used by the future screens at WCAG AA 4.5:1.
        - Deliberately deferred: loading Inter and wiring ThemeProvider into the root layout (0.3); persisting the manual preference (Phase 5, when storage is chosen); a visible switch (Phase 2 Settings screen).
        - Device verification: not done. Nothing consumes the provider yet; 0.3 wires it into the app.
        - Automated checks: npm run validate passes.
      `,
    },
    {
      type: 'commit',
      id: 'progress',
      files: [PLAN, PROGRESS],
      message: 'fix(housekeeping): record Phase 0.2 and make Phase 0.3 next',
    },
  ],
}
