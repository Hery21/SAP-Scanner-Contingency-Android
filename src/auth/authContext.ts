import { createContext } from 'react'
import type { AuthController, AuthStatus } from './authController'
import type { Session } from './parseLogInResponse'

export type AuthContextValue = {
  status: AuthStatus
  session: Session | null
  logIn: AuthController['logIn']
  logOut: AuthController['logOut']
  forgotPassword: AuthController['forgotPassword']
  runWrite: AuthController['runWrite']
  cancelLogIn: AuthController['cancelLogIn']
}

export const AuthContext = createContext<AuthContextValue | null>(null)
