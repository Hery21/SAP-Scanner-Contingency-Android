import { useRouter } from 'expo-router'
import { MenuScreen } from '../screens/MenuScreen/MenuScreen'

// Home: the six categories.
export default function HomeRoute() {
  const router = useRouter()
  return <MenuScreen path={[]} onNavigate={(href) => router.push(href as never)} />
}
