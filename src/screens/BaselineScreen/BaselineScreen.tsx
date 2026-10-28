import { Text, View } from 'react-native'

import { useAppTheme } from '../../theme/useAppTheme'
import { createStyles } from './BaselineScreen.styles'

export function BaselineScreen() {
  const { theme } = useAppTheme()
  const styles = createStyles(theme)

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Baseline ready</Text>
      <Text style={styles.detail}>Theme and Inter fonts are active.</Text>
    </View>
  )
}
