import { Pressable, Text, View } from 'react-native'
import {
  STEP_IDS,
  STEP_LABELS,
  type StepId,
  type StepState,
} from '../../devtools/menuBuilder/guide'
import { useAppTheme } from '../../theme/useAppTheme'

type StepBarProps = {
  statuses: Record<StepId, StepState>
  current: StepId
  onSelect: (step: StepId) => void
}

const MARK: Record<StepState['state'], string> = { empty: '', ok: '✓ ', problems: '! ' }

// The four steps, always in view. Any step can be opened at any time: nothing is locked, so a step can be skipped and come back to. Under each name is what is in it now.
export function StepBar({ statuses, current, onSelect }: StepBarProps) {
  const { theme } = useAppTheme()
  return (
    <View
      testID="step-bar"
      accessibilityRole="tablist"
      style={{
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: theme.spacing.sm,
        padding: theme.spacing.md,
        borderBottomWidth: theme.layout.borderWidth,
        borderBottomColor: theme.colors.border,
        backgroundColor: theme.colors.surface,
      }}
    >
      {STEP_IDS.map((id) => {
        const selected = id === current
        const status = statuses[id]
        const state = { selected }
        return (
          <Pressable
            key={id}
            accessibilityRole="tab"
            accessibilityLabel={'Step ' + String(id) + ': ' + STEP_LABELS[id]}
            accessibilityState={state}
            onPress={() => onSelect(id)}
            testID={'step-' + String(id)}
            style={{
              flexGrow: 1,
              minWidth: 150,
              minHeight: theme.layout.touchTargetMinimum,
              justifyContent: 'center',
              paddingHorizontal: theme.spacing.md,
              paddingVertical: theme.spacing.xs,
              borderRadius: theme.radius.medium,
              borderWidth: theme.layout.borderWidth,
              borderColor: selected ? theme.colors.primary : theme.colors.border,
              backgroundColor: selected ? theme.colors.infoContainer : theme.colors.surface,
            }}
          >
            <Text
              style={{
                color: theme.colors.text,
                fontFamily: selected
                  ? theme.typography.family.bold
                  : theme.typography.family.medium,
                fontSize: theme.typography.size.body,
                lineHeight: theme.typography.lineHeight.body,
              }}
            >
              {String(id) + '. ' + STEP_LABELS[id]}
            </Text>
            <Text
              testID={'step-note-' + String(id)}
              style={{
                color: status.state === 'problems' ? theme.colors.text : theme.colors.textSecondary,
                fontFamily:
                  status.state === 'problems'
                    ? theme.typography.family.bold
                    : theme.typography.family.regular,
                fontSize: theme.typography.size.caption,
                lineHeight: theme.typography.lineHeight.caption,
              }}
            >
              {MARK[status.state] + status.note}
            </Text>
          </Pressable>
        )
      })}
    </View>
  )
}
