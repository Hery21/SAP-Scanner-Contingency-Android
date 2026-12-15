import { readApiMode } from '../../config/apiMode/apiMode'
import { isDemoBuild } from '../../config/apiMode/resolveApiMode'
import { useI18n } from '../../i18n/useI18n'
import { FeedbackBanner } from '../FeedbackBanner/FeedbackBanner'

// On top of every screen of a demo build, so that nobody takes the mock for the real app.
export function DemoBanner() {
  const { messages } = useI18n()
  if (!isDemoBuild(readApiMode(), __DEV__)) return null
  return <FeedbackBanner kind="warning" text={messages.demo.banner} testID="demo-banner" />
}
