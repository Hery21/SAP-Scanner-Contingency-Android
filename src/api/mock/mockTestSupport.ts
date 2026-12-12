// Helpers for the tests of the mock only. Nothing in the app imports this file.
import { replyForLogIn, type MockReply } from './mockReplies'
import { findScenario } from './mockScenarios'

export const NOW_FOR_TESTS = Date.parse('2026-11-16T00:00:00.000Z')

// The answer of the mock to a log-in with this user name, without the client and without a wait.
export function repliesFor(userName: string, now: number): MockReply {
  return replyForLogIn(findScenario(userName), userName, {
    slowMs: 0,
    now,
    token: 'mock-access-token-test',
  })
}
