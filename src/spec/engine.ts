import type { Language } from '../i18n/languages'
import type {
  Condition,
  FieldDef,
  Localized,
  MenuNode,
  ScanList,
  ScreenSpec,
  Section,
  UserProfile,
  Values,
} from './types'

// The rules of a spec-driven screen. No React and no network: the screen component (unit 7.3) and the tests use these functions. Every rule here is
// listed, with its reason, in src/spec/README.md.

export const localize = (text: Localized, language: Language): string => text[language]

// The cards of a form, top to bottom. A field that names no section is in Transaction. The spec keeps the order of the PRD; this is only how it is drawn.
const SECTIONS: readonly Section[] = ['warehouse', 'transaction', 'storage']
export const groupBySection = (fields: readonly FieldDef[]) =>
  SECTIONS.map((section) => ({
    section,
    fields: fields.filter((field) => (field.section ?? 'transaction') === section),
  })).filter((group) => group.fields.length > 0)

export const requiredMessage = (label: Localized): Localized => ({
  en: label.en + ' is required',
  id: label.id + ' wajib diisi',
})

export function holds(conditions: readonly Condition[] | undefined, user: UserProfile): boolean {
  return (conditions ?? []).every((condition) => user[condition.user] === condition.equals)
}

// The menu that this user may see. A node that is not allowed is gone, and a menu whose children are all gone is gone too. The menu that comes in is
// not changed.
export function visibleMenu(node: MenuNode, user: UserProfile): MenuNode | null {
  if (!holds(node.visibleWhen, user)) return null
  if (node.children === undefined) return node
  const children = node.children
    .map((child) => visibleMenu(child, user))
    .filter((child): child is MenuNode => child !== null)
  return children.length === 0 ? null : { ...node, children }
}

// The node that a path of ids leads to, and the nodes on the way (the root first). The dynamic route of unit 7.4 uses it. An empty path is the root.
export function resolvePath(
  root: MenuNode,
  path: readonly string[],
): { node: MenuNode; trail: readonly MenuNode[] } | null {
  const trail: MenuNode[] = [root]
  let node = root
  for (const id of path) {
    const next = node.children?.find((child) => child.id === id)
    if (next === undefined) return null
    trail.push(next)
    node = next
  }
  return { node, trail }
}

// The values at the start: what the user brings for a field that comes from the user, the default of a field, the only choice of a dropdown that has
// one, or nothing.
export function initialValues(fields: readonly FieldDef[], user: UserProfile): Values {
  const values: Record<string, string> = {}
  for (const field of fields) {
    if (field.kind === 'select' && field.options.from === 'user')
      values[field.id] = user[field.options.key]
    else if (field.default !== undefined) values[field.id] = field.default
    else if (
      field.kind === 'select' &&
      field.options.from === 'static' &&
      field.options.options.length === 1
    ) {
      values[field.id] = field.options.options[0]?.value ?? ''
    } else values[field.id] = ''
  }
  return values
}

// The error of one field, or null. Every field of the PRD is mandatory. A dropdown with its own list must hold one of its options. A password keeps
// its spaces: only an empty password is "required".
export function fieldError(field: FieldDef, value: string): Localized | null {
  const text = field.kind === 'text' && field.secure === true ? value : value.trim()
  if (text === '') return requiredMessage(field.label)
  if (field.kind === 'text') {
    if (field.min !== undefined && text.length < field.min) {
      return {
        en: field.label.en + ' needs at least ' + field.min + ' characters',
        id: field.label.id + ' minimal ' + field.min + ' karakter',
      }
    }
    if (field.max !== undefined && text.length > field.max) {
      return {
        en: field.label.en + ' is at most ' + field.max + ' characters',
        id: field.label.id + ' maksimal ' + field.max + ' karakter',
      }
    }
    if (field.pattern !== undefined && !new RegExp(field.pattern).test(text)) {
      return { en: field.label.en + ' is not valid', id: field.label.id + ' tidak valid' }
    }
  }
  if (field.kind === 'select' && field.options.from === 'static') {
    if (!field.options.options.some((option) => option.value === value)) {
      return { en: 'Choose ' + field.label.en, id: 'Pilih ' + field.label.id }
    }
  }
  return null
}

export function formErrors(fields: readonly FieldDef[], values: Values): Record<string, Localized> {
  const errors: Record<string, Localized> = {}
  for (const field of fields) {
    const error = fieldError(field, values[field.id] ?? '')
    if (error !== null) errors[field.id] = error
    else if (
      field.kind === 'select' &&
      field.differsFrom !== undefined &&
      values[field.id] === values[field.differsFrom]
    ) {
      errors[field.id] = {
        en: 'Choose a different ' + field.label.en,
        id: 'Pilih ' + field.label.id + ' yang berbeda',
      }
    }
  }
  return errors
}

const signature = (parts: readonly string[]): string => JSON.stringify(parts)
const valueOf = (values: Values, id: string): string => (values[id] ?? '').trim()

// What a server check was asked: which check, the value of the field, and the values of the fields it depends on. A check that passed is only good
// for this exact question, so changing the Plant after the Material was accepted asks the question again.
export function fieldCheckSignature(field: FieldDef, values: Values): string | null {
  if (field.lookup === undefined) return null
  return signature([
    field.lookup.check,
    valueOf(values, field.id),
    ...field.lookup.params.map((id) => valueOf(values, id)),
  ])
}

// The same for the list under the form: the check that fills or validates it, and the fields that it depends on. When this changes, the batches
// that were scanned or retrieved belong to another question and are dropped.
export function listSignature(list: ScanList, values: Values): string {
  const lookup = list.mode === 'scan' ? list.input.lookup : list.load
  return signature([lookup.check, ...lookup.params.map((id) => valueOf(values, id))])
}

// The checks that have passed: the id of a field, and the signature of the question that was answered.
export type PassedChecks = Readonly<Record<string, string>>

// The fields that still stop the list: a field with an error, or a field whose server check has not passed for the values that are in the form now.
export function blockers(
  fields: readonly FieldDef[],
  values: Values,
  passed: PassedChecks,
): string[] {
  const errors = formErrors(fields, values)
  return fields
    .filter((field) => {
      if (errors[field.id] !== undefined) return true
      return field.lookup !== undefined && passed[field.id] !== fieldCheckSignature(field, values)
    })
    .map((field) => field.id)
}

export const canUseList = (
  fields: readonly FieldDef[],
  values: Values,
  passed: PassedChecks,
): boolean => blockers(fields, values, passed).length === 0

// How many batches the operator has to scan, or null while the field is empty or not a whole number above 0, or on a screen with no target.
export function targetOf(list: ScanList, values: Values): number | null {
  if (list.mode !== 'scan' || list.target === undefined) return null
  const raw = valueOf(values, list.target)
  return /^[1-9][0-9]*$/.test(raw) ? Number(raw) : null
}

export type ScanRefusal =
  'not-scannable' | 'blank' | 'no-target' | 'full' | 'duplicate' | 'not-in-inventory'
export type ScanOutcome =
  | { readonly kind: 'added'; readonly batches: readonly string[]; readonly done: boolean }
  | { readonly kind: 'rejected'; readonly reason: ScanRefusal; readonly message: Localized | null }

// One scan. inInventory is the answer of the server for this batch. The same batch twice is refused: it would let the operator reach the quantity with
// fewer physical batches. The list that comes in is not changed.
export function acceptScan(
  list: ScanList,
  values: Values,
  batches: readonly string[],
  raw: string,
  inInventory: boolean,
  reason?: string,
): ScanOutcome {
  if (list.mode !== 'scan') return { kind: 'rejected', reason: 'not-scannable', message: null }
  const batch = raw.trim()
  if (batch === '') return { kind: 'rejected', reason: 'blank', message: null }
  const target = targetOf(list, values)
  if (list.target !== undefined && target === null)
    return { kind: 'rejected', reason: 'no-target', message: null }
  if (target !== null && batches.length >= target)
    return { kind: 'rejected', reason: 'full', message: null }
  if (batches.includes(batch)) {
    return {
      kind: 'rejected',
      reason: 'duplicate',
      message: { en: 'Batch already scanned', id: 'Batch sudah dipindai' },
    }
  }
  if (!inInventory) {
    const said = reason === undefined ? undefined : list.input.lookup.reasons?.[reason]
    return {
      kind: 'rejected',
      reason: 'not-in-inventory',
      message: said ?? list.input.lookup.notFound,
    }
  }
  const next = [...batches, batch]
  return { kind: 'added', batches: next, done: next.length === target }
}

// Ready to ask "Save or Cancel": a scanning screen when the target is reached, a retrieving screen when the server gave at least one batch.
export function isComplete(list: ScanList, values: Values, batches: readonly string[]): boolean {
  if (list.mode === 'retrieve' || list.target === undefined) return batches.length > 0
  const target = targetOf(list, values)
  return target !== null && batches.length === target
}

// What is sent when the operator presses Save. The mapping to MasterLoading (the document number, DocStatus, the audit fields) is the work of the
// server. The batches are copied.
export function buildPostBody(spec: ScreenSpec, values: Values, batches: readonly string[]) {
  const header: Record<string, string> = {}
  for (const field of spec.fields) header[field.id] = valueOf(values, field.id)
  // screen, not loadingType, says which form this is: several screens share a loading type.
  return { screen: spec.id, loadingType: spec.post.loadingType, header, batches: [...batches] }
}

export const successText = (text: Localized, docId: string): Localized => ({
  en: text.en.replace('{docId}', docId),
  id: text.id.replace('{docId}', docId),
})
