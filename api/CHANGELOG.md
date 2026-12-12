# Changelog

Changes to the contract, newest first. The format follows Keep a Changelog. Versions follow Semantic Versioning, as
described under Versioning in README.md.

## [0.4.0] - draft

### Changed

- Every URL moves from `/api/v1/...` to `/api/mobile/...` (no version in the URL). `/auth/sign-in` and `/auth/sign-out` are now `/auth/login` and `/auth/logout`; the schemas and the words are log in and log out. The entries below keep the old names as they were written.

- `POST /api/v1/pulp/loadings`: the body gains `screen`, `loadingType` is 1 to 9, and `header` is a map of text values instead of one schema for each screen.

## [0.3.0] - draft

### Added

- `POST /api/v1/auth/forgot-password`: asks for an e-mail to set a new password. It needs no token and answers `202` with no body for a Keycloak account and for a user name that is not known,
  `409 PASSWORD_NOT_RESETTABLE` for a directory (LDAP) account, `403 ACCOUNT_LOCKED` for a locked account, and `400` for a missing user name.
- The error code `PASSWORD_NOT_RESETTABLE`.

## [0.2.0] - draft

### Added

- The Pulp loading screens (Phase 7): `GET /api/v1/master/special-grades`, the four checks `POST /api/v1/pulp/validate-material`, `validate-batch`, `validate-iwi` and
  `validate-material-in-iwi`, `POST /api/v1/pulp/iwi-batches`, and `POST /api/v1/pulp/loadings` (one transaction, safe to repeat with an `Idempotency-Key`).
- The error codes `BATCH_CONFLICT` and `IDEMPOTENCY_KEY_REUSED`.
- The sign-in answer carries the profile of the user: `whCode`, `whLoc` and `loading` (a boolean) in `user`.

### Changed

- `user` of the sign-in answer has three more required members. A client of 0.1.0 ignores them, so this does not break it. A server of 0.1.0 does not send them, and the
  app of 0.2.0 refuses its answer.
- Reading data that depends on the user's warehouse needs the bearer token, like a write.

## [0.1.0] - draft

### Added

- `POST /api/v1/auth/sign-in` and `POST /api/v1/auth/sign-out`.
- Error bodies as RFC 9457 problem details with a stable `code` member, and the first error codes.
- Shared 400, 401, 403 and 500 responses for the operations that come later.
