import { View } from 'react-native'
import Svg, { G, Polygon, Polyline, Text as SvgText } from 'react-native-svg'
import { useAppTheme } from '../../theme/useAppTheme'
import {
  baleFaces,
  baleLines,
  flatSquare,
  floorBounds,
  platformFaces,
  slotsOf,
  squareCentre,
  toPoints,
} from './floorGeometry'

// More than this many batches and the floor is left out.
export const MAX_FLOOR_BATCHES = 40

// The signature of the scan screen: a loading floor that fills one bale for each scan. It counts, it is not a map of where the bales are on the truck.
// Slots are drawn from the back (index 0) to the front, so a bale hides what is behind it.
export function LoadingFloor({
  total,
  scanned,
  testID,
}: {
  total: number
  scanned: number
  testID?: string
}) {
  const { theme } = useAppTheme()
  const { floor, colors } = theme
  const bounds = floorBounds(total)
  const platform = platformFaces(total)
  return (
    <View
      testID={testID}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ flex: 1 }}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox={`${bounds.minX} ${bounds.minY} ${bounds.width} ${bounds.height}`}
      >
        <Polygon points={toPoints(platform.left)} fill={floor.platformLeft} />
        <Polygon points={toPoints(platform.right)} fill={floor.platformRight} />
        <Polygon points={toPoints(platform.top)} fill={floor.platformTop} />
        {slotsOf(total, scanned).map((slot) => {
          if (slot.state === 'bale') {
            const faces = baleFaces(slot)
            const { straps, layers } = baleLines(slot)
            return (
              <G key={slot.index} testID={`${testID}-bale`}>
                <Polygon points={toPoints(faces.left)} fill={floor.baleLeft} />
                <Polygon points={toPoints(faces.right)} fill={floor.baleRight} />
                <Polygon points={toPoints(faces.top)} fill={floor.baleTop} />
                {layers.map((line, index) => (
                  <Polyline
                    key={'l' + index}
                    points={toPoints(line)}
                    stroke={floor.layerLine}
                    strokeWidth={0.8}
                    fill="none"
                  />
                ))}
                {straps.map((line, index) => (
                  <Polyline
                    key={'s' + index}
                    points={toPoints(line)}
                    stroke={floor.strap}
                    strokeWidth={1.8}
                    fill="none"
                    strokeLinejoin="round"
                  />
                ))}
              </G>
            )
          }
          const next = slot.state === 'next'
          const [cx, cy] = squareCentre(slot)
          return (
            <G key={slot.index} testID={`${testID}-${slot.state}`}>
              <Polygon
                points={toPoints(flatSquare(slot))}
                fill={next ? floor.next : floor.emptyFill}
                stroke={next ? colors.onNavy : floor.emptyOutline}
                strokeWidth={next ? 2.5 : 1.2}
                strokeDasharray={next ? undefined : '5,4'}
              />
              {next ? (
                <SvgText
                  x={cx}
                  y={cy + 8}
                  fontSize={23}
                  fontFamily={theme.typography.family.bold}
                  fill={colors.onNavy}
                  textAnchor="middle"
                >
                  {slot.index + 1}
                </SvgText>
              ) : null}
            </G>
          )
        })}
      </Svg>
    </View>
  )
}
