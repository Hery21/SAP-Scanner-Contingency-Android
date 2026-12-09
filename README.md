# HANA Contigency

Field scanner app for warehouse operators, built with Expo (React Native) and TypeScript. The plan is in `docs/PLAN.md`, and what has been done is in `docs/PROGRESS.md`.

## Get started

```bash
npm install
npx expo start
```

## Running without the backend

In development the app can run **without** the backend. `EXPO_PUBLIC_API_MODE` in `.env.development` says how:

- `mock` (the default in development): the app answers sign-in and sign-out by itself, from the contract examples. No server, no network, so it also works on a device that cannot reach your computer, such as a scanner. The user name picks what happens (`operator`, `admin`, `locked`, `slow`...).
- `live`: the real backend at `EXPO_PUBLIC_API_URL` (or the mock server of `npm run mock:api`).

Not set means `live`, and a release build is always `live`. After a change, restart with `npx expo start --clear`. Everything is in `src/api/README.md`.
