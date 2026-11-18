import { useState } from 'react'
import { Modal, Pressable, Text, View } from 'react-native'
import Svg, { Circle, Path } from 'react-native-svg'
import { useAuth } from '../../auth/useAuth'
import { readApiMode } from '../../config/apiMode/apiMode'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'
import { Button } from '../Button/Button'

export type UserMenuButtonProps = {
  // The line about the API is for a system administrator, in a development build only.
  showDevTools?: boolean
}

// The person button of the header. It opens a small menu with the name of the user and Sign out. The Android back button closes it.
export function UserMenuButton({ showDevTools = __DEV__ }: UserMenuButtonProps) {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  const { session, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const size = theme.layout.iconLarge
  const name =
    session === null ? '' : session.user.name !== '' ? session.user.name : session.user.userName
  const showApi = showDevTools && (session?.user.roles.includes('Administrator') ?? false)
  return (
    <>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={messages.home.account}
        onPress={() => setOpen(true)}
        testID="user-menu-button"
        style={{
          minWidth: theme.layout.touchTargetMinimum,
          minHeight: theme.layout.touchTargetMinimum,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Svg
          width={size}
          height={size}
          viewBox="0 0 24 24"
          fill="none"
          stroke={theme.colors.onBrand}
          strokeWidth={theme.layout.iconStroke}
          strokeLinecap="round"
        >
          <Circle cx={12} cy={8} r={4} />
          <Path d="M4 21c0-4 4-6 8-6s8 2 8 6" />
        </Svg>
      </Pressable>
      <Modal transparent animationType="fade" visible={open} onRequestClose={() => setOpen(false)}>
        <Pressable
          testID="user-menu-backdrop"
          accessibilityLabel={messages.home.account}
          onPress={() => setOpen(false)}
          style={{
            flex: 1,
            alignItems: 'flex-end',
            padding: theme.layout.screenPadding,
            backgroundColor: theme.colors.overlay,
          }}
        >
          <View
            style={{
              alignSelf: 'stretch',
              maxWidth: theme.layout.popoverMaxWidth,
              padding: theme.spacing.lg,
              gap: theme.spacing.md,
              borderRadius: theme.radius.large,
              backgroundColor: theme.colors.surfaceRaised,
            }}
          >
            <Text
              style={{
                color: theme.colors.text,
                fontFamily: theme.typography.family.semibold,
                fontSize: theme.typography.size.titleSmall,
                lineHeight: theme.typography.lineHeight.titleSmall,
              }}
            >
              {name}
            </Text>
            {showApi ? (
              <Text
                testID="user-menu-dev-api"
                style={{
                  color: theme.colors.textSecondary,
                  fontSize: theme.typography.size.bodySmall,
                }}
              >
                {readApiMode() === 'mock' ? messages.home.devApiMock : messages.home.devApiLive}
              </Text>
            ) : null}
            <Button
              label={messages.home.signOut}
              variant="secondary"
              onPress={() => {
                setOpen(false)
                void signOut()
              }}
            />
          </View>
        </Pressable>
      </Modal>
    </>
  )
}
