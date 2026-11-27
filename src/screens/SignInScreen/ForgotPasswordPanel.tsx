import { useState } from 'react'
import { Text, View } from 'react-native'
import type { ApiErrorCode } from '../../api/apiErrors'
import type { RetryInfo } from '../../api/callApi'
import { useAuth } from '../../auth/useAuth'
import { Button } from '../../components/Button/Button'
import { TextField } from '../../components/TextField/TextField'
import { format } from '../../i18n/format'
import { useI18n } from '../../i18n/useI18n'
import { useAppTheme } from '../../theme/useAppTheme'
import { LinkButton } from './LinkButton'

// A directory account is not a failure of the call: the server answered, and what it says is for the user to read, like the password setup of the sign-in.
// So is the 202. Both are shown as a notice, and every other answer as an error.
const NOTICE_CODE: ApiErrorCode = 'PASSWORD_NOT_RESETTABLE'

type ForgotPasswordPanelProps = {
  onBack: () => void
}

// What the card of the sign-in shows after "Forgot password?", in place of the sign-in form: the user name (its own, and empty), the button that sends the
// request, and the way back. The server answers 202 for a Keycloak account and for a user name that it does not know, so the notice does not say that an
// e-mail was sent. A directory account (409) and a locked account (403) are told so (api/paths/auth.forgot-password.yaml). The text of the server is never shown.
export function ForgotPasswordPanel({ onBack }: ForgotPasswordPanelProps) {
  const { theme } = useAppTheme()
  const { messages } = useI18n()
  const { forgotPassword } = useAuth()
  const [userName, setUserName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [result, setResult] = useState<'sent' | ApiErrorCode | null>(null)
  const [retry, setRetry] = useState<RetryInfo | null>(null)
  const canSubmit = !submitting && userName.trim() !== ''
  const notice = result === 'sent' || result === NOTICE_CODE

  async function submit() {
    if (!canSubmit) return
    setSubmitting(true)
    setResult(null)
    setRetry(null)
    const outcome = await forgotPassword(userName.trim(), { onRetry: setRetry })
    setRetry(null)
    setSubmitting(false)
    setResult(outcome.ok ? 'sent' : outcome.error.code)
  }

  return (
    <>
      <View style={{ gap: theme.spacing.sm }}>
        <Text
          accessibilityRole="header"
          testID="forgot-title"
          style={{
            color: theme.colors.text,
            fontFamily: theme.typography.family.bold,
            fontSize: theme.typography.size.title,
            lineHeight: theme.typography.lineHeight.title,
            textAlign: 'center',
          }}
        >
          {messages.signIn.forgotTitle}
        </Text>
        <Text
          testID="forgot-intro"
          style={{
            color: theme.colors.textSecondary,
            fontFamily: theme.typography.family.regular,
            fontSize: theme.typography.size.body,
            lineHeight: theme.typography.lineHeight.body,
            textAlign: 'center',
          }}
        >
          {messages.signIn.forgotIntro}
        </Text>
      </View>
      <View style={{ gap: theme.spacing.lg }}>
        <TextField
          label={messages.signIn.userName}
          value={userName}
          onChangeText={(text) => {
            setUserName(text)
            setResult(null)
          }}
          disabled={submitting}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          textContentType="username"
          returnKeyType="go"
          onSubmitEditing={() => void submit()}
          testID="forgot-user-name"
        />
        {retry !== null ? (
          <Text
            accessibilityLiveRegion="polite"
            testID="forgot-retrying"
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
        {result !== null ? (
          <View
            accessibilityLiveRegion="polite"
            testID="forgot-message"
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
              {result === 'sent' ? messages.signIn.forgotSent : messages.errors[result]}
            </Text>
          </View>
        ) : null}
      </View>
      <Button
        label={submitting ? messages.signIn.forgotSubmitting : messages.signIn.forgotSubmit}
        onPress={() => void submit()}
        disabled={!canSubmit}
        loading={submitting}
        testID="forgot-submit"
      />
      <LinkButton label={messages.signIn.forgotBack} onPress={onBack} testID="forgot-back" />
    </>
  )
}
