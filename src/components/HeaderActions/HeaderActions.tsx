import { View } from 'react-native'
import { LanguageToggle } from '../LanguageToggle/LanguageToggle'
import { ThemeIconButton } from '../ThemeIconButton/ThemeIconButton'

// The right side of every header: the language and the theme.
export function HeaderActions({
  onNavy = false,
  big = false,
}: {
  onNavy?: boolean
  big?: boolean
}) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: big ? 8 : 0 }}>
      <LanguageToggle onNavy={onNavy} big={big} />
      <ThemeIconButton onNavy={onNavy} big={big} />
    </View>
  )
}
