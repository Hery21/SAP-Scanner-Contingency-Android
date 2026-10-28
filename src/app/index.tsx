import { StyleSheet, Text, View } from 'react-native'

// Placeholder. The first real screen is the login screen (Phase 1).
export default function Index() {
  return (
    <View style={styles.screen}>
      <Text>Baseline ready</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  screen: { flex: 1, alignItems: 'center', justifyContent: 'center' },
})
