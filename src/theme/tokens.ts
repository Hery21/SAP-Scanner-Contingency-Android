/** Raw design values. Components consume an AppTheme, never this file directly. */
export const lightPalette = {
  primary: '#1A73E8',
  primaryPressed: '#1557B0',
  primaryContainer: '#DCEBFF',
  onPrimaryContainer: '#0B3D91',
  onPrimary: '#FFFFFF',
  secondary: '#64748B',
  onSecondary: '#FFFFFF',
  background: '#F4F8FE',
  surface: '#FFFFFF',
  surfaceRaised: '#FFFFFF',
  fieldFill: '#FFFFFF',
  fieldBorder: '#94A3B8',
  border: '#D8E3F0',
  text: '#172B4D',
  textSecondary: '#64748B',
  textDisabled: '#94A3B8',
  disabled: '#E0E5EC',
  success: '#16A34A',
  warning: '#F59E0B',
  error: '#DC2626',
  info: '#1A73E8',
  successContainer: '#DCFCE7',
  warningContainer: '#FEF3C7',
  errorContainer: '#FEE2E2',
  infoContainer: '#DCEBFF',
  overlay: 'rgba(11, 18, 32, 0.4)',
  // The sign-in background and header, and the colour of what is drawn on it. It is the light primary.
  brand: '#1A73E8',
  onBrand: '#FFFFFF',
} as const
export const darkPalette: Readonly<Record<keyof typeof lightPalette, string>> = {
  primary: '#60A5FA',
  primaryPressed: '#93C5FD',
  primaryContainer: '#173A68',
  onPrimaryContainer: '#DCEBFF',
  onPrimary: '#081A33',
  secondary: '#94A3B8',
  onSecondary: '#081A33',
  background: '#0B1220',
  surface: '#1E293B',
  surfaceRaised: '#26364B',
  fieldFill: '#0B1220',
  fieldBorder: '#64748B',
  border: '#334155',
  text: '#F8FAFC',
  textSecondary: '#94A3B8',
  textDisabled: '#94A3B8',
  disabled: '#475569',
  success: '#22C55E',
  warning: '#FBBF24',
  error: '#EF4444',
  info: '#60A5FA',
  successContainer: '#123D2A',
  warningContainer: '#45330F',
  errorContainer: '#451B1B',
  infoContainer: '#173A68',
  overlay: 'rgba(0, 0, 0, 0.6)',
  // The same as in the light palette: the picture under the sign-in header is one blue in both colour schemes.
  brand: '#1A73E8',
  onBrand: '#FFFFFF',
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
  input: 12,
  button: 14,
  tile: 14,
  card: 16,
  panel: 18,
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
  fieldHeight: 48,
  buttonHeight: 48,
  actionHeight: 56,
  tileHeight: 96,
  stepCircle: 28,
  stepLine: 72,
  languagePillRadius: 20,
  compactButtonHeight: 36,
  headerHeight: 56,
  iconSmall: 16,
  iconMedium: 20,
  iconLarge: 24,
  touchTargetMinimum: 44,
  floatingFieldHeight: 56,
  // The big buttons of the Home menu: tall enough for a gloved hand.
  menuButtonHeight: 56,
  heroIconCircle: 56,
  photoHeight: 140,
  signInPhotoHeight: 200,
  // The photo is a 1080 x 1920 portrait. It sits on the top of its box, so that the whole top half shows.
  signInPhotoAspect: 1080 / 1920,
  scanIcon: 72,
  scanCardMinHeight: 190,
  progressHeight: 8,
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

export const shadow = {
  card: {
    shadowColor: '#102A43',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 2,
  },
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
