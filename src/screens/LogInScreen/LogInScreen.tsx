import { StatusBar } from 'expo-status-bar'
import { useRef, useState } from 'react'
import {
  KeyboardAvoidingView,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
  type TextInput,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { ApiErrorCode } from '../../api/apiErrors'
import type { RetryInfo } from '../../api/callApi'
import { useAuth } from '../../auth/useAuth'
import { Button } from '../../components/Button/Button'
import { Icon } from '../../components/Icon/Icon'
import { Illustration } from '../../components/Illustration/Illustration'
import { PasswordField } from '../../components/PasswordField/PasswordField'
import { TextField } from '../../components/TextField/TextField'
import { format } from '../../i18n/format'
import { useI18n } from '../../i18n/useI18n'
import { APP_TITLE } from '../../navigation/stackOptions'
import { useKeyboardVisible } from '../../components/useKeyboardVisible/useKeyboardVisible'
import { useAppTheme } from '../../theme/useAppTheme'
import { ForgotPasswordPanel } from './ForgotPasswordPanel'
import { LinkButton } from './LinkButton'

// A password setup is not a failure: the server sent an e-mail, so the message is a notice and not an error.
const NOTICE_CODE: ApiErrorCode = 'PASSWORD_SETUP_REQUIRED'

// Under this height (dp) the picture is too small to be worth its room.
const MIN_PICTURE = 48

// The card is as wide as the screen, up to this, so that it does not stretch over a tablet.
export const LOG_IN_CARD_MAX_WIDTH = 420

// The log-in of Konsep C: a navy area (the scanner picture and the name of the app) and a white sheet with the form.
// The language and theme controls are in the header of its route (navigation/logInHeader.tsx). While the keyboard is open the picture
// is left out, so that the fields stay in view. The status bar is light: the area above the sheet is navy in both colour schemes.
export function LogInScreen() {
  const { theme } = useAppTheme()
  const insets = useSafeAreaInsets()
  const { messages } = useI18n()
  const { width } = useWindowDimensions()
  const [heroHeight, setHeroHeight] = useState(0)
  // The name is on one line: its size follows the width (about 0.6 em a letter), so it is never cut.
  const brandSize = Math.min(
    theme.typography.appNameSize,
    Math.floor((width - 2 * theme.layout.screenPadding) / (APP_TITLE.length * 0.6)),
  )
  // The picture takes what the hero has left after its padding and the name, wherever the card and the keyboard put the edge of the hero,
  // and is left out when that is too little to see.
  const heroTop = insets.top + theme.layout.headerButton
  const heroBottom = theme.spacing.sm
  const room = heroHeight - heroTop - heroBottom - Math.ceil(brandSize * 1.3) - theme.spacing.md
  const pictureHeight = Math.min(
    Math.round((Math.min(width, LOG_IN_CARD_MAX_WIDTH) * 176) / 320),
    // a little under the room, so that a line of the name that is a bit taller than expected cannot push the card off the screen
    Math.floor(room * 0.85),
  )
  const { logIn } = useAuth()
  const keyboardVisible = useKeyboardVisible()
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [failure, setFailure] = useState<ApiErrorCode | null>(null)
  const [retry, setRetry] = useState<RetryInfo | null>(null)
  // The fields that were left once (unit 7.5). An empty one of them says that it is required, from then on.
  const [touched, setTouched] = useState({ userName: false, password: false })
  // The panel of "Forgot password?" is shown in place of the log-in form. The log-in state above is kept while it is open.
  const [forgot, setForgot] = useState(false)
  const passwordInput = useRef<TextInput>(null)
  const canSubmit = !submitting && userName.trim() !== '' && password !== ''
  const userNameError =
    touched.userName && userName.trim() === '' ? messages.logIn.userNameRequired : undefined
  const passwordError =
    touched.password && password === '' ? messages.logIn.passwordRequired : undefined
  const notice = failure === NOTICE_CODE
  // A wrong password is marked on the password field too; a notice is not an error.
  const rejected = failure !== null && !notice

  async function submit() {
    if (!canSubmit) {
      // The button is off while a field is empty, so only a Return key gets here: it says what is missing.
      setTouched({ userName: true, password: true })
      return
    }
    setSubmitting(true)
    setFailure(null)
    setRetry(null)
    const outcome = await logIn({ userName: userName.trim(), password }, { onRetry: setRetry })
    setRetry(null)
    setSubmitting(false)
    if (outcome.ok) {
      setPassword('')
      // The password is empty again, and that is no mistake: nothing is said about it.
      setTouched({ userName: false, password: false })
    } else setFailure(outcome.error.code)
  }

  return (
    <KeyboardAvoidingView
      testID="log-in-screen"
      style={{ flex: 1, backgroundColor: theme.colors.navy }}
      behavior="padding"
    >
      <StatusBar style="light" />
      <ScrollView
        // the page fits the screen; it scrolls only while the on-screen keyboard is open
        scrollEnabled={keyboardVisible}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View
          testID="log-in-hero"
          onLayout={(event) => setHeroHeight(event.nativeEvent.layout.height)}
          style={{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: theme.layout.screenPadding,
            // the header sits under the status bar, so the picture starts below both
            paddingTop: heroTop,
            paddingBottom: heroBottom,
          }}
        >
          {pictureHeight < MIN_PICTURE ? null : (
            <Illustration
              name="loginScanner"
              width={Math.round((pictureHeight * 320) / 176)}
              height={pictureHeight}
            />
          )}
          <Text
            testID="log-in-brand"
            accessibilityRole="header"
            numberOfLines={1}
            style={{
              marginTop: pictureHeight < MIN_PICTURE ? 0 : theme.spacing.md,
              color: theme.colors.onNavy,
              fontFamily: theme.typography.family.bold,
              fontSize: brandSize,
              letterSpacing: theme.typography.tracking,
              textAlign: 'center',
              maxWidth: '100%',
            }}
          >
            {APP_TITLE}
          </Text>
        </View>
        <View
          testID="log-in-card"
          style={{
            width: '100%',
            maxWidth: LOG_IN_CARD_MAX_WIDTH,
            alignSelf: 'center',
            padding: theme.layout.screenPadding,
            paddingTop: theme.spacing.md,
            gap: theme.spacing.sm,
            borderTopLeftRadius: theme.layout.sheetRadius,
            borderTopRightRadius: theme.layout.sheetRadius,
            backgroundColor: theme.colors.surface,
          }}
        >
          {forgot ? (
            <ForgotPasswordPanel onBack={() => setForgot(false)} />
          ) : (
            <>
              {failure === null ? null : (
                <View
                  accessibilityRole="alert"
                  accessibilityLiveRegion="polite"
                  testID="log-in-message"
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: theme.spacing.md,
                    minHeight: theme.layout.bigTouchTarget,
                    paddingHorizontal: theme.spacing.lg,
                    paddingVertical: theme.spacing.sm,
                    borderRadius: theme.radius.large,
                    backgroundColor: notice
                      ? theme.colors.infoContainer
                      : theme.colors.errorContainer,
                  }}
                >
                  <Icon
                    name={notice ? 'success' : 'warning'}
                    size={theme.layout.iconLarge}
                    color={notice ? theme.colors.info : theme.colors.error}
                  />
                  <Text
                    style={{
                      flex: 1,
                      color: notice ? theme.colors.text : theme.colors.error,
                      fontFamily: theme.typography.family.semibold,
                      fontSize: theme.typography.size.body,
                      lineHeight: theme.typography.lineHeight.body,
                    }}
                  >
                    {messages.errors[failure]}
                  </Text>
                </View>
              )}
              <View style={{ gap: theme.spacing.md }}>
                <TextField
                  label={messages.logIn.userName}
                  startAdornment={
                    <Icon
                      name="user"
                      size={theme.layout.iconMedium}
                      color={theme.colors.textSecondary}
                    />
                  }
                  value={userName}
                  onChangeText={(text) => {
                    setUserName(text)
                    setFailure(null)
                  }}
                  disabled={submitting}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="username"
                  textContentType="username"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordInput.current?.focus()}
                  error={userNameError}
                  prominent
                  onBlur={() => setTouched((current) => ({ ...current, userName: true }))}
                  testID="log-in-user-name"
                />
                <PasswordField
                  label={messages.logIn.password}
                  startAdornment={
                    <Icon
                      name="lock"
                      size={theme.layout.iconMedium}
                      color={theme.colors.textSecondary}
                    />
                  }
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text)
                    setFailure(null)
                  }}
                  showLabel={messages.logIn.showPassword}
                  hideLabel={messages.logIn.hidePassword}
                  disabled={submitting}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="password"
                  textContentType="password"
                  returnKeyType="go"
                  onSubmitEditing={() => void submit()}
                  inputRef={passwordInput}
                  error={passwordError}
                  invalid={rejected}
                  prominent
                  onBlur={() => setTouched((current) => ({ ...current, password: true }))}
                  testID="log-in-password"
                />
                {retry !== null ? (
                  <Text
                    accessibilityLiveRegion="polite"
                    testID="log-in-retrying"
                    style={{
                      color: theme.colors.textSecondary,
                      fontFamily: theme.typography.family.regular,
                      fontSize: theme.typography.size.bodySmall,
                      lineHeight: theme.typography.lineHeight.bodySmall,
                    }}
                  >
                    {format(messages.logIn.retrying, {
                      attempt: retry.attempt,
                      maxAttempts: retry.maxAttempts,
                    })}
                  </Text>
                ) : null}
              </View>
              <LinkButton
                label={messages.logIn.forgotLink}
                onPress={() => setForgot(true)}
                disabled={submitting}
                align="flex-end"
                testID="log-in-forgot"
              />
              <Button
                label={submitting ? messages.logIn.submitting : messages.logIn.submit}
                onPress={() => void submit()}
                disabled={!canSubmit}
                faded
                variant="navy"
                loading={submitting}
                testID="log-in-submit"
              />
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
