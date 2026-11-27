import { createContext } from 'react'
import type { AuthController, AuthStatus } from './authController'
import type { Session } from './parseSignInResponse'

export type AuthContextValue = {
  status: AuthStatus
  session: Session | null
  signIn: AuthController['signIn']
  signOut: AuthController['signOut']
  forgotPassword: AuthController['forgotPassword']
  runWrite: AuthController['runWrite']
  cancelSignIn: AuthController['cancelSignIn']
}

export const AuthContext = createContext<AuthContextValue | null>(null)
