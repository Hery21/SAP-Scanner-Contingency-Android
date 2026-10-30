import type { useRouter } from 'expo-router'

export type LeavingRouter = Pick<ReturnType<typeof useRouter>, 'canGoBack' | 'back' | 'replace'>

// What the sign-in route does when the user presses Close: go back to the screen below, or to the home page when there is none
// (for example when the app was opened straight on the sign-in route). It never throws, because the screen may already be gone.
export function leaveSignIn(router: LeavingRouter): void {
  try {
    if (router.canGoBack()) router.back()
    else router.replace('/')
  } catch {
    // The screen is already gone: there is nothing left to leave.
  }
}
