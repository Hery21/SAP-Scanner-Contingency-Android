import type { FieldDef, Lookup, Option, Localized, SelectFieldDef } from './types'

// The field library. A field is defined ONCE here and used by every screen that has it (13 of the 23 field names of the PRD are on more than one
// form). A screen that needs it a little different spreads it: { ...F.sloc, default: '1300' }.
const same = (v: string): Localized => ({ en: v, id: v })
const code = (value: string, label?: Localized): Option => ({ value, label: label ?? same(value) })

// A dropdown of the library with the choices of one form.
export const withOptions = (field: SelectFieldDef, values: readonly string[]): SelectFieldDef => ({
  ...field,
  options: { from: 'static', options: values.map((value) => code(value)) },
})

const NOT_IN_INVENTORY: Localized = {
  en: 'Batch not in inventory',
  id: 'Batch tidak ada di inventori',
}

export const lookup = {
  material: {
    check: 'material',
    params: ['whCode', 'plant'],
    notFound: { en: 'Material not found', id: 'Material tidak ditemukan' },
  },
  batch: {
    check: 'batch',
    params: ['whCode', 'plant', 'sloc', 'material', 'specialGrade'],
    notFound: NOT_IN_INVENTORY,
  },
  // The forms that have no Special Grade.
  batchNoGrade: {
    check: 'batch',
    params: ['whCode', 'plant', 'sloc', 'material'],
    notFound: NOT_IN_INVENTORY,
  },
  // APR: the server also checks the production line and the age of the batch.
  batchAged: {
    check: 'batch',
    params: ['whCode', 'plant', 'sloc', 'material', 'prodLine', 'prodAging', 'agingGap'],
    notFound: NOT_IN_INVENTORY,
    reasons: {
      AGING: { en: 'Aging Batch is not valid', id: 'Umur batch tidak valid' },
      PRODUCTION_LINE: { en: 'Batch is not valid', id: 'Batch tidak valid' },
    },
  },
  batchByPlant: { check: 'batch', params: ['whCode', 'plant'], notFound: NOT_IN_INVENTORY },
  batchAtSource: {
    check: 'batch',
    params: ['whCode', 'plant', 'sourceStorage'],
    notFound: {
      en: 'Batch not in source location / not grading yet',
      id: 'Batch tidak ada di lokasi asal / belum grading',
    },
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
  doTrn: { id: 'doTrn', section: 'transaction', kind: 'text', label: same('DO TRN') },
  iwiTrn: { id: 'iwiTrn', section: 'transaction', kind: 'text', label: same('IWI TRN') },
  tareWeight: {
    id: 'tareWeight',
    section: 'transaction',
    kind: 'text',
    label: { en: 'Tare Weight', id: 'Berat Tara' },
    keyboard: 'numeric',
    pattern: '^[0-9]+([.][0-9]+)?$',
  },
  targetQuantity: {
    id: 'targetQuantity',
    section: 'transaction',
    kind: 'text',
    label: { en: 'Target Quantity', id: 'Target Jumlah' },
    keyboard: 'numeric',
    pattern: '^[1-9][0-9]*$',
  },
  destBin: {
    id: 'destBin',
    section: 'storage',
    kind: 'text',
    label: { en: 'Destination Bin', id: 'Bin Tujuan' },
  },
  destPlant: {
    id: 'destPlant',
    section: 'warehouse',
    kind: 'select',
    label: { en: 'Dest Plant', id: 'Plant Tujuan' },
    options: { from: 'static', options: ['5200', '5220', '5230', '5700'].map((v) => code(v)) },
  },
  prodLine: {
    id: 'prodLine',
    section: 'storage',
    kind: 'select',
    label: { en: 'Prod Line', id: 'Lini Produksi' },
    options: { from: 'static', options: ['1', '2', '3', '4', 'ALL'].map((v) => code(v)) },
  },
  prodAging: {
    id: 'prodAging',
    section: 'storage',
    kind: 'text',
    label: { en: 'Product Aging', id: 'Umur Produk' },
    keyboard: 'numeric',
    pattern: '^[0-9]+$',
  },
  agingGap: {
    id: 'agingGap',
    section: 'storage',
    kind: 'text',
    label: { en: 'Aging Gap', id: 'Selisih Umur' },
    keyboard: 'numeric',
    pattern: '^[0-9]+$',
  },
} satisfies Record<string, FieldDef>
