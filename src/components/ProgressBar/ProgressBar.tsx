import { Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

export type ProgressBarProps = {
  // "2 of 3", worded by the screen.
  label: string
  count: number
  target: number
  // The parts add -label, -track and -fill.
  testID?: string
}

// The count against the target: the words above a bar that fills as the batches come in.
export function ProgressBar({ label, count, target, testID }: ProgressBarProps) {
  const { theme } = useAppTheme()
  const part = (suffix: string) => (testID === undefined ? undefined : testID + suffix)
  const share = target > 0 ? Math.min(count / target, 1) : 0
  return (
    <View testID={testID} style={{ gap: theme.spacing.xs }}>
      <Text
        testID={part('-label')}
        accessibilityLiveRegion="polite"
        style={{
          textAlign: 'center',
          color: theme.colors.text,
          fontFamily: theme.typography.family.semibold,
          fontSize: theme.typography.size.body,
          lineHeight: theme.typography.lineHeight.body,
        }}
      >
        {label}
      </Text>
      <View
        testID={part('-track')}
        style={{
          height: theme.layout.progressHeight,
          overflow: 'hidden',
          borderRadius: theme.radius.pill,
          backgroundColor: theme.colors.border,
        }}
      >
        <View
          testID={part('-fill')}
          style={{
            width: `${share * 100}%`,
            height: '100%',
            borderRadius: theme.radius.pill,
            backgroundColor: theme.colors.primary,
          }}
        />
      </View>
    </View>
  )
}
