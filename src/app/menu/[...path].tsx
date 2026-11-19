import { Stack, useLocalSearchParams, useRouter } from 'expo-router'
import { BackButton } from '../../components/BackButton/BackButton'
import { MenuScreen } from '../../screens/MenuScreen/MenuScreen'
import { parentOfMenu } from '../../utils/parentHref/parentHref'

// A submenu, by the ids below Home: /menu/pulp.
export default function MenuRoute() {
  const { path } = useLocalSearchParams<{ path: string | string[] }>()
  const router = useRouter()
  const segments = path === undefined ? [] : ([] as string[]).concat(path)
  return (
    <>
      <Stack.Screen options={{ headerLeft: () => <BackButton href={parentOfMenu(segments)} /> }} />
      <MenuScreen path={segments} onNavigate={(href) => router.push(href as never)} />
    </>
  )
}
