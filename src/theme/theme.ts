import {
  categoryPalette,
  type CategoryId,
  type CategoryStyle,
  darkPalette,
  floorPalette,
  layout,
  lightPalette,
  opacity,
  radius,
  shadow,
  spacing,
  typography,
} from './tokens'

// The typography with plain number and string types, so that withTextScale can return other numbers.
type Widen<T> = T extends number
  ? number
  : T extends string
    ? string
    : { -readonly [K in keyof T]: Widen<T[K]> }

export type AppTheme = {
  dark: boolean
  colors: Readonly<Record<keyof typeof lightPalette, string>>
  spacing: typeof spacing
  radius: typeof radius
  typography: Widen<typeof typography>
  layout: typeof layout
  shadow: typeof shadow
  opacity: typeof opacity
  categories: Readonly<Record<CategoryId, CategoryStyle>>
  floor: typeof floorPalette
}

const sharedTheme = { spacing, radius, typography, layout, shadow, opacity } as const

export const lightTheme: AppTheme = {
  dark: false,
  colors: lightPalette,
  categories: categoryPalette.light,
  floor: floorPalette,
  ...sharedTheme,
}

export const darkTheme: AppTheme = {
  dark: true,
  colors: darkPalette,
  categories: categoryPalette.dark,
  floor: floorPalette,
  ...sharedTheme,
}

// A small handheld screen (the Zebra scanner is 320 dp wide) gets bigger text everywhere, so that it can be read at arm's length.
export const SMALL_SCREEN_WIDTH = 360
export const SMALL_SCREEN_TEXT_SCALE = 1.25

const scaleNumbers = <T extends Record<string, number>>(values: T, factor: number): T =>
  Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, Math.round(value * factor)]),
  ) as T

// The same theme with every font size and line height multiplied. Tracking and font names stay.
export function withTextScale(theme: AppTheme, factor: number): AppTheme {
  const { size, lineHeight, displaySize, screenTitleSize, countSize, appNameSize } =
    theme.typography
  return {
    ...theme,
    typography: {
      ...theme.typography,
      size: scaleNumbers(size, factor),
      lineHeight: scaleNumbers(lineHeight, factor),
      displaySize: Math.round(displaySize * factor),
      screenTitleSize: Math.round(screenTitleSize * factor),
      countSize: Math.round(countSize * factor),
      appNameSize: Math.round(appNameSize * factor),
    },
  }
}
