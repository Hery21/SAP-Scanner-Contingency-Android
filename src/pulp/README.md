# The calls of the Pulp loading screens

The client side of the contract in `api/openapi.yaml` for the three loading screens (Loading IWI, Loading LCR Breakbulk, Loading LCR Container). The screens are the specs of
`src/modules`, the rules are in `src/spec`, and the one generic screen of unit 7.3 will use these functions.

## What is here

| File | What it is |
| --- | --- |
| `pulpClient.ts` | `callCheck`, `callSpecialGrades`, `callPostLoading`, and a `read*` function for each answer |
| `idempotencyKey.ts` | `makeIdempotencyKey`: a new random UUID for each document |

Every `call*` function returns an `ApiResult`, so it can be run by `runWrite` of the auth controller: the call is made with the stored token, the sign-in opens when the token is
refused, and the call is replayed once after the sign-in. The name says write, but it is the one rule for a call that needs a session, and the Pulp reads need one too. A `read*`
function turns the `ApiResult` into the answer that a screen needs, and never throws.

## The three kinds of call

| Call | Tried again by the client? | Why |
| --- | --- | --- |
| a check at a scan (`callCheck`) | **No**: one attempt, 8 seconds | A person is waiting at a scanner. Three attempts of 15 seconds would be a minute. If it fails, the operator scans again. |
| a read of a list (`callSpecialGrades`) | Yes, as any read (3 attempts) | Reading it twice does no harm. |
| the posting (`callPostLoading`) | Yes, as any call (3 attempts) | Safe, because **every attempt sends the same `Idempotency-Key`**, and the backend makes one document for it. |

## The answers

- A check says `valid`, `invalid` or `failed`. **Not valid is an answer** (the status is 200 and `valid` is false), and the screen shows its own text for it (the `notFound` of the
  lookup in the spec). `failed` is a failure: the server could not be reached, or did not answer as the contract says. The operator is told, and scans again.
- The posting gives `docId` and `postedAt`. `replay` is true when the status was 200: the same key was posted before, and this is the stored answer.
- A posting that fails with `BATCH_CONFLICT` brings the batches that can no longer be loaded in `error.batches`. The screen takes them off its list and asks the operator to scan others.
  This is the only failure that carries more than a code and a status, because it is the only one that needs more.

## The key of a posting

Make the key **once**, when the operator is asked to save (`makeIdempotencyKey()`), and keep it until the call is answered. A Save that is pressed twice, or sent again after a timeout, or
replayed after a sign-in, then makes one document. Make a new key when the operator starts a new document, and after `IDEMPOTENCY_KEY_REUSED`.

## What the tests keep equal

- `pulpContract.test.ts` keeps `api/` and the app equal: the paths of the client and of the mock are paths of the contract; the header of each posting has exactly the fields of its screen
  (and the same choices in its dropdowns); the body of each check has exactly the params of the lookup of the spec, and the value that is checked; the version of the contract is in the
  changelog and the README.
- `src/api/mock/pulpMock.test.ts` runs the real client, the real screens and the real auth controller against the mock of the app.

## Not here yet

The screen that uses these calls is unit 7.3, the fields of the form are 7.2, and the navigation and the login gate are 7.4. The mock server of `npm run mock:api` does not answer the
Pulp calls: the mock inside the app does (`src/api/README.md`).
