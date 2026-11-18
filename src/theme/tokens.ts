/** Raw design values. Components consume an AppTheme, never this file directly. */
export const lightPalette = {
  primary: '#435e91',
  primaryPressed: '#2a4678',
  primaryContainer: '#d8e2ff',
  onPrimaryContainer: '#2a4678',
  onPrimary: '#ffffff',
  secondary: '#565e71',
  onSecondary: '#ffffff',
  background: '#f9f9ff',
  surface: '#ededf4',
  surfaceRaised: '#e8e7ee',
  fieldFill: '#f9f9ff',
  fieldBorder: '#74777f',
  border: '#c4c6d0',
  text: '#1a1b20',
  textSecondary: '#44474f',
  textDisabled: '#9aa5b5',
  success: '#18864e',
  warning: '#946800',
  error: '#ba1a1a',
  info: '#2f6fbb',
  successContainer: '#e6faf0',
  warningContainer: '#fff8dc',
  errorContainer: '#ffdad6',
  infoContainer: '#eaf3ff',
  overlay: 'rgba(11, 18, 32, 0.4)',
  // The sign-in background and header, and the colour of what is drawn on it. It is the light primary (Material 3).
  brand: '#435e91',
  onBrand: '#ffffff',
} as const

export const darkPalette: Readonly<Record<keyof typeof lightPalette, string>> = {
  primary: '#adc7ff',
  primaryPressed: '#c6d6ff',
  primaryContainer: '#2a4678',
  onPrimaryContainer: '#d8e2ff',
  onPrimary: '#0f2f60',
  secondary: '#bfc6dc',
  onSecondary: '#283041',
  background: '#111318',
  surface: '#1e1f25',
  surfaceRaised: '#282a2f',
  fieldFill: '#111318',
  fieldBorder: '#8e9099',
  border: '#44474f',
  text: '#e2e2e9',
  textSecondary: '#c4c6d0',
  textDisabled: '#5b6578',
  success: '#4ecb86',
  warning: '#f2c75c',
  error: '#ffb4ab',
  info: '#7fb3ea',
  successContainer: '#153c2b',
  warningContainer: '#3e3216',
  errorContainer: '#93000a',
  infoContainer: '#182f48',
  overlay: 'rgba(0, 0, 0, 0.6)',
  // The same as in the light palette: the picture under the sign-in header is one blue in both colour schemes.
  brand: '#435e91',
  onBrand: '#ffffff',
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
  floatingFieldHeight: 56,
  // The big buttons of the Home menu: tall enough for a gloved hand.
  menuButtonHeight: 56,
  // The widest a menu that pops over the screen gets.
  popoverMaxWidth: 320,
  borderWidth: 1,
  iconStroke: 2,
  // The bottom tab bar, and the round Scan button that is raised out of it. The icon in that button is larger than the others.
  tabBarHeight: 56,
  scanButtonSize: 48,
  scanButtonRaise: 20,
  iconXLarge: 28,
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
  return value === 'SUCCESS' || value === 'WARNING' || value === 'ERROR' ? value : 'UNKNOWN'
}
