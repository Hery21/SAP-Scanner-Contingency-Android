// Drives the web build of the app against the live backend and writes docs/E2E-REPORT-LIVE.md with a screenshot of each step.
// Needs: the backend on :8888 (CORS allows the web origin), the app on WEB_URL (default :8081, live mode), Edge, and
// `npm i --no-save playwright-core`. It puts its own test stock (batches RPT-*) in the database and removes it at the end.
import { chromium } from 'playwright-core'
import { spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'

const WEB = process.env.WEB_URL ?? 'http://localhost:8081'
const BACKEND = process.env.BACKEND_DIR ?? 'D:/Hery/GA_Project/Backend/CSS-Hana-Backend'
const EDGE = 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe'
const IMG = 'docs/e2e-report'
const steps = []
let shotNo = 0

// Runs a snippet inside the backend folder, with its database connection, and returns what it printed as JSON.
const db = (code) => {
  const run = spawnSync(
    'node',
    [
      '-e',
      `require('dotenv').config({quiet:true});const s=require('./src/config/database');(async()=>{${code}})().then(()=>process.exit(0)).catch(e=>{console.error(e.message);process.exit(1)})`,
    ],
    { cwd: BACKEND, encoding: 'utf8' },
  )
  if (run.status !== 0) throw new Error(`db step failed: ${run.stderr}`)
  return JSON.parse(run.stdout.trim().split('\n').pop())
}
const STOCK = `INSERT INTO fg_inventory (fginv_id, wh_code, plant_code, sloc_code, src_strg_code, material, batch, special_grade, status, is_active, created_by) VALUES
 ('FG_RPT0000001','A01','5100','1201','MKW','1000234','RPT-I001','SG1',NULL,'Y','rpt'),
 ('FG_RPT0000002','A01','5100','1201','MKW','1000234','RPT-I002','SG1',NULL,'Y','rpt'),
 ('FG_RPT0000004','A01','5103','1201','PFC','1000500','RPT-B001','SG2',NULL,'Y','rpt'),
 ('FG_RPT0000005','A01','5103','1201','PFC','1000500','RPT-B002','SG2',NULL,'Y','rpt'),
 ('FG_RPT0000006','A01','5103','1201','PFC','1000500','RPT-B003','SG2','Loaded','Y','rpt')`
const WIPE = `await s.query("DELETE FROM masterloading WHERE batch LIKE 'RPT-%'");await s.query("DELETE FROM fg_inventory WHERE batch LIKE 'RPT-%'");`
const CHECK = `const [inv]=await s.query("SELECT batch,status,last_doc_id FROM fg_inventory WHERE batch LIKE 'RPT-%' ORDER BY batch");
const [ml]=await s.query("SELECT doc_id,batch,doc_status,loading_code,plant_code,sloc_code,src_strg_code,dest_strg_code,trans_id,quantity,special_grade,od_no,od_item,deliver_to,nota_no,printer,upd_user,upd_date,upd_time FROM masterloading WHERE batch LIKE 'RPT-%' ORDER BY doc_id,batch");
console.log(JSON.stringify({inv,ml}))`

mkdirSync(IMG, { recursive: true })
rmSync(IMG, { recursive: true, force: true })
mkdirSync(IMG, { recursive: true })
db(`${WIPE}await s.query(\`${STOCK}\`);console.log('{}')`)

const browser = await chromium.launch({ executablePath: EDGE })
const page = await (await browser.newContext({ viewport: { width: 400, height: 800 } })).newPage()
page.setDefaultTimeout(10000)

// One step: what was done, what was expected, what the screen said, and a screenshot of it.
async function step(title, expected, action, observe) {
  let error = null
  try {
    await action()
  } catch (e) {
    error = e.message.split('\n')[0]
  }
  await page.waitForTimeout(900)
  const shot = `${IMG}/${String(++shotNo).padStart(2, '0')}.png`
  await page.screenshot({ path: shot })
  const text = (await page.locator('body').innerText()).replace(/\n+/g, ' | ')
  const ok = error === null && (await observe(text))
  steps.push({
    title,
    expected,
    ok,
    error,
    shot: shot.replace('docs/', ''),
    text: text.slice(0, 260),
  })
  console.log(ok ? 'PASS' : 'FAIL', title, error ?? '')
}
const pick = async (id, option) => {
  await page.getByTestId(id).click()
  await page.waitForTimeout(400)
  await page.getByText(option, { exact: true }).last().click()
  await page.waitForTimeout(300)
}
const fill = async (id, value) => {
  await page.getByTestId(`field-${id}`).fill(value)
  await page.getByTestId(`field-${id}`).blur()
}
const scan = async (batch) => {
  await page.getByTestId('scan-input').fill(batch)
  await page.keyboard.press('Enter')
}
const dialog = page.getByTestId('spec-save-dialog')
const has =
  (...words) =>
  (text) =>
    words.every((w) => text.includes(w))
const docIdOf = () => steps.at(-1).text.match(/(IWI|LCR)\d{4}-\d{4}-\d{4}/)?.[0] ?? null

// ---- Log in
await step(
  'Open the app',
  'The log-in screen shows',
  async () => {
    await page.goto(WEB, { timeout: 120000 })
    await page.waitForTimeout(3000)
    await page.getByText('EN', { exact: true }).click()
  },
  has('Log in'),
)
await step(
  'Log in with the wrong password',
  'A refusal is shown and the user stays on the log-in screen',
  async () => {
    await page.getByTestId('log-in-user-name').fill('operator')
    await page.getByTestId('log-in-password').fill('wrong-password')
    await page.getByText('Log in', { exact: true }).last().click()
  },
  (t) => t.includes('Log in') && !t.includes('Choose a category'),
)
await step(
  'Log in as operator',
  'The menu shows with the six categories',
  async () => {
    await page.getByTestId('log-in-password').fill('Password!123')
    await page.getByText('Log in', { exact: true }).last().click()
  },
  has('Choose a category', 'Pulp'),
)
await step(
  'Open Pulp',
  'Loading IWI, Loading LCR Breakbulk and Loading LCR Container are listed',
  () => page.getByTestId('menu-button-pulp').click(),
  has('Loading IWI', 'Loading LCR Breakbulk'),
)

// ---- Loading IWI
await step(
  'Open Loading IWI',
  'The empty form shows; Next is locked',
  () => page.getByTestId('menu-button-loadingIwi').click(),
  has('Warehouse Information', 'Complete the form before scanning'),
)
await step(
  'Material that is not in stock',
  'The message "Material not found" shows',
  async () => {
    await pick('field-plant', '5100')
    await fill('sloc', '1201')
    await fill('material', 'NO-SUCH-MATERIAL')
  },
  has('Material not found'),
)
await step(
  'Fill the form',
  'Every field is filled and Next is open',
  async () => {
    await fill('transId', 'B 9123 XY')
    await fill('quantity', '2')
    await fill('material', '1000234')
    await pick('field-specialGrade', 'SG1')
    await pick('field-sourceStorage', 'MKW')
    await pick('field-destStorage', 'PFW')
    await pick('field-printer', 'KC19')
  },
  (t) => !t.includes('Complete the form before scanning'),
)
await step(
  'Press Next',
  'The scan screen shows: 0 of 2 batches',
  () => page.getByTestId('spec-next').click(),
  has('of 2 batches', 'Ready to scan'),
)
await step(
  'Scan a batch that is not in stock',
  '"Batch not in inventory"',
  () => scan('RPT-NONE'),
  has('Batch not in inventory'),
)
await step(
  'Scan the first batch',
  'Accepted: 1 of 2',
  () => scan('RPT-I001'),
  (t) => t.includes('1 | of 2 batches') && t.includes('RPT-I001'),
)
await step(
  'Scan the same batch again',
  'Refused, the count stays 1',
  () => scan('RPT-I001'),
  (t) => t.includes('Batch already scanned') && t.includes('1 | of 2 batches'),
)
await step(
  'Scan the second batch',
  'Accepted: 2 of 2, and the dialog "Save this loading?" opens',
  () => scan('RPT-I002'),
  (t) =>
    t.includes('2 | of 2 batches') &&
    t.includes('Save this loading?') &&
    t.includes('2 batches will be posted'),
)
await step(
  'Press Cancel in the dialog',
  'The dialog closes, nothing is posted, the two batches stay in the list',
  () => dialog.getByText('Cancel', { exact: true }).click(),
  (t) => !t.includes('Save this loading?') && t.includes('RPT-I001') && t.includes('RPT-I002'),
)
await step(
  'Press the Save button on the scan screen',
  'After a Cancel, this button posts at once, with no second dialog: "IWI successfully posted" with an IWI number',
  () => page.getByTestId('spec-save').click(),
  (t) => /IWI successfully posted/.test(t) && /IWI5100-\d{4}-\d{4}/.test(t),
)
const iwiDoc = docIdOf()

// ---- Loading LCR Breakbulk
await step(
  'Back to the menu and open Loading LCR Breakbulk',
  'The Breakbulk form shows with its own fields',
  async () => {
    await page.goto(WEB)
    await page.waitForTimeout(3000)
    await page.getByText('EN', { exact: true }).click()
    await page.getByTestId('menu-button-pulp').click()
    await page.getByTestId('menu-button-loadingLcrBreakbulk').click()
  },
  has('Loading LCR Breakbulk', 'Deliver To', 'Nota No'),
)
await step(
  'Fill the Breakbulk form',
  'Every field is filled and Next is open',
  async () => {
    await pick('field-plant', '5103')
    await fill('sloc', '1201')
    await fill('transId', 'B 1 AB')
    await fill('deliverTo', 'PT Maju')
    await pick('field-sourceStorage', 'PFC')
    await fill('odNumber', '0080012')
    await fill('odItem', '10')
    await fill('quantity', '2')
    await fill('notaNo', 'N-77')
    await fill('material', '1000500')
    await pick('field-specialGrade', 'SG2')
  },
  (t) => !t.includes('Complete the form before scanning'),
)
await step(
  'Press Next',
  'The scan screen shows: 0 of 2 batches',
  () => page.getByTestId('spec-next').click(),
  has('of 2 batches'),
)
await step(
  'Scan a batch that is already loaded',
  '"Batch not in inventory"',
  () => scan('RPT-B003'),
  has('Batch not in inventory'),
)
await step(
  'Scan the first batch',
  'Accepted: 1 of 2',
  () => scan('RPT-B001'),
  (t) => t.includes('1 | of 2 batches') && t.includes('RPT-B001'),
)
await step(
  'Scan the second batch',
  'Accepted: 2 of 2, and the dialog "Save this loading?" opens',
  () => scan('RPT-B002'),
  (t) => t.includes('2 | of 2 batches') && t.includes('Save this loading?'),
)
await step(
  'Press Save in the dialog',
  'The message "LCR Breakbulk successfully posted" with an LCR number',
  () => dialog.getByText('Save', { exact: true }).click(),
  (t) => /LCR Breakbulk successfully posted/.test(t) && /LCR5103-\d{4}-\d{4}/.test(t),
)
const lcrDoc = docIdOf()

await browser.close()

// ---- What the database holds now, then the test stock goes away.
const { inv, ml } = db(`${CHECK}`)
db(`${WIPE}console.log('{}')`)

const table = (rows) =>
  rows.length
    ? `| ${Object.keys(rows[0]).join(' | ')} |\n|${Object.keys(rows[0])
        .map(() => '---')
        .join('|')}|\n${rows.map((r) => `| ${Object.values(r).join(' | ')} |`).join('\n')}`
    : '_none_'
const passed = steps.filter((s) => s.ok).length
const md = `# Live test report: Loading IWI and Loading LCR Breakbulk

Run on ${new Date().toLocaleString('en-GB')} by \`tools/e2e-report/run.mjs\`: the web build of the app (${WEB}, live mode) against the real backend and the real database.
Operator \`operator\` (warehouse A01). The test stock is 5 batches named \`RPT-*\`; the script puts it in before the run and removes it, with the \`masterloading\` rows it made, after the run.

**Result: ${passed} of ${steps.length} steps as expected.** Documents posted: IWI \`${iwiDoc}\`, LCR Breakbulk \`${lcrDoc}\`.

${steps.map((s, i) => `## ${i + 1}. ${s.title}\n\n- Expected: ${s.expected}\n- Result: **${s.ok ? 'PASS' : 'FAIL'}**${s.error ? ` (${s.error})` : ''}\n- Screen text: ${s.text}\n\n![${s.title}](${s.shot.replace('e2e-report/', 'e2e-report/')})\n`).join('\n')}
## Database after the run (before the test stock was removed)

fg_inventory:

${table(inv)}

masterloading:

${table(ml)}
`
writeFileSync('docs/E2E-REPORT-LIVE.md', md)
console.log(`\n${passed}/${steps.length} passed. Report: docs/E2E-REPORT-LIVE.md`)
