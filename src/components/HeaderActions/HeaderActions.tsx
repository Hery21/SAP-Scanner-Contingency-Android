import { View } from 'react-native'
import { LanguageToggle } from '../LanguageToggle/LanguageToggle'
import { ThemeIconButton } from '../ThemeIconButton/ThemeIconButton'

// The right side of every header: the language and the theme.
export function HeaderActions() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <LanguageToggle />
      <ThemeIconButton />
    </View>
  )
}
