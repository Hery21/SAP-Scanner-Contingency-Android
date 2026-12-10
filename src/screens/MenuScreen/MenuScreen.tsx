import { Stack } from 'expo-router'
import { Image, Pressable, ScrollView, Text, View } from 'react-native'
import { useAuth } from '../../auth/useAuth'
import { Button } from '../../components/Button/Button'
import { Icon, isIconName } from '../../components/Icon/Icon'
import { TaskTile } from '../../components/TaskTile/TaskTile'
import { defaultDraftStore } from '../../pulp/draftStore/defaultDraftStore'
import { readApiMode } from '../../config/apiMode/apiMode'
import { useI18n } from '../../i18n/useI18n'
import { MENU } from '../../modules/registry'
import { localize, resolvePath, visibleMenu } from '../../spec/engine'
import type { MenuNode } from '../../spec/types'
import { userProfileOf } from '../../spec/userProfile'
import { useAppTheme } from '../../theme/useAppTheme'

const homePhoto = require('../../../assets/images/IMG_1442.jpeg') as number
const pulpPhoto = require('../../../assets/images/hero-pulp.jpg') as number

export type MenuScreenProps = {
  // The ids below Home: [] is Home, ['pulp'] is the menu of Pulp.
  path: readonly string[]
  onNavigate: (href: string) => void
  // The line about the API is for a system administrator, in a development build only.
  showDevTools?: boolean
}

// Home has every category for every user; a submenu has the screens that this user may see.
export function MenuScreen({ path, onNavigate, showDevTools = __DEV__ }: MenuScreenProps) {
  const { theme } = useAppTheme()
  const { language, messages } = useI18n()
  const { session, signOut } = useAuth()
  const root = session === null ? null : visibleMenu(MENU, userProfileOf(session.user))
  const found = root === null ? null : resolvePath(root, path)
  // The same place in the whole menu: it is there although the user may not use it.
  const place = resolvePath(MENU, path)
  const isHome = path.length === 0
  const blocked = session !== null && !session.user.contingencyActive
  const who =
    session === null ? null : session.user.name !== '' ? session.user.name : session.user.userName

  const open = (node: MenuNode) => {
    const menu = `/menu/${[...path, node.id].join('/')}`
    const may = found?.node.children?.some((child) => child.id === node.id) === true
    if (node.soon === true) onNavigate('/not-available')
    // A screen that is not for this user opens as a menu, which says so.
    else onNavigate(node.screen !== undefined && may ? `/loading/${node.screen}` : menu)
  }

  const textStyle = {
    fontFamily: theme.typography.family.semibold,
    fontSize: theme.typography.size.titleSmall,
    lineHeight: theme.typography.lineHeight.titleSmall,
  }

  return (
    <ScrollView
      testID="menu-screen"
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      // Home fills the screen, and scrolls only when even the smallest sizes do not fit (large fonts).
      contentContainerStyle={{
        flexGrow: 1,
        padding: theme.layout.screenPadding,
        gap: isHome ? theme.spacing.md : theme.spacing.lg,
      }}
    >
      <Stack.Screen options={{ title: localize(place?.node.title ?? MENU.title, language) }} />
      {isHome || path.join('/') === 'pulp' ? (
        <Image
          testID="menu-photo"
          source={isHome ? homePhoto : pulpPhoto}
          accessibilityIgnoresInvertColors
          style={[
            { width: '100%', borderRadius: theme.radius.card },
            // On Home the photo takes the room that is left, up to its full height.
            isHome
              ? {
                  flex: 1,
                  minHeight: theme.layout.touchTargetMinimum,
                  maxHeight: theme.layout.photoHeight,
                }
              : { height: theme.layout.photoHeight },
          ]}
          resizeMode="cover"
        />
      ) : null}
      {isHome && who !== null ? (
        <View
          testID="operator-card"
          style={{
            marginTop: -theme.spacing.xxxl,
            // marginHorizontal: theme.spacing.md,
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
            padding: theme.spacing.md,
            borderRadius: theme.radius.tile,
            backgroundColor: theme.colors.primary,
            ...theme.shadow.card,
          }}
        >
          <View
            style={{
              width: theme.layout.touchTargetMinimum,
              height: theme.layout.touchTargetMinimum,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: theme.radius.pill,
              backgroundColor: theme.colors.onPrimary,
            }}
          >
            <Icon name="user" />
          </View>
          <View style={{ flexShrink: 1 }}>
            <Text
              style={{ color: theme.colors.onPrimary, fontSize: theme.typography.size.bodySmall }}
            >
              {messages.home.signedInLabel}
            </Text>
            <Text
              style={{
                color: theme.colors.onPrimary,
                fontFamily: theme.typography.family.bold,
                fontSize: theme.typography.size.bodyLarge,
                lineHeight: theme.typography.lineHeight.bodyLarge,
              }}
            >
              {who}
            </Text>
          </View>
        </View>
      ) : null}
      {!isHome && found !== null ? (
        <View
          testID="menu-hero"
          style={{
            marginTop: -theme.spacing.xxxl,
            // marginHorizontal: theme.spacing.md,
            flexDirection: 'row',
            alignItems: 'center',
            gap: theme.spacing.md,
            padding: theme.spacing.lg,
            borderRadius: theme.radius.card,
            backgroundColor: theme.colors.primaryContainer,
          }}
        >
          <View
            style={{
              width: theme.layout.heroIconCircle,
              height: theme.layout.heroIconCircle,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: theme.radius.pill,
              backgroundColor: theme.colors.surface,
            }}
          >
            {isIconName(found.node.id) ? (
              <Icon name={found.node.id} size={theme.layout.iconXLarge} />
            ) : null}
          </View>
          <View style={{ flexShrink: 1 }}>
            <Text
              style={{
                color: theme.colors.text,
                fontFamily: theme.typography.family.bold,
                fontSize: theme.typography.size.heading,
                lineHeight: theme.typography.lineHeight.heading,
              }}
            >
              {localize(found.node.title, language)}
            </Text>
            <Text
              style={{ color: theme.colors.textSecondary, fontSize: theme.typography.size.body }}
            >
              {messages.home.selectTask}
            </Text>
          </View>
        </View>
      ) : null}
      {blocked ? (
        <Text style={{ color: theme.colors.error, fontSize: theme.typography.size.bodyLarge }}>
          {messages.home.contingencyInactive}
        </Text>
      ) : session === null ? null : isHome ? (
        <View
          testID="menu-grid"
          style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.spacing.md }}
        >
          {(MENU.children ?? []).map((node) => (
            <TaskTile
              key={node.id}
              testID={`menu-button-${node.id}`}
              label={localize(node.title, language)}
              icon={isIconName(node.id) ? node.id : undefined}
              onPress={() => open(node)}
            />
          ))}
        </View>
      ) : found === null ? (
        <Text style={{ color: theme.colors.text, fontSize: theme.typography.size.bodyLarge }}>
          {place === null ? messages.home.notAvailableBody : messages.home.noAccessBody}
        </Text>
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
                flexDirection: 'row',
                alignItems: 'center',
                gap: theme.spacing.md,
                paddingHorizontal: theme.spacing.lg,
                borderRadius: theme.radius.button,
                borderWidth: theme.layout.borderWidth,
                borderColor: theme.colors.border,
                backgroundColor: theme.colors.surfaceRaised,
                opacity: pressed ? theme.opacity.pressed : 1,
                ...theme.shadow.card,
              })}
            >
              <Icon name="truck" />
              <Text style={{ ...textStyle, flex: 1, color: theme.colors.text }}>{label}</Text>
              <Icon name="chevronRight" />
            </Pressable>
          )
        })
      )}
      {isHome && session !== null ? (
        <>
          {showDevTools && session.user.roles.includes('Administrator') ? (
            <Text
              testID="menu-dev-api"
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
            // The saved scans of this user go at sign-out, not when the session only expires.
            onPress={() =>
              void defaultDraftStore.clearUser(session.user.employeeId).then(() => signOut())
            }
          />
        </>
      ) : null}
    </ScrollView>
  )
}
