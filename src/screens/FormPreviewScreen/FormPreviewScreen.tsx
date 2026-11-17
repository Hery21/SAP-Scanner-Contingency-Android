import { useRef, useState } from 'react'
import { ScrollView, Text, View, type TextInput } from 'react-native'
import { useAuth } from '../../auth/useAuth'
import { Button } from '../../components/Button/Button'
import { FormField } from '../../components/FormField/FormField'
import { ScanField } from '../../components/ScanField/ScanField'
import { format } from '../../i18n/format'
import { useI18n } from '../../i18n/useI18n'
import { SCREENS } from '../../modules/registry'
import { formErrors, initialValues, localize } from '../../spec/engine'
import { UNTOUCHED, shownErrors, submit, touch, type TouchState } from '../../spec/formModel'
import type { Option, ScreenSpec, UserProfile, Values } from '../../spec/types'
import { userProfileOf } from '../../spec/userProfile'
import { useAppTheme } from '../../theme/useAppTheme'

// Made-up choices for the Special Grade dropdown and a made-up user, so that a form can be looked at with no server and no sign-in. The real list comes from
// the server (unit 7.3).
const SAMPLE_GRADES: readonly Option[] = [
  { value: 'SG1', label: { en: 'SG1', id: 'SG1' } },
  { value: 'SG2', label: { en: 'SG2 - Export', id: 'SG2 - Ekspor' } },
  { value: 'SG3', label: { en: 'SG3', id: 'SG3' } },
]
const SAMPLE_USER: UserProfile = userProfileOf({ whCode: 'A01', whLoc: 'L01', loading: true })

type PreviewFormProps = { spec: ScreenSpec; user: UserProfile }

// One form, with the state of its values and of what the operator has touched. It starts again when the screen that is previewed changes (the key).
function PreviewForm({ spec, user }: PreviewFormProps) {
  const { theme } = useAppTheme()
  const { language, messages } = useI18n()
  const [values, setValues] = useState<Values>(() => initialValues(spec.fields, user))
  const [touched, setTouched] = useState<TouchState>(UNTOUCHED)
  const [lastScan, setLastScan] = useState<string | null>(null)
  const scanRef = useRef<TextInput>(null)

  const problems = Object.keys(formErrors(spec.fields, values)).length
  const complete = problems === 0
  const errors = shownErrors(spec.fields, values, touched)
  const scan = spec.scanList.mode === 'scan' ? spec.scanList : null

  return (
    <View style={{ gap: theme.spacing.lg }}>
      {spec.fields.map((field) => (
        <FormField
          key={field.id}
          field={field}
          value={values[field.id] ?? ''}
          onChange={(id, next) => setValues((current) => ({ ...current, [id]: next }))}
          onBlur={(id) => setTouched((current) => touch(current, id))}
          error={errors[field.id] ?? null}
          user={user}
          grades={SAMPLE_GRADES}
        />
      ))}
      {scan === null ? null : (
        <ScanField
          label={localize(scan.input.label, language)}
          ready={complete}
          lockedText={messages.form.scanLocked}
          onScan={setLastScan}
          inputRef={scanRef}
          testID="preview-scan"
        />
      )}
      {lastScan === null ? null : (
        <Text
          testID="preview-last-scan"
          style={{
            color: theme.colors.text,
            fontFamily: theme.typography.family.medium,
            fontSize: theme.typography.size.bodyLarge,
            lineHeight: theme.typography.lineHeight.bodyLarge,
          }}
        >
          {lastScan}
        </Text>
      )}
      <Button
        label={messages.form.previewCheck}
        onPress={() => setTouched((current) => submit(current))}
        testID="preview-check"
      />
      {touched.submitted ? (
        <Text
          testID="preview-result"
          accessibilityLiveRegion="polite"
          style={{
            color: complete ? theme.colors.success : theme.colors.error,
            fontFamily: theme.typography.family.medium,
            fontSize: theme.typography.size.body,
            lineHeight: theme.typography.lineHeight.body,
          }}
        >
          {complete
            ? messages.form.previewOk
            : format(messages.form.previewProblems, { count: problems })}
        </Text>
      ) : null}
    </View>
  )
}

// A development screen that draws the form of a screen of the PRD from its spec, with the real field components: the three kinds of field, the number keyboard,
// the dropdown sheet, the locked fields, the errors on blur and on submit, and the scan field that waits for a complete form. Nothing is sent. It is opened from the
// development card on the Data tab, and it goes when the real screen (unit 7.3) comes.
export function FormPreviewScreen() {
  const { theme } = useAppTheme()
  const { language, messages } = useI18n()
  const { session } = useAuth()
  const [chosen, setChosen] = useState(SCREENS[0]?.id ?? '')
  const spec = SCREENS.find((screen) => screen.id === chosen) ?? SCREENS[0]
  const user = session === null ? SAMPLE_USER : userProfileOf(session.user)

  if (spec === undefined) return null
  return (
    <View testID="form-preview" style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          padding: theme.layout.screenPadding,
          paddingBottom: theme.spacing.xxxl,
          gap: theme.layout.sectionGap,
        }}
      >
        <Text
          testID="form-preview-intro"
          style={{
            color: theme.colors.textSecondary,
            fontFamily: theme.typography.family.regular,
            fontSize: theme.typography.size.body,
            lineHeight: theme.typography.lineHeight.body,
          }}
        >
          {format(messages.form.previewIntro, { screen: localize(spec.title, language) })}
        </Text>
        <View style={{ gap: theme.spacing.sm }}>
          {SCREENS.map((screen) => (
            <Button
              key={screen.id}
              label={localize(screen.title, language)}
              onPress={() => setChosen(screen.id)}
              variant={screen.id === spec.id ? 'primary' : 'secondary'}
              testID={'preview-pick-' + screen.id}
            />
          ))}
        </View>
        <PreviewForm key={spec.id} spec={spec} user={user} />
      </ScrollView>
    </View>
  )
}
