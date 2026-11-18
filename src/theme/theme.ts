import {
  darkPalette,
  elevation,
  layout,
  lightPalette,
  opacity,
  radius,
  shadow,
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
  shadow: typeof shadow
  opacity: typeof opacity
}

const sharedTheme = { spacing, radius, typography, layout, elevation, shadow, opacity } as const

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
