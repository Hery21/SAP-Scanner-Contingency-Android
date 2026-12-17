import { useState } from 'react'
import { Modal, Pressable, Text, useWindowDimensions, View } from 'react-native'
import { useAuth } from '../../auth/useAuth'
import { useI18n } from '../../i18n/useI18n'
import { defaultDraftStore } from '../../pulp/draftStore/defaultDraftStore'
import { SMALL_SCREEN_WIDTH } from '../../theme/theme'
import { useAppTheme } from '../../theme/useAppTheme'
import { HeaderActions } from '../HeaderActions/HeaderActions'
import { Icon } from '../Icon/Icon'
import { NavyHeader } from '../NavyHeader/NavyHeader'

// Under this height (dp) the header is drawn tighter.
const SHORT_SCREEN = 760

// The one header of every screen after log in: who is logged in, and the language and theme toggles. Pressing the user opens the
// log out pop-up.
export function UserHeader() {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  const { session, logOut } = useAuth()
  const { height, width } = useWindowDimensions()
  const [asking, setAsking] = useState(false)
  const short = height < SHORT_SCREEN
  const { family, size, tracking } = theme.typography
  if (session === null) return null
  const who = session.user.name !== '' ? session.user.name : session.user.userName
  const side = width <= SMALL_SCREEN_WIDTH ? 36 : short ? 44 : 52
  return (
    <NavyHeader compact={short}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
        <Pressable
          testID="operator-card"
          accessibilityRole="button"
          accessibilityLabel={`${messages.home.signedInLabel} ${who}`}
          onPress={() => setAsking(true)}
          style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}
        >
          <View
            style={{
              width: side,
              height: side,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: theme.radius.button,
              backgroundColor: theme.colors.onNavyButton,
            }}
          >
            <Icon name="user" size={Math.round(side * 0.6)} color={theme.colors.onNavy} />
          </View>
          <View style={{ flexShrink: 1 }}>
            <Text
              // one line: the name shrinks to fit the room beside the toggles
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.6}
              style={{
                color: theme.colors.onNavy,
                fontFamily: family.bold,
                fontSize: size.titleSmall + 1,
                letterSpacing: tracking,
              }}
            >
              {who}
            </Text>
            {session.user.roles.length === 0 ? null : (
              <Text
                testID="operator-role"
                numberOfLines={1}
                style={{
                  color: theme.colors.onNavyMuted,
                  fontFamily: family.regular,
                  fontSize: size.bodySmall,
                }}
              >
                {session.user.roles.join(', ')}
              </Text>
            )}
          </View>
        </Pressable>
        <HeaderActions onNavy />
      </View>
      <Modal
        transparent
        animationType="fade"
        visible={asking}
        onRequestClose={() => setAsking(false)}
      >
        <Pressable
          testID="log-out-backdrop"
          onPress={() => setAsking(false)}
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            padding: theme.layout.screenPadding,
            backgroundColor: theme.colors.overlay,
          }}
        >
          <View
            // A press inside the card must not reach the backdrop.
            onStartShouldSetResponder={() => true}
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
              style={{
                color: theme.colors.text,
                fontFamily: family.bold,
                fontSize: size.titleSmall + 2,
                textAlign: 'center',
              }}
            >
              {who}
            </Text>
            <Pressable
              testID="log-out-button"
              accessibilityRole="button"
              onPress={() => {
                setAsking(false)
                // The saved scans of this user go at log-out, not when the session only expires.
                void defaultDraftStore.clearUser(session.user.employeeId).then(() => logOut())
              }}
              style={{
                minHeight: theme.layout.primaryButtonHeight,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: theme.spacing.sm,
                borderRadius: theme.radius.button,
                backgroundColor: theme.colors.errorContainer,
                borderWidth: theme.layout.inputBorderWidth,
                borderColor: theme.colors.error,
              }}
            >
              <Icon name="logOut" size={theme.layout.iconLarge} color={theme.colors.error} />
              <Text
                style={{
                  color: theme.colors.error,
                  fontFamily: family.bold,
                  fontSize: size.bodyLarge,
                }}
              >
                {messages.home.logOut}
              </Text>
            </Pressable>
            <Pressable
              testID="log-out-cancel"
              accessibilityRole="button"
              onPress={() => setAsking(false)}
              style={{
                minHeight: theme.layout.touchTargetMinimum,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text
                style={{
                  color: theme.colors.textSecondary,
                  fontFamily: family.semibold,
                  fontSize: size.body,
                }}
              >
                {messages.form.cancel}
              </Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </NavyHeader>
  )
}
