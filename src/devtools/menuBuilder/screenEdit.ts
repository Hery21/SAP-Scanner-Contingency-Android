import { F, lookup } from '../../spec/fields'
import type { FieldDef, Localized, Lookup, Option, ScreenSpec } from '../../spec/types'

// The fields and the checks that the builder offers: the library of src/spec/fields.ts, so that a field is written once for all the screens.
export const LIBRARY_FIELDS: readonly { readonly key: string; readonly field: FieldDef }[] =
  Object.entries(F).map(([key, field]) => ({ key, field }))
export const LIBRARY_LOOKUPS: readonly { readonly key: string; readonly check: Lookup }[] =
  Object.entries(lookup).map(([key, check]) => ({ key, check }))

const LOADING_TYPES = [1, 2, 3, 4, 5] as const
export type LoadingType = (typeof LOADING_TYPES)[number]

// The first loading type of the five that no other screen has (the server tells a posting from another by it). All five taken: 1, and the check says so.
export const freeLoadingType = (taken: readonly number[]): LoadingType =>
  LOADING_TYPES.find((type) => !taken.includes(type)) ?? 1

// A screen that is right as it stands: the fields of a loading, a scan of batches counted against the quantity, and the posting of the Pulp loadings. The owner
// changes what the PRD says otherwise.
export function newScreen(
  category: string,
  name: string,
  title: Localized,
  loadingType: LoadingType,
): ScreenSpec {
  return {
    id: category + '.' + name,
    title,
    fields: [F.whCode, F.whLoc, F.plant, F.sloc, F.transId, F.quantity, F.material, F.specialGrade],
    scanList: {
      mode: 'scan',
      input: { id: 'batch', label: { en: 'Batch', id: 'Batch' }, lookup: lookup.batch },
      target: 'quantity',
    },
    post: {
      path: '/api/v1/pulp/loadings',
      loadingType,
      success: {
        en: title.en + ' successfully posted. Document# {docId}',
        id: title.id + ' berhasil diposting. Dokumen# {docId}',
      },
    },
  }
}

export const newTextField = (id: string, label: Localized): FieldDef => ({
  id,
  kind: 'text',
  label,
})
export const newSelectField = (
  id: string,
  label: Localized,
  options: readonly Option[],
): FieldDef => ({
  id,
  kind: 'select',
  label,
  options: { from: 'static', options },
})

// At the end, or before the field at `at`.
export function addField(spec: ScreenSpec, field: FieldDef, at?: number): ScreenSpec {
  const fields = [...spec.fields]
  fields.splice(at ?? fields.length, 0, field)
  return { ...spec, fields }
}
export const removeField = (spec: ScreenSpec, id: string): ScreenSpec => ({
  ...spec,
  fields: spec.fields.filter((field) => field.id !== id),
})
export const replaceField = (spec: ScreenSpec, id: string, field: FieldDef): ScreenSpec => ({
  ...spec,
  fields: spec.fields.map((current) => (current.id === id ? field : current)),
})
// One place up (-1) or down (1). The first field cannot go up and the last cannot go down: the screen stays as it is.
export function moveField(spec: ScreenSpec, id: string, step: -1 | 1): ScreenSpec {
  const at = spec.fields.findIndex((field) => field.id === id)
  const to = at + step
  const item = spec.fields[at]
  const other = spec.fields[to]
  if (item === undefined || other === undefined) return spec
  return {
    ...spec,
    fields: spec.fields.map((field, index) => (index === at ? other : index === to ? item : field)),
  }
}

// A scan of batches, counted against a text field (the quantity, if there is one), or the batches that the server gives for the fields above them.
export function setListMode(spec: ScreenSpec, mode: 'scan' | 'retrieve'): ScreenSpec {
  if (spec.scanList.mode === mode) return spec
  if (mode === 'retrieve') {
    return {
      ...spec,
      scanList: {
        mode: 'retrieve',
        load: {
          check: 'batchesByIwi',
          params: [],
          notFound: { en: 'No batches found', id: 'Batch tidak ditemukan' },
        },
      },
    }
  }
  const quantity = spec.fields.find((field) => field.id === 'quantity' && field.kind === 'text')
  const target = quantity ?? spec.fields.find((field) => field.kind === 'text')
  return {
    ...spec,
    scanList: {
      mode: 'scan',
      input: { id: 'batch', label: { en: 'Batch', id: 'Batch' }, lookup: lookup.batch },
      target: target?.id ?? '',
    },
  }
}
