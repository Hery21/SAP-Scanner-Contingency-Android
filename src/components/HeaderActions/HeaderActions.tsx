import { View } from 'react-native'
import { LanguageToggle } from '../LanguageToggle/LanguageToggle'
import { ThemeIconButton } from '../ThemeIconButton/ThemeIconButton'

// The right side of every header: the language and the theme.
export function HeaderActions({ onNavy = false }: { onNavy?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <LanguageToggle onNavy={onNavy} />
      <ThemeIconButton onNavy={onNavy} />
    </View>
  )
}
