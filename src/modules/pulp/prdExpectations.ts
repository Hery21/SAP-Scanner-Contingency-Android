import type { LoadingType, ScreenSpec } from '../../spec/types'

// What the PRD says about the three Pulp screens, copied BY HAND from the field tables of PRD.md (B.3.1, B.3.2, B.3.3). The specs are compared with this
// and not with themselves, so a field that is dropped, moved or renamed in a spec is found. If the PRD changes, change this file first.
// This file is not a test: pulpScreens.test.ts uses it.

export type PrdField = {
  readonly label: string
  readonly kind: 'select' | 'text'
  // A dropdown: where its choices come from.
  readonly source?: 'user' | 'master' | 'static'
  // A dropdown with its own list: the values, in order.
  readonly options?: readonly string[]
  readonly default?: string
}

export type PrdScreen = {
  readonly id: string
  readonly title: string
  readonly loadingType: LoadingType
  // IWI and Breakbulk scan the batches one by one. Container retrieves them. scan-open scans until Save.
  readonly list: 'scan' | 'scan-open' | 'retrieve'
  readonly successEn: string
  readonly fields: readonly PrdField[]
}

const user = (label: string): PrdField => ({ label, kind: 'select', source: 'user' })
const choice = (label: string, options: readonly string[]): PrdField => ({
  label,
  kind: 'select',
  source: 'static',
  options,
})
const master = (label: string): PrdField => ({ label, kind: 'select', source: 'master' })
const text = (label: string, fallback?: string): PrdField =>
  fallback === undefined ? { label, kind: 'text' } : { label, kind: 'text', default: fallback }

const PLANTS = ['5100', '5103', '5120']
const STORAGE_TYPES = ['MKW', 'MKC', 'PFW', 'PFC']

export const PRD_PULP: readonly PrdScreen[] = [
  {
    id: 'pulp.loadingIwi',
    title: 'Loading IWI',
    loadingType: 1,
    list: 'scan',
    successEn: 'IWI successfully posted. IWI# {docId}',
    fields: [
      user('WH Code'),
      user('WH Location'),
      choice('Plant', PLANTS),
      text('SLoc', '1201'),
      text('Trans ID'),
      text('Quantity'),
      text('Material Number'),
      master('Special Grade'),
      choice('Source Storage Type', STORAGE_TYPES),
      choice('Destination Storage Type', STORAGE_TYPES),
      choice('Printer', ['KC19', 'KC21', 'KC24']),
    ],
  },
  {
    id: 'pulp.loadingLcrBreakbulk',
    title: 'Loading LCR Breakbulk',
    loadingType: 2,
    list: 'scan',
    successEn: 'LCR Breakbulk successfully posted. LCR Breakbulk# {docId}',
    fields: [
      user('WH Code'),
      user('WH Location'),
      choice('Plant', PLANTS),
      text('SLoc', '1201'),
      text('Trans ID'),
      text('Deliver To'),
      choice('Source Storage Type', STORAGE_TYPES),
      master('Special Grade'),
      text('OD Number'),
      text('OD Item Number'),
      text('Quantity'),
      text('Nota No'),
      text('Material Number'),
    ],
  },
  {
    id: 'pulp.loadingLcrContainer',
    title: 'Loading LCR Container',
    loadingType: 3,
    list: 'retrieve',
    successEn: 'LCR Container successfully posted. LCR Container# {docId}',
    fields: [
      user('WH Code'),
      user('WH Location'),
      choice('Plant', PLANTS),
      text('SLoc', '1201'),
      choice('Port Id', ['IDKRC', 'IDFTG']),
      text('Trans ID'),
      text('Container ID'),
      choice('Container Type', ['999999920', '999999940']),
      text('Seal No'),
      text('Deliver To'),
      choice('Source Storage Type', STORAGE_TYPES),
      text('IWI No'),
      text('OD Number'),
      text('OD Item Number'),
      text('Material Number'),
    ],
  },
]

// The differences between a spec and what the PRD says, one sentence each. An empty list means that they agree.
export function compareToPrd(spec: ScreenSpec, prd: PrdScreen): string[] {
  const problems: string[] = []
  if (spec.id !== prd.id) problems.push('id is ' + spec.id + ', the PRD screen is ' + prd.id)
  if (spec.title.en !== prd.title)
    problems.push('title is "' + spec.title.en + '", the PRD says "' + prd.title + '"')
  if (spec.post.loadingType !== prd.loadingType) {
    problems.push('loadingType is ' + spec.post.loadingType + ', the PRD says ' + prd.loadingType)
  }
  const list =
    spec.scanList.mode === 'scan' && spec.scanList.target === undefined
      ? 'scan-open'
      : spec.scanList.mode
  if (list !== prd.list)
    problems.push('the list is "' + list + '", the PRD says "' + prd.list + '"')
  if (spec.post.success.en !== prd.successEn)
    problems.push('the success text is "' + spec.post.success.en + '"')
  if (spec.fields.length !== prd.fields.length) {
    problems.push(
      'the spec has ' + spec.fields.length + ' fields, the PRD has ' + prd.fields.length,
    )
  }
  prd.fields.forEach((want, at) => {
    const got = spec.fields[at]
    const place = 'field ' + (at + 1) + ' (' + want.label + ')'
    if (got === undefined) {
      problems.push(place + ' is missing')
      return
    }
    if (got.label.en !== want.label) problems.push(place + ' is called "' + got.label.en + '"')
    if (got.kind !== want.kind)
      problems.push(place + ' is a ' + got.kind + ', the PRD says ' + want.kind)
    if (got.default !== want.default) {
      problems.push(
        place +
          ' starts as "' +
          String(got.default) +
          '", the PRD says "' +
          String(want.default) +
          '"',
      )
    }
    if (got.kind === 'select' && want.source !== undefined && got.options.from !== want.source) {
      problems.push(
        place + ' takes its choices from ' + got.options.from + ', the PRD says ' + want.source,
      )
    }
    if (got.kind === 'select' && want.options !== undefined) {
      const have =
        got.options.from === 'static' ? got.options.options.map((option) => option.value) : []
      if (have.join('|') !== want.options.join('|')) {
        problems.push(
          place +
            ' has the choices ' +
            have.join(', ') +
            ', the PRD says ' +
            want.options.join(', '),
        )
      }
    }
  })
  return problems
}
