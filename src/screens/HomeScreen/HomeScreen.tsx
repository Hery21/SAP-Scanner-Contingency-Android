import { Text, View } from 'react-native'
import type { ApiResult } from '../../api/callApi'
import { useAuth } from '../../auth/useAuth'
import { DevToolsCard } from '../../components/DevToolsCard/DevToolsCard'
import { ScanCardList } from '../../components/ScanCardList/ScanCardList'
import { readApiMode } from '../../config/apiMode/apiMode'
import type { ApiMode } from '../../config/apiMode/resolveApiMode'
import { format } from '../../i18n/format'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'
import { SCREENS } from '../../modules/registry'
import { localize } from '../../spec/engine'

export type HomeScreenProps = {
  // The development tools exist in development only. They go when the real screens come.
  showDevTools?: boolean
  // Which API the development card says is in use. Without it, the page reads EXPO_PUBLIC_API_MODE.
  apiMode?: ApiMode
  // Opens the preview of a form, from the development card. Without it there is no such button.
  onPreview?: () => void
  // Opens a loading screen by the id of its spec, from the development card. The buttons are there only while somebody is signed in.
  onOpenScreen?: (id: string) => void
}

// A write that sends nothing. It only makes the app ask for a sign-in when nobody is signed in.
function writeThatSendsNothing(): Promise<ApiResult> {
  return Promise.resolve({ ok: true, status: 204, body: undefined })
}

// The Data tab: who is signed in, the development tools (a card, in development only), and the scans of this run of the app as cards.
export function HomeScreen({
  showDevTools = __DEV__,
  apiMode = readApiMode(),
  onPreview,
  onOpenScreen,
}: HomeScreenProps) {
  const { theme } = useAppTheme()
  const { language, messages } = useI18n()
  const { status, session, runWrite, signOut } = useAuth()
  const who =
    session === null ? null : session.user.name !== '' ? session.user.name : session.user.userName
  const line =
    who !== null
      ? format(messages.home.signedInAs, { name: who })
      : status === 'signedOut'
        ? messages.home.notSignedIn
        : null
  return (
    <View
      testID="home-screen"
      style={{
        flex: 1,
        padding: theme.layout.screenPadding,
        gap: theme.layout.sectionGap,
        backgroundColor: theme.colors.background,
      }}
    >
      {line !== null ? (
        <Text
          testID="home-user"
          style={{
            color: theme.colors.text,
            fontFamily: theme.typography.family.medium,
            fontSize: theme.typography.size.bodyLarge,
            lineHeight: theme.typography.lineHeight.bodyLarge,
          }}
        >
          {line}
        </Text>
      ) : null}
      {showDevTools ? (
        <DevToolsCard
          apiMode={apiMode}
          signedIn={status === 'signedIn'}
          onWrite={() => void runWrite(writeThatSendsNothing)}
          onSignOut={() => void signOut()}
          onPreview={onPreview}
          screens={SCREENS.map((screen) => ({
            id: screen.id,
            label: localize(screen.title, language),
          }))}
          onOpenScreen={status === 'signedIn' ? onOpenScreen : undefined}
        />
      ) : null}
      <ScanCardList />
    </View>
  )
}
