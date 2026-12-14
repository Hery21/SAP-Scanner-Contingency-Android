import { Stack, useLocalSearchParams } from 'expo-router'
import { useI18n } from '../../i18n/useI18n'
import { BackButton } from '../../components/BackButton/BackButton'
import { MENU, screenById } from '../../modules/registry'
import { parentOfScreen } from '../../utils/parentHref/parentHref'
import { localize } from '../../spec/engine'
import { SpecScreen } from '../../screens/SpecScreen/SpecScreen'

// A loading screen of the PRD, by the id of its spec (src/modules). The menus open it. An id that no screen has shows nothing.
// The screen draws its own navy header, so the one of the stack is off; the title is still set, for the system.
export default function LoadingRoute() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { language } = useI18n()
  const spec = screenById(id ?? '')
  if (spec === undefined) return null
  return (
    <>
      <Stack.Screen options={{ title: localize(spec.title, language), headerShown: false }} />
      <SpecScreen
        key={spec.id}
        spec={spec}
        back={<BackButton filled href={parentOfScreen(MENU, spec.id)} />}
      />
    </>
  )
}
