import { View } from 'react-native'
import { useAuth } from '../../auth/useAuth'
import { LanguageToggle } from '../LanguageToggle/LanguageToggle'
import { ThemeIconButton } from '../ThemeIconButton/ThemeIconButton'
import { UserMenuButton } from '../UserMenuButton/UserMenuButton'

// The right side of every header: the language, the theme, and, for a user who is signed in, the person menu. It is drawn on the brand
// colour, which both colour schemes share.
export function HeaderActions() {
  const { status } = useAuth()
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <LanguageToggle />
      <ThemeIconButton />
      {status === 'signedIn' ? <UserMenuButton /> : null}
    </View>
  )
}
