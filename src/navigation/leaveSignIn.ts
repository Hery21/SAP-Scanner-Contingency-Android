import type { useRouter, Href } from 'expo-router'

export type LeavingRouter = Pick<ReturnType<typeof useRouter>, 'canGoBack' | 'back' | 'replace'>

// What the sign-in route does when the user presses Back: go back to the screen below, or to the home page when there is none
// (for example when the app was opened straight on the sign-in route). It never throws, because the screen may already be gone.
// The home page path is cast to Href on purpose. Expo writes the types of the routes into an untracked file (.expo/types) when the
// development server runs, and a plain path is only valid while that file lists it. The cast keeps this compiling before and after the
// file is regenerated, as signInRoute.ts and the presenter do.
export function leaveSignIn(router: LeavingRouter): void {
  try {
    if (router.canGoBack()) router.back()
    else router.replace('/' as Href)
  } catch {
    // The screen is already gone: there is nothing left to leave.
  }
}
