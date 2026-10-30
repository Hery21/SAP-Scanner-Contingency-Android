import { useRef, useState } from 'react'
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  type TextInput,
} from 'react-native'
import type { ApiErrorCode } from '../../api/apiErrors'
import type { RetryInfo } from '../../api/callApi'
import { useAuth } from '../../auth/useAuth'
import { Button } from '../../components/Button/Button'
import { DisplayMenu, displayMenuInset } from '../../components/DisplayMenu/DisplayMenu'
import { PasswordField } from '../../components/PasswordField/PasswordField'
import { TextField } from '../../components/TextField/TextField'
import { format } from '../../i18n/format'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'

export type SignInScreenProps = {
  // Leave this screen. Called when the user presses Close, after the write that waits for the sign-in was cancelled.
  // It is not called after a successful sign-in: the presenter of the auth controller closes the screen then (1.6).
  // It must be safe to call when the screen is already gone.
  onClose: () => void
}

// A password setup is not a failure: the server sent an e-mail, so the message is a notice and not an error.
const NOTICE_CODE: ApiErrorCode = 'PASSWORD_SETUP_REQUIRED'

export function SignInScreen({ onClose }: SignInScreenProps) {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  const { signIn, cancelSignIn } = useAuth()
  const [userName, setUserName] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [failure, setFailure] = useState<ApiErrorCode | null>(null)
  const [retry, setRetry] = useState<RetryInfo | null>(null)
  const passwordInput = useRef<TextInput>(null)

  const canSubmit = !submitting && userName.trim() !== '' && password !== ''
  const notice = failure === NOTICE_CODE

  async function submit() {
    if (!canSubmit) return
    setSubmitting(true)
    setFailure(null)
    setRetry(null)
    const outcome = await signIn({ userName: userName.trim(), password }, { onRetry: setRetry })
    setRetry(null)
    setSubmitting(false)
    if (outcome.ok) setPassword('')
    else setFailure(outcome.error.code)
  }

  function close() {
    // The write that waits for this sign-in is cancelled, and nothing is sent.
    cancelSignIn()
    onClose()
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: theme.colors.background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: theme.layout.screenPadding,
          paddingTop: displayMenuInset(theme),
          gap: theme.layout.sectionGap,
        }}
      >
        <View style={{ gap: theme.spacing.sm }}>
          <Text
            accessibilityRole="header"
            testID="sign-in-title"
            style={{
              color: theme.colors.text,
              fontFamily: theme.typography.family.bold,
              fontSize: theme.typography.size.heading,
              lineHeight: theme.typography.lineHeight.heading,
            }}
          >
            {messages.signIn.title}
          </Text>
          <Text
            testID="sign-in-reason"
            style={{
              color: theme.colors.textSecondary,
              fontFamily: theme.typography.family.regular,
              fontSize: theme.typography.size.body,
              lineHeight: theme.typography.lineHeight.body,
            }}
          >
            {messages.signIn.reason}
          </Text>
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
                backgroundColor: notice ? theme.colors.infoContainer : theme.colors.errorContainer,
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

        <View style={{ gap: theme.spacing.md }}>
          <Button
            label={submitting ? messages.signIn.submitting : messages.signIn.submit}
            onPress={() => void submit()}
            disabled={!canSubmit}
            loading={submitting}
            testID="sign-in-submit"
          />
          <Button
            label={messages.signIn.close}
            onPress={close}
            variant="secondary"
            testID="sign-in-close"
          />
        </View>
      </ScrollView>
      <DisplayMenu />
    </KeyboardAvoidingView>
  )
}
