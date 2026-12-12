import type { Language } from '../i18n/languages'
import { formErrors, localize } from './engine'
import type { FieldDef, Localized, Option, SelectFieldDef, UserProfile, Values } from './types'

// What the field components need to decide, as pure functions. The components only draw: which choices a dropdown offers, which fields the operator cannot
// change, which keyboard a field opens, and when an error is shown. The rules of a field (is it valid?) are in engine.ts.

// The choices of a dropdown. A dropdown with its own list gives that list. A dropdown that comes from the user (WH Code, WH Location) has one choice: what
// the user brings, or none when the user has none. A dropdown from the server (Special Grade) gives the list that the server gave, which is empty until the
// app has it.
export function optionsOf(
  field: SelectFieldDef,
  user: UserProfile,
  grades: readonly Option[],
): readonly Option[] {
  const source = field.options
  if (source.from === 'static') return source.options
  if (source.from === 'master') return grades
  const value = user[source.key]
  return value === '' ? [] : [{ value, label: { en: value, id: value } }]
}

// A field that is filled from the logged-in user is shown but not chosen: the PRD says that WH Code and WH Location are auto-populated from the user.
export function isLocked(field: FieldDef): boolean {
  return field.kind === 'select' && field.options.from === 'user'
}

// What the operator reads for a value: the label of its choice, in the language of the moment. A value that is not among the choices (the list of the server
// is not here yet) is shown as it is, and no value is shown as nothing.
export function labelOfValue(
  options: readonly Option[],
  value: string,
  language: Language,
): string {
  const found = options.find((option) => option.value === value)
  return found === undefined ? value : localize(found.label, language)
}

export type SheetRow = {
  readonly value: string
  readonly label: string
  readonly selected: boolean
}

// The rows of the list that opens when a dropdown is pressed, in the order of the choices, with the chosen one marked.
export function sheetRows(
  options: readonly Option[],
  value: string,
  language: Language,
): readonly SheetRow[] {
  return options.map((option) => ({
    value: option.value,
    label: localize(option.label, language),
    selected: option.value === value,
  }))
}

// The value to keep when a row is pressed, or null when it is not one of the choices.
export function chosenValue(options: readonly Option[], picked: string): string | null {
  return options.some((option) => option.value === picked) ? picked : null
}

// A numeric field opens the number keyboard. It is still text (so 00123 stays 00123), but only digits can be typed.
export type KeyboardKind = 'default' | 'number-pad'
export function keyboardOf(field: FieldDef): KeyboardKind {
  return field.kind === 'text' && field.keyboard === 'numeric' ? 'number-pad' : 'default'
}

// Which fields the operator has been in, and whether the form was submitted. An error is not shown on a form that was just opened: the PRD asks for the
// check "on blur / on submit".
export type TouchState = { readonly touched: readonly string[]; readonly submitted: boolean }
export const UNTOUCHED: TouchState = { touched: [], submitted: false }

// The operator left a field. The same state is returned when it was already touched, so that nothing is drawn again for nothing.
export function touch(state: TouchState, id: string): TouchState {
  return state.touched.includes(id) ? state : { ...state, touched: [...state.touched, id] }
}

export function submit(state: TouchState): TouchState {
  return state.submitted ? state : { ...state, submitted: true }
}

// The errors that are shown: those of the fields that were touched, or all of them once the form was submitted.
export function shownErrors(
  fields: readonly FieldDef[],
  values: Values,
  state: TouchState,
): Record<string, Localized> {
  const all = formErrors(fields, values)
  const shown: Record<string, Localized> = {}
  for (const [id, error] of Object.entries(all)) {
    if (state.submitted || state.touched.includes(id)) shown[id] = error
  }
  return shown
}
