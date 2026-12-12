import {
  acceptScan,
  blockers,
  buildPostBody,
  canUseList,
  fieldCheckSignature,
  fieldError,
  formErrors,
  groupBySection,
  holds,
  initialValues,
  isComplete,
  listSignature,
  localize,
  requiredMessage,
  resolvePath,
  successText,
  targetOf,
  visibleMenu,
  type PassedChecks,
} from './engine'
import type { FieldDef, Localized, MenuNode, ScanList, ScreenSpec, UserProfile } from './types'

const USER: UserProfile = { whCode: 'A01', whLoc: 'L01', loading: 'X' }
const label = (value: string): Localized => ({ en: value, id: value })

const plant: FieldDef = {
  id: 'plant',
  kind: 'select',
  label: { en: 'Plant', id: 'Pabrik' },
  options: {
    from: 'static',
    options: [
      { value: '5100', label: label('5100') },
      { value: '5103', label: label('5103') },
    ],
  },
}
const whCode: FieldDef = {
  id: 'whCode',
  kind: 'select',
  label: label('WH Code'),
  options: { from: 'user', key: 'whCode' },
}
const whLoc: FieldDef = {
  id: 'whLoc',
  kind: 'select',
  label: label('WH Location'),
  options: { from: 'user', key: 'whLoc' },
}
const grade: FieldDef = {
  id: 'grade',
  kind: 'select',
  label: label('Special Grade'),
  options: { from: 'master', table: 'specialGrade' },
}
const only: FieldDef = {
  id: 'only',
  kind: 'select',
  label: label('Only'),
  options: { from: 'static', options: [{ value: 'X1', label: label('X1') }] },
}
const sloc: FieldDef = {
  id: 'sloc',
  kind: 'text',
  label: label('SLoc'),
  keyboard: 'numeric',
  default: '1201',
}
const quantity: FieldDef = {
  id: 'quantity',
  kind: 'text',
  label: { en: 'Quantity', id: 'Jumlah' },
  keyboard: 'numeric',
  pattern: '^[1-9][0-9]*$',
}
const material: FieldDef = {
  id: 'material',
  kind: 'text',
  label: label('Material Number'),
  lookup: {
    check: 'material',
    params: ['plant'],
    notFound: { en: 'Material not found', id: 'Material tidak ditemukan' },
  },
}
const username: FieldDef = {
  id: 'username',
  kind: 'text',
  label: { en: 'Username', id: 'Nama pengguna' },
  min: 3,
  max: 30,
}
const password: FieldDef = {
  id: 'password',
  kind: 'text',
  label: { en: 'Password', id: 'Kata sandi' },
  secure: true,
  min: 6,
  max: 50,
}

const NOT_IN_INVENTORY: Localized = {
  en: 'Batch not in inventory',
  id: 'Batch tidak ada di inventori',
}
const SCAN: ScanList = {
  mode: 'scan',
  target: 'quantity',
  input: {
    id: 'batch',
    label: label('Batch'),
    lookup: { check: 'batch', params: ['plant', 'material'], notFound: NOT_IN_INVENTORY },
  },
}
const RETRIEVE: ScanList = {
  mode: 'retrieve',
  load: {
    check: 'batchesByIwi',
    params: ['plant', 'iwiNo'],
    notFound: { en: 'No batches', id: 'Tidak ada batch' },
  },
}

describe('localize', () => {
  it('gives the text of the language that is asked for', () => {
    const text: Localized = { en: 'Quantity', id: 'Jumlah' }
    expect(localize(text, 'en')).toBe('Quantity')
    expect(localize(text, 'id')).toBe('Jumlah')
  })
})

describe('initialValues', () => {
  const values = initialValues([whCode, whLoc, plant, sloc, quantity, only, grade], USER)
  it('takes a field that comes from the user from the user, and does not ask for it', () => {
    expect(values.whCode).toBe('A01')
    expect(values.whLoc).toBe('L01')
  })
  it('uses the default of a field', () => {
    expect(values.sloc).toBe('1201')
  })
  it('chooses the only option of a dropdown that has one', () => {
    expect(values.only).toBe('X1')
  })
  it('leaves a field with no default, and a dropdown with several options, empty', () => {
    expect(values.quantity).toBe('')
    expect(values.plant).toBe('')
    expect(values.grade).toBe('')
  })
  it('has a value for every field, so that a field is never undefined', () => {
    expect(Object.keys(values)).toEqual([
      'whCode',
      'whLoc',
      'plant',
      'sloc',
      'quantity',
      'only',
      'grade',
    ])
  })
  it('follows the user: another user gives other values', () => {
    expect(initialValues([whCode], { ...USER, whCode: 'B02' }).whCode).toBe('B02')
  })
})

describe('fieldError: every field is mandatory', () => {
  it('says that an empty field is required, in both languages', () => {
    expect(fieldError(quantity, '')).toEqual({
      en: 'Quantity is required',
      id: 'Jumlah wajib diisi',
    })
    expect(requiredMessage({ en: 'Plant', id: 'Pabrik' })).toEqual({
      en: 'Plant is required',
      id: 'Pabrik wajib diisi',
    })
  })
  it('counts a field with only spaces as empty', () => {
    expect(fieldError(sloc, '   ')?.en).toBe('SLoc is required')
  })
  it('accepts a value that is there', () => {
    expect(fieldError(sloc, '1201')).toBeNull()
    expect(fieldError(material, '1000234')).toBeNull()
  })
  it('refuses a value that is not one of the options of a dropdown with its own list', () => {
    expect(fieldError(plant, '5999')?.en).toBe('Choose Plant')
    expect(fieldError(plant, '5999')?.id).toBe('Pilih Pabrik')
  })
  it('accepts an option of the list', () => {
    expect(fieldError(plant, '5100')).toBeNull()
  })
  it('only asks that a dropdown from the user or from the server has a value, because the app does not know its list', () => {
    expect(fieldError(whCode, '')?.en).toBe('WH Code is required')
    expect(fieldError(whCode, 'A01')).toBeNull()
    expect(fieldError(grade, 'SG1')).toBeNull()
  })
})

describe('fieldError: the rules of a text field', () => {
  it.each([
    ['0', false],
    ['2.5', false],
    ['abc', false],
    ['-1', false],
    ['007', false],
    ['1', true],
    ['12', true],
    ['100', true],
  ])('a Quantity of %s is ok: %s', (value, ok) => {
    expect(fieldError(quantity, value) === null).toBe(ok)
  })
  it('names the field that does not match its pattern, in both languages', () => {
    expect(fieldError(quantity, 'abc')).toEqual({
      en: 'Quantity is not valid',
      id: 'Jumlah tidak valid',
    })
  })
  it('refuses a text that is too short or too long', () => {
    expect(fieldError(username, 'ab')?.en).toBe('Username needs at least 3 characters')
    expect(fieldError(username, 'ab')?.id).toBe('Nama pengguna minimal 3 karakter')
    expect(fieldError(username, 'x'.repeat(31))?.en).toBe('Username is at most 30 characters')
    expect(fieldError(username, 'x'.repeat(31))?.id).toBe('Nama pengguna maksimal 30 karakter')
  })
  it('accepts a text at the limits', () => {
    expect(fieldError(username, 'abc')).toBeNull()
    expect(fieldError(username, 'x'.repeat(30))).toBeNull()
  })
  it('measures the length of a typed text without its spaces at the ends', () => {
    expect(fieldError(username, ' ab ')?.en).toBe('Username needs at least 3 characters')
  })
  it('keeps the spaces of a password: they count, and only an empty password is required', () => {
    expect(fieldError(password, '')?.en).toBe('Password is required')
    expect(fieldError(password, '      ')).toBeNull()
    expect(fieldError(password, '12345')?.en).toBe('Password needs at least 6 characters')
    expect(fieldError(password, '12345')?.id).toBe('Kata sandi minimal 6 karakter')
    expect(fieldError(password, 'x'.repeat(51))?.en).toBe('Password is at most 50 characters')
  })
})

describe('formErrors', () => {
  it('names each field that has an error, and nothing else', () => {
    const values = { plant: '5100', quantity: '', sloc: '1201' }
    expect(Object.keys(formErrors([plant, quantity, sloc], values))).toEqual(['quantity'])
  })
  it('treats a field that has no value at all as empty', () => {
    expect(Object.keys(formErrors([plant, sloc], {}))).toEqual(['plant', 'sloc'])
  })
  it('is empty for a form that is complete', () => {
    expect(formErrors([plant, sloc], { plant: '5103', sloc: '1201' })).toEqual({})
  })
})

describe('the signature of a server check', () => {
  const values = { plant: '5100', material: '1000234', quantity: '5' }
  it('is null for a field that has no server check', () => {
    expect(fieldCheckSignature(plant, values)).toBeNull()
  })
  it('changes when the value of the field changes', () => {
    expect(fieldCheckSignature(material, values)).not.toBe(
      fieldCheckSignature(material, { ...values, material: '1000235' }),
    )
  })
  it('changes when a field that the check depends on changes', () => {
    expect(fieldCheckSignature(material, values)).not.toBe(
      fieldCheckSignature(material, { ...values, plant: '5103' }),
    )
  })
  it('does not change when an unrelated field changes', () => {
    expect(fieldCheckSignature(material, values)).toBe(
      fieldCheckSignature(material, { ...values, quantity: '99' }),
    )
  })
  it('ignores the spaces at the ends of a value', () => {
    expect(fieldCheckSignature(material, values)).toBe(
      fieldCheckSignature(material, { ...values, material: ' 1000234 ' }),
    )
  })
  it('depends on which check it is, so that two checks on the same values are two questions', () => {
    const other: FieldDef = {
      ...material,
      lookup: { ...(material.lookup as NonNullable<FieldDef['lookup']>), check: 'materialInIwi' },
    }
    expect(fieldCheckSignature(material, values)).not.toBe(fieldCheckSignature(other, values))
  })
  it('treats a value that is not there as empty', () => {
    expect(fieldCheckSignature(material, {})).toBe(
      fieldCheckSignature(material, { plant: '', material: '' }),
    )
  })
})

describe('listSignature', () => {
  it('is made of the fields that the scan check depends on, and not of the scanned batch', () => {
    const values = { plant: '5100', material: '1000234', quantity: '5' }
    expect(listSignature(SCAN, values)).toBe(listSignature(SCAN, { ...values, quantity: '9' }))
    expect(listSignature(SCAN, values)).not.toBe(listSignature(SCAN, { ...values, material: '2' }))
    expect(listSignature(SCAN, values)).not.toBe(listSignature(SCAN, { ...values, plant: '5103' }))
  })
  it('is made of the fields that the retrieve check depends on', () => {
    const values = { plant: '5100', iwiNo: '17' }
    expect(listSignature(RETRIEVE, values)).not.toBe(
      listSignature(RETRIEVE, { ...values, iwiNo: '18' }),
    )
    expect(listSignature(RETRIEVE, values)).toBe(listSignature(RETRIEVE, { ...values, other: 'x' }))
  })
  it('depends on which check it is', () => {
    expect(listSignature(SCAN, {})).not.toBe(listSignature(RETRIEVE, {}))
  })
})

describe('blockers: what stops the list', () => {
  const fields = [plant, sloc, quantity, material]
  const full = { plant: '5100', sloc: '1201', quantity: '3', material: '1000234' }
  const passedFor = (values: Record<string, string>): PassedChecks => ({
    material: fieldCheckSignature(material, values) ?? '',
  })
  it('names every field that has an error', () => {
    expect(blockers(fields, {}, {})).toEqual(['plant', 'sloc', 'quantity', 'material'])
  })
  it('names a field whose server check has not passed, although it has a value', () => {
    expect(blockers(fields, full, {})).toEqual(['material'])
  })
  it('lets the list through when the form is valid and the check has passed', () => {
    expect(blockers(fields, full, passedFor(full))).toEqual([])
    expect(canUseList(fields, full, passedFor(full))).toBe(true)
  })
  it('stops it again when a field that the check depends on changes: the check is asked again', () => {
    const passed = passedFor(full)
    expect(blockers(fields, { ...full, plant: '5103' }, passed)).toEqual(['material'])
  })
  it('stops it again when the value that was checked changes', () => {
    const passed = passedFor(full)
    expect(blockers(fields, { ...full, material: '1000999' }, passed)).toEqual(['material'])
  })
  it('does not stop it for a field that the check does not depend on', () => {
    const passed = passedFor(full)
    expect(canUseList(fields, { ...full, quantity: '8' }, passed)).toBe(true)
  })
  it('does not count a check that passed for a value that is now empty', () => {
    const passed = passedFor(full)
    expect(blockers(fields, { ...full, material: '' }, passed)).toEqual(['material'])
  })
  it('does not stop a form that has no server check at all', () => {
    expect(canUseList([plant, sloc], { plant: '5100', sloc: '1201' }, {})).toBe(true)
  })
})

describe('targetOf', () => {
  it.each([
    ['3', 3],
    ['12', 12],
    [' 7 ', 7],
  ])('is the number of the Quantity field: %s', (value, target) => {
    expect(targetOf(SCAN, { quantity: value })).toBe(target)
  })
  it.each([[''], ['0'], ['-2'], ['2.5'], ['abc'], ['007']])(
    'is null for a Quantity of "%s"',
    (value) => {
      expect(targetOf(SCAN, { quantity: value })).toBeNull()
    },
  )
  it('is null when the field is not there, and on a screen that does not scan', () => {
    expect(targetOf(SCAN, {})).toBeNull()
    expect(targetOf(RETRIEVE, { quantity: '3' })).toBeNull()
  })
})

describe('acceptScan', () => {
  const values = { quantity: '3' }
  it('adds a batch that is in inventory, and says that it is not done yet', () => {
    const outcome = acceptScan(SCAN, values, [], 'B001', true)
    expect(outcome).toEqual({ kind: 'added', batches: ['B001'], done: false })
  })
  it('puts the batch last, and keeps the order of the scans', () => {
    const outcome = acceptScan(SCAN, values, ['B001'], 'B002', true)
    expect(outcome.kind === 'added' ? outcome.batches : null).toEqual(['B001', 'B002'])
  })
  it('says that it is done when the count reaches the Quantity', () => {
    const outcome = acceptScan(SCAN, values, ['B001', 'B002'], 'B003', true)
    expect(outcome.kind === 'added' ? outcome.done : null).toBe(true)
  })
  it('is done at once when the Quantity is 1', () => {
    const outcome = acceptScan(SCAN, { quantity: '1' }, [], 'B001', true)
    expect(outcome.kind === 'added' ? outcome.done : null).toBe(true)
  })
  it('trims the barcode: a scanner may add a space or a tab', () => {
    const outcome = acceptScan(SCAN, values, [], '  B001\t', true)
    expect(outcome.kind === 'added' ? outcome.batches : null).toEqual(['B001'])
  })
  it('refuses a batch that is not in inventory, with the message of the spec, and does not add it', () => {
    expect(acceptScan(SCAN, values, ['B001'], 'B999', false)).toEqual({
      kind: 'rejected',
      reason: 'not-in-inventory',
      message: NOT_IN_INVENTORY,
    })
  })
  it('refuses the same batch again, even with spaces around it, because it would count twice', () => {
    expect(acceptScan(SCAN, values, ['B001'], ' B001 ', true)).toEqual({
      kind: 'rejected',
      reason: 'duplicate',
      message: { en: 'Batch already scanned', id: 'Batch sudah dipindai' },
    })
  })
  it('does not call a batch a duplicate that only looks like one: the codes are compared as they are', () => {
    const outcome = acceptScan(SCAN, values, ['B001'], 'b001', true)
    expect(outcome.kind).toBe('added')
  })
  it('refuses a scan when the list is full, and says nothing', () => {
    expect(acceptScan(SCAN, values, ['B1', 'B2', 'B3'], 'B4', true)).toEqual({
      kind: 'rejected',
      reason: 'full',
      message: null,
    })
  })
  it('says that the list is full before it says that the batch is a duplicate or unknown', () => {
    const outcome = acceptScan(SCAN, values, ['B1', 'B2', 'B3'], 'B1', false)
    expect(outcome.kind === 'rejected' ? outcome.reason : null).toBe('full')
  })
  it('ignores an empty scan before anything else', () => {
    expect(acceptScan(SCAN, {}, [], '   ', true)).toEqual({
      kind: 'rejected',
      reason: 'blank',
      message: null,
    })
  })
  it('refuses a scan while there is no valid Quantity', () => {
    expect(acceptScan(SCAN, { quantity: '' }, [], 'B1', true)).toEqual({
      kind: 'rejected',
      reason: 'no-target',
      message: null,
    })
    expect(acceptScan(SCAN, { quantity: '0' }, [], 'B1', true).kind).toBe('rejected')
  })
  it('does nothing on a screen that does not scan', () => {
    expect(acceptScan(RETRIEVE, values, [], 'B1', true)).toEqual({
      kind: 'rejected',
      reason: 'not-scannable',
      message: null,
    })
  })
  it('does not change the list that it is given', () => {
    const before = ['B001']
    acceptScan(SCAN, values, before, 'B002', true)
    expect(before).toEqual(['B001'])
  })
  it('calls a batch a duplicate before it looks at the answer of the server', () => {
    const outcome = acceptScan(SCAN, values, ['B001'], 'B001', false)
    expect(outcome.kind === 'rejected' ? outcome.reason : null).toBe('duplicate')
  })
})

describe('isComplete', () => {
  it('is complete on a scanning screen when the count equals the Quantity', () => {
    expect(isComplete(SCAN, { quantity: '2' }, ['B1', 'B2'])).toBe(true)
  })
  it('is not complete with fewer batches, and not with no valid Quantity', () => {
    expect(isComplete(SCAN, { quantity: '2' }, ['B1'])).toBe(false)
    expect(isComplete(SCAN, { quantity: '' }, [])).toBe(false)
    expect(isComplete(SCAN, { quantity: '0' }, [])).toBe(false)
  })
  it('is complete on a retrieving screen when the server gave at least one batch', () => {
    expect(isComplete(RETRIEVE, {}, ['B1'])).toBe(true)
    expect(isComplete(RETRIEVE, {}, [])).toBe(false)
  })
})

describe('buildPostBody', () => {
  const spec: ScreenSpec = {
    id: 'test.screen',
    title: label('Test'),
    fields: [plant, sloc, quantity],
    scanList: SCAN,
    post: {
      path: '/api/mobile/test',
      loadingType: 2,
      docPrefix: 'TST',
      success: { en: 'Done {docId}', id: 'Selesai {docId}' },
    },
  }
  const values = { plant: ' 5100 ', sloc: '1201', quantity: '3', batch: 'B9' }
  it('sends the loading type, the header fields and the batches', () => {
    expect(buildPostBody(spec, values, ['B1', 'B2', 'B3'])).toEqual({
      screen: 'test.screen',
      loadingType: 2,
      header: { plant: '5100', sloc: '1201', quantity: '3' },
      batches: ['B1', 'B2', 'B3'],
    })
  })
  it('trims the values of the header', () => {
    expect(buildPostBody(spec, values, []).header.plant).toBe('5100')
  })
  it('leaves out a value that is not a field of the form, such as the barcode that was typed last', () => {
    expect('batch' in buildPostBody(spec, values, []).header).toBe(false)
  })
  it('sends an empty text for a field that has no value, and keeps typed zeros', () => {
    const body = buildPostBody(spec, { sloc: '00123' }, [])
    expect(body.header).toEqual({ plant: '', sloc: '00123', quantity: '' })
  })
  it('copies the batches, so that a later scan cannot change what was sent', () => {
    const batches = ['B1']
    const body = buildPostBody(spec, values, batches)
    batches.push('B2')
    expect(body.batches).toEqual(['B1'])
  })
})

describe('successText', () => {
  const text: Localized = {
    en: 'IWI successfully posted. IWI# {docId}',
    id: 'IWI berhasil diposting. IWI# {docId}',
  }
  it('puts the document number in, in both languages', () => {
    expect(successText(text, 'IWI5100')).toEqual({
      en: 'IWI successfully posted. IWI# IWI5100',
      id: 'IWI berhasil diposting. IWI# IWI5100',
    })
  })
  it('leaves a text that has no place for it as it is', () => {
    expect(successText(label('Done'), 'X1')).toEqual(label('Done'))
  })
})

describe('holds', () => {
  it('is true when there is nothing to hold', () => {
    expect(holds(undefined, USER)).toBe(true)
    expect(holds([], USER)).toBe(true)
  })
  it('needs every condition', () => {
    const both = [
      { user: 'whCode', equals: 'A01' },
      { user: 'loading', equals: 'X' },
    ] as const
    expect(holds(both, USER)).toBe(true)
    expect(holds(both, { ...USER, loading: '' })).toBe(false)
    expect(holds(both, { ...USER, whCode: 'B02' })).toBe(false)
  })
  it('compares the text exactly', () => {
    expect(holds([{ user: 'whCode', equals: 'A01' }], { ...USER, whCode: 'a01' })).toBe(false)
  })
})

describe('visibleMenu and resolvePath', () => {
  const MENU: MenuNode = {
    id: 'home',
    title: label('Home'),
    children: [
      {
        id: 'pulp',
        title: label('Pulp'),
        children: [
          {
            id: 'iwi',
            title: label('IWI'),
            visibleWhen: [{ user: 'loading', equals: 'X' }],
            screen: 's1',
          },
          { id: 'open', title: label('Open'), screen: 's2' },
        ],
      },
      {
        id: 'apr',
        title: label('APR'),
        visibleWhen: [{ user: 'whCode', equals: 'B02' }],
        screen: 's3',
      },
    ],
  }
  const ids = (node: MenuNode | null): string[] =>
    node === null ? [] : [node.id, ...(node.children ?? []).flatMap(ids)]
  it('keeps what the user may see, and drops the rest', () => {
    expect(ids(visibleMenu(MENU, USER))).toEqual(['home', 'pulp', 'iwi', 'open'])
  })
  it('drops a leaf that the user may not see, and keeps its siblings', () => {
    expect(ids(visibleMenu(MENU, { ...USER, loading: '' }))).toEqual(['home', 'pulp', 'open'])
  })
  it('shows another category to another user', () => {
    expect(ids(visibleMenu(MENU, { ...USER, whCode: 'B02' }))).toEqual([
      'home',
      'pulp',
      'iwi',
      'open',
      'apr',
    ])
  })
  it('drops a category when all of its children are gone, and the root when all categories are gone', () => {
    const closed: MenuNode = {
      id: 'home',
      title: label('Home'),
      children: [
        {
          id: 'pulp',
          title: label('Pulp'),
          children: [
            {
              id: 'iwi',
              title: label('IWI'),
              visibleWhen: [{ user: 'loading', equals: 'X' }],
              screen: 's1',
            },
          ],
        },
      ],
    }
    expect(visibleMenu(closed, { ...USER, loading: '' })).toBeNull()
  })
  it('does not change the menu that it is given', () => {
    const before = JSON.stringify(MENU)
    visibleMenu(MENU, { ...USER, loading: '' })
    expect(JSON.stringify(MENU)).toBe(before)
  })
  it('keeps the other fields of a node that stays', () => {
    const shown = visibleMenu(MENU, USER)
    expect(shown?.children?.[0]?.title).toEqual(label('Pulp'))
  })
  it('finds the root for an empty path', () => {
    expect(resolvePath(MENU, [])?.node.id).toBe('home')
    expect(resolvePath(MENU, [])?.trail.map((node) => node.id)).toEqual(['home'])
  })
  it('finds a node, and the nodes on the way to it', () => {
    const found = resolvePath(MENU, ['pulp', 'iwi'])
    expect(found?.node.screen).toBe('s1')
    expect(found?.trail.map((node) => node.id)).toEqual(['home', 'pulp', 'iwi'])
  })
  it('finds nothing for an id that is not there, or a path that goes past a screen', () => {
    expect(resolvePath(MENU, ['nothing'])).toBeNull()
    expect(resolvePath(MENU, ['pulp', 'nothing'])).toBeNull()
    expect(resolvePath(MENU, ['pulp', 'iwi', 'more'])).toBeNull()
  })
  it('does not find a node that the user may not see, when the path is looked up in the menu that the user sees', () => {
    const shown = visibleMenu(MENU, { ...USER, loading: '' })
    expect(shown === null ? null : resolvePath(shown, ['pulp', 'iwi'])).toBeNull()
    expect(shown === null ? null : resolvePath(shown, ['pulp', 'open'])?.node.id).toBe('open')
  })
})

describe('groupBySection', () => {
  const field = (id: string, section?: FieldDef['section']): FieldDef => ({
    id,
    kind: 'text',
    label: label(id),
    ...(section === undefined ? {} : { section }),
  })
  const ids = (groups: ReturnType<typeof groupBySection>) =>
    groups.map((group) => [group.section, group.fields.map((one) => one.id)])

  it('puts the fields in the cards Warehouse, Transaction, Storage, keeping their order inside a card', () => {
    const fields = [
      field('a', 'warehouse'),
      field('b', 'storage'),
      field('c', 'transaction'),
      field('d', 'storage'),
      field('e', 'warehouse'),
    ]
    expect(ids(groupBySection(fields))).toEqual([
      ['warehouse', ['a', 'e']],
      ['transaction', ['c']],
      ['storage', ['b', 'd']],
    ])
  })
  it('leaves out a card that has no field', () => {
    expect(ids(groupBySection([field('a', 'storage')]))).toEqual([['storage', ['a']]])
    expect(groupBySection([])).toEqual([])
  })
  it('puts a field that names no section in Transaction', () => {
    expect(ids(groupBySection([field('a')]))).toEqual([['transaction', ['a']]])
  })
})
