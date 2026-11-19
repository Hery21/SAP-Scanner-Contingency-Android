import type { FieldDef, Lookup, Option, Localized } from './types'

// The field library. A field is defined ONCE here and used by every screen that has it (13 of the 23 field names of the PRD are on more than one
// form). A screen that needs it a little different spreads it: { ...F.sloc, default: '1300' }.
const same = (v: string): Localized => ({ en: v, id: v })
const code = (value: string, label?: Localized): Option => ({ value, label: label ?? same(value) })

export const lookup = {
  material: {
    check: 'material',
    params: ['whCode', 'plant'],
    notFound: { en: 'Material not found', id: 'Material tidak ditemukan' },
  },
  batch: {
    check: 'batch',
    params: ['whCode', 'plant', 'sloc', 'material', 'specialGrade'],
    notFound: { en: 'Batch not in inventory', id: 'Batch tidak ada di inventori' },
  },
} satisfies Record<string, Lookup>

export const F = {
  whCode: {
    id: 'whCode',
    section: 'warehouse',
    kind: 'select',
    label: same('WH Code'),
    options: { from: 'user', key: 'whCode' },
  },
  whLoc: {
    id: 'whLoc',
    section: 'warehouse',
    kind: 'select',
    label: { en: 'WH Location', id: 'Lokasi WH' },
    options: { from: 'user', key: 'whLoc' },
  },
  plant: {
    id: 'plant',
    section: 'warehouse',
    kind: 'select',
    label: same('Plant'),
    options: { from: 'static', options: ['5100', '5103', '5120'].map((v) => code(v)) },
  },
  sloc: {
    id: 'sloc',
    section: 'warehouse',
    kind: 'text',
    label: same('SLoc'),
    keyboard: 'numeric',
    default: '1201',
  },
  transId: { id: 'transId', section: 'transaction', kind: 'text', label: same('Trans ID') },
  deliverTo: {
    id: 'deliverTo',
    section: 'transaction',
    kind: 'text',
    label: { en: 'Deliver To', id: 'Dikirim ke' },
  },
  odNumber: {
    id: 'odNumber',
    section: 'transaction',
    kind: 'text',
    label: same('OD Number'),
    keyboard: 'numeric',
  },
  odItem: {
    id: 'odItem',
    section: 'transaction',
    kind: 'text',
    label: same('OD Item Number'),
    keyboard: 'numeric',
  },
  quantity: {
    id: 'quantity',
    section: 'transaction',
    kind: 'text',
    label: { en: 'Quantity', id: 'Jumlah' },
    keyboard: 'numeric',
    pattern: '^[1-9][0-9]*$',
  },
  material: {
    id: 'material',
    section: 'transaction',
    kind: 'text',
    label: same('Material Number'),
    lookup: lookup.material,
  },
  specialGrade: {
    id: 'specialGrade',
    section: 'storage',
    kind: 'select',
    label: same('Special Grade'),
    options: { from: 'master', table: 'specialGrade' },
  },
  sourceStorage: {
    id: 'sourceStorage',
    section: 'storage',
    kind: 'select',
    label: same('Source Storage Type'),
    options: { from: 'static', options: ['MKW', 'MKC', 'PFW', 'PFC'].map((v) => code(v)) },
  },
  destStorage: {
    id: 'destStorage',
    section: 'storage',
    kind: 'select',
    label: same('Destination Storage Type'),
    options: { from: 'static', options: ['MKW', 'MKC', 'PFW', 'PFC'].map((v) => code(v)) },
  },
  printer: {
    id: 'printer',
    section: 'storage',
    kind: 'select',
    label: same('Printer'),
    options: { from: 'static', options: ['KC19', 'KC21', 'KC24'].map((v) => code(v)) },
  },
  notaNo: { id: 'notaNo', section: 'transaction', kind: 'text', label: same('Nota No') },
  portId: {
    id: 'portId',
    section: 'warehouse',
    kind: 'select',
    label: same('Port Id'),
    options: {
      from: 'static',
      options: [code('IDKRC', same('IDKRC - Kerinci')), code('IDFTG', same('IDFTG - Futong'))],
    },
  },
  containerId: {
    id: 'containerId',
    section: 'transaction',
    kind: 'text',
    label: same('Container ID'),
    keyboard: 'numeric',
  },
  containerType: {
    id: 'containerType',
    section: 'transaction',
    kind: 'select',
    label: same('Container Type'),
    options: {
      from: 'static',
      options: [code('999999920', same('20FT')), code('999999940', same('40FT'))],
    },
  },
  sealNo: { id: 'sealNo', section: 'transaction', kind: 'text', label: same('Seal No') },
} satisfies Record<string, FieldDef>
