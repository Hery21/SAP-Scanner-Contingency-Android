import { format } from '../../i18n/format'
import { useI18n } from '../../i18n/useI18n'
import { localize } from '../../spec/engine'
import {
  chosenValue,
  isLocked,
  keyboardOf,
  labelOfValue,
  optionsOf,
  sheetRows,
} from '../../spec/formModel'
import type { FieldDef, Localized, Option, UserProfile } from '../../spec/types'
import { PasswordField } from '../PasswordField/PasswordField'
import { SelectField } from '../SelectField/SelectField'
import { TextField } from '../TextField/TextField'

export type FormFieldProps = {
  field: FieldDef
  value: string
  // The value of the field with this id changed. The form keeps the values.
  onChange: (id: string, value: string) => void
  // The operator left the field (the focus moved away, or the list of a dropdown closed), so that the form can check it.
  onBlur?: (id: string) => void
  // The error to show, already decided by the form (shownErrors), or null.
  error: Localized | null
  // The signed-in user: WH Code and WH Location are filled from the account.
  user: UserProfile
  // The choices that the server gave for the Special Grade dropdown. None until the app has them.
  grades?: readonly Option[]
  // The field cannot be changed while a call is under way.
  disabled?: boolean
  // The id of the field and of its parts. field-<id> without it.
  testID?: string
}

const NO_CHOICES: readonly Option[] = []

// One field of a screen of the PRD, drawn from its spec: a TextField for text (with the number keyboard for a number), a PasswordField for a password, and a
// SelectField for a dropdown. This is the only place that knows which component a kind of field is. The label of the field and its error come from the spec,
// in the language of the moment, and the rest of the texts from the dictionary. The rules of the field are in src/spec/engine.ts and src/spec/formModel.ts.
export function FormField({
  field,
  value,
  onChange,
  onBlur,
  error,
  user,
  grades = NO_CHOICES,
  disabled = false,
  testID,
}: FormFieldProps) {
  const { language, messages } = useI18n()
  const label = localize(field.label, language)
  const errorText = error === null ? undefined : localize(error, language)
  const id = testID ?? 'field-' + field.id

  if (field.kind === 'select') {
    const options = optionsOf(field, user, grades)
    return (
      <SelectField
        label={label}
        valueText={labelOfValue(options, value, language)}
        rows={sheetRows(options, value, language)}
        onChange={(picked) => {
          const chosen = chosenValue(options, picked)
          if (chosen !== null) onChange(field.id, chosen)
        }}
        onBlur={() => onBlur?.(field.id)}
        locked={isLocked(field)}
        inline
        error={errorText}
        placeholder={messages.form.choose}
        title={format(messages.form.chooseTitle, { field: label })}
        closeLabel={messages.form.close}
        lockedHint={messages.form.fromAccount}
        noOptionsText={messages.form.noOptions}
        testID={id}
      />
    )
  }
  if (field.secure === true) {
    return (
      <PasswordField
        label={label}
        value={value}
        onChangeText={(text) => onChange(field.id, text)}
        onBlur={() => onBlur?.(field.id)}
        showLabel={messages.signIn.showPassword}
        hideLabel={messages.signIn.hidePassword}
        error={errorText}
        disabled={disabled}
        autoCapitalize="none"
        autoCorrect={false}
        testID={id}
      />
    )
  }
  return (
    <TextField
      label={label}
      value={value}
      onChangeText={(text) =>
        onChange(field.id, keyboardOf(field) === 'number-pad' ? text.replace(/\D/g, '') : text)
      }
      onBlur={() => onBlur?.(field.id)}
      keyboardType={keyboardOf(field)}
      inline
      error={errorText}
      disabled={disabled}
      autoCapitalize="none"
      autoCorrect={false}
      testID={id}
    />
  )
}
