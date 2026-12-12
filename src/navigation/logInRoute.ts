// The path of the log-in modal. It is the name of the route file in src/app (logInRoute.test.ts checks that), and the
// presenter pushes it. Expo generates the types of the routes (typedRoutes), so this is a plain string on purpose: the code
// compiles before and after Expo has generated the type of the new route.
export const LOG_IN_PATH = '/log-in'
