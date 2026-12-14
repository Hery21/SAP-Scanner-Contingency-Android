import { Stack } from 'expo-router'
import type { ReactNode } from 'react'
import { Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native'
import { useAuth } from '../../auth/useAuth'
import { CategoryHeroTile } from '../../components/CategoryHeroTile/CategoryHeroTile'
import { CategoryTile } from '../../components/CategoryTile/CategoryTile'
import { HeaderActions } from '../../components/HeaderActions/HeaderActions'
import { Icon } from '../../components/Icon/Icon'
import { isIllustrationName } from '../../components/Illustration/Illustration'
import { NavyHeader } from '../../components/NavyHeader/NavyHeader'
import { OfflineBar } from '../../components/OfflineBar/OfflineBar'
import { TaskCard } from '../../components/TaskCard/TaskCard'
import { readApiMode } from '../../config/apiMode/apiMode'
import { format } from '../../i18n/format'
import { useI18n } from '../../i18n/useI18n'
import { MENU } from '../../modules/registry'
import { defaultDraftStore } from '../../pulp/draftStore/defaultDraftStore'
import { localize, resolvePath, visibleMenu } from '../../spec/engine'
import type { MenuNode } from '../../spec/types'
import { userProfileOf } from '../../spec/userProfile'
import type { AppTheme } from '../../theme/theme'
import type { CategoryId } from '../../theme/tokens'
import { useAppTheme } from '../../theme/useAppTheme'

export type MenuScreenProps = {
  // The ids below Home: [] is Home, ['pulp'] is the menu of Pulp.
  path: readonly string[]
  onNavigate: (href: string) => void
  // The arrow of a submenu, drawn in the header by the route (it knows where "up" is).
  back?: ReactNode
  // The line about the API is for a system administrator, in a development build only.
  showDevTools?: boolean
}

// Under this height (dp) the header, the tiles and the art are drawn smaller so that Home still fits.
const SHORT_SCREEN = 760

// The colours of a category. A category that the menu builder made has no identity colours of its own and takes the theme's.
const categoryColors = (theme: AppTheme, id: string) =>
  id in theme.categories
    ? theme.categories[id as CategoryId]
    : { color: theme.colors.primary, tint: theme.colors.primaryContainer }

// Home has every category for every user; a submenu has the screens that this user may see.
export function MenuScreen({ path, onNavigate, back, showDevTools = __DEV__ }: MenuScreenProps) {
  const { theme } = useAppTheme()
  const { language, messages } = useI18n()
  const { session, logOut } = useAuth()
  const { height } = useWindowDimensions()
  const short = height < SHORT_SCREEN
  const root = session === null ? null : visibleMenu(MENU, userProfileOf(session.user))
  const found = root === null ? null : resolvePath(root, path)
  // The same place in the whole menu: it is there although the user may not use it.
  const place = resolvePath(MENU, path)
  const isHome = path.length === 0
  const blocked = session !== null && !session.user.contingencyActive
  const who =
    session === null ? null : session.user.name !== '' ? session.user.name : session.user.userName
  const children = (isHome ? MENU : found?.node)?.children ?? []
  const { color, tint } = categoryColors(theme, path[0] ?? '')
  const title = localize(place?.node.title ?? MENU.title, language)
  const { family, size, tracking } = theme.typography

  const open = (node: MenuNode) => {
    const menu = `/menu/${[...path, node.id].join('/')}`
    const may = found?.node.children?.some((child) => child.id === node.id) === true
    if (node.soon === true) onNavigate('/not-available')
    // A screen that is not for this user opens as a menu, which says so.
    else onNavigate(node.screen !== undefined && may ? `/loading/${node.screen}` : menu)
  }
  const countOf = (node: MenuNode) => {
    const count = found?.node.children?.find((child) => child.id === node.id)?.children?.length
    return count === undefined ? undefined : format(messages.home.taskCount, { count })
  }
  const artOf = (node: MenuNode) => (isIllustrationName(node.id) ? node.id : undefined)

  const sectionTitle = {
    color: theme.colors.text,
    fontFamily: family.bold,
    fontSize: size.titleSmall + 4,
    letterSpacing: tracking,
  }
  const message = blocked
    ? messages.home.contingencyInactive
    : !isHome && found === null
      ? place === null
        ? messages.home.notAvailableBody
        : messages.home.noAccessBody
      : null

  // Home: the first category wide, the others two to a row. A last one alone stays at the left, at the same width.
  const [first, ...others] = children
  const rows: MenuNode[][] = []
  for (let index = 0; index < others.length; index += 2) rows.push(others.slice(index, index + 2))

  return (
    <View testID="menu-screen" style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <Stack.Screen options={{ title, headerShown: false }} />
      <NavyHeader compact={short}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}>
          {isHome ? (
            <View
              testID="operator-card"
              style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: theme.spacing.md }}
            >
              <View
                style={{
                  width: short ? 44 : 52,
                  height: short ? 44 : 52,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderRadius: theme.radius.button,
                  backgroundColor: theme.colors.onNavyButton,
                }}
              >
                <Icon name="user" size={theme.layout.iconXLarge} color={theme.colors.onNavy} />
              </View>
              <View style={{ flexShrink: 1 }}>
                <Text
                  style={{
                    color: theme.colors.onNavyMuted,
                    fontFamily: family.medium,
                    fontSize: size.bodySmall,
                  }}
                >
                  {messages.home.signedInLabel}
                </Text>
                <Text
                  numberOfLines={1}
                  style={{
                    color: theme.colors.onNavy,
                    fontFamily: family.bold,
                    fontSize: size.titleSmall + 1,
                    letterSpacing: tracking,
                  }}
                >
                  {who}
                </Text>
              </View>
            </View>
          ) : (
            <>
              {back}
              <View testID="menu-hero" style={{ flex: 1 }}>
                <Text
                  accessibilityRole="header"
                  numberOfLines={1}
                  style={{
                    color: theme.colors.onNavy,
                    fontFamily: family.bold,
                    fontSize: theme.typography.screenTitleSize,
                    letterSpacing: tracking,
                  }}
                >
                  {title}
                </Text>
                {message === null && children.length > 0 ? (
                  <Text
                    style={{
                      color: theme.colors.onNavyMuted,
                      fontFamily: family.medium,
                      fontSize: size.bodySmall,
                    }}
                  >
                    {format(messages.home.taskCount, { count: children.length })}
                  </Text>
                ) : null}
              </View>
            </>
          )}
          <HeaderActions onNavy />
        </View>
        {session !== null && !blocked ? <OfflineBar compact={short} /> : null}
        {isHome ? null : (
          <Text style={{ ...sectionTitle, color: theme.colors.onNavy }}>
            {messages.home.chooseTask}
          </Text>
        )}
      </NavyHeader>
      {message !== null && !isHome ? (
        <Text
          style={{
            padding: theme.layout.screenPadding,
            color: blocked ? theme.colors.error : theme.colors.text,
            fontSize: size.bodyLarge,
          }}
        >
          {message}
        </Text>
      ) : session === null ? null : isHome ? (
        <ScrollView
          testID="menu-scroll"
          // Home fills the screen and scrolls only when even the smallest tiles do not fit (large fonts).
          contentContainerStyle={{
            flexGrow: 1,
            padding: theme.layout.screenPadding,
            paddingTop: theme.layout.screenPadding + theme.spacing.xs,
            gap: theme.layout.homeTileGap,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <Text accessibilityRole="header" style={sectionTitle}>
              {messages.home.chooseCategory}
            </Text>
            {session === null ? null : (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  // The saved scans of this user go at log-out, not when the session only expires.
                  void defaultDraftStore.clearUser(session.user.employeeId).then(() => logOut())
                }
                style={{
                  minHeight: theme.layout.touchTargetMinimum,
                  justifyContent: 'center',
                  paddingLeft: theme.spacing.lg,
                }}
              >
                <Text
                  style={{
                    color: theme.colors.textSecondary,
                    fontFamily: family.semibold,
                    fontSize: size.body,
                  }}
                >
                  {messages.home.logOut}
                </Text>
              </Pressable>
            )}
          </View>
          {message !== null ? (
            <Text
              style={{
                color: theme.colors.error,
                fontSize: size.bodyLarge,
              }}
            >
              {message}
            </Text>
          ) : (
            <View testID="menu-grid" style={{ flex: 1, gap: theme.layout.homeTileGap }}>
              {first === undefined ? null : (
                <CategoryHeroTile
                  testID={`menu-button-${first.id}`}
                  label={localize(first.title, language)}
                  caption={countOf(first)}
                  art={artOf(first)}
                  {...categoryColors(theme, first.id)}
                  height={short ? 96 : theme.layout.pulpTileHeight}
                  onPress={() => open(first)}
                />
              )}
              {rows.map((row) => (
                <View
                  key={row[0].id}
                  style={{
                    flex: 1,
                    minHeight: 110,
                    flexDirection: 'row',
                    gap: theme.layout.homeTileGap,
                  }}
                >
                  {row.map((node) => (
                    <CategoryTile
                      key={node.id}
                      testID={`menu-button-${node.id}`}
                      label={localize(node.title, language)}
                      art={artOf(node)}
                      {...categoryColors(theme, node.id)}
                      onPress={() => open(node)}
                    />
                  ))}
                  {row.length === 1 ? <View style={{ flex: 1 }} /> : null}
                </View>
              ))}
            </View>
          )}
          {showDevTools && session.user.roles.includes('Administrator') ? (
            <Text
              testID="menu-dev-api"
              style={{ color: theme.colors.textSecondary, fontSize: size.bodySmall }}
            >
              {readApiMode() === 'mock' ? messages.home.devApiMock : messages.home.devApiLive}
            </Text>
          ) : null}
        </ScrollView>
      ) : (
        <ScrollView
          testID="menu-grid"
          contentContainerStyle={{ padding: theme.layout.screenPadding, gap: theme.spacing.md }}
        >
          {children.map((node) => (
            <TaskCard
              key={node.id}
              testID={`menu-button-${node.id}`}
              label={localize(node.title, language)}
              art={artOf(node)}
              color={color}
              tint={tint}
              artHeight={short ? 84 : 118}
              onPress={() => open(node)}
            />
          ))}
        </ScrollView>
      )}
    </View>
  )
}
