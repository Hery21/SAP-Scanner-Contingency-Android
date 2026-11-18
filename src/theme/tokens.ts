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
  fieldFill: '#f8fafc',
  fieldBorder: '#cdd5df',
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
  // The navy of the sign-in background and header, and the colour of what is drawn on it. Navy in both colour schemes.
  brand: '#002369',
  onBrand: '#ffffff',
  // Material 3 tonal pair: a soft navy tint for the big menu buttons and the greeting card, with the text that goes on it.
  primaryContainer: '#dbe4ff',
  onPrimaryContainer: '#00164a',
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
  fieldFill: '#1a223f',
  fieldBorder: '#3a4262',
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
  // The same as in the light palette.
  brand: '#002369',
  onBrand: '#ffffff',
  primaryContainer: '#2c4276',
  onPrimaryContainer: '#dbe4ff',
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
  extraLarge: 20,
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
  menuButtonHeight: 64,
  // The round badge with the initial, at the start of a menu button.
  menuBadgeSize: 40,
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
