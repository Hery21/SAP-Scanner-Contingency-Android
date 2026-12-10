import { useEffect, useState, useSyncExternalStore } from 'react'
import { appApiDeps } from '../../api/apiDeps'
import type { ApiResult } from '../../api/callApi'
import { useAuth } from '../../auth/useAuth'
import {
  createLoadingController,
  viewOf,
  type LoadingController,
  type LoadingDeps,
} from '../../pulp/loadingController'
import { callCheck, callPostLoading, callSpecialGrades } from '../../pulp/pulpClient'
import { makeIdempotencyKey } from '../../pulp/idempotencyKey'
import { defaultDraftStore } from '../../pulp/draftStore/defaultDraftStore'
import type { ScreenSpec, UserProfile } from '../../spec/types'
import { userProfileOf } from '../../spec/userProfile'

// A sign-in that was closed without signing in: the call was not made, and the operator is told that the session is not valid.
const SIGN_IN_CLOSED: ApiResult = { ok: false, error: { code: 'TOKEN_INVALID', status: 401 } }
const NOBODY: UserProfile = { whCode: '', whLoc: '', loading: '' }

const draftOf = (user: string | undefined, screen: string): LoadingDeps['draft'] =>
  user === undefined
    ? undefined
    : {
        load: () => defaultDraftStore.load(user, screen),
        save: (draft) => defaultDraftStore.save(user, screen, draft),
        clear: () => defaultDraftStore.clear(user, screen),
      }

// The state of a loading screen, and the controller that changes it. The controller is made once for a screen, from the user who is signed in. Its calls go
// through runWrite: it makes them with the token that is stored, opens the sign-in when there is none or the server refuses it, and makes the call again
// once. deps can be given to replace the real calls (the tests do).
export function useLoadingForm(spec: ScreenSpec, deps?: LoadingDeps) {
  const { session, runWrite } = useAuth()
  const [controller] = useState<LoadingController>(() => {
    const through = async (call: (token: string) => Promise<ApiResult>): Promise<ApiResult> => {
      const outcome = await runWrite(call)
      return outcome.kind === 'done' ? outcome.result : SIGN_IN_CLOSED
    }
    return createLoadingController(
      spec,
      session === null ? NOBODY : userProfileOf(session.user),
      deps ?? {
        check: (lookup, own, values) =>
          through((token) => callCheck(appApiDeps, token, lookup, own, values)),
        loadGrades: () => through((token) => callSpecialGrades(appApiDeps, token)),
        post: (values, batches, key) =>
          through((token) => callPostLoading(appApiDeps, token, spec, values, batches, key)),
        makeKey: makeIdempotencyKey,
        draft: draftOf(session?.user.employeeId, spec.id),
      },
    )
  })
  const state = useSyncExternalStore(controller.subscribe, controller.getState, controller.getState)
  useEffect(() => {
    void controller.start()
  }, [controller])
  return {
    controller,
    state,
    view: viewOf(spec, state),
    user: session === null ? NOBODY : userProfileOf(session.user),
  }
}
