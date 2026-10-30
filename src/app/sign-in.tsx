import { useRouter } from 'expo-router'
import { leaveSignIn } from '../navigation/leaveSignIn'
import { SignInScreen } from '../screens/SignInScreen/SignInScreen'

export default function SignInRoute() {
  const router = useRouter()
  return <SignInScreen onClose={() => leaveSignIn(router)} />
}
