import { Stack, useLocalSearchParams } from 'expo-router'
import { useI18n } from '../../i18n/useI18n'
import { SCREENS, screenById } from '../../modules/registry'
import { localize } from '../../spec/engine'
import { SpecScreen } from '../../screens/SpecScreen/SpecScreen'

// A loading screen of the PRD, by the id of its spec (src/modules). It is opened from the development card on the Data tab until the menus of unit 7.4
// replace it with the path of the menu. An id that no screen has shows nothing.
export default function LoadingRoute() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { language } = useI18n()
  const spec = screenById(id ?? '') ?? undefined
  if (spec === undefined || !SCREENS.includes(spec)) return null
  return (
    <>
      <Stack.Screen options={{ title: localize(spec.title, language) }} />
      <SpecScreen key={spec.id} spec={spec} />
    </>
  )
}
