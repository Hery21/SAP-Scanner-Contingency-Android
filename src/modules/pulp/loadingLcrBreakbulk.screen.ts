import { F, lookup } from '../../spec/fields'
import type { ScreenSpec } from '../../spec/types'

// B.3.2 Loading LCR Breakbulk.
export const loadingLcrBreakbulk: ScreenSpec = {
  id: 'pulp.loadingLcrBreakbulk',
  title: { en: 'Loading LCR Breakbulk', id: 'Loading LCR Breakbulk' },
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
    F.deliverTo,
    F.sourceStorage,
    F.specialGrade,
    F.odNumber,
    F.odItem,
    F.quantity,
    F.notaNo,
    F.material,
  ],
  scanList: {
    mode: 'scan',
    input: { id: 'batch', label: { en: 'Batch', id: 'Batch' }, lookup: lookup.batch },
    target: 'quantity',
  },
  post: {
    path: '/api/mobile/pulp/loadings',
    loadingType: 2,
    docPrefix: 'LCR',
    success: {
      en: 'LCR Breakbulk successfully posted. LCR Breakbulk# {docId}',
      id: 'LCR Breakbulk berhasil diposting. LCR Breakbulk# {docId}',
    },
  },
}
