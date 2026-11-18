import { useLocalSearchParams, useRouter } from 'expo-router'
import { MenuScreen } from '../../screens/MenuScreen/MenuScreen'

// A submenu, by the ids below Home: /menu/pulp.
export default function MenuRoute() {
  const { path } = useLocalSearchParams<{ path: string | string[] }>()
  const router = useRouter()
  return (
    <MenuScreen
      path={path === undefined ? [] : ([] as string[]).concat(path)}
      onNavigate={(href) => router.push(href as never)}
    />
  )
}
