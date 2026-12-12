import { useCancelLogInOnDismiss } from '../navigation/useCancelLogInOnDismiss'
import { LogInScreen } from '../screens/LogInScreen/LogInScreen'

// The log-in. Its header (the language toggle) is set in the stack: see navigation/logInHeader.tsx.
// Whatever way the person leaves by, the write that waits for the log-in is cancelled: see navigation/useCancelLogInOnDismiss.ts.
export default function LogInRoute() {
  useCancelLogInOnDismiss()
  return <LogInScreen />
}
