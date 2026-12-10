import { StatusBar } from 'expo-status-bar'
import { useRef, useState } from 'react'
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type TextInput,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import type { ApiErrorCode } from '../../api/apiErrors'
import type { RetryInfo } from '../../api/callApi'
import { useAuth } from '../../auth/useAuth'
import { Button } from '../../components/Button/Button'
import { Icon } from '../../components/Icon/Icon'
import { PasswordField } from '../../components/PasswordField/PasswordField'
import { TextField } from '../../components/TextField/TextField'
import { useKeyboardVisible } from '../../components/useKeyboardVisible/useKeyboardVisible'
import { format } from '../../i18n/format'
import { useI18n } from '../../i18n/useI18n'
import { APP_TITLE } from '../../navigation/stackOptions'
import { useAppTheme } from '../../theme/useAppTheme'
import { ForgotPasswordPanel } from './ForgotPasswordPanel'
import { LinkButton } from './LinkButton'
import { SignInPhotoOverlay } from './SignInPhotoOverlay'

const signInPhoto = require('../../../assets/images/1.webp') as number

// A password setup is not a failure: the server sent an e-mail, so the message is a notice and not an error.
const NOTICE_CODE: ApiErrorCode = 'PASSWORD_SETUP_REQUIRED'

// The card is as wide as the screen, up to this, so that it does not stretch over a tablet.
export const SIGN_IN_CARD_MAX_WIDTH = 420

// The name of the app on two lines, as in the mockup. The text is the name of the app; only the break is new.
const BRAND = APP_TITLE.replace(' ', '\n')

// The form of the sign-in modal, in a card over the navy background: the name of the app, the illustration, the title, the reason,
// the two fields and the button. The choice of the language is in the header of its route, which
// the stack sets: see navigation/signInHeader.tsx. The illustration is hidden while the keyboard is open, so that the fields stay in
// view. The status bar is light, because the header above is navy in both colour schemes.
export function SignInScreen() {
  const { theme } = useAppTheme()
  const insets = useSafeAreaInsets()
  const { messages } = useI18n()
  const { signIn } = useAuth()
  const keyboardVisible = useKeyboardVisible()
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [failure, setFailure] = useState<ApiErrorCode | null>(null)
  const [retry, setRetry] = useState<RetryInfo | null>(null)
  // The fields that were left once (unit 7.5). An empty one of them says that it is required, from then on.
  const [touched, setTouched] = useState({ userName: false, password: false })
  // The panel of "Forgot password?" is shown in place of the sign-in form. The sign-in state above is kept while it is open.
  const [forgot, setForgot] = useState(false)
  const passwordInput = useRef<TextInput>(null)
  const canSubmit = !submitting && userName.trim() !== '' && password !== ''
  const userNameError =
    touched.userName && userName.trim() === '' ? messages.signIn.userNameRequired : undefined
  const passwordError =
    touched.password && password === '' ? messages.signIn.passwordRequired : undefined
  const notice = failure === NOTICE_CODE

  async function submit() {
    if (!canSubmit) {
      // The button is off while a field is empty, so only a Return key gets here: it says what is missing.
      setTouched({ userName: true, password: true })
      return
    }
    setSubmitting(true)
    setFailure(null)
    setRetry(null)
    const outcome = await signIn({ userName: userName.trim(), password }, { onRetry: setRetry })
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
      testID="sign-in-screen"
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar style="auto" />
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          flexGrow: 1,
        }}
      >
        <View
          style={{
            flexGrow: 1,

            overflow: 'hidden',
          }}
        >
          <View
            style={{
              alignItems: 'center',
              padding: theme.layout.screenPadding,
              // the header sits under the status bar, so the title starts below both
              paddingTop: insets.top + theme.layout.touchTargetMinimum + theme.spacing.lg,
              paddingBottom: theme.spacing.sm,
            }}
          >
            <Text
              testID="sign-in-brand"
              accessibilityRole="header"
              style={{
                color: theme.colors.onPrimaryContainer,
                fontFamily: theme.typography.family.bold,
                fontSize: theme.typography.size.heading,
                lineHeight: theme.typography.lineHeight.heading,
                textAlign: 'center',
              }}
            >
              {BRAND}
            </Text>
          </View>
          {keyboardVisible ? null : (
            <View
              testID="sign-in-photo-box"
              style={{ flex: 1, minHeight: theme.layout.menuButtonHeight, overflow: 'hidden' }}
            >
              <Image
                testID="sign-in-photo"
                source={signInPhoto}
                accessibilityIgnoresInvertColors
                resizeMode="cover"
                // Width and height too: without them a picture keeps the size of its file, and only its corner is seen.
                // A little under the top of the box, where the fade is solid: edge to edge, a row of the photo shows as a line.
                style={[
                  StyleSheet.absoluteFill,
                  { top: theme.spacing.xs, width: '100%', height: '100%' },
                ]}
              />
              <SignInPhotoOverlay />
            </View>
          )}
        </View>
        <View
          testID="sign-in-card"
          style={{
            width: '100%',
            maxWidth: SIGN_IN_CARD_MAX_WIDTH,
            alignSelf: 'center',
            // The card rises over the bottom of the photo and has no border: its top corners are round, as in the mockup.
            marginTop: -theme.spacing.xl,
            padding: theme.spacing.xl,
            gap: theme.spacing.md,
            borderTopLeftRadius: theme.radius.panel,
            borderTopRightRadius: theme.radius.panel,
            backgroundColor: theme.colors.surface,
            ...theme.shadow.card,
          }}
        >
          {forgot ? (
            <ForgotPasswordPanel onBack={() => setForgot(false)} />
          ) : (
            <>
              {/* The title "Masuk" is gone (unit 9.22): the name of the app above the photo is the heading. The reason under it stays switched off (unit 7.5). */}
              {/* <Text
                testID="sign-in-reason"
                style={{
                  color: theme.colors.textSecondary,
                  fontFamily: theme.typography.family.regular,
                  fontSize: theme.typography.size.body,
                  lineHeight: theme.typography.lineHeight.body,
                  textAlign: 'center',
                }}
              >
                {messages.signIn.reason}
              </Text> */}
              <View style={{ gap: theme.spacing.lg }}>
                <TextField
                  label={messages.signIn.userName}
                  startAdornment={<Icon name="user" size={theme.layout.iconMedium} />}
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
                  onBlur={() => setTouched((current) => ({ ...current, userName: true }))}
                  testID="sign-in-user-name"
                />
                <PasswordField
                  label={messages.signIn.password}
                  startAdornment={<Icon name="lock" size={theme.layout.iconMedium} />}
                  value={password}
                  onChangeText={(text) => {
                    setPassword(text)
                    setFailure(null)
                  }}
                  showLabel={messages.signIn.showPassword}
                  hideLabel={messages.signIn.hidePassword}
                  disabled={submitting}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="password"
                  textContentType="password"
                  returnKeyType="go"
                  onSubmitEditing={() => void submit()}
                  inputRef={passwordInput}
                  error={passwordError}
                  onBlur={() => setTouched((current) => ({ ...current, password: true }))}
                  testID="sign-in-password"
                />
                {retry !== null ? (
                  <Text
                    accessibilityLiveRegion="polite"
                    testID="sign-in-retrying"
                    style={{
                      color: theme.colors.textSecondary,
                      fontFamily: theme.typography.family.regular,
                      fontSize: theme.typography.size.bodySmall,
                      lineHeight: theme.typography.lineHeight.bodySmall,
                    }}
                  >
                    {format(messages.signIn.retrying, {
                      attempt: retry.attempt,
                      maxAttempts: retry.maxAttempts,
                    })}
                  </Text>
                ) : null}
                {failure !== null ? (
                  <View
                    accessibilityLiveRegion="polite"
                    testID="sign-in-message"
                    style={{
                      padding: theme.spacing.md,
                      borderRadius: theme.radius.medium,
                      backgroundColor: notice
                        ? theme.colors.infoContainer
                        : theme.colors.errorContainer,
                    }}
                  >
                    <Text
                      style={{
                        color: theme.colors.text,
                        fontFamily: theme.typography.family.medium,
                        fontSize: theme.typography.size.body,
                        lineHeight: theme.typography.lineHeight.body,
                      }}
                    >
                      {messages.errors[failure]}
                    </Text>
                  </View>
                ) : null}
              </View>
              <LinkButton
                label={messages.signIn.forgotLink}
                onPress={() => setForgot(true)}
                disabled={submitting}
                align="flex-end"
                testID="sign-in-forgot"
              />
              <Button
                label={submitting ? messages.signIn.submitting : messages.signIn.submit}
                onPress={() => void submit()}
                disabled={!canSubmit}
                faded
                loading={submitting}
                testID="sign-in-submit"
              />
            </>
          )}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}
