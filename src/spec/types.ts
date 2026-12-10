// The vocabulary of a screen. A screen is DATA (a ScreenSpec), and one generic screen component draws any of them. Nothing here knows what IWI or LCR is.

// A text in both languages. Codes and technical terms are written the same in both. (Not called Text: that is a React Native component.)
export type Localized = { readonly en: string; readonly id: string }

export type Option = { readonly value: string; readonly label: Localized }

// What the signed-in user brings: the warehouse code, the warehouse location and the Loading flag of MasterUser.
export type UserKey = 'whCode' | 'whLoc' | 'loading'
export type MasterTable = 'specialGrade'

// Where the choices of a dropdown come from.
export type OptionsSource =
  | { readonly from: 'static'; readonly options: readonly Option[] }
  | { readonly from: 'user'; readonly key: UserKey }
  | { readonly from: 'master'; readonly table: MasterTable }

// A check that only the server can answer (the data of FGInventory). params are the ids of the OTHER fields whose values are sent with it. The value
// of the field that the check belongs to is always sent too, so it is not listed.
export type CheckId = 'material' | 'materialInIwi' | 'iwi' | 'batch' | 'batchesByIwi'
export type Lookup = {
  readonly check: CheckId
  readonly params: readonly string[]
  readonly notFound: Localized
  // The message for each reason that the server may give for "not valid". Any other answer is notFound.
  readonly reasons?: Readonly<Record<string, Localized>>
}

// The card of the form that a field is drawn in.
export type Section = 'warehouse' | 'transaction' | 'storage'

type FieldBase = {
  readonly id: string
  readonly label: Localized
  readonly section?: Section
  readonly default?: string
  readonly lookup?: Lookup
}

// Free text. A number that is typed is still TEXT here (keyboard: numeric), so that 0012 stays 0012.
export type TextFieldDef = FieldBase & {
  readonly kind: 'text'
  readonly keyboard?: 'default' | 'numeric'
  readonly secure?: true
  readonly min?: number
  readonly max?: number
  readonly pattern?: string
}
export type SelectFieldDef = FieldBase & {
  readonly kind: 'select'
  readonly options: OptionsSource
  // The id of another field that must not hold the same value (source and destination).
  readonly differsFrom?: string
}
export type FieldDef = TextFieldDef | SelectFieldDef

// The barcode field. It is not a value of the form: every scan goes through its check and then into the list below the form.
export type ScanInputDef = {
  readonly id: string
  readonly label: Localized
  readonly lookup: Lookup
}

export type ScanList =
  // The operator scans until the number of batches equals the number in the field named by target, or, with no target, until Save.
  | { readonly mode: 'scan'; readonly input: ScanInputDef; readonly target?: string }
  // The server gives the list; nothing is scanned (LCR Container).
  | { readonly mode: 'retrieve'; readonly load: Lookup }

// "MasterUser.WHCode = A01 and MasterUser.Loading = X": every condition must hold.
export type Condition = { readonly user: UserKey; readonly equals: string }

export type LoadingType = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9

export type ScreenSpec = {
  readonly id: string
  readonly title: Localized
  readonly visibleWhen?: readonly Condition[]
  readonly fields: readonly FieldDef[]
  readonly scanList: ScanList
  readonly post: {
    readonly path: string
    readonly loadingType: LoadingType
    // What the document number of this screen starts with. The server makes the number; the mock uses this.
    readonly docPrefix: string
    // {docId} is replaced by the document number that the server returns.
    readonly success: Localized
  }
}

export type MenuNode = {
  readonly id: string
  readonly title: Localized
  readonly visibleWhen?: readonly Condition[]
  readonly children?: readonly MenuNode[]
  // The id of a ScreenSpec: this node opens that screen.
  readonly screen?: string
  // A category that has no screens yet: it opens the page that says so. It is a leaf, as a screen is.
  readonly soon?: true
}

export type UserProfile = {
  readonly whCode: string
  readonly whLoc: string
  readonly loading: string
}
export type Values = Readonly<Record<string, string>>
