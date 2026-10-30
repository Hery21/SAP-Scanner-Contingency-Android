# Changelog

Changes to the contract, newest first. The format follows Keep a Changelog. Versions follow Semantic Versioning, as
described under Versioning in README.md.

## [0.1.0] - draft

### Added

- `POST /api/v1/auth/sign-in` and `POST /api/v1/auth/sign-out`.
- Error bodies as RFC 9457 problem details with a stable `code` member, and the first error codes.
- Shared 400, 401, 403 and 500 responses for the operations that come later.
