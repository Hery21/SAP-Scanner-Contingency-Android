import type { Condition, UserProfile } from './types'

// The part of the signed-in user that the specs need: the profile of MasterUser, as the sign-in answer gives it.
export type ProfileSource = {
  readonly whCode: string
  readonly whLoc: string
  readonly loading: boolean
}

// The text that MasterUser.Loading holds for a user who may do the loading transactions, and that the specs compare with.
export const LOADING_FLAG = 'X'

// Who may open a screen: the Loading flag, and the warehouse when the screen belongs to one.
export const loadingIn = (whCode?: string): readonly Condition[] => [
  ...(whCode === undefined ? [] : [{ user: 'whCode' as const, equals: whCode }]),
  { user: 'loading', equals: LOADING_FLAG },
]

// Pulp is for a user with warehouse A01 and the Loading flag (PRD B.3).
export const PULP_ACCESS = loadingIn('A01')

// The user as the specs and the menu see them. The API says whether the user may load as a flag (true or false, as its conventions ask), and the
// specs compare text, so the flag becomes X for a user who may and nothing for a user who may not.
export function userProfileOf(user: ProfileSource): UserProfile {
  return { whCode: user.whCode, whLoc: user.whLoc, loading: user.loading ? LOADING_FLAG : '' }
}
