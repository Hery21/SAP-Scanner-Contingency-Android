import { Pressable, Text, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useI18n } from '../../i18n/useI18n'
import { pressTab } from '../../navigation/tabPress'
import { tabOf } from '../../navigation/tabs'
import { useAppTheme } from '../../theme/useAppTheme'
import { TabIcon } from '../TabIcon/TabIcon'

// What the bar uses of the props that the tab navigator passes: where it is, and how to tell it and to move it. The navigator passes
// more (the descriptors), which the bar does not need: the text and the icon of a tab come from tabs.ts and the dictionary.
// The answer of a press has its type besides defaultPrevented: a type of only optional properties would not accept the answer of the
// navigator, which has no property of that name in some of its forms.
export type TabBarProps = {
  state: { index: number; routes: readonly { key: string; name: string }[] }
  navigation: {
    emit(event: { type: 'tabPress'; target: string; canPreventDefault: true }): {
      readonly type: string
      readonly defaultPrevented?: boolean
    }
    emit(event: { type: 'tabLongPress'; target: string }): void
    navigate(name: string): void
  }
}

// The tab bar of the app: one tab for each route, with an icon and a name, and the Scan tab in the middle drawn as a round button that
// is raised out of the bar. The button is a sibling of the row of tabs, inside the bar, so that all of it is within the bounds that
// Android gives touches to. The strip above the row, where the button rises, is the colour of the screen.
// The bottom inset comes from the safe area, so that the tabs are not under the gesture bar of the phone.
// The ids: tab-bar, tab-bar-surface (the row), tab-<route name> for a tab, tab-scan-button and tab-scan-button-box for the button.
export function AppTabBar({ state, navigation }: TabBarProps) {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  const insets = useSafeAreaInsets()
  const items = state.routes.flatMap((route, index) => {
    const tab = tabOf(route.name)
    return tab === undefined ? [] : [{ route, tab, focused: state.index === index }]
  })
  const raised = items.find((item) => item.tab.raised)

  function press(item: (typeof items)[number]) {
    pressTab({
      focused: item.focused,
      emitPress: () =>
        navigation.emit({ type: 'tabPress', target: item.route.key, canPreventDefault: true }),
      open: () => navigation.navigate(item.route.name),
    })
  }

  return (
    <View
      testID="tab-bar"
      style={{ paddingTop: theme.layout.scanButtonRaise, backgroundColor: theme.colors.background }}
    >
      <View
        testID="tab-bar-surface"
        accessibilityRole="tablist"
        style={{
          flexDirection: 'row',
          height: theme.layout.tabBarHeight + insets.bottom,
          paddingBottom: insets.bottom,
          borderTopWidth: theme.layout.borderWidth,
          borderTopColor: theme.colors.border,
          backgroundColor: theme.colors.surface,
        }}
      >
        {items.map((item) => {
          const label = messages.tabs[item.tab.label]
          const color = item.focused ? theme.colors.primary : theme.colors.textSecondary
          return (
            <Pressable
              key={item.route.key}
              accessibilityRole="tab"
              accessibilityLabel={label}
              accessibilityState={{ selected: item.focused }}
              onPress={() => press(item)}
              onLongPress={() => navigation.emit({ type: 'tabLongPress', target: item.route.key })}
              testID={'tab-' + item.tab.name}
              style={{ flex: 1, alignItems: 'center', paddingTop: theme.spacing.sm }}
            >
              {item.tab.raised ? (
                <View style={{ height: theme.layout.iconLarge }} />
              ) : (
                <TabIcon name={item.tab.icon} color={color} size={theme.layout.iconLarge} />
              )}
              <Text
                numberOfLines={1}
                style={{
                  color,
                  fontFamily: item.focused
                    ? theme.typography.family.semibold
                    : theme.typography.family.medium,
                  fontSize: theme.typography.size.caption,
                  lineHeight: theme.typography.lineHeight.caption,
                }}
              >
                {label}
              </Text>
            </Pressable>
          )
        })}
      </View>
      {raised === undefined ? null : (
        <View
          testID="tab-scan-button-box"
          pointerEvents="box-none"
          style={{ position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center' }}
        >
          <Pressable
            accessible={false}
            importantForAccessibility="no"
            onPress={() => press(raised)}
            testID="tab-scan-button"
            style={({ pressed }) => ({
              width: theme.layout.scanButtonSize,
              height: theme.layout.scanButtonSize,
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: theme.radius.pill,
              borderWidth: theme.spacing.xs,
              borderColor: theme.colors.background,
              backgroundColor: pressed ? theme.colors.primaryPressed : theme.colors.primary,
              boxShadow: '0px 4px 12px ' + theme.colors.overlay,
            })}
          >
            <TabIcon
              name={raised.tab.icon}
              color={theme.colors.onPrimary}
              size={theme.layout.iconXLarge}
            />
          </Pressable>
        </View>
      )}
    </View>
  )
}
