import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'

// The title of a page, under the user header: the back button (if any), the title and a small line under it.
export function PageTitle({
  title,
  subtitle,
  back,
  testID,
}: {
  title: string
  subtitle?: string
  back?: ReactNode
  testID?: string
}) {
  const { theme } = useAppTheme()
  const { family, size, tracking } = theme.typography
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: theme.spacing.md,
        paddingHorizontal: theme.layout.screenPadding,
        paddingTop: theme.spacing.md,
        paddingBottom: theme.spacing.sm,
      }}
    >
      {back}
      <View testID={testID} style={{ flex: 1 }}>
        <Text
          accessibilityRole="header"
          style={{
            color: theme.colors.text,
            fontFamily: family.bold,
            fontSize: theme.typography.screenTitleSize - 4,
            letterSpacing: tracking,
          }}
        >
          {title}
        </Text>
        {subtitle === undefined || subtitle === '' ? null : (
          <Text
            style={{
              color: theme.colors.textSecondary,
              fontFamily: family.medium,
              fontSize: size.bodySmall,
            }}
          >
            {subtitle}
          </Text>
        )}
      </View>
    </View>
  )
}
