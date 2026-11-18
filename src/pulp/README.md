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

## The loading controller

`loadingController.ts` is the behaviour of a loading screen with no screen in it: the values, which server checks passed, the batches, the prompt to save, and the posting. The screen (`src/screens/SpecScreen`) draws its state and calls its functions. Every call to the server goes through `deps`, so a test gives its own and needs no network and no React.

| Rule | Why |
| --- | --- |
| A check is asked when a field is left, once the field and the fields that it depends on are valid by themselves. It is asked again only when its question changed. | A check that passed for plant 5100 must not stand when the plant is 5103. |
| The scan field opens when the form is valid and every check has passed. | Rule B2 of src/spec/README.md. |
| Scans that come while a check is under way are taken one after the other, in order. | A scanner does not wait, and none may be lost. |
| A repeat, an empty scan and a scan on a full list cost no call. | The server is asked about new batches only. |
| The batches are dropped when a field that their check depended on changes. | They were checked against other values. |
| Save posts when the form is complete, and shows what is missing when it is not. | The errors then show on every field. |
| The same body keeps the same key. Another body gets another key. A conflict, and a key that was used for another body, get a new one. | An Idempotency-Key is for one document. |
| After a posting the form starts again and keeps the plant and the storage types. | The next truck is usually the same. |
| A conflict takes the batches that the server names off the list. On Loading LCR Container the list is asked for again. | The list of the IWI is what the posting updates. |

Shortcuts, on purpose: a check that failed is asked again the next time a field is left (there is no retry button); a scan gives no sound or vibration of its own (the scanner beeps, and the table and the count change); if another user signs in while a screen is open, the server answers 403 and the screen says so.

## Not here yet

The screen that uses these calls is `src/screens/SpecScreen` (unit 7.3). The navigation and the login gate are unit 7.4. The mock server of `npm run mock:api` does not answer the
Pulp calls: the mock inside the app does (`src/api/README.md`).
