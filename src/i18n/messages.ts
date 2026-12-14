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
    // The label of the theme button in the header: it names what a press does.
    toDark: string
    toLight: string
  }
  scan: {
    inputLabel: string
    // The line under the field: the field has the focus, so a scan will be taken, or it has not, so a press on the field is needed.
    ready: string
    notReady: string
    // Android: the app is listening to the scanner.
    on: string
  }
  home: {
    // The Home menu.
    signedInLabel: string
    // Konsep C: the bar under the header, the titles above the tiles and the task count. Placeholder: count.
    offlineDown: string
    offlineMode: string
    chooseCategory: string
    chooseTask: string
    taskCount: string
    selectTask: string
    logOut: string
    contingencyInactive: string
    // The page that a category with no screens yet opens, and what a menu says when the user may not see it.
    notAvailableTitle: string
    notAvailableBody: string
    // What a built menu says to a user who may not use it.
    noAccessBody: string
    // At the bottom of Home, for the system administrator of a development build only: which API this build talks to.
    devApiMock: string
    devApiLive: string
  }
  form: {
    // The form fields of the PRD screens (Phase 7). The label of a field comes from its spec, and not from here.
    // The text of an empty dropdown, and the title of the list that opens (placeholder field: the label of the field).
    choose: string
    chooseTitle: string
    close: string
    // Under a field that is filled from the account of the logged-in user and cannot be changed.
    fromAccount: string
    // When a dropdown has no choice to give.
    noOptions: string
    // Instead of the scan field, while the form above it is not complete.
    scanLocked: string
    sectionWarehouse: string
    sectionTransaction: string
    sectionStorage: string
    stepOf: string
    // The development preview of a form. Placeholders: screen (the name of the screen), count (the number of fields with an error).
    previewTitle: string
    previewIntro: string
    previewCheck: string
    previewOk: string
    previewProblems: string
    // The loading screens (Phase 7.3). Placeholders: count, target.
    batchesTitle: string
    scanReady: string
    batchesEmpty: string
    batchesProgress: string
    batchesCount: string
    removeHint: string
    saveButton: string
    // Konsep C scan screen. Placeholders: count, target.
    saveBatches: string
    ofBatches: string
    remaining: string
    batchUnit: string
    readyToScan: string
    pointScanner: string
    scannerNotReady: string
    allScanned: string
    backToForm: string
    retry: string
    next: string
    back: string
    saveTitle: string
    saveBody: string
    cancel: string
    removeTitle: string
    remove: string
  }
  logIn: {
    // Under a field that was left empty (unit 7.5).
    userNameRequired: string
    passwordRequired: string
    // The panel that "Forgot password?" opens in the card of the log-in. forgotSent is shown for a 202, which the server also answers for a user name
    // that it does not know, so it does not say that an e-mail was sent. A directory account and a locked account have their texts under errors.
    forgotLink: string
    forgotTitle: string
    forgotIntro: string
    forgotSubmit: string
    forgotSubmitting: string
    forgotSent: string
    forgotBack: string
    // The line under the name of the app, on the navy part of the log-in.
    subtitle: string
    // Why the log-in appeared: it opens when the app has to send data to the server.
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
