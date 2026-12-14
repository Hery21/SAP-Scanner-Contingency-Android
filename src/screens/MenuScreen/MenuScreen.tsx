import { Stack } from 'expo-router'
import type { ReactNode } from 'react'
import { ScrollView, Text, View } from 'react-native'
import { useAuth } from '../../auth/useAuth'
import { CategoryTile } from '../../components/CategoryTile/CategoryTile'
import { isIllustrationName } from '../../components/Illustration/Illustration'
import { PageTitle } from '../../components/PageTitle/PageTitle'
import { UserHeader } from '../../components/UserHeader/UserHeader'
import { readApiMode } from '../../config/apiMode/apiMode'
import { format } from '../../i18n/format'
import { useI18n } from '../../i18n/useI18n'
import { MENU } from '../../modules/registry'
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

// The colours of a category. A category that the menu builder made has no identity colours of its own and takes the theme's.
const categoryColors = (theme: AppTheme, id: string) =>
  id in theme.categories
    ? theme.categories[id as CategoryId]
    : { color: theme.colors.primary, tint: theme.colors.primaryContainer }

// Home has every category for every user; a submenu has the screens that this user may see.
export function MenuScreen({ path, onNavigate, back, showDevTools = __DEV__ }: MenuScreenProps) {
  const { theme } = useAppTheme()
  const { language, messages } = useI18n()
  const { session } = useAuth()
  const root = session === null ? null : visibleMenu(MENU, userProfileOf(session.user))
  const found = root === null ? null : resolvePath(root, path)
  // The same place in the whole menu: it is there although the user may not use it.
  const place = resolvePath(MENU, path)
  const isHome = path.length === 0
  const blocked = session !== null && !session.user.contingencyActive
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

  // Home: every category is a tile of the same width, two to a row. A last one alone stays at the left, at the same width.
  const rows: MenuNode[][] = []
  for (let index = 0; index < children.length; index += 2)
    rows.push(children.slice(index, index + 2))

  return (
    <View testID="menu-screen" style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <Stack.Screen options={{ title, headerShown: false }} />
      <UserHeader />
      {isHome ? null : (
        <PageTitle
          testID="menu-hero"
          back={back}
          title={title}
          subtitle={
            message === null && children.length > 0
              ? format(messages.home.taskCount, { count: children.length })
              : undefined
          }
        />
      )}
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
      ) : session === null ? null : (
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
          {isHome ? (
            <Text accessibilityRole="header" style={sectionTitle}>
              {messages.home.chooseCategory}
            </Text>
          ) : null}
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
              {rows.map((row) => (
                <View
                  key={row[0].id}
                  style={{
                    flex: 1,
                    minHeight: 110,
                    // a submenu has few tiles: they stay the size of a Home tile, not the height of the screen
                    maxHeight: isHome ? undefined : 240,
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
                      {...(isHome ? categoryColors(theme, node.id) : { color, tint })}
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
      )}
    </View>
  )
}
