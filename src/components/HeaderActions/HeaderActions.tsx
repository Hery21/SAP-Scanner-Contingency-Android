import { View } from 'react-native'
import { LanguageToggle } from '../LanguageToggle/LanguageToggle'
import { ThemeIconButton } from '../ThemeIconButton/ThemeIconButton'

// The right side of every header: the language and the theme. It is drawn on the brand
// colour, which both colour schemes share.
export function HeaderActions() {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <LanguageToggle />
      <ThemeIconButton />
    </View>
  )
}
