import { Text, View } from 'react-native'
import type { ApiResult } from '../../api/callApi'
import { useAuth } from '../../auth/useAuth'
import { Button } from '../../components/Button/Button'
import { format } from '../../i18n/format'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'
import { readApiMode } from '../../config/apiMode/apiMode'
import type { ApiMode } from '../../config/apiMode/resolveApiMode'
import { ScanCardList } from '../../components/ScanCardList/ScanCardList'

export type HomeScreenProps = {
  // The two buttons below exist in development only. They go when the real screens come.
  showDevTools?: boolean
  // Which API the development line says is in use. Without it, the page reads EXPO_PUBLIC_API_MODE.
  apiMode?: ApiMode
}

// A write that sends nothing. It only makes the app ask for a sign-in when nobody is signed in.
function writeThatSendsNothing(): Promise<ApiResult> {
  return Promise.resolve({ ok: true, status: 204, body: undefined })
}

// The empty home page for now: it says who is signed in.
export function HomeScreen({ showDevTools = __DEV__, apiMode = readApiMode() }: HomeScreenProps) {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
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
        <View style={{ gap: theme.spacing.md }}>
          <Text
            testID="home-api-mode"
            style={{
              color: theme.colors.textSecondary,
              fontFamily: theme.typography.family.regular,
              fontSize: theme.typography.size.bodySmall,
              lineHeight: theme.typography.lineHeight.bodySmall,
            }}
          >
            {apiMode === 'mock' ? messages.home.devApiMock : messages.home.devApiLive}
          </Text>
          <Button
            label={messages.home.devWrite}
            onPress={() => void runWrite(writeThatSendsNothing)}
            variant="secondary"
            testID="home-dev-write"
          />
          {status === 'signedIn' ? (
            <Button
              label={messages.home.devSignOut}
              onPress={() => void signOut()}
              variant="secondary"
              testID="home-dev-sign-out"
            />
          ) : null}
        </View>
      ) : null}
      <ScanCardList />
    </View>
  )
}
