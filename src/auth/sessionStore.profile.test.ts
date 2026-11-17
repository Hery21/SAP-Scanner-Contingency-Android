import signInExamples from '../../api/components/examples/auth.sign-in.json'
import { parseSignInResponse, type Session } from './parseSignInResponse'
import { STORAGE_VERSION, createMemoryAdapter, createSessionStore } from './sessionStore'

// The profile of the user is stored with the session. The stored shape changed, so an older value is removed and the operator signs in again: without
// that, a session that was stored before the profile existed would sign in a user whom the menu knows nothing about.
const NOW = Date.parse('2026-11-17T00:00:00.000Z')
const HOUR_MS = 60 * 60 * 1000

function session(profile: { whCode?: string; whLoc?: string; loading?: boolean } = {}): Session {
  const result = parseSignInResponse(200, signInExamples.success.value)
  if (!result.ok) throw new Error('The contract success example must parse')
  return {
    ...result.session,
    expiresAt: new Date(NOW + 24 * HOUR_MS).toISOString(),
    user: { ...result.session.user, ...profile },
  }
}
const newStore = (adapter = createMemoryAdapter()) => createSessionStore(adapter, () => NOW)
// The user of a session without the three members of the profile, which is what a session of the older shape holds.
const withoutProfile = (user: object): Record<string, unknown> =>
  Object.fromEntries(
    Object.entries(user).filter(([key]) => !['whCode', 'whLoc', 'loading'].includes(key)),
  )

describe('session store: the profile of the user', () => {
  it('has a version that is not the one of the shape without the profile', () => {
    expect(STORAGE_VERSION).toBeGreaterThanOrEqual(2)
  })
  it('keeps the profile through a save and a load', async () => {
    const store = newStore()
    await store.save(session({ whCode: 'A01', whLoc: 'L01', loading: true }))
    const loaded = await store.load()
    expect(loaded?.user).toMatchObject({ whCode: 'A01', whLoc: 'L01', loading: true })
  })
  it('keeps a profile of another warehouse and a loading flag that is false', async () => {
    const store = newStore()
    const other = session({ whCode: 'B02', whLoc: 'L09', loading: false })
    await store.save(other)
    expect(await store.load()).toEqual(other)
  })
  it('keeps a profile of empty text', async () => {
    const store = newStore()
    const empty = session({ whCode: '', whLoc: '', loading: false })
    await store.save(empty)
    expect(await store.load()).toEqual(empty)
  })
  it('writes the three values of the profile into the stored value', async () => {
    const adapter = createMemoryAdapter()
    await newStore(adapter).save(session({ whCode: 'B02', whLoc: 'L09', loading: false }))
    const written = JSON.parse((await adapter.read()) ?? 'null') as { session: { user: object } }
    expect(written.session.user).toMatchObject({ whCode: 'B02', whLoc: 'L09', loading: false })
  })
  it('removes a value of the older shape, with no profile, and loads nothing', async () => {
    const adapter = createMemoryAdapter()
    const old = session()
    const user = withoutProfile(old.user)
    await adapter.write(
      JSON.stringify({
        v: 1,
        session: {
          accessToken: old.accessToken,
          tokenType: 'Bearer',
          expiresAt: old.expiresAt,
          user,
        },
      }),
    )
    expect(await newStore(adapter).load()).toBeNull()
    expect(await adapter.read()).toBeNull()
  })
  it('removes a value of the current version whose user has no profile', async () => {
    const adapter = createMemoryAdapter()
    const current = session()
    const user = withoutProfile(current.user)
    await adapter.write(
      JSON.stringify({
        v: STORAGE_VERSION,
        session: {
          accessToken: current.accessToken,
          tokenType: 'Bearer',
          expiresAt: current.expiresAt,
          user,
        },
      }),
    )
    expect(await newStore(adapter).load()).toBeNull()
    expect(await adapter.read()).toBeNull()
  })
  it('does not write a field that it does not know', async () => {
    const adapter = createMemoryAdapter()
    const wide = { ...session(), user: { ...session().user, extra: 'must-not-be-stored' } }
    await newStore(adapter).save(wide as unknown as Session)
    expect((await adapter.read()) ?? '').not.toContain('must-not-be-stored')
  })
})
