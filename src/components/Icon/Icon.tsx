import type { ReactElement } from 'react'
import { View } from 'react-native'
import Svg, { Circle, Ellipse, Path, Rect } from 'react-native-svg'
import { useAppTheme } from '../../theme/useAppTheme'

// The line icons of the Visual Dashboard (24 x 24, 2px round strokes). An icon is added here by the unit that first draws it.
const DRAWINGS = {
  pulp: (
    <>
      <Ellipse cx={7} cy={7} rx={4} ry={2.5} />
      <Path d="M3 7v9c0 1.4 1.8 2.5 4 2.5s4-1.1 4-2.5V7" />
      <Ellipse cx={17} cy={12} rx={4} ry={2.5} />
      <Path d="M13 12v7c0 1.4 1.8 2.5 4 2.5s4-1.1 4-2.5v-7" />
    </>
  ),
  apr: (
    <>
      <Path d="M6 2h8l5 5v15H6z" />
      <Path d="M14 2v5h5M9 12h7M9 16h7M9 19h5" />
    </>
  ),
  aprSmg: (
    <>
      <Path d="M3 21V10l6 4v-4l6 4V5h5v16z" />
      <Path d="M15 5V2h3v3M7 18h2M12 18h2M17 18h2" />
    </>
  ),
  apy: (
    <>
      <Rect x={3} y={5} width={18} height={14} rx={7} />
      <Circle cx={8} cy={12} r={3} />
      <Path d="M8 9v6M11 9v6" />
    </>
  ),
  binToBin: (
    <>
      <Path d="M4 8a8 8 0 0 1 14-3l2 2" />
      <Path d="M20 3v4h-4M20 16a8 8 0 0 1-14 3l-2-2" />
      <Path d="M4 21v-4h4" />
      <Path d="M8 12h8M13 9l3 3-3 3" />
    </>
  ),
  ihp: (
    <>
      <Path d="m3 7 9-5 9 5-9 5z" />
      <Path d="M3 7v10l9 5 9-5V7M12 12v10" />
      <Path d="m9 5 9 5" />
    </>
  ),
  intercompany: (
    <>
      <Path d="M2 21V9l5 3V9l5 3v9zM15 21V3h5v18" />
      <Path d="M3 4h9M9 1l3 3-3 3" />
    </>
  ),
  back: <Path d="M19 12H5M11 6l-6 6 6 6" />,
  check: <Path d="m5 12 5 5L20 7" />,
  success: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="m8 12.5 3 3 5-6" />
    </>
  ),
  error: (
    <>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 7.5v5.5M12 16.5h.01" />
    </>
  ),
  warning: (
    <>
      <Path d="M10.3 3.9 2.5 18a2 2 0 0 0 1.8 3h15.4a2 2 0 0 0 1.8-3l-7.8-14.1a2 2 0 0 0-3.4 0Z" />
      <Path d="M12 9v4M12 17h.01" />
    </>
  ),
  scan: (
    <>
      <Path d="M4 8V4h4M16 4h4v4M20 16v4h-4M8 20H4v-4" />
      <Path d="M8 9v6M11 8v8M14 9v6M17 8v8" />
    </>
  ),
  offline: (
    <Path d="M3 3l18 18M5 12.5a10 10 0 0 1 4-2.3M2 9a15 15 0 0 1 4-2.6M10.5 5a15 15 0 0 1 11.5 4M15.5 10.8a10 10 0 0 1 3.5 1.7M8.5 16a5 5 0 0 1 6.5-.5M12 19.5h.01" />
  ),
  save: <Path d="M12 3v12M7 11l5 5 5-5M4 20h16" />,
  chevronRight: <Path d="m9 6 6 6-6 6" />,
  truck: (
    <>
      <Path d="M2 6h11v11H2zM13 10h4l4 4v3h-8" />
      <Circle cx={7} cy={18} r={2} />
      <Circle cx={17} cy={18} r={2} />
    </>
  ),
  eye: (
    <>
      <Path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <Circle cx={12} cy={12} r={3} />
    </>
  ),
  eyeOff: (
    <>
      <Path d="M9.9 5.2A10 10 0 0 1 12 5c6.5 0 10 7 10 7a18 18 0 0 1-2.3 3.3M6.6 6.6C3.6 8.5 2 12 2 12s3.5 7 10 7a10 10 0 0 0 5.4-1.6" />
      <Path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18" />
    </>
  ),
  lock: (
    <>
      <Rect x={5} y={11} width={14} height={10} rx={2} />
      <Path d="M8 11V7a4 4 0 0 1 8 0v4M12 15v2" />
    </>
  ),
  document: (
    <>
      <Path d="M6 2h8l5 5v15H6z" />
      <Path d="M14 2v5h5M9 13h7M9 17h5" />
    </>
  ),
  user: (
    <>
      <Circle cx={12} cy={8} r={4} />
      <Path d="M4 21a8 8 0 0 1 16 0" />
    </>
  ),
} satisfies Record<string, ReactElement>

export type IconName = keyof typeof DRAWINGS
export const ICON_NAMES = Object.keys(DRAWINGS) as IconName[]

export const isIconName = (value: string): value is IconName => value in DRAWINGS

// Decorative: the label next to an icon names it for a screen reader.
export function Icon({ name, size, color }: { name: IconName; size?: number; color?: string }) {
  const { theme } = useAppTheme()
  const side = size ?? theme.layout.iconLarge
  return (
    <View accessible={false}>
      <Svg
        testID={'icon-' + name}
        width={side}
        height={side}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color ?? theme.colors.primary}
        strokeWidth={theme.layout.iconStroke}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {DRAWINGS[name]}
      </Svg>
    </View>
  )
}
