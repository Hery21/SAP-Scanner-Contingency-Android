// The mock API server, for development. Start it with: npm run mock:api
// It answers sign-in, sign-out and forgot password as api/openapi.yaml says. See tools/mock-api/README.md.
import { Buffer } from 'node:buffer'
import { createServer } from 'node:http'
import process from 'node:process'
import { setTimeout as sleep } from 'node:timers/promises'
import { URL } from 'node:url'
import {
  SCENARIOS,
  buildSignInReply,
  describeScenario,
  findScenario,
  forgotPasswordReply,
  unknownUserReply,
  validationReply,
} from './scenarios.mjs'

const SIGN_IN_PATH = '/api/v1/auth/sign-in'
const SIGN_OUT_PATH = '/api/v1/auth/sign-out'
const FORGOT_PASSWORD_PATH = '/api/v1/auth/forgot-password'
const SCENARIOS_PATH = '/__mock/scenarios'
const MAX_BODY_CHARS = 64 * 1024

// The app is developed on web, so the browser asks permission before it calls another origin.
const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Access-Control-Max-Age': '600',
}

function parseOptions(argv, env) {
  const options = { host: '127.0.0.1', port: Number(env.MOCK_API_PORT ?? 8003), slowMs: 20000 }
  for (let index = 0; index < argv.length; index += 2) {
    const name = argv[index]
    const value = argv[index + 1]
    if (name === '--host' && value) options.host = value
    else if (name === '--port' && value !== undefined) options.port = Number(value)
    else if (name === '--slow-ms' && value !== undefined) options.slowMs = Number(value)
    else throw new Error('Unknown or incomplete option: ' + name)
  }
  if (!Number.isInteger(options.port) || options.port < 0 || options.port > 65535) {
    throw new Error('--port must be a whole number from 0 to 65535')
  }
  if (!Number.isInteger(options.slowMs) || options.slowMs < 0) {
    throw new Error('--slow-ms must be a whole number of milliseconds')
  }
  return options
}

function send(response, status, contentType, body = '', extraHeaders = {}) {
  const headers = { ...CORS_HEADERS, ...extraHeaders }
  if (contentType) headers['Content-Type'] = contentType
  if (status !== 204) headers['Content-Length'] = Buffer.byteLength(body)
  response.writeHead(status, headers)
  response.end(body)
}

function sendReply(response, reply) {
  send(response, reply.status, reply.contentType, reply.body)
}

function sendMethodNotAllowed(response, allow) {
  const body = JSON.stringify({ title: 'Method not allowed', status: 405 })
  send(response, 405, 'application/json; charset=utf-8', body, { Allow: allow })
}

function readBody(request) {
  return new Promise((resolve) => {
    let text = ''
    let tooLarge = false
    request.setEncoding('utf8')
    request.on('data', (chunk) => {
      if (text.length + chunk.length > MAX_BODY_CHARS) tooLarge = true
      else text += chunk
    })
    request.on('end', () => resolve({ text, tooLarge }))
    request.on('error', () => resolve({ text: '', tooLarge: true }))
  })
}

// Returns { userName } when the request body is valid, or { detail } saying what is wrong.
function readCredentials(text, tooLarge) {
  if (tooLarge) return { detail: 'The body is too large.' }
  let body
  try {
    body = JSON.parse(text)
  } catch {
    return { detail: 'The body must be JSON.' }
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { detail: 'The body must be a JSON object.' }
  }
  const { userName, password } = body
  if (typeof userName !== 'string' || userName.length < 1 || userName.length > 100) {
    return { detail: 'userName is required and may have up to 100 characters.' }
  }
  if (typeof password !== 'string' || password.length < 1 || password.length > 256) {
    return { detail: 'password is required and may have up to 256 characters.' }
  }
  return { userName }
}

async function handleSignIn(request, response, options) {
  if (request.method !== 'POST') return sendMethodNotAllowed(response, 'POST')
  const { text, tooLarge } = await readBody(request)
  const credentials = readCredentials(text, tooLarge)
  if (credentials.detail) return sendReply(response, validationReply(credentials.detail))
  const scenario = findScenario(credentials.userName)
  const reply = scenario
    ? buildSignInReply(scenario, credentials.userName, options.slowMs)
    : unknownUserReply()
  if (reply.delayMs > 0) await sleep(reply.delayMs)
  return sendReply(response, reply)
}

async function handleSignOut(request, response) {
  if (request.method !== 'POST') return sendMethodNotAllowed(response, 'POST')
  await readBody(request)
  return send(response, 204)
}

// Returns { userName } when the request body is valid, or { detail } saying what is wrong. There is no password in this call.
function readUserName(text, tooLarge) {
  if (tooLarge) return { detail: 'The body is too large.' }
  let body
  try {
    body = JSON.parse(text)
  } catch {
    return { detail: 'The body must be JSON.' }
  }
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { detail: 'The body must be a JSON object.' }
  }
  const { userName } = body
  if (typeof userName !== 'string' || userName.length < 1 || userName.length > 100) {
    return { detail: 'userName is required and may have up to 100 characters.' }
  }
  return { userName }
}

// 202 with no body for every user name that is well formed, whatever the scenario is: the contract says that the call must not tell which accounts exist.
async function handleForgotPassword(request, response) {
  if (request.method !== 'POST') return sendMethodNotAllowed(response, 'POST')
  const { text, tooLarge } = await readBody(request)
  const user = readUserName(text, tooLarge)
  if (user.detail) return sendReply(response, validationReply(user.detail))
  return sendReply(response, forgotPasswordReply(user.userName))
}

function handleScenarios(request, response, options) {
  if (request.method !== 'GET') return sendMethodNotAllowed(response, 'GET')
  const body = JSON.stringify({
    slowMs: options.slowMs,
    scenarios: SCENARIOS.map(describeScenario),
  })
  return send(response, 200, 'application/json; charset=utf-8', body)
}

async function route(request, response, options) {
  const { pathname } = new URL(request.url ?? '/', 'http://localhost')
  // Method, path and status only. A body holds a password, so it is never logged.
  response.on('finish', () => {
    process.stdout.write(request.method + ' ' + pathname + ' -> ' + response.statusCode + '\n')
  })
  try {
    if (request.method === 'OPTIONS') return send(response, 204)
    if (pathname === SIGN_IN_PATH) return await handleSignIn(request, response, options)
    if (pathname === SIGN_OUT_PATH) return await handleSignOut(request, response)
    if (pathname === FORGOT_PASSWORD_PATH) return await handleForgotPassword(request, response)
    if (pathname === SCENARIOS_PATH) return handleScenarios(request, response, options)
    const body = JSON.stringify({ title: 'Not found', status: 404 })
    return send(response, 404, 'application/json; charset=utf-8', body)
  } catch (error) {
    process.stderr.write('Mock API error: ' + String(error) + '\n')
    const body = JSON.stringify({
      title: 'Internal error',
      status: 500,
      detail: 'The mock server failed.',
      code: 'INTERNAL_ERROR',
    })
    return send(response, 500, 'application/problem+json; charset=utf-8', body)
  }
}

let options
try {
  options = parseOptions(process.argv.slice(2), process.env)
} catch (error) {
  process.stderr.write(String(error.message) + '\n')
  process.exit(2)
}

const server = createServer((request, response) => {
  void route(request, response, options)
})

server.on('error', (error) => {
  process.stderr.write('The mock API could not start: ' + error.message + '\n')
  process.exit(1)
})

server.listen(options.port, options.host, () => {
  const { port } = server.address()
  process.stdout.write('Mock API listening on http://' + options.host + ':' + port + '\n')
  process.stdout.write(
    'Sign in as: ' + SCENARIOS.map((scenario) => scenario.userName).join(', ') + '\n',
  )
})

process.on('SIGINT', () => {
  server.close(() => process.exit(0))
})
