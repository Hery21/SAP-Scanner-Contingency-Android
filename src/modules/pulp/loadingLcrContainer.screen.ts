import { F } from '../../spec/fields'
import type { ScreenSpec } from '../../spec/types'

// B.3.3 Loading LCR Container. The batches are retrieved from the IWI, not scanned.
export const loadingLcrContainer: ScreenSpec = {
  id: 'pulp.loadingLcrContainer',
  title: { en: 'Loading LCR Container', id: 'Loading LCR Container' },
  visibleWhen: [
    { user: 'whCode', equals: 'A01' },
    { user: 'loading', equals: 'X' },
  ],
  fields: [
    F.whCode,
    F.whLoc,
    F.plant,
    F.sloc,
    F.portId,
    F.transId,
    F.containerId,
    F.containerType,
    F.sealNo,
    F.deliverTo,
    // In the Warehouse card here, above IWI No and Material, because both are checked against it.
    { ...F.sourceStorage, section: 'warehouse' },
    {
      id: 'iwiNo',
      section: 'transaction',
      kind: 'text',
      label: { en: 'IWI No', id: 'No. IWI' },
      keyboard: 'numeric',
      lookup: {
        check: 'iwi',
        params: ['whCode', 'plant', 'sloc', 'sourceStorage'],
        notFound: { en: 'IWI No. not valid', id: 'No. IWI tidak valid' },
      },
    },
    F.odNumber,
    F.odItem,
    {
      ...F.material,
      lookup: {
        check: 'materialInIwi',
        params: ['whCode', 'plant', 'sloc', 'sourceStorage', 'iwiNo'],
        notFound: { en: 'Material not Valid', id: 'Material tidak valid' },
      },
    },
  ],
  scanList: {
    mode: 'retrieve',
    load: {
      check: 'batchesByIwi',
      params: ['whCode', 'plant', 'sloc', 'sourceStorage', 'iwiNo', 'material'],
      notFound: { en: 'No batches for this IWI', id: 'Tidak ada batch untuk IWI ini' },
    },
  },
  post: {
    path: '/api/mobile/pulp/loadings',
    loadingType: 3,
    docPrefix: 'LCRC',
    success: {
      en: 'LCR Container successfully posted. LCR Container# {docId}',
      id: 'LCR Container berhasil diposting. LCR Container# {docId}',
    },
  },
}
