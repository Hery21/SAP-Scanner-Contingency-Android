import type { ApiErrorCode } from '../api/apiErrors'

// Every text of the app, grouped by screen. A new text is added here first, then to both locale files; TypeScript fails until
// both have it, and dictionaries.test.ts checks the rest. A text with a number or a name uses a placeholder in curly braces,
// with the same name in both languages.
export type Messages = {
  language: {
    // The label of the language switch.
    label: string
  }
  display: {
    // The name of the small button that opens the language and theme switches.
    label: string
  }
  theme: {
    // The label of the theme switch, and its three choices.
    label: string
    system: string
    light: string
    dark: string
  }
  home: {
    // Placeholder name. The home page is empty for now: it says who is signed in.
    signedInAs: string
    notSignedIn: string
    // The labels of two buttons that exist in development only.
    devWrite: string
    devSignOut: string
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
    close: string
  }
  // A text for every code the client can report: the codes of the API contract and the four that the device raises.
  // The server's own text is never shown. Record makes a missing code a TypeScript error.
  errors: Record<ApiErrorCode, string>
}
