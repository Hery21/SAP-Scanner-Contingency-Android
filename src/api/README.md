# The API client and the mock API

The app talks to the backend through one client (`callApi.ts`, `sendOnce.ts`, `retryPolicy.ts`). The contract is in `api/openapi.yaml`, and
it has two calls so far: sign-in and sign-out. The backend is not ready yet, so in development the app can run **without** it.

## The two modes

`EXPO_PUBLIC_API_MODE` in `.env.development` says which one:

| Mode | What the app does | When to use it |
| --- | --- | --- |
| `mock` | Answers sign-in and sign-out by itself, from the contract examples. No server, no network. | The backend is not ready, or you are on a device that cannot reach your computer (a scanner). **This is the default in development.** |
| `live` | Calls the real backend at `EXPO_PUBLIC_API_URL`. | The backend is ready. |

The rules, which tests keep:

- Not set means `live`. So does a value that is not recognised.
- A **release build is always live**, whatever the env says. The mock code is still inside a release bundle, but it is never used.
- The mode is read once, when the app starts. After you change it: `npx expo start --clear`.
- In development the home page shows a line that says which mode is in use.

To use another value on **one machine only**, put it in `.env.local`, which git ignores:

```
EXPO_PUBLIC_API_MODE=live
EXPO_PUBLIC_API_URL=http://192.168.1.20:8002
```

## What the mock does

The **user name** picks what happens. The password only has to be there. The user name is read in any letter case. Every body comes from the
contract examples (`api/components/examples`), so the mock cannot drift from the contract.

| User name | Result |
| --- | --- |
| `operator` | Signs in, role Operator, a token that lasts one day |
| `admin` | Signs in as Example Administrator, roles Administrator and Operator |
| `noroles` | Signs in, no roles |
| `ldap` | Signs in, role Operator. It stands for a company-directory account: forgot password answers it that the password cannot be reset here |
| `otherwh` | Signs in, warehouse B02: the Pulp menu is not shown to this user, and a Pulp call gets 403 |
| `apr`, `ihp`, `apy` | Signs in with warehouse A04, A05 or A06: the menus of APR and APR SMG, of IHP, or of APY |
| `nocontingency` | Signs in while contingency is not active: Home offers no screen, and a posting gets 403 |
| `noloading` | Signs in, warehouse A01, but the Loading flag is false: no Pulp menu, and a Pulp call gets 403 |
| `slow` | Signs in, but the answer takes 20 seconds: longer than one attempt of the client, so it times out and retries |
| `invalid` | Wrong user name or password |
| `locked` | Account locked |
| `inactive` | Account no longer active |
| `deactivated` | Account deactivated after 30 days without a sign-in |
| `newuser` | Password not set yet: an e-mail was sent |
| `webonly` | The account cannot be used in the mobile app |
| `directory` | The company password service did not answer (503, tried again) |
| `broken` | The server had a problem (500, tried again) |
| `badgateway` | A 502 HTML page from a proxy, not the contract |
| `legacy` | The answer of the old signInMobile, not the contract |

Any other user name is a wrong password. An empty user name or password is a validation error. Sign-out always works. Forgot password answers 202, with no body, for a user name that is well formed, except `locked` (403 ACCOUNT_LOCKED) and `ldap` (409 PASSWORD_NOT_RESETTABLE). `badgateway` and
`legacy` exist to prove that the app refuses what the contract does not allow.

## Three ways to run without the real backend

| | The mock in the app | The mock server (`npm run mock:api`) | The real backend |
| --- | --- | --- | --- |
| Setup | Nothing | Start a server on the computer | Backend must be running |
| Real HTTP | No | Yes, on port 8003 | Yes |
| Web | Yes | Yes | Yes |
| Android emulator | Yes | Yes (`localhost` becomes `10.0.2.2` in development) | Yes |
| A real device | **Yes**, in a development build | Only with `--host 0.0.0.0` and the address of your computer in `.env.local`, and a network that allows it | Yes, if it can reach it |
| Set with | `EXPO_PUBLIC_API_MODE=mock` | `live` and `EXPO_PUBLIC_API_URL=http://localhost:8003` | `live` and the address of the backend |

Use the mock in the app first. Use the mock server when you want to see real HTTP, for example a slow network or a changed header. See
`tools/mock-api/README.md`.

## On a real device, such as the scanner

- The mock needs **no connection to a backend**, but it only works in a **development build**. A release build is always live, so an APK that
  is built for release needs a backend.
- A development build gets its JavaScript from Metro (`npx expo start`) on your computer, so the device must reach Metro. Over USB this needs
  no network: run `adb reverse tcp:8081 tcp:8081` with the device connected. This is the usual React Native setup; it has not been tried on the
  scanner yet.

## Where it lives

| What | File |
| --- | --- |
| The rule (mock only in development, only for the value mock) | `src/config/apiMode/resolveApiMode.ts` |
| The reader of the env variable | `src/config/apiMode/apiMode.ts` |
| The user names and what they do | `src/api/mock/mockScenarios.ts` |
| The answers, built from the contract examples | `src/api/mock/mockReplies.ts` |
| The fetch that answers by itself | `src/api/mock/mockFetch.ts` |
| The dependencies of the client for each mode | `src/api/apiDeps.ts` |

## Adding a scenario

1. Add the user name to `tools/mock-api/scenarios.mjs` (the server) **and** to `src/api/mock/mockScenarios.ts` (the app). A test fails if they
   differ.
2. If it needs a contract example that does not exist, add it to `api/components/examples` first. A test fails if a scenario names an example that
   is not there.
3. Add the user name to the table above. A test fails if it is missing.

## When the backend is ready

1. Set `EXPO_PUBLIC_API_MODE=live` and `EXPO_PUBLIC_API_URL` to the address of the backend, in `.env.development` or in `.env.local`.
2. Restart with `npx expo start --clear`.
3. A release build needs an https address in `.env.production`, which does not exist yet.

## The Pulp calls

The mock answers the calls of the Pulp loading screens too (`src/api/mock/pulpMock.ts`), with made-up data, from the contract examples. It does what the backend has
to do: the token says who is asking, and a call without a known token is 401.

- Only a user with warehouse A01 and Loading true may use the Pulp calls. `operator`, `admin`, `noroles` and `slow` may. `otherwh` and `noloading` get 403.
- A call that names another `whCode` than the one of the token is 403.
- Valid materials: 1000234, 1000235 and 1000500. Valid batches: B001 to B200, except B999. Valid IWI numbers: 17 and 18, and both hold the material 1000234.
- IWI 17 has 3 batches (B001 to B003) and IWI 18 has 12 (B101 to B112). Another IWI, or another material, has none.
- The special grades are SG1, SG2 and SG3.
- A scanned or typed value of `NETDOWN` makes the mock fail like a lost connection, and `SLOW` makes it answer after the slow time (20 seconds), so that a screen
  can be tried against both.
- A posting is made once for each `Idempotency-Key`: the same key and body is answered 200 with the same document, and another body with the same key is 409.
  A posting is checked against the screen that it is for: its fields, and its batches (one for each unit of the Quantity, each once). A Trans ID of `CONFLICT`
  makes the mock answer 409 BATCH_CONFLICT naming the first batch.
- The number of a document is the prefix of the loading type (IWI, LCR or LCRC), the plant, and a running number, for example IWI5100-000001.

## What it does not cover

The upload of scans (Phase 5) needs its own replies in the mock when the contract has them. The mock server of `npm run mock:api` answers only sign-in and sign-out for
now: the Pulp calls are answered by the mock in the app.
