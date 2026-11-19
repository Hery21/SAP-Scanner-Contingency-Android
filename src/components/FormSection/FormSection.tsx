import type { ReactNode } from 'react'
import { Text, View } from 'react-native'
import { useAppTheme } from '../../theme/useAppTheme'
import { createStyles } from './FormSection.styles'

// A card of the form, with its title, that holds a group of fields.
export function FormSection({
  title,
  children,
  testID,
}: {
  title: string
  children: ReactNode
  testID?: string
}) {
  const { theme } = useAppTheme()
  const styles = createStyles(theme)
  return (
    <View testID={testID} style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {children}
    </View>
  )
}
