import type { Messages } from '../messages'

export const enMessages: Messages = {
  language: {
    label: 'Language',
  },
  theme: {
    label: 'Theme',
    system: 'System',
    light: 'Light',
    dark: 'Dark',
  },
  tabs: {
    data: 'Data',
    scan: 'Scan',
    settings: 'Settings',
  },
  scan: {
    inputLabel: 'Scanned code',
    ready: 'Ready to scan. Press the scan button on the device.',
    notReady: 'Not ready. Tap here to scan.',
    lastScan: 'Last scan',
    nothingYet: 'Nothing scanned yet.',
    recent: 'Earlier scans',
    duplicateTitle: 'Already scanned',
    duplicateBody: 'This code was already scanned at {time}. This scan was added as well.',
    duplicateDismiss: 'Got it',
  },
  data: {
    scansTitle: 'Scans in this session',
    scansEmpty: 'No scans yet. Scan a barcode and it appears here.',
    scansNote: 'This list is lost when the app closes.',
  },
  home: {
    signedInAs: 'Signed in as {name}',
    notSignedIn: 'Not signed in',
    devBadge: 'Dev only',
    devTitle: 'Development tools',
    devWrite: 'Test a write',
    devSignOut: 'Sign out',
    devApiMock: 'Mock API, no backend',
    devApiLive: 'Live API (EXPO_PUBLIC_API_URL)',
  },
  signIn: {
    title: 'Sign in',
    reason: 'Sign in to send data to the server.',
    userName: 'User name',
    password: 'Password',
    showPassword: 'Show password',
    hidePassword: 'Hide password',
    submit: 'Sign in',
    submitting: 'Signing in…',
    retrying: 'Trying again ({attempt} of {maxAttempts})…',
    back: 'Back',
  },
  errors: {
    VALIDATION_ERROR: 'Some of the information sent is missing or not valid.',
    INVALID_CREDENTIALS: 'The user name or password is not correct.',
    ACCOUNT_LOCKED: 'Your account is locked. Contact your administrator.',
    ACCOUNT_INACTIVE: 'Your account is no longer active.',
    ACCOUNT_DEACTIVATED:
      'Your account was deactivated after 30 days without a sign-in. Contact your administrator.',
    PASSWORD_SETUP_REQUIRED:
      'Your password has not been set yet. An e-mail to set it was sent. Check your inbox.',
    DEVICE_NOT_ALLOWED: 'This account cannot be used in the mobile app.',
    TOKEN_INVALID: 'Your session is not valid. Please sign in again.',
    TOKEN_EXPIRED: 'Your session has expired. Please sign in again.',
    FORBIDDEN: 'You are not permitted to do this.',
    AUTH_PROVIDER_UNAVAILABLE:
      'The company password service did not respond. Please try again shortly.',
    BATCH_CONFLICT: 'Some batches can no longer be loaded. Scan other batches.',
    IDEMPOTENCY_KEY_REUSED: 'This save was already sent with other data. Please try again.',
    INTERNAL_ERROR: 'The server had a problem. Please try again later.',
    API_NOT_CONFIGURED: 'The server address is not set in the app.',
    NETWORK_ERROR: 'Cannot reach the server. Check your internet connection.',
    TIMEOUT: 'The server took too long to respond. Please try again.',
    UNEXPECTED_RESPONSE:
      'The answer of the server was not understood. Try again or contact your administrator.',
  },
}
