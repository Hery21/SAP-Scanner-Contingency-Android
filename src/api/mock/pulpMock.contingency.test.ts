import { signIn } from '../../auth/authClient'
import { SCREENS } from '../../modules/registry'
import { callPostLoading } from '../../pulp/pulpClient'
import { createMockApiDeps } from './mockDeps'

const NOW = Date.parse('2026-11-17T09:12:30.000Z')

describe('the mock when contingency is not active', () => {
  it('refuses a posting, because the flag of the session can be old', async () => {
    const deps = createMockApiDeps({ now: () => NOW, sleep: () => Promise.resolve() })
    const outcome = await signIn(deps, { userName: 'nocontingency', password: 'x' })
    if (!outcome.ok) throw new Error(outcome.error.code)
    expect(outcome.session.user.contingencyActive).toBe(false)
    const iwi = SCREENS[0]!
    const header = Object.fromEntries(iwi.fields.map((field) => [field.id, '1']))
    const answer = await callPostLoading(
      deps,
      outcome.session.accessToken,
      iwi,
      { ...header, whCode: 'A01', quantity: '1' },
      ['B001'],
      'k',
    )
    expect(answer).toMatchObject({
      ok: false,
      error: { code: 'CONTINGENCY_INACTIVE', status: 403 },
    })
  })
})
