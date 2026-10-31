import { useNavigation } from 'expo-router'
import { useEffect } from 'react'
import { useAuth } from '../auth/useAuth'

// Tells the auth controller when the screen it is used in is removed. The sign-in route uses it: the write that waits for a sign-in
// is cancelled when the person leaves without signing in, whatever way they leave by (the back arrow, the Android back button, a swipe
// down on iOS, the back button of a browser). They all reach the screen as the same event, beforeRemove.
// It also comes when the controller closes the modal itself after a sign-in. That is harmless: the controller has taken the waiting
// request by then, so cancelSignIn() finds nothing to cancel. The listener never prevents the removal.
export function useCancelSignInOnDismiss(): void {
  const navigation = useNavigation()
  const { cancelSignIn } = useAuth()
  useEffect(
    () => navigation.addListener('beforeRemove', () => cancelSignIn()),
    [navigation, cancelSignIn],
  )
}
