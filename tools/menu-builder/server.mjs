// The server of the menu builder page, for development. Start it with: npm run builder
// It writes into this project: it makes a plan of the phase-runner from what the page sends, and runs it. Read tools/menu-builder/README.md first.
import { createServer } from 'node:http'
import path from 'node:path'
import process from 'node:process'
import { createBuilderHandler } from './handler.mjs'

const DEFAULT_PORT = 8004
const DEFAULT_ORIGINS = ['http://localhost:8081', 'http://127.0.0.1:8081']
const DEFAULT_TIMEOUT_SECONDS = 20 * 60

const args = process.argv.slice(2)
const valuesOf = (name) =>
  args.flatMap((arg, at) => (arg === name && args[at + 1] !== undefined ? [args[at + 1]] : []))
const valueOf = (name) => valuesOf(name)[0]
const stop = (message) => {
  console.log(message)
  process.exit(1)
}

const port = valueOf('--port') === undefined ? DEFAULT_PORT : Number(valueOf('--port'))
if (!Number.isInteger(port) || port < 0 || port > 65535)
  stop('--port must be a whole number from 0 to 65535 (0 picks a free port).')
const root = path.resolve(valueOf('--root') ?? process.cwd())
const runner = path.resolve(root, valueOf('--runner') ?? path.join('.phase-runner', 'run.mjs'))
const timeoutSeconds =
  valueOf('--timeout-seconds') === undefined
    ? DEFAULT_TIMEOUT_SECONDS
    : Number(valueOf('--timeout-seconds'))
if (!Number.isInteger(timeoutSeconds) || timeoutSeconds < 1)
  stop('--timeout-seconds must be a whole number of at least 1.')
const origins = [...DEFAULT_ORIGINS, ...valuesOf('--origin')]

let listening = 0
const server = createServer(
  createBuilderHandler({
    root,
    runner,
    origins,
    timeoutMs: timeoutSeconds * 1000,
    port: () => listening,
  }),
)
server.on('error', (error) => stop('The menu builder server could not start: ' + error.message))
// Only this computer can reach it: it listens on 127.0.0.1.
server.listen(port, '127.0.0.1', () => {
  const address = server.address()
  listening = typeof address === 'object' && address !== null ? address.port : port
  console.log('Menu builder listening on http://127.0.0.1:' + listening)
  console.log('Project: ' + root)
  console.log('Pages that may use it: ' + origins.join(', '))
  console.log(
    'It writes files into this project and makes commits, for a page that has its token. Press Ctrl+C to stop it.',
  )
})
