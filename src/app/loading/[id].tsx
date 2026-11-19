import { Stack, useLocalSearchParams } from 'expo-router'
import { useI18n } from '../../i18n/useI18n'
import { BackButton } from '../../components/BackButton/BackButton'
import { MENU, SCREENS, screenById } from '../../modules/registry'
import { parentOfScreen } from '../../utils/parentHref/parentHref'
import { localize } from '../../spec/engine'
import { SpecScreen } from '../../screens/SpecScreen/SpecScreen'

// A loading screen of the PRD, by the id of its spec (src/modules). The menus open it. An id that no screen has shows nothing.
export default function LoadingRoute() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { language } = useI18n()
  const spec = screenById(id ?? '') ?? undefined
  if (spec === undefined || !SCREENS.includes(spec)) return null
  return (
    <>
      <Stack.Screen
        options={{
          title: localize(spec.title, language),
          headerLeft: () => <BackButton href={parentOfScreen(MENU, spec.id)} />,
        }}
      />
      <SpecScreen key={spec.id} spec={spec} />
    </>
  )
}
