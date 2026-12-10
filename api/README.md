# HANA Contigency mobile API contract

This folder is the contract between the mobile app and the backend. It is written first: the backend and the app are
built to match it, and every change to the API starts here.

Status: draft 0.4.0. It covers sign-in, sign-out and forgot password, and the Pulp loading screens: the checks, the lists and the posting (Phase 7). Scan records and
sync are added when question Q4 in docs/PLAN.md is answered.

## Layout

```text
api/
  openapi.yaml           root document: info, servers, tags, paths, component registry
  redocly.yaml           lint rules, run with npm run api:lint
  README.md              this file
  CHANGELOG.md           what changed in each version
  paths/                 one file per URL path
  components/
    schemas/             one file per schema, named like the schema
    responses/           shared error responses
    examples/            example bodies, reused by tests and the mock server
```

The folder is self-contained. Nothing in it refers to a file outside it, so it can move to its own repository, or into
the backend repository, unchanged.

## Conventions

| Thing | Rule | Example |
| --- | --- | --- |
| Path files | Tag, a dot, the operation. Lower case, kebab-case. One file per URL path. | `paths/auth.sign-in.yaml` |
| Schema and response files | PascalCase. One per file. The file name is the component name. | `components/schemas/SignInRequest.yaml` |
| Example files | Tag, a dot, the operation, or `errors` for shared errors. One JSON object whose entries are OpenAPI Example Objects with camelCase keys. | `components/examples/auth.sign-in.json` |
| URLs | `/api/v1/`, the tag, then a lower case kebab-case name. A noun for data, a verb phrase for an action. No trailing slash. | `/api/v1/auth/sign-in` |
| operationId | camelCase, verb first, unique. | `signIn` |
| JSON fields | camelCase. | `expiresAt` |
| Values | Times are ISO 8601 in UTC. Ids are strings. Flags are `true` or `false`, never `"Y"` or `"N"`. | `2026-10-30T09:00:00.000Z` |
| Error code | UPPER_SNAKE_CASE. It names the condition, not the HTTP status. Listed once, in `ErrorCode.yaml`. Never renamed or reused. | `ACCOUNT_LOCKED` |

The existing HrEmployee endpoints use PascalCase fields and Y and N flags, and answer 201 for every outcome. New
endpoints do not copy that.

## Errors

- Every error is `application/problem+json` (RFC 9457) with `title`, `status` and our extension member `code`. `detail`
  and `instance` are optional.
- The app decides what to do from `code` only, and shows its own English or Indonesian text for each code. It never
  shows `title` or `detail`.
- A client ignores fields it does not know and treats a code it does not know as an unexpected error. That is why adding
  a code is not a breaking change.
- Success is a 2xx status. There is no `status` boolean in a success body.
- 401 means no token, a bad token, an expired token, or wrong credentials at sign-in. 403 means the user is known but
  may not do this.

## Sessions

- Reading data that does not depend on who the user is needs no token. Writing data, and reading data that depends on the user's warehouse (the Pulp
  checks and lists), needs `Authorization: Bearer <accessToken>`.
- The access token is valid for 24 hours. The app does not read it; it uses `expiresAt`.
- A user has one active session. A new sign-in replaces the older token. Mobile accounts are separate from web
  accounts, so this does not sign anyone out of the web app.
- A write answered with 401 makes the app open sign-in and retry the write once. A write answered with 403 shows a "not
  permitted" message and is not retried. The server decides who may write; the app does not hide actions by role.
- The Pulp reads are treated like a write by the app: a 401 opens the sign-in, and the read is asked again once. The sign-in answer carries the profile of
  the user (`whCode`, `whLoc`, `loading`), and the app uses it only to decide which menus to show. **The server decides** who may do what, from the token.

## Versioning

`info.version` is the version of this contract. The URL carries only the major version (`/api/v1/`).

- 0.x is a draft. Anything may change; bump the minor version.
- 1.0.0 is set when the backend implements the contract.
- After 1.0.0: a patch for wording and examples, a minor for additions that old clients can ignore (a new optional field,
  a new operation, a new error code), a major for anything else. A major change gets a new URL version (`/api/v2/`).
- Breaking: removing or renaming a path, field or code; changing a type; making an optional request field required.

## Changing the contract

1. Write a phase-runner plan, as for code. It edits the files under `api/`, bumps `info.version`, adds a CHANGELOG
   entry and runs `npm run api:lint`.
2. The backend and the app change in their own plans, after the contract, and name the contract version they match.

`npm run api:lint` needs Node 22.12 or newer. It downloads Redocly CLI the first time. The linter also checks every
example against its schema, so an example that disagrees with the contract fails the lint.

## Using the contract from the backend repository

The backend lives in its own repository. The mobile repository holds the contract: the app is written against it, and
every change to it starts with a plan here.

- Tag the commit that sets a new info.version as api-v followed by the version, for example api-v0.1.0. The backend pins
  to a tag, never to a branch.
- The backend copies the api folder from that tag into its own repository, for example under contracts/hana-mobile/, and
  writes the version it copied in its README. It never edits its copy.
- A change starts here as a plan, then a new tag. After that the backend updates its copy and its implementation in its own
  plan, and names the contract version it now matches.
- The backend tests its responses against the contract: every response body is validated against the schema of its
  operation, with the examples as the first cases.
- If a third consumer appears, or copying becomes a burden, move the folder to its own repository. It refers to nothing
  outside itself, so it moves unchanged.

## Notes for the backend: sign-in

These map the contract onto the existing `AuthenticationController`.

- Add a handler next to `signInMobile`. Reuse the user lookup, the role lookup, the LDAP and bcrypt checks and
  `createToken`. Map the result to the contract shapes (`employeeId`, `roles`, `accessToken`, `tokenType`, `expiresAt`).
- Order of checks: verify the credentials first, then the account state. Return `INVALID_CREDENTIALS` for an unknown
  user and for a wrong password alike.
- Count failed attempts and lock the account like the web `signIn` does. `signInMobile` does not today.
- `expiresAt` is the `exp` of the token that was just issued. The token stays valid for 1440 minutes.
- `ldapAuth` does not call back if the directory returns neither an error nor a success, and its `catch` block uses
  `req` and `res`, which do not exist inside that function. Fix both, and add a timeout that answers
  `AUTH_PROVIDER_UNAVAILABLE`.
- Send every error through one helper that writes `application/problem+json`. The authenticate middleware uses the same
  helper for `TOKEN_INVALID`, `TOKEN_EXPIRED` and `FORBIDDEN`.
- The new sign-out handler always answers 204.
- Remove the old `signInMobile` when the app no longer calls it.

## Notes for the backend: the Pulp loadings

The details are in the path files under `paths/pulp.*.yaml`. The rules that matter most:

- **The user is the one of the token.** A request that names another `whCode` gets 403. A user without `WHCode = A01` and `Loading = X` gets 403 on every Pulp call. The
  app also hides the menus, but the app is not the control.
- **"Not valid" is an answer.** A check that finds nothing is `200 { "valid": false }`. Only a real failure is a 4xx or a 5xx. The app must tell "this batch is not in
  inventory" from "the server could not be reached".
- **The checks are made at every scan**, from a person with a scanner in the hand. One lookup on `FGInventory` by WHCode, Plant, SLoc, Material and Batch, and one
  by LastDocID, should have an index. The app asks once, with a timeout of about 8 seconds, and never repeats a check by itself.
- **Posting is one transaction and is idempotent.** The `Idempotency-Key` is kept with the user and a hash of the body for 24 hours. The same key and body is answered
  `200` with the stored answer, and posts nothing. The same key with another body is `409 IDEMPOTENCY_KEY_REUSED`.
- **Posting checks every batch again.** Two operators can scan the same batch, and both checks pass while its Status is still NULL. The update that sets Loaded must
  find every batch still unloaded, or the whole posting rolls back with `409 BATCH_CONFLICT` and the batches that failed.
- **`loading` is a flag.** `MasterUser.Loading` is `X` for a user who may load; the API says `true`, as the conventions ask for every flag.
- **The audit fields and the document number are the server's.** `UpdUser`, `UpdDate` and `UpdTime` are the user and the clock of the server, not of the phone. The PRD
  says the number is a prefix and the plant (`IWI5100`), which would be the same for every loading of a plant, so the backend adds a running number, and the
  app shows what it gets.

## Notes for the backend: forgot password

- `POST /api/v1/auth/forgot-password` needs no token. It answers `202` with no body for a Keycloak account and for a user name that is not known, `409 PASSWORD_NOT_RESETTABLE` for a directory (LDAP) account, `403 ACCOUNT_LOCKED` for a locked account, and `400 VALIDATION_ERROR` for a missing user name. It says nothing
  else about the account.
- There are two kinds of account. A **Keycloak** account has its password in Keycloak: send the e-mail that lets the user set a new password. A **directory (LDAP)** account (send nothing, answer 409) or a locked account (send nothing, answer 403) is not reset here. A user name that does
  not exist: send nothing, and answer 202 as for a Keycloak account, so that an unknown user name cannot be told from a known one. The 409 and the 403 do show the kind of account to whoever asks (decided with the owner, so that the app can say it), so limit how often a user name can be asked about.
- Limit how often an e-mail is sent for one user name and for one address, and still answer `202`.
- The e-mail, and the page that its link opens, belong to the identity service. The app does not draw a page of its own for this.
- A locked account is unlocked by an administrator in the web app. The app has no call for that: it tells the user to contact the administrator.

## Open items

1. `operatorGroup`: the old mobile sign-in returned it for operators and its shape is not known here. It is left out of
   0.1.0 and is added as an optional field when the scanner phases need it.
2. Decided in 10.0: there are two kinds of account. A directory (LDAP) account has its password in the company directory and cannot be reset through the app or the API. A Keycloak account can (`POST /api/v1/auth/forgot-password`). `PASSWORD_SETUP_REQUIRED` stays, for a Keycloak account that has no password yet.
3. Decided in 10.0: no token refresh. A session is the one access token of 24 hours, and an expired token means signing in again; a write that was waiting is replayed after the sign-in (Sessions, above). Revisit only if Phase 5 (offline sync) needs a longer session.
4. Lockout: the contract says "the same rule as the web sign-in". Write the numbers here when they are confirmed.
5. Cross-origin calls from the web development origin must be allowed by the backend (development only).
6. Decided in 1.1: the contract lives in the mobile repository and the backend copies it from a tag (see Using the contract from the backend repository).
7. Decided in 7.1: every check runs on the server, at the moment of the scan, and the backend is built by the same team after the mobile app. The mock in the app
   answers until then (src/api/README.md).
8. Decided by the owner: a blank `FGInventory.Status` is NULL (the web view shows it as "blank"). Still to confirm: the exact text of "Loaded", and its case.
9. The document number: the PRD says a prefix and the plant. The contract has the backend add a running number. To confirm with the System Analyst.
10. The batch check of the PRD does not use the source storage type, although the form has it. The contract follows the PRD. To confirm with the System Analyst.
11. The special grades are the same for every plant and every user. If they are not, the list needs the plant as a parameter.
