import { F, lookup } from '../../spec/fields'
import type { ScreenSpec } from '../../spec/types'
import type { BuilderState } from './model'

// Two small screens and a category that holds them, for the tests of the menu builder: one that scans, and one that is in a group and has its list from the server.
export const APR_ACCESS = [
  { user: 'whCode', equals: 'A01' },
  { user: 'loading', equals: 'X' },
] as const

export const aprLoadingExample: ScreenSpec = {
  id: 'apr.loadingExample',
  title: { en: 'Loading Example', id: 'Muat Contoh' },
  visibleWhen: APR_ACCESS,
  fields: [
    F.whCode,
    F.whLoc,
    F.plant,
    { ...F.sloc, default: '7201' },
    F.transId,
    F.quantity,
    F.material,
    F.specialGrade,
    {
      id: 'shift',
      section: 'storage',
      kind: 'select',
      label: { en: "Operator's shift", id: 'Shift operator' },
      options: {
        from: 'static',
        options: [
          { value: 'A', label: { en: 'Morning', id: 'Pagi' } },
          { value: 'B', label: { en: 'Night', id: 'Malam' } },
        ],
      },
    },
  ],
  scanList: {
    mode: 'scan',
    input: { id: 'batch', label: { en: 'Batch', id: 'Batch' }, lookup: lookup.batch },
    target: 'quantity',
  },
  post: {
    path: '/api/mobile/pulp/loadings',
    loadingType: 4,
    docPrefix: 'EXA',
    success: {
      en: 'Example successfully posted. Example# {docId}',
      id: 'Contoh berhasil diposting. Contoh# {docId}',
    },
  },
}

export const aprLoadingTwo: ScreenSpec = {
  id: 'apr.loadingTwo',
  title: { en: 'Loading Two', id: 'Muat Dua' },
  fields: [
    F.whCode,
    F.whLoc,
    F.plant,
    F.sloc,
    {
      id: 'ticketNo',
      section: 'transaction',
      kind: 'text',
      label: { en: 'Ticket No', id: 'No. Tiket' },
      keyboard: 'numeric',
      max: 12,
      lookup: {
        check: 'iwi',
        params: ['whCode', 'plant', 'sloc'],
        notFound: { en: 'Ticket not valid', id: 'Tiket tidak valid' },
      },
    },
  ],
  scanList: {
    mode: 'retrieve',
    load: {
      check: 'batchesByIwi',
      params: ['whCode', 'plant', 'sloc', 'ticketNo'],
      notFound: { en: 'No batches for this ticket', id: 'Tidak ada batch untuk tiket ini' },
    },
  },
  post: {
    path: '/api/mobile/pulp/loadings',
    loadingType: 5,
    docPrefix: 'EXB',
    success: { en: 'Two posted. Two# {docId}', id: 'Dua diposting. Dua# {docId}' },
  },
}

export const aprState: BuilderState = [
  {
    id: 'apr',
    title: { en: 'APR', id: 'APR' },
    children: [
      { kind: 'screen', spec: aprLoadingExample },
      {
        kind: 'group',
        id: 'more',
        title: { en: 'More', id: 'Lainnya' },
        children: [{ kind: 'screen', spec: aprLoadingTwo }],
      },
    ],
  },
]
