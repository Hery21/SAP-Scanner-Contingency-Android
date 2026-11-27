import { StatusBar } from 'expo-status-bar'
import { useRef, useState } from 'react'
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  type TextInput,
} from 'react-native'
import type { ApiErrorCode } from '../../api/apiErrors'
import type { RetryInfo } from '../../api/callApi'
import { useAuth } from '../../auth/useAuth'
import { Button } from '../../components/Button/Button'
import { PasswordField } from '../../components/PasswordField/PasswordField'
import { TextField } from '../../components/TextField/TextField'
import { useKeyboardVisible } from '../../components/useKeyboardVisible/useKeyboardVisible'
import { format } from '../../i18n/format'
import { useI18n } from '../../i18n/useI18n'
import { APP_TITLE } from '../../navigation/stackOptions'
import { useAppTheme } from '../../theme/useAppTheme'
import { ForgotPasswordPanel } from './ForgotPasswordPanel'
import { LinkButton } from './LinkButton'

const signInPhoto = require('../../../assets/images/IMG_1477.jpeg') as number

// A password setup is not a failure: the server sent an e-mail, so the message is a notice and not an error.
const NOTICE_CODE: ApiErrorCode = 'PASSWORD_SETUP_REQUIRED'

// The card is as wide as the screen, up to this, so that it does not stretch over a tablet.
export const SIGN_IN_CARD_MAX_WIDTH = 420

// The form of the sign-in modal, in a card over the navy background: the name of the app, the illustration, the title, the reason,
// the two fields and the button. The choice of the language is in the header of its route, which
// the stack sets: see navigation/signInHeader.tsx. The illustration is hidden while the keyboard is open, so that the fields stay in
// view. The status bar is light, because the header above is navy in both colour schemes.
export function SignInScreen() {
  const { height: windowHeight } = useWindowDimensions()
  const { theme } = useAppTheme()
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
            minHeight: theme.layout.signInPhotoHeight,
            overflow: 'hidden',
          }}
        >
          {keyboardVisible ? null : (
            <Image
              testID="sign-in-photo"
              source={signInPhoto}
              accessibilityIgnoresInvertColors
              resizeMode="cover"
              style={{
                position: 'absolute',
                top: 0,
                width: '100%',
                maxHeight: windowHeight * 0.5,
                // aspectRatio: theme.layout.signInPhotoAspect,
              }}
            />
          )}
          <View
            style={{
              alignItems: 'center',
              gap: theme.spacing.md,
              padding: theme.layout.screenPadding,
              paddingTop: theme.layout.touchTargetMinimum + theme.spacing.lg,
            }}
          >
            <View
              pointerEvents="none"
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: theme.colors.background, opacity: 0.67 },
              ]}
            />
            <Text
              testID="sign-in-brand"
              style={{
                color: theme.colors.primary,
                fontFamily: theme.typography.family.bold,
                fontSize: theme.typography.size.display,
                lineHeight: theme.typography.lineHeight.display,
                textAlign: 'center',
              }}
            >
              {APP_TITLE}
            </Text>
          </View>
        </View>
        <View
          testID="sign-in-card"
          style={{
            width: '100%',
            maxWidth: SIGN_IN_CARD_MAX_WIDTH,
            alignSelf: 'center',
            padding: theme.spacing.xl,
            gap: theme.layout.sectionGap,
            borderRadius: theme.radius.large,
            borderWidth: theme.layout.borderWidth,
            borderColor: theme.colors.border,
            backgroundColor: theme.colors.surface,
            ...theme.shadow.card,
          }}
        >
          {forgot ? (
            <ForgotPasswordPanel onBack={() => setForgot(false)} />
          ) : (
            <>
              <View style={{ gap: theme.spacing.sm }}>
                <Text
                  accessibilityRole="header"
                  testID="sign-in-title"
                  style={{
                    color: theme.colors.text,
                    fontFamily: theme.typography.family.bold,
                    fontSize: theme.typography.size.title,
                    lineHeight: theme.typography.lineHeight.title,
                    textAlign: 'center',
                  }}
                >
                  {messages.signIn.title}
                </Text>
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
              </View>
              <View style={{ gap: theme.spacing.lg }}>
                <TextField
                  label={messages.signIn.userName}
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
