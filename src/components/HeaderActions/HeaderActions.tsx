import { View } from 'react-native'
import { LanguageToggle } from '../LanguageToggle/LanguageToggle'
import { ThemeIconButton } from '../ThemeIconButton/ThemeIconButton'

// The right side of every header: the language and the theme. With onBrand it is drawn white, for the blue sign-in header.
export function HeaderActions({ onBrand = false }: { onBrand?: boolean }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <LanguageToggle onBrand={onBrand} />
      <ThemeIconButton onBrand={onBrand} />
    </View>
  )
}
