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
    kind: 'select',
    label: same('WH Code'),
    options: { from: 'user', key: 'whCode' },
  },
  whLoc: {
    id: 'whLoc',
    kind: 'select',
    label: { en: 'WH Location', id: 'Lokasi WH' },
    options: { from: 'user', key: 'whLoc' },
  },
  plant: {
    id: 'plant',
    kind: 'select',
    label: same('Plant'),
    options: { from: 'static', options: ['5100', '5103', '5120'].map((v) => code(v)) },
  },
  sloc: { id: 'sloc', kind: 'text', label: same('SLoc'), keyboard: 'numeric', default: '1201' },
  transId: { id: 'transId', kind: 'text', label: same('Trans ID') },
  deliverTo: { id: 'deliverTo', kind: 'text', label: { en: 'Deliver To', id: 'Dikirim ke' } },
  odNumber: { id: 'odNumber', kind: 'text', label: same('OD Number'), keyboard: 'numeric' },
  odItem: { id: 'odItem', kind: 'text', label: same('OD Item Number'), keyboard: 'numeric' },
  quantity: {
    id: 'quantity',
    kind: 'text',
    label: { en: 'Quantity', id: 'Jumlah' },
    keyboard: 'numeric',
    pattern: '^[1-9][0-9]*$',
  },
  material: {
    id: 'material',
    kind: 'text',
    label: same('Material Number'),
    lookup: lookup.material,
  },
  specialGrade: {
    id: 'specialGrade',
    kind: 'select',
    label: same('Special Grade'),
    options: { from: 'master', table: 'specialGrade' },
  },
  sourceStorage: {
    id: 'sourceStorage',
    kind: 'select',
    label: same('Source Storage Type'),
    options: { from: 'static', options: ['MKW', 'MKC', 'PFW', 'PFC'].map((v) => code(v)) },
  },
  destStorage: {
    id: 'destStorage',
    kind: 'select',
    label: same('Destination Storage Type'),
    options: { from: 'static', options: ['MKW', 'MKC', 'PFW', 'PFC'].map((v) => code(v)) },
  },
  printer: {
    id: 'printer',
    kind: 'select',
    label: same('Printer'),
    options: { from: 'static', options: ['KC19', 'KC21', 'KC24'].map((v) => code(v)) },
  },
  notaNo: { id: 'notaNo', kind: 'text', label: same('Nota No') },
  portId: {
    id: 'portId',
    kind: 'select',
    label: same('Port Id'),
    options: {
      from: 'static',
      options: [code('IDKRC', same('IDKRC - Kerinci')), code('IDFTG', same('IDFTG - Futong'))],
    },
  },
  containerId: {
    id: 'containerId',
    kind: 'text',
    label: same('Container ID'),
    keyboard: 'numeric',
  },
  containerType: {
    id: 'containerType',
    kind: 'select',
    label: same('Container Type'),
    options: {
      from: 'static',
      options: [code('999999920', same('20FT')), code('999999940', same('40FT'))],
    },
  },
  sealNo: { id: 'sealNo', kind: 'text', label: same('Seal No') },
} satisfies Record<string, FieldDef>
