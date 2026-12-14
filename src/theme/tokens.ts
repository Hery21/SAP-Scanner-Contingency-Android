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
  navy: '#14233D',
  onNavy: '#FFFFFF',
  onNavyMuted: '#C5CEDD',
  onNavyButton: 'rgba(255, 255, 255, 0.11)',
  onNavyTrack: 'rgba(255, 255, 255, 0.2)',
  warningOnNavy: 'rgba(245, 184, 46, 0.14)',
  trackInactive: '#D0D5DD',
  chip: '#EAECF0',
  successTint: '#E7F4EE',
  deepSuccess: '#0B7A4B',
  link: '#1F4A9E',
  overlay: 'rgba(11, 18, 32, 0.4)',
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
  navy: '#0F1B30',
  onNavy: '#FFFFFF',
  onNavyMuted: '#C5CEDD',
  onNavyButton: 'rgba(255, 255, 255, 0.11)',
  onNavyTrack: 'rgba(255, 255, 255, 0.2)',
  warningOnNavy: 'rgba(245, 184, 46, 0.14)',
  trackInactive: '#475569',
  chip: '#334155',
  successTint: '#123D2A',
  deepSuccess: '#0B7A4B',
  link: '#93C5FD',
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
  // Headings of Konsep C are set a little tight.
  tracking: -0.4,
  displaySize: 40,
  screenTitleSize: 26,
  countSize: 58,
  appNameSize: 28,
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
  screenPadding: spacing.md,
  sectionGap: spacing.xl,
  buttonHeight: 48,
  tileHeight: 96,
  // On a short screen a tile is this share of the screen height, so that Home fits, and never less than the minimum.
  tileHeightShare: 0.11,
  tileMinHeight: 64,
  stepCircle: 28,
  stepLine: 72,
  compactButtonHeight: 36,
  iconSmall: 16,
  iconMedium: 20,
  iconLarge: 24,
  touchTargetMinimum: 44,
  floatingFieldHeight: 56,
  // The big buttons of the Home menu: tall enough for a gloved hand.
  menuButtonHeight: 56,
  heroIconCircle: 72,
  photoHeight: 140,
  scanIcon: 72,
  scanCardMinHeight: 190,
  progressHeight: 8,
  borderWidth: 1,
  iconStroke: 2,
  iconXLarge: 28,
  // Konsep C: big header buttons, tiles, bands and the save button.
  headerButton: 56,
  bigTouchTarget: 56,
  offlineBarHeight: 36,
  saveButtonHeight: 72,
  readyBannerHeight: 92,
  homeTileGap: 10,
  pulpTileHeight: 140,
  tileBand: 52,
  // Log in: the big navy button, the thick input border and the round top of the white sheet.
  primaryButtonHeight: 64,
  inputBorderWidth: 1.5,
  sheetRadius: 24,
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

// One identity colour and one pale tint for each category of Home. The tint of the dark scheme is the colour mixed into the dark surface.
export const categoryPalette = {
  light: {
    pulp: { color: '#8F5B0A', tint: '#F7E9CB' },
    apr: { color: '#1F4A9E', tint: '#DCE6F8' },
    aprSmg: { color: '#0F645F', tint: '#D5EAE7' },
    apy: { color: '#85305A', tint: '#F3DDE8' },
    binToBin: { color: '#473C8F', tint: '#E4E0F5' },
    ihp: { color: '#2A613C', tint: '#DCEBDD' },
    intercompany: { color: '#9A3F25', tint: '#F6E0D8' },
  },
  dark: {
    pulp: { color: '#8F5B0A', tint: '#40382C' },
    apr: { color: '#1F4A9E', tint: '#1E3359' },
    aprSmg: { color: '#0F645F', tint: '#1A3B46' },
    apy: { color: '#85305A', tint: '#3D2B44' },
    binToBin: { color: '#473C8F', tint: '#2A2F54' },
    ihp: { color: '#2A613C', tint: '#223A3B' },
    intercompany: { color: '#9A3F25', tint: '#433034' },
  },
} as const
export type CategoryId = keyof (typeof categoryPalette)['light']
export type CategoryStyle = { readonly color: string; readonly tint: string }

// The loading floor of the scan screen (isometric platform and bale colours).
export const floorPalette = {
  platformTop: '#D0D5DD',
  platformLeft: '#98A2B3',
  platformRight: '#767E8B',
  baleTop: '#F3E8CA',
  baleLeft: '#EEDCAE',
  baleRight: '#B9AB87',
  strap: '#4A4538',
  layerLine: '#CCBD95',
  next: '#0B7A4B',
  emptyFill: '#E4E7EC',
  emptyOutline: '#667085',
} as const
