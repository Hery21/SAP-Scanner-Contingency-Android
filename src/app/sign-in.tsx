import { useCancelSignInOnDismiss } from '../navigation/useCancelSignInOnDismiss'
import { SignInScreen } from '../screens/SignInScreen/SignInScreen'

// The sign-in modal. Its header (the back arrow and the language toggle) is set in the stack: see navigation/signInHeader.tsx.
// Whatever way the person leaves by, the write that waits for the sign-in is cancelled: see navigation/useCancelSignInOnDismiss.ts.
export default function SignInRoute() {
  useCancelSignInOnDismiss()
  return <SignInScreen />
}
