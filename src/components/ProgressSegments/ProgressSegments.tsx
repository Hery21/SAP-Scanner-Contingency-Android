import { View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

// More segments than this are too thin to count, so the bar is continuous.
export const MAX_SEGMENTS = 40

// One segment per expected batch, filled as they come in. Decorative: the count is said in words next to it.
export function ProgressSegments({
  count,
  target,
  fill,
  track,
  height,
  testID,
}: {
  count: number
  target: number
  fill: string
  track: string
  height: number
  testID?: string
}) {
  const { theme } = useAppTheme()
  const done = Math.min(Math.max(count, 0), target)
  const wide = target > MAX_SEGMENTS
  return (
    <View
      testID={testID}
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{
        flexDirection: 'row',
        gap: wide ? 0 : 3,
        height,
        overflow: 'hidden',
        borderRadius: theme.radius.none + 2,
      }}
    >
      {wide ? (
        <>
          <View testID={testID && testID + '-fill'} style={{ flex: done, backgroundColor: fill }} />
          <View style={{ flex: target - done, backgroundColor: track }} />
        </>
      ) : (
        Array.from({ length: target }, (_, index) => (
          <View
            key={index}
            testID={testID && testID + (index < done ? '-filled' : '-empty')}
            style={{
              flex: 1,
              borderRadius: 2,
              backgroundColor: index < done ? fill : track,
            }}
          />
        ))
      )}
    </View>
  )
}
