// The scenarios of the mock API that runs inside the app. The user name picks the scenario, as in the mock server of unit 1.2
// (tools/mock-api/scenarios.mjs). That is a table of its own, and mockScenarios.test.ts keeps the two equal: the same user names and the
// same contract examples. Nothing here is real security.
export type MockScenario =
  | {
      readonly userName: string
      readonly outcome: 'success'
      readonly roles: readonly string[]
      readonly name?: string
      // The profile of the user (MasterUser). The contract example gives A01, L01 and true when a scenario does not say.
      readonly whCode?: string
      readonly whLoc?: string
      readonly loading?: boolean
      // ContingencyStatus: the contract example says true when a scenario does not say.
      readonly contingencyActive?: boolean
      // The answer takes a long time, so that the client gives up and tries again.
      readonly slow?: boolean
    }
  | {
      readonly userName: string
      readonly outcome: 'problem'
      // The file of contract examples that the error is in: auth.sign-in.json or errors.json.
      readonly source: 'sign-in' | 'errors'
      readonly example: string
    }
  | { readonly userName: string; readonly outcome: 'badGateway' }
  | { readonly userName: string; readonly outcome: 'legacy' }

export const MOCK_SCENARIOS: readonly MockScenario[] = [
  { userName: 'operator', outcome: 'success', roles: ['Operator'] },
  {
    userName: 'admin',
    outcome: 'success',
    name: 'Example Administrator',
    roles: ['Administrator', 'Operator'],
  },
  { userName: 'noroles', outcome: 'success', roles: [] },
  { userName: 'ldap', outcome: 'success', roles: ['Operator'] },
  { userName: 'otherwh', outcome: 'success', roles: ['Operator'], whCode: 'B02', whLoc: 'L09' },
  { userName: 'apr', outcome: 'success', roles: ['Operator'], whCode: 'A04', whLoc: 'L04' },
  { userName: 'ihp', outcome: 'success', roles: ['Operator'], whCode: 'A05', whLoc: 'L05' },
  { userName: 'apy', outcome: 'success', roles: ['Operator'], whCode: 'A06', whLoc: 'L06' },
  { userName: 'nocontingency', outcome: 'success', roles: ['Operator'], contingencyActive: false },
  { userName: 'noloading', outcome: 'success', roles: ['Operator'], loading: false },
  { userName: 'slow', outcome: 'success', roles: ['Operator'], slow: true },
  { userName: 'invalid', outcome: 'problem', source: 'sign-in', example: 'invalidCredentials' },
  { userName: 'locked', outcome: 'problem', source: 'sign-in', example: 'accountLocked' },
  { userName: 'inactive', outcome: 'problem', source: 'sign-in', example: 'accountInactive' },
  { userName: 'deactivated', outcome: 'problem', source: 'sign-in', example: 'accountDeactivated' },
  { userName: 'newuser', outcome: 'problem', source: 'sign-in', example: 'passwordSetupRequired' },
  { userName: 'webonly', outcome: 'problem', source: 'sign-in', example: 'deviceNotAllowed' },
  {
    userName: 'directory',
    outcome: 'problem',
    source: 'sign-in',
    example: 'authProviderUnavailable',
  },
  { userName: 'broken', outcome: 'problem', source: 'errors', example: 'internalError' },
  { userName: 'badgateway', outcome: 'badGateway' },
  { userName: 'legacy', outcome: 'legacy' },
]

export function findScenario(userName: string): MockScenario | undefined {
  const wanted = userName.toLowerCase()
  return MOCK_SCENARIOS.find((scenario) => scenario.userName === wanted)
}
