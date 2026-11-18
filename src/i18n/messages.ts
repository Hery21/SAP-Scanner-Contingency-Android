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
    // The Home menu. signedInAs has the placeholder name.
    signedInAs: string
    notSignedIn: string
    // The muted line at the bottom of the card of buttons.
    clickToContinue: string
    // The small button of Home that opens the settings, and the title of the settings page.
    settings: string
    signOut: string
    // The page that a category with no screens yet opens, and what a menu says when the user may not see it.
    notAvailableTitle: string
    notAvailableBody: string
    // In the settings, for the system administrator of a development build only: which API this build talks to.
    devApiMock: string
    devApiLive: string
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
  }
  // A text for every code the client can report: the codes of the API contract and the four that the device raises.
  // The server's own text is never shown. Record makes a missing code a TypeScript error.
  errors: Record<ApiErrorCode, string>
}
