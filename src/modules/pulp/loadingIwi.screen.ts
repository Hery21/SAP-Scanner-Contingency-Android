import { F, lookup } from '../../spec/fields'
import type { ScreenSpec } from '../../spec/types'

// B.3.1 Loading IWI. This file is the whole menu.
export const loadingIwi: ScreenSpec = {
  id: 'pulp.loadingIwi',
  title: { en: 'Loading IWI', id: 'Loading IWI' },
  visibleWhen: [
    { user: 'whCode', equals: 'A01' },
    { user: 'loading', equals: 'X' },
  ],
  fields: [
    F.whCode,
    F.whLoc,
    F.plant,
    F.sloc,
    F.transId,
    F.quantity,
    F.material,
    F.specialGrade,
    F.sourceStorage,
    F.destStorage,
    F.printer,
  ],
  scanList: {
    mode: 'scan',
    input: { id: 'batch', label: { en: 'Batch', id: 'Batch' }, lookup: lookup.batch },
    target: 'quantity',
  },
  post: {
    path: '/api/mobile/pulp/loadings',
    loadingType: 1,
    docPrefix: 'IWI',
    success: {
      en: 'IWI successfully posted. IWI# {docId}',
      id: 'IWI berhasil diposting. IWI# {docId}',
    },
  },
}
