import type { ApiErrorCode } from '../api/apiErrors'

// Every text of the app, grouped by screen. A new text is added here first, then to both locale files; TypeScript fails until
// both have it, and dictionaries.test.ts checks the rest. A text with a number or a name uses a placeholder in curly braces,
// with the same name in both languages.
export type Messages = {
  language: {
    // The label of the language switch.
    label: string
  }
  theme: {
    // The label of the theme switch, and its three choices.
    label: string
    system: string
    light: string
    dark: string
  }
  tabs: {
    // The name of each tab, under its icon and in the header of its screen.
    data: string
    scan: string
    settings: string
  }
  scan: {
    // The scan screen: the field that the hardware scanner types into, and the scans that came in.
    // The name of the scan field for a screen reader.
    inputLabel: string
    // The line under the field: the field has the focus, so a scan will be taken, or it has not, so a press on the field is needed.
    ready: string
    notReady: string
    lastScan: string
    nothingYet: string
    recent: string
    // The pop-up that warns that a code was scanned before. duplicateBody has the placeholder time: the time of the earlier scan.
    duplicateTitle: string
    duplicateBody: string
    duplicateDismiss: string
  }
  data: {
    // The Data tab: the scans of this run of the app, as cards.
    scansTitle: string
    scansEmpty: string
    // Says that the list is lost when the app closes, until the scans are stored (Phase 5).
    scansNote: string
  }
  home: {
    // Placeholder name. The home page is empty for now: it says who is signed in.
    signedInAs: string
    notSignedIn: string
    // The labels of two buttons that exist in development only.
    devWrite: string
    devSignOut: string
    // One line of the development block: which API this development build talks to.
    devApiMock: string
    devApiLive: string
    // The development tools card: a small badge, and its title. The explanation is said once here, and not in each label.
    devBadge: string
    devTitle: string
    // The development button that opens the preview of a form (Phase 7.2).
    devPreview: string
  }
  form: {
    // The form fields of the PRD screens (Phase 7). The label of a field comes from its spec, and not from here.
    // The text of an empty dropdown, and the title of the list that opens (placeholder field: the label of the field).
    choose: string
    chooseTitle: string
    close: string
    // Under a field that is filled from the account of the signed-in user and cannot be changed.
    fromAccount: string
    // What a screen reader says for the chosen choice, and when a dropdown has no choice to give.
    selected: string
    noOptions: string
    // Instead of the scan field, while the form above it is not complete.
    scanLocked: string
    // The development preview of a form. Placeholders: screen (the name of the screen), count (the number of fields with an error).
    previewTitle: string
    previewIntro: string
    previewCheck: string
    previewOk: string
    previewProblems: string
    // The loading screens (Phase 7.3). Placeholders: count, target.
    batchesTitle: string
    batchesEmpty: string
    batchesProgress: string
    colNumber: string
    colBatch: string
    removeHint: string
    saveButton: string
    saveTitle: string
    saveBody: string
    cancel: string
    removeTitle: string
    remove: string
  }
  signIn: {
    title: string
    // Why the sign-in appeared: it opens when the app has to send data to the server.
    reason: string
    userName: string
    password: string
    showPassword: string
    hidePassword: string
    submit: string
    submitting: string
    // Placeholders attempt and maxAttempts. Shown while a failed call is tried again.
    retrying: string
    back: string
  }
  // A text for every code the client can report: the codes of the API contract and the four that the device raises.
  // The server's own text is never shown. Record makes a missing code a TypeScript error.
  errors: Record<ApiErrorCode, string>
}
