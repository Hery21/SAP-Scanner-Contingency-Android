import { Modal, Text, View } from 'react-native'
import { format } from '../../i18n/format'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'
import { Button } from '../Button/Button'

// The card is as wide as the screen, up to this, so that it does not stretch over a tablet.
export const DUPLICATE_DIALOG_MAX_WIDTH = 360

export type DuplicateScanDialogProps = {
  visible: boolean
  // The code that was scanned again.
  code: string
  // The time of the earlier scan, written as HH:mm:ss.
  earlierTime: string
  onDismiss: () => void
}

// The warning that a code was scanned before. The scan itself was taken: this only says so. It stays open until its button is pressed or the
// back button of Android is (the modal reports it). A press next to it does NOT close it, so a stray press cannot dismiss a warning, and a scan
// that comes in meanwhile does not close it either. It has no animation: a warning should be there at once. The Modal of React Native draws it,
// so it covers the tab bar. visible is passed on to the Modal explicitly, because the Modal of the tests only draws its content then.
// The ids: duplicate-dialog-backdrop, duplicate-dialog, duplicate-dialog-icon, -title, -code, -body and -dismiss.
export function DuplicateScanDialog({
  visible,
  code,
  earlierTime,
  onDismiss,
}: DuplicateScanDialogProps) {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  if (!visible) return null
  return (
    <Modal visible transparent animationType="none" onRequestClose={onDismiss}>
      <View
        testID="duplicate-dialog-backdrop"
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          padding: theme.layout.screenPadding,
          backgroundColor: theme.colors.overlay,
        }}
      >
        <View
          testID="duplicate-dialog"
          accessibilityRole="alert"
          style={{
            width: '100%',
            maxWidth: DUPLICATE_DIALOG_MAX_WIDTH,
            alignItems: 'center',
            gap: theme.spacing.md,
            padding: theme.spacing.xl,
            borderRadius: theme.radius.large,
            borderWidth: theme.layout.borderWidth,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.surfaceRaised,
            boxShadow: '0px 8px 24px ' + theme.colors.overlay,
          }}
        >
          <View
            testID="duplicate-dialog-icon"
            accessibilityElementsHidden
            importantForAccessibility="no-hide-descendants"
            style={{
              width: theme.layout.touchTargetMinimum,
              height: theme.layout.touchTargetMinimum,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: theme.radius.pill,
              backgroundColor: theme.colors.warningContainer,
            }}
          >
            <Text
              style={{
                color: theme.colors.warning,
                fontFamily: theme.typography.family.bold,
                fontSize: theme.typography.size.title,
                lineHeight: theme.typography.lineHeight.title,
              }}
            >
              !
            </Text>
          </View>
          <Text
            testID="duplicate-dialog-title"
            accessibilityRole="header"
            style={{
              color: theme.colors.text,
              fontFamily: theme.typography.family.bold,
              fontSize: theme.typography.size.title,
              lineHeight: theme.typography.lineHeight.title,
              textAlign: 'center',
            }}
          >
            {messages.scan.duplicateTitle}
          </Text>
          <Text
            testID="duplicate-dialog-code"
            style={{
              color: theme.colors.text,
              fontFamily: theme.typography.family.medium,
              fontSize: theme.typography.size.bodyLarge,
              lineHeight: theme.typography.lineHeight.bodyLarge,
              textAlign: 'center',
            }}
          >
            {code}
          </Text>
          <Text
            testID="duplicate-dialog-body"
            style={{
              color: theme.colors.textSecondary,
              fontFamily: theme.typography.family.regular,
              fontSize: theme.typography.size.body,
              lineHeight: theme.typography.lineHeight.body,
              textAlign: 'center',
            }}
          >
            {format(messages.scan.duplicateBody, { time: earlierTime })}
          </Text>
          <View style={{ alignSelf: 'stretch', marginTop: theme.spacing.sm }}>
            <Button
              label={messages.scan.duplicateDismiss}
              onPress={onDismiss}
              testID="duplicate-dialog-dismiss"
            />
          </View>
        </View>
      </View>
    </Modal>
  )
}
