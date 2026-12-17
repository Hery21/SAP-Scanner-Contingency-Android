import { Modal, Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { Button } from '../Button/Button'

export type ConfirmDialogProps = {
  visible: boolean
  title: string
  body: string
  cancelLabel: string
  confirmLabel: string
  onCancel: () => void
  onConfirm: () => void
  testID?: string
}

// A question with two answers, drawn in the app. The system alert does not show on web, so a question on every platform is this dialog.
export function ConfirmDialog({
  visible,
  title,
  body,
  cancelLabel,
  confirmLabel,
  onCancel,
  onConfirm,
  testID,
}: ConfirmDialogProps) {
  const { theme } = useAppTheme()
  const { family, size, lineHeight } = theme.typography
  return (
    <Modal transparent animationType="fade" visible={visible} onRequestClose={onCancel}>
      <View
        testID={testID}
        accessibilityViewIsModal
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: theme.layout.screenPadding,
          backgroundColor: theme.colors.overlay,
        }}
      >
        <View
          accessibilityRole="alert"
          style={{
            width: '100%',
            maxWidth: 360,
            gap: theme.spacing.md,
            padding: theme.layout.screenPadding,
            borderRadius: theme.layout.sheetRadius,
            backgroundColor: theme.colors.surface,
          }}
        >
          <Text
            accessibilityRole="header"
            style={{
              color: theme.colors.text,
              fontFamily: family.bold,
              fontSize: size.titleSmall,
              lineHeight: lineHeight.titleSmall,
            }}
          >
            {title}
          </Text>
          <Text
            style={{
              color: theme.colors.textSecondary,
              fontFamily: family.regular,
              fontSize: size.body,
              lineHeight: lineHeight.body,
            }}
          >
            {body}
          </Text>
          <Button label={confirmLabel} onPress={onConfirm} variant="navy" />
          <Button label={cancelLabel} onPress={onCancel} variant="secondary" />
        </View>
      </View>
    </Modal>
  )
}
