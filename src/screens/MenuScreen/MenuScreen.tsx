import { Pressable, ScrollView, Text, View } from 'react-native'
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
        <View
          style={{
            padding: theme.spacing.xl,
            borderRadius: theme.radius.extraLarge,
            backgroundColor: theme.colors.primaryContainer,
          }}
        >
          <Text
            style={{
              color: theme.colors.onPrimaryContainer,
              fontFamily: theme.typography.family.bold,
              fontSize: theme.typography.size.heading,
              lineHeight: theme.typography.lineHeight.heading,
            }}
          >
            {format(messages.home.signedInAs, { name: who })}
          </Text>
        </View>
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
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.spacing.md,
                paddingHorizontal: theme.spacing.lg,
                borderRadius: theme.radius.extraLarge,
                borderWidth: theme.layout.borderWidth,
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.surface,
                opacity: pressed ? theme.opacity.pressed : 1,
              })}
            >
              <View
                importantForAccessibility="no-hide-descendants"
                accessibilityElementsHidden
                style={{
                  width: theme.layout.menuBadgeSize,
                  height: theme.layout.menuBadgeSize,
                  borderRadius: theme.radius.pill,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: theme.colors.primaryContainer,
                }}
              >
                <Text style={{ ...textStyle, color: theme.colors.onPrimaryContainer }}>
                  {label.charAt(0)}
                </Text>
              </View>
              <Text style={{ ...textStyle, flex: 1, color: theme.colors.text }}>{label}</Text>
              <Text style={{ ...textStyle, color: theme.colors.textSecondary }}>›</Text>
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
            borderRadius: theme.radius.pill,
            borderWidth: theme.layout.borderWidth,
            borderColor: theme.colors.border,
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
