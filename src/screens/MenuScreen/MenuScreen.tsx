import { Pressable, ScrollView, Text } from 'react-native'
import { Stack } from 'expo-router'
import { useAuth } from '../../auth/useAuth'
import { format } from '../../i18n/format'
import { useI18n } from '../../i18n/useI18n'
import { MENU } from '../../modules/registry'
import { localize, resolvePath, visibleMenu } from '../../spec/engine'
import type { MenuNode } from '../../spec/types'
import { userProfileOf } from '../../spec/userProfile'
import { useAppTheme } from '../../theme/useAppTheme'

export type MenuScreenProps = {
  // The ids below Home: [] is Home, ['pulp'] is the menu of Pulp.
  path: readonly string[]
  onNavigate: (href: string) => void
}

// Home and every submenu: one column of big buttons, drawn from the menu that this user may see.
export function MenuScreen({ path, onNavigate }: MenuScreenProps) {
  const { theme } = useAppTheme()
  const { language, messages } = useI18n()
  const { session } = useAuth()
  const root = session === null ? null : visibleMenu(MENU, userProfileOf(session.user))
  const found = root === null ? null : resolvePath(root, path)
  const isHome = path.length === 0
  const who =
    session === null ? null : session.user.name !== '' ? session.user.name : session.user.userName

  const open = (node: MenuNode) =>
    onNavigate(
      node.screen !== undefined
        ? `/loading/${node.screen}`
        : node.children !== undefined
          ? `/menu/${[...path, node.id].join('/')}`
          : '/not-available',
    )

  const textStyle = {
    fontFamily: theme.typography.family.semibold,
    fontSize: theme.typography.size.titleSmall,
    lineHeight: theme.typography.lineHeight.titleSmall,
  }

  return (
    <ScrollView
      testID="menu-screen"
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      contentContainerStyle={{ padding: theme.layout.screenPadding, gap: theme.spacing.lg }}
    >
      <Stack.Screen options={{ title: localize(found?.node.title ?? MENU.title, language) }} />
      {isHome && who !== null ? (
        <Text
          style={{
            color: theme.colors.text,
            fontFamily: theme.typography.family.medium,
            fontSize: theme.typography.size.bodyLarge,
            lineHeight: theme.typography.lineHeight.bodyLarge,
          }}
        >
          {format(messages.home.signedInAs, { name: who })}
        </Text>
      ) : null}
      {found === null ? (
        session === null ? null : (
          <Text style={{ color: theme.colors.text, fontSize: theme.typography.size.bodyLarge }}>
            {messages.home.notAvailableBody}
          </Text>
        )
      ) : (
        (found.node.children ?? []).map((node) => {
          const label = localize(node.title, language)
          return (
            <Pressable
              key={node.id}
              testID={`menu-button-${node.id}`}
              accessibilityRole="button"
              accessibilityLabel={label}
              onPress={() => open(node)}
              style={({ pressed }) => ({
                alignSelf: 'stretch',
                minHeight: theme.layout.menuButtonHeight,
                justifyContent: 'center',
                alignItems: 'center',
                paddingHorizontal: theme.spacing.lg,
                borderRadius: theme.radius.medium,
                backgroundColor: pressed ? theme.colors.primaryPressed : theme.colors.primary,
              })}
            >
              <Text style={{ ...textStyle, color: theme.colors.onPrimary }}>{label}</Text>
            </Pressable>
          )
        })
      )}
      {isHome && found !== null ? (
        <Text
          style={{
            color: theme.colors.textSecondary,
            textAlign: 'center',
            fontSize: theme.typography.size.body,
            lineHeight: theme.typography.lineHeight.body,
          }}
        >
          {messages.home.clickToContinue}
        </Text>
      ) : null}
      {isHome ? (
        <Pressable
          testID="menu-settings"
          accessibilityRole="button"
          accessibilityLabel={messages.home.settings}
          onPress={() => onNavigate('/settings')}
          style={{
            alignSelf: 'stretch',
            minHeight: theme.layout.touchTargetMinimum,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Text style={{ ...textStyle, color: theme.colors.primary }}>
            {messages.home.settings}
          </Text>
        </Pressable>
      ) : null}
    </ScrollView>
  )
}
