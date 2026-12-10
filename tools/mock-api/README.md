# Mock API server

A small server for developing the app before the real backend answers according to the contract. It speaks
api/openapi.yaml: the bodies it sends are the contract's own examples, so the mock cannot drift from the contract. It is
a development tool only and checks nothing for real.

## Start it

```text
npm run mock:api
```

It listens on http://127.0.0.1:8003. Options:

| Option | Default | What |
| --- | --- | --- |
| `--port` | 8003 (or `MOCK_API_PORT`) | The port. 0 picks a free one. |
| `--host` | 127.0.0.1 | Use `0.0.0.0` so a phone on the same network can reach it. |
| `--slow-ms` | 20000 | How long the `slow` scenario waits. The app gives up after 15 seconds. |

Pass options after two dashes, for example `npm run mock:api -- --port 8010`.

The app already points at it: `.env.development` sets `EXPO_PUBLIC_API_URL=http://localhost:8003`. On the Android emulator the app rewrites `localhost` to `10.0.2.2` in development, so the same value works there. A phone needs your computer's address on the network in `.env.local`, and the mock started with `--host 0.0.0.0`.

## Scenarios

The user name picks the scenario, case-insensitive. Any password is accepted if it is not empty. A user name that is not
listed is answered like a wrong password.

| User name | Answer |
| --- | --- |
| `operator` | 200, signed in with the role Operator |
| `admin` | 200, signed in with two roles |
| `noroles` | 200, signed in with no roles |
| `ldap` | 200, signed in with the role Operator. Forgot password answers it 409 PASSWORD_NOT_RESETTABLE |
| `otherwh` | 200, signed in with warehouse B02 |
| `apr` | 200, signed in with warehouse A04 |
| `ihp` | 200, signed in with warehouse A05 |
| `apy` | 200, signed in with warehouse A06 |
| `nocontingency` | 200, signed in while contingency is not active |
| `noloading` | 200, signed in with the Loading flag false |
| `slow` | 200 after the `--slow-ms` delay, to test the timeout |
| `invalid` | 401 INVALID_CREDENTIALS |
| `locked` | 403 ACCOUNT_LOCKED |
| `inactive` | 403 ACCOUNT_INACTIVE |
| `deactivated` | 403 ACCOUNT_DEACTIVATED |
| `newuser` | 403 PASSWORD_SETUP_REQUIRED |
| `webonly` | 403 DEVICE_NOT_ALLOWED |
| `directory` | 503 AUTH_PROVIDER_UNAVAILABLE |
| `broken` | 500 INTERNAL_ERROR |
| `badgateway` | 502 with an HTML page, as a proxy would send |
| `legacy` | 201 in the shape of the old signInMobile, which the app must refuse |

A request without a user name or a password is answered 400 VALIDATION_ERROR. Sign-out always answers 204. Forgot password (`POST /api/v1/auth/forgot-password`) answers 202 with no body for a user name that is well formed, except `locked` (403 ACCOUNT_LOCKED) and `ldap` (409 PASSWORD_NOT_RESETTABLE), and 400 VALIDATION_ERROR for any other body.

The sign-in answer carries the profile of the user (`whCode`, `whLoc`, `loading`). This server answers sign-in, sign-out and forgot password only: the calls of the Pulp loading screens
are answered by the mock inside the app (`src/api/README.md`).

## Also

- `GET /__mock/scenarios` lists the scenarios as JSON. It is not part of the contract.
- It answers the browser's cross-origin preflight, because the app is developed on web.
- It logs the method, the path and the status of each request, never a body.
- `tools/mock-api/mockApi.test.ts` starts it on a free port and calls it, so the tests need no port to be free.

## When the contract changes

A new error example in api/components/examples must be reachable from a scenario, or a test fails. Add the scenario in
`scenarios.mjs` and a row to the table above. A test also fails if a scenario is missing from this table.
## The mock API inside the app

The app can also answer sign-in and sign-out **by itself**, with no server. It is the default in development, because the backend is not
ready: `EXPO_PUBLIC_API_MODE=mock` in `.env.development`. It has the same user names as this server. Use it first, and use this server when
you want real HTTP (the web and the emulator). On a real device, such as a scanner, the mock in the app is the easy way. See
`src/api/README.md` for how to switch, what the user names do, and how to add a scenario.
