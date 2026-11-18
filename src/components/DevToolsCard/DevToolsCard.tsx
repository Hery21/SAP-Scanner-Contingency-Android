import { Text, View } from 'react-native'
import type { ApiMode } from '../../config/apiMode/resolveApiMode'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'
import { Button } from '../Button/Button'

export type DevToolsCardProps = {
  // Which API this development build talks to.
  apiMode: ApiMode
  // The sign-out button is there only while someone is signed in.
  signedIn: boolean
  onWrite: () => void
  onSignOut: () => void
  // Opens the preview of a form. The button is there only when this is given.
  onPreview?: () => void
  // The loading screens of the PRD, one button each. Only when onOpenScreen is given (the home page gives it while somebody is signed in).
  screens?: readonly { readonly id: string; readonly label: string }[]
  onOpenScreen?: (id: string) => void
}

// Everything that exists in development only, in one card: a small badge that says so, a title, the line that says which API is used (with a dot:
// amber for the mock, green for the real backend), and the buttons, one under the other and as wide as the card. The explanation is said once,
// by the badge and the title, so a label can be a verb of a few words and fit on one line. It goes when the real screens come.
// The ids: dev-tools, dev-tools-badge, dev-tools-title, dev-tools-status-dot, home-api-mode, home-dev-write and home-dev-sign-out.
export function DevToolsCard({
  apiMode,
  signedIn,
  onWrite,
  onSignOut,
  onPreview,
  screens,
  onOpenScreen,
}: DevToolsCardProps) {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  const mock = apiMode === 'mock'
  return (
    <View
      testID="dev-tools"
      style={{
        gap: theme.spacing.md,
        padding: theme.spacing.lg,
        borderRadius: theme.radius.large,
        borderWidth: theme.layout.borderWidth,
        borderColor: theme.colors.border,
        backgroundColor: theme.colors.surface,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: theme.spacing.sm,
        }}
      >
        <View
          testID="dev-tools-badge"
          style={{
            paddingHorizontal: theme.spacing.sm,
            paddingVertical: theme.spacing.xs,
            borderRadius: theme.radius.pill,
            backgroundColor: theme.colors.warningContainer,
          }}
        >
          <Text
            style={{
              color: theme.colors.warning,
              fontFamily: theme.typography.family.semibold,
              fontSize: theme.typography.size.caption,
              lineHeight: theme.typography.lineHeight.caption,
            }}
          >
            {messages.home.devBadge}
          </Text>
        </View>
        <Text
          testID="dev-tools-title"
          accessibilityRole="header"
          style={{
            flexShrink: 1,
            color: theme.colors.text,
            fontFamily: theme.typography.family.semibold,
            fontSize: theme.typography.size.body,
            lineHeight: theme.typography.lineHeight.body,
          }}
        >
          {messages.home.devTitle}
        </Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.sm }}>
        <View
          testID="dev-tools-status-dot"
          style={{
            width: theme.spacing.sm,
            height: theme.spacing.sm,
            borderRadius: theme.radius.pill,
            backgroundColor: mock ? theme.colors.warning : theme.colors.success,
          }}
        />
        <Text
          testID="home-api-mode"
          style={{
            flex: 1,
            color: theme.colors.textSecondary,
            fontFamily: theme.typography.family.regular,
            fontSize: theme.typography.size.bodySmall,
            lineHeight: theme.typography.lineHeight.bodySmall,
          }}
        >
          {mock ? messages.home.devApiMock : messages.home.devApiLive}
        </Text>
      </View>
      <View style={{ gap: theme.spacing.sm }}>
        <Button
          label={messages.home.devWrite}
          onPress={onWrite}
          variant="secondary"
          testID="home-dev-write"
        />
        {onOpenScreen === undefined
          ? null
          : (screens ?? []).map((screen) => (
              <Button
                key={screen.id}
                label={screen.label}
                onPress={() => onOpenScreen(screen.id)}
                testID={'home-dev-open-' + screen.id}
              />
            ))}
        {onPreview === undefined ? null : (
          <Button
            label={messages.home.devPreview}
            onPress={onPreview}
            variant="secondary"
            testID="home-dev-preview"
          />
        )}
        {signedIn ? (
          <Button
            label={messages.home.devSignOut}
            onPress={onSignOut}
            variant="secondary"
            testID="home-dev-sign-out"
          />
        ) : null}
      </View>
    </View>
  )
}
