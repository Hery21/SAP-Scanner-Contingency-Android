/// <reference types="node" />
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { LOG_IN_PATH } from './logInRoute'

describe('the log-in route', () => {
  it('is a path that starts with a slash and has no trailing slash', () => {
    expect(LOG_IN_PATH).toMatch(/^\/[a-z][a-z0-9-]*$/)
  })
  it('has a route file with that name in src/app, because Expo Router takes the name of the route from the file', () => {
    expect(existsSync(resolve(process.cwd(), 'src/app' + LOG_IN_PATH + '.tsx'))).toBe(true)
  })
})
