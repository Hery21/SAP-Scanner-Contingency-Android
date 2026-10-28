#!/usr/bin/env node
/**
 * phase-runner v2.3 (mobile) — executes a declarative "phase plan" against the current git repo.
 * Zero dependencies (Node 18+ built-ins only). Same plan format as the table template's v2.2; every v2.2 step still works.
 *
 * v2.3 (mobile): the checks are Jest (jest-expo), ESLint, Prettier and `tsc --noEmit` instead of Vitest and `tsc -b`.
 * New step `remove` (delete files or folders; binary-safe rollback; dry-run aware). `run` gains `expectFail` (the TDD
 * "watch it fail" check) and `touches` (files a command such as `npm install` edits, so a rollback restores them).
 * `commit` stages with `git add -A` so deletions are committed, accepts folders, and skips listed paths that never existed.
 * v2.2: a markdown heading anchor ('### Phase 7') matches the same heading at any depth ('## Phase 7'), and a new
 * `progress` entry takes the heading depth of its neighbours. `expect` checks do the same.
 * v2.1: line anchors (insertAfter / insertBefore / moveLine / removeLine / progress) now also match when the
 * file has invisible or odd whitespace (non-breaking spaces, doubled spaces) or different letter case, and a
 * failed anchor lists the closest lines with non-ASCII characters spelled out. The `progress` step appends its
 * entry at the end of the file, and says so, when none of its anchors exist.
 *
 * Usage (from the repo root):
 *   node .phase-runner/run.mjs .phase-runner/plans/<plan>.plan.mjs [flags]
 *
 * Flags:
 *   --dry-run        Validate every edit in memory. Writes no source files, runs nothing, commits nothing.
 *   --no-verify      Skip "format", "run" and "verify" steps but still edit and commit.
 *   --from=N         Start at step N (1-based).
 *   --allow-dirty    Do not require a clean working tree at start.
 *   --keep           On failure keep the edited files instead of rolling them back.
 *   --full           verify step runs the whole project (all tests, lint, format:check) instead of only changed files.
 *   --set=name=value Preset a {{name}} placeholder (repeatable).
 *
 * Output: .phase-runner/logs/<plan>-<time>.log   (human readable)
 *         .phase-runner/reports/<plan>-<time>.json (send this back to the assistant)
 *
 * Safety: edits are idempotent (already applied = SKIP). A failed step stops the run and restores every file
 * changed since the last commit. Commits stage ONLY the files you list and abort if anything else is staged.
 */
import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'

// ───────────────────────── CLI ─────────────────────────
const argv = process.argv.slice(2)
const planPath = argv.find((a) => !a.startsWith('--'))
const has = (f) => argv.includes(f)
const DRY = has('--dry-run')
const NO_VERIFY = has('--no-verify')
const ALLOW_DIRTY = has('--allow-dirty')
const KEEP = has('--keep')
const FULL = has('--full')
const FROM = Number((argv.find((a) => a.startsWith('--from=')) ?? '--from=1').split('=')[1]) || 1
const SETS = argv.filter((a) => a.startsWith('--set=')).map((a) => a.slice(6))

if (!planPath) {
  console.error(
    'Usage: node .phase-runner/run.mjs <plan.mjs> [--dry-run] [--no-verify] [--from=N] [--allow-dirty] [--keep] [--set=k=v]',
  )
  process.exit(2)
}

// ───────────────────────── Output, log file, report ─────────────────────────
const ROOT = process.cwd()
const startedAt = new Date()
const stamp = startedAt.toISOString().replace(/[:.]/g, '-')
const planName = path.basename(planPath).replace(/\.m?js$/, '')
const logDir = path.join(ROOT, '.phase-runner', 'logs')
const reportDir = path.join(ROOT, '.phase-runner', 'reports')
fs.mkdirSync(logDir, { recursive: true })
fs.mkdirSync(reportDir, { recursive: true })
const logFile = path.join(logDir, `${planName}-${stamp}${DRY ? '-dry' : ''}.log`)
const reportFile = path.join(reportDir, `${planName}-${stamp}${DRY ? '-dry' : ''}.json`)
const C = { g: '\x1b[32m', r: '\x1b[31m', y: '\x1b[33m', c: '\x1b[36m', d: '\x1b[2m', x: '\x1b[0m' }
const strip = (s) => String(s).replace(/\x1b\[[0-9;]*m/g, '')
function out(msg = '') {
  console.log(msg)
  fs.appendFileSync(logFile, strip(msg) + '\n')
}

const report = {
  plan: planName,
  mode: DRY ? 'dry-run' : NO_VERIFY ? 'no-verify' : 'full',
  startedAt: startedAt.toISOString(),
  status: 'running',
  startHead: null,
  endHead: null,
  failed: null,
  steps: [],
  vars: {},
  snapshots: [],
  git: '',
}
function writeReport(status) {
  report.status = status
  report.durationSeconds = Math.round((Date.now() - startedAt.getTime()) / 1000)
  report.vars = Object.fromEntries(vars)
  if (!DRY) report.git = sh('git log --oneline -n 8').out.trim()
  report.endHead = DRY ? null : sh('git rev-parse --short HEAD').out.trim()
  fs.writeFileSync(reportFile, JSON.stringify(report, null, 2))
  out(`${C.d}  report: ${path.relative(ROOT, reportFile)}${C.x}`)
}

// ───────────────────────── Helpers ─────────────────────────
class StopError extends Error {}
const stop = (m) => {
  throw new StopError(m)
}

/** Strip common indentation + leading/trailing blank lines from multi-line template literals. */
function dedent(s) {
  if (typeof s !== 'string' || !s.includes('\n')) return s
  const lines = s.replace(/\r\n/g, '\n').split('\n')
  while (lines.length && !lines[0].trim()) lines.shift()
  while (lines.length && !lines[lines.length - 1].trim()) lines.pop()
  const ind = Math.min(...lines.filter((l) => l.trim()).map((l) => l.match(/^ */)[0].length))
  return lines.map((l) => l.slice(Number.isFinite(ind) ? ind : 0)).join('\n')
}
const squash = (s) => s.replace(/\s+/g, ' ').trim()
const indentOf = (line) => line.match(/^[ \t]*/)[0]
const count = (hay, needle) => (needle ? hay.split(needle).length - 1 : 0)
const pad = (n) => String(n).padStart(2, '0')
const today = `${startedAt.getFullYear()}-${pad(startedAt.getMonth() + 1)}-${pad(startedAt.getDate())}`

const vars = new Map([['today', today]]) // {{today}}, {{hash.<id>}}, {{tests}}, {{testFiles}}, plan.vars, --set
function fill(v) {
  if (typeof v === 'string') {
    return v.replace(/\{\{([\w.-]+)\}\}/g, (m, k) => {
      if (vars.has(k)) return String(vars.get(k))
      if (DRY) return `<${k}>`
      return stop(`Unresolved placeholder ${m}`)
    })
  }
  if (Array.isArray(v)) return v.map(fill)
  if (v && typeof v === 'object' && !(v instanceof RegExp))
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fill(x)]))
  return v
}

// ───────────────────────── File layer (LF in memory, original EOL on disk, dry-run overlay) ─────────────────────────
const overlay = new Map() // dry-run only
const touched = new Map() // abs -> original raw string | null (created). Entries leave on commit.
const changedFiles = new Set() // relative paths changed since the last commit (for the format step)
const abs = (f) => path.resolve(ROOT, f)
const removed = new Map() // abs -> { data: Buffer, mode } of a file the `remove` step deleted (put back on a rollback)
const exists = (f) => (overlay.has(abs(f)) ? overlay.get(abs(f)) !== null : fs.existsSync(abs(f)))

function read(f) {
  const p = abs(f)
  if (overlay.has(p)) {
    const o = overlay.get(p)
    if (o === null) stop(`File not found: ${f}`)
    return o
  }
  if (!fs.existsSync(p)) stop(`File not found: ${f}`)
  const raw = fs.readFileSync(p, 'utf8')
  return { text: raw.replace(/\r\n/g, '\n'), eol: raw.includes('\r\n') ? '\r\n' : '\n' }
}
function write(f, text, eol = '\n') {
  const p = abs(f)
  changedFiles.add(f)
  if (DRY) {
    overlay.set(p, { text, eol })
    return
  }
  if (!touched.has(p)) touched.set(p, fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null)
  fs.mkdirSync(path.dirname(p), { recursive: true })
  fs.writeFileSync(p, text.replace(/\n/g, eol))
}
function rollback() {
  for (const [p, { data, mode }] of removed) {
    fs.mkdirSync(path.dirname(p), { recursive: true })
    fs.writeFileSync(p, data)
    fs.chmodSync(p, mode)
  }
  removed.clear()
  for (const [p, original] of touched) {
    if (original === null) {
      fs.rmSync(p, { force: true })
      try {
        fs.rmdirSync(path.dirname(p)) // only succeeds when the folder is now empty
      } catch {}
    } else fs.writeFileSync(p, original)
  }
  touched.clear()
}
function listFiles(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name)
    return e.isDirectory() ? listFiles(full) : [full]
  })
}
/** Remove folders that became empty, up to (not including) the repo root. */
function pruneEmptyDirs(dir) {
  while (dir.startsWith(ROOT + path.sep) && dir !== ROOT) {
    try {
      fs.rmdirSync(dir)
    } catch {
      return
    }
    dir = path.dirname(dir)
  }
}
function sh(cmd) {
  const r = spawnSync(cmd, {
    shell: true,
    cwd: ROOT,
    encoding: 'utf8',
    maxBuffer: 64 * 1024 * 1024,
  })
  return { code: r.status ?? 1, out: `${r.stdout ?? ''}${r.stderr ?? ''}` }
}
const tail = (s, n) => strip(s).trimEnd().split('\n').slice(-n).join('\n')
const q = (f) => `"${f}"`

// ───────────────────────── Text helpers ─────────────────────────
/** Index of the `}` closing the first `{` at or after `from`. Skips comments and string literals. */
function findBlockEnd(src, from) {
  let depth = 0
  for (let i = from; i < src.length; i++) {
    const ch = src[i]
    const nx = src[i + 1]
    if (ch === '/' && nx === '/') {
      i = src.indexOf('\n', i)
      if (i < 0) break
      continue
    }
    if (ch === '/' && nx === '*') {
      i = src.indexOf('*/', i + 2)
      if (i < 0) break
      i++
      continue
    }
    if (ch === '`') {
      i++
      while (i < src.length && src[i] !== '`') {
        if (src[i] === '\\') i++
        i++
      }
      continue
    }
    if (ch === "'" || ch === '"') {
      // A quote cannot span lines, so a stray apostrophe in JSX text only hides the rest of its own line.
      i++
      while (i < src.length && src[i] !== ch && src[i] !== '\n') {
        if (src[i] === '\\') i++
        i++
      }
      continue
    }
    if (ch === '{') depth++
    else if (ch === '}') {
      depth--
      if (depth === 0) return i
    }
  }
  return -1
}

/** Lower-case, with every kind of odd or invisible space (non-breaking, zero-width, BOM) folded to one space. */
const fold = (s) =>
  s
    .replace(/[\u00a0\u1680\u2000-\u200b\u202f\u205f\u3000\ufeff]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase()
/** Non-ASCII characters written out as \uXXXX, so an invisible character shows up in an error message. */
const spellOut = (s) =>
  `"${s.replace(/[^\x20-\x7e]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`).replace(/"/g, '\\"')}"`

/** The text of a markdown heading line without its leading hashes, folded; null when the line is not a heading. */
const headingText = (line) => {
  const m = line.match(/^\s*#{1,6}\s+(.*)$/)
  return m ? fold(m[1]) : null
}
/** Line indexes that contain the needle. Tried in order, stopping at the first that finds anything:
 *  exact text; text with odd or doubled spaces and different case ignored; and, when the needle is itself a
 *  markdown heading, any heading with the same words at ANY depth ('### Phase 7' finds '## Phase 7 — x'). */
function locate(lines, needle) {
  const exact = lines.map((l, i) => (l.includes(needle) ? i : -1)).filter((i) => i >= 0)
  if (exact.length) return { hits: exact, how: 'exact' }
  const f = fold(needle)
  if (!f) return { hits: [], how: 'exact' }
  const folded = lines.map((l, i) => (fold(l).includes(f) ? i : -1)).filter((i) => i >= 0)
  if (folded.length) return { hits: folded, how: 'folded' }
  const wanted = headingText(needle)
  if (wanted) {
    const word = /[a-z0-9]/
    const headings = lines
      .map((l, i) => {
        const h = headingText(l)
        return h !== null && h.startsWith(wanted) && !word.test(h[wanted.length] ?? '') ? i : -1
      })
      .filter((i) => i >= 0)
    if (headings.length) return { hits: headings, how: 'heading' }
  }
  return { hits: [], how: 'folded' }
}
/** True when `needle` is in `text`, using the same tolerant matching as the line anchors. */
const hasText = (text, needle) =>
  text.includes(needle) ||
  (!needle.includes('\n') && locate(text.split('\n'), needle).hits.length > 0)
/** Re-levels the markdown headings of `entry` so its first heading has `level` hashes; the others move with it. */
function shiftHeadings(entry, level) {
  const lines = entry.split('\n')
  const first = lines.map((l) => l.match(/^(#{1,6})\s/)).find(Boolean)
  if (!first) return entry
  const delta = level - first[1].length
  return lines
    .map((l) => {
      const m = l.match(/^(#{1,6})(\s.*)$/)
      return m ? `${'#'.repeat(Math.min(6, Math.max(1, m[1].length + delta)))}${m[2]}` : l
    })
    .join('\n')
}
/** A hint listing the lines that contain the needle's longest word, with odd characters spelled out. */
function nearLines(lines, needle) {
  const word = (fold(needle).match(/[a-z0-9]{3,}/g) ?? []).sort((a, b) => b.length - a.length)[0]
  if (!word) return ''
  const shown = lines
    .map((l, i) => ({ l, i }))
    .filter((x) => fold(x.l).includes(word))
    .slice(0, 6)
    .map((x) => `\n      line ${x.i + 1}: ${spellOut(x.l.slice(0, 120))}`)
  return shown.length
    ? `\n   Closest lines containing "${word}":${shown.join('')}`
    : `\n   No line contains "${word}" at all.`
}
function uniqueLine(lines, needle, what) {
  const { hits } = locate(lines, needle)
  if (hits.length === 0) stop(`${what}: no line contains «${needle}»${nearLines(lines, needle)}`)
  if (hits.length > 1)
    stop(
      `${what}: «${needle}» matches ${hits.length} lines (lines ${hits.map((i) => i + 1).join(', ')}) — make the anchor more specific`,
    )
  return hits[0]
}
const reindent = (text, indent) =>
  text
    .split('\n')
    .map((l) => (l.trim() ? indent + l : ''))
    .join('\n')
/** Line indexes where the needle lines match the file lines ignoring indentation. */
function looseLocate(lines, needleLines) {
  const hits = []
  for (let i = 0; i + needleLines.length <= lines.length; i++) {
    if (needleLines.every((n, j) => lines[i + j].trim() === n.trim())) hits.push(i)
  }
  return hits
}
/** True when `needle` occurs in `hay` as a whole token sequence (not as part of a longer word). */
function containsBounded(hay, needle) {
  if (!needle) return true
  const word = /[A-Za-z0-9_$]/
  for (let at = hay.indexOf(needle); at >= 0; at = hay.indexOf(needle, at + 1)) {
    const before = hay[at - 1]
    const after = hay[at + needle.length]
    if (word.test(needle[0]) && before && word.test(before)) continue
    if (word.test(needle[needle.length - 1]) && after && word.test(after)) continue
    return true
  }
  return false
}
function alreadyThere(text, s) {
  if (s.skipIfContains) return text.includes(s.skipIfContains)
  // Whitespace-insensitive, so it still matches after prettier re-wraps the code.
  return containsBounded(squash(text), squash(s.text))
}
function insertRelative(s, offset) {
  const f = read(s.file)
  if (alreadyThere(f.text, s)) return 'SKIP already present'
  const lines = f.text.split('\n')
  if (s.optional && locate(lines, s.anchor).hits.length === 0)
    return 'SKIP anchor not found (optional)'
  const i = uniqueLine(lines, s.anchor, `${s.file} anchor`)
  const body = reindent(s.text, indentOf(lines[i]) + (s.extraIndent ?? ''))
  lines.splice(i + offset, 0, ...body.split('\n'))
  write(s.file, lines.join('\n'), f.eol)
  return offset ? 'inserted after anchor' : 'inserted before anchor'
}

// ───────────────────────── Step handlers ─────────────────────────
// Each returns a short status string; "SKIP …" means nothing needed doing.
const handlers = {
  /** Precondition (your "STEP 0"): {file, exists?, contains?, notContains?, live?} — failing STOPs the run. */
  expect(s) {
    // live: true = checked only in a real run, because it depends on a command a dry run does not execute.
    if (s.live && (DRY || NO_VERIFY)) return 'SKIP checked in a real run (depends on a command)'
    if (s.exists !== undefined && exists(s.file) !== s.exists)
      stop(`Expected ${s.file} ${s.exists ? 'to exist' : 'not to exist'}`)
    if (s.contains || s.notContains) {
      const { text } = read(s.file)
      for (const c of [].concat(s.contains ?? []))
        if (!hasText(text, c)) stop(`${s.file} is missing expected text: ${c}`)
      for (const c of [].concat(s.notContains ?? []))
        if (text.includes(c)) stop(`${s.file} unexpectedly contains: ${c}`)
    }
    return 'ok'
  },

  /** Print a message. */
  note(s) {
    return s.text
  },

  /** Copy code into the report so the assistant can read it without you pasting files.
   *  {file, pattern?: string|RegExp, context?: 6, maxLines?: 80} */
  snapshot(s) {
    const { text } = read(s.file)
    const lines = text.split('\n')
    const max = s.maxLines ?? 80
    let picked
    if (s.pattern) {
      const ctx = s.context ?? 6
      const keep = new Set()
      lines.forEach((l, i) => {
        const hit = s.pattern instanceof RegExp ? s.pattern.test(l) : l.includes(s.pattern)
        if (hit)
          for (let k = Math.max(0, i - ctx); k <= Math.min(lines.length - 1, i + ctx); k++)
            keep.add(k)
      })
      picked = [...keep].sort((a, b) => a - b).map((i) => `${i + 1}: ${lines[i]}`)
    } else picked = lines.slice(0, max).map((l, i) => `${i + 1}: ${l}`)
    picked = picked.slice(0, Math.max(max, 200))
    report.snapshots.push({
      file: s.file,
      pattern: s.pattern ? String(s.pattern) : null,
      text: picked.join('\n'),
    })
    return `captured ${picked.length} line(s) of ${s.file}`
  },

  /** {file, content, overwrite?} */
  create(s) {
    const content = s.content.replace(/\r\n/g, '\n').replace(/\n*$/, '\n')
    if (exists(s.file)) {
      const cur = read(s.file)
      if (cur.text === content) return 'SKIP identical file exists'
      if (!s.overwrite)
        stop(`${s.file} already exists with different content (set overwrite: true to replace)`)
      write(s.file, content, cur.eol)
      return 'overwritten'
    }
    write(s.file, content, s.eol ?? '\n')
    return 'created'
  },

  /** {file, find, with, all?, optional?} — exact text. A multi-line `find` also matches when only the
   *  indentation differs. `with: ''` deletes. */
  replace(s) {
    const f = read(s.file)
    const lines = f.text.split('\n')
    const withLines = s.with.split('\n')
    if (s.with.trim() && f.text.includes(s.with)) return 'SKIP replacement already present'
    const n = count(f.text, s.find)
    if (n === 0) {
      if (s.find.includes('\n')) {
        const needle = s.find.split('\n')
        const hits = looseLocate(lines, needle)
        if (hits.length === 1) {
          const at = hits[0]
          const body = s.with === '' ? [] : reindent(s.with, indentOf(lines[at])).split('\n')
          lines.splice(at, needle.length, ...body)
          write(s.file, lines.join('\n'), f.eol)
          return 'replaced 1× (matched ignoring indentation)'
        }
        if (hits.length > 1)
          stop(
            `${s.file}: multi-line text matches ${hits.length} places — make it more specific:\n${s.find}`,
          )
        if (s.with.trim() && looseLocate(lines, withLines).length)
          return 'SKIP replacement already present'
      }
      if (s.with === '') return 'SKIP already removed'
      if (s.optional) return 'SKIP text not found (optional)'
      stop(`${s.file}: text to replace not found:\n${s.find}`)
    }
    if (n > 1 && !s.all)
      stop(
        `${s.file}: text to replace matches ${n} times (set all:true or make it more specific):\n${s.find}`,
      )
    write(s.file, f.text.split(s.find).join(s.with), f.eol)
    return `replaced ${n}×`
  },

  /** {file, pattern: RegExp|string, flags?, with, optional?} — regex replace ($1 allowed in `with`). */
  replaceRegex(s) {
    const f = read(s.file)
    const re = s.pattern instanceof RegExp ? s.pattern : new RegExp(s.pattern, s.flags ?? 'm')
    if (!new RegExp(re.source, re.flags.replace('g', '')).test(f.text)) {
      if (s.optional) return 'SKIP pattern not found (optional)'
      stop(`${s.file}: pattern not found: ${re}`)
    }
    const next = f.text.replace(re, s.with)
    if (next === f.text) return 'SKIP already up to date'
    write(s.file, next, f.eol)
    return 'replaced via regex'
  },

  /** {file, anchor, text, skipIfContains?, optional?} — insert after the single line containing `anchor`. */
  insertAfter(s) {
    return insertRelative(s, 1)
  },
  insertBefore(s) {
    return insertRelative(s, 0)
  },

  /** Insert at the END of a `{ … }` block, e.g. tests into describe('x', …). {file, block, text, skipIfContains?} */
  insertInBlock(s) {
    const f = read(s.file)
    if (alreadyThere(f.text, s)) return 'SKIP already present'
    const lines = f.text.split('\n')
    if (s.optional && !lines.some((l) => l.includes(s.block)))
      return 'SKIP block not found (optional)'
    const li = uniqueLine(lines, s.block, `${s.file} block`)
    const lineStart = lines.slice(0, li).join('\n').length + (li ? 1 : 0)
    const close = f.text.indexOf('{', lineStart) < 0 ? -1 : findBlockEnd(f.text, lineStart)
    if (close < 0) stop(`${s.file}: could not find the end of block «${s.block}»`)
    const closeLineStart = f.text.lastIndexOf('\n', close) + 1
    const before = f.text.slice(0, closeLineStart)
    const prevLine = before.trimEnd().split('\n').pop()
    const sep = prevLine.trimEnd().endsWith('{') ? '' : '\n'
    const body = reindent(s.text, indentOf(lines[li]) + '  ')
    write(s.file, `${before}${sep}${body}\n${f.text.slice(closeLineStart)}`, f.eol)
    return 'inserted into block'
  },

  /** Append to the end of a file. {file, text, skipIfContains?} */
  append(s) {
    const f = read(s.file)
    if (alreadyThere(f.text, s)) return 'SKIP already present'
    write(s.file, `${f.text.replace(/\n*$/, '\n')}${s.text}\n`, f.eol)
    return 'appended'
  },

  /** Move one line next to another. {file, line, after | before} */
  moveLine(s) {
    const f = read(s.file)
    const lines = f.text.split('\n')
    const from = uniqueLine(lines, s.line, `${s.file} line to move`)
    const moving = lines[from]
    const rest = lines.filter((_, i) => i !== from)
    const ai = uniqueLine(rest, s.after ?? s.before, `${s.file} move target`)
    rest.splice(s.after ? ai + 1 : ai, 0, moving)
    if (rest.join('\n') === f.text) return 'SKIP already in place'
    write(s.file, rest.join('\n'), f.eol)
    return 'moved'
  },

  /** Delete the single line containing `line`. SKIP when none contains it. {file, line} */
  removeLine(s) {
    const f = read(s.file)
    const lines = f.text.split('\n')
    if (!lines.some((l) => l.includes(s.line))) return 'SKIP line not present'
    const at = uniqueLine(lines, s.line, `${s.file} line to remove`)
    lines.splice(at, 1)
    write(s.file, lines.join('\n'), f.eol)
    return 'removed'
  },

  /** {file, from, names?: [], default?: 'X', typeOnly?: true} — merges into a matching import or adds one.
   *  A `import type {}` is only merged with typeOnly:true; a value import only with typeOnly unset. */
  addImport(s) {
    const f = read(s.file)
    const names = s.names ?? []
    const esc = s.from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const re = new RegExp(
      `^import\\s+(type\\s+)?(?:([\\w$]+)\\s*,?\\s*)?(?:\\{([^}]*)\\})?\\s*from\\s*['"]${esc}['"];?[ \\t]*$`,
      'gm',
    )
    const plain = (n) => n.replace(/^type\s+/, '')
    const m = [...f.text.matchAll(re)].find((x) => Boolean(x[1]) === Boolean(s.typeOnly))
    if (m) {
      const have = (m[3] ?? '')
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean)
      const missing = names.filter((n) => !have.some((h) => plain(h) === plain(n)))
      const needDefault = s.default && m[2] !== s.default
      if (!missing.length && !needDefault) return 'SKIP import already present'
      if (needDefault && m[2]) stop(`${s.file}: ${s.from} already has a different default import`)
      const all = [...have, ...missing]
      const semi = m[0].trim().endsWith(';') ? ';' : ''
      const def = needDefault ? s.default : m[2]
      const line = `import ${m[1] ?? ''}${def ? def + (all.length ? ', ' : '') : ''}${all.length ? `{ ${all.join(', ')} }` : ''} from '${s.from}'${semi}`
      write(s.file, f.text.replace(m[0], line), f.eol)
      return 'merged into existing import'
    }
    const semi = /;\s*$/m.test(f.text.split('\n').find((l) => l.startsWith('import ')) ?? '')
      ? ';'
      : ''
    const line = `import ${s.typeOnly ? 'type ' : ''}${s.default ?? ''}${s.default && names.length ? ', ' : ''}${names.length ? `{ ${names.join(', ')} }` : ''} from '${s.from}'${semi}`
    const lines = f.text.split('\n')
    let last = -1
    lines.forEach((l, i) => {
      if (/^import\s/.test(l) || /^\}\s*from\s/.test(l)) last = i
    })
    lines.splice(last + 1, 0, line)
    write(s.file, lines.join('\n'), f.eol)
    return 'import added'
  },

  /** Run prettier (or plan.formatCommand) on files changed since the last commit. */
  format(s, plan) {
    const files = [...changedFiles].filter((f) => exists(f) && /\.(tsx?|jsx?|json|css|md)$/.test(f))
    if (!files.length) return 'SKIP nothing to format'
    if (DRY) return `would format ${files.length} file(s)`
    if (NO_VERIFY) return 'SKIP --no-verify'
    const r = sh(`${plan.formatCommand ?? 'npx prettier --write'} ${files.map(q).join(' ')}`)
    if (r.code) stop(`Format failed:\n${tail(r.out, 30)}`)
    return `formatted ${files.length} file(s)`
  },

  /** Delete files, or folders with everything in them. {files: [path, …]}. A path that is not there is skipped.
   *  A rollback puts every deleted file back (bytes, so images survive). */
  remove(s) {
    let gone = 0
    let missing = 0
    for (const f of [].concat(s.files)) {
      if (!exists(f)) {
        missing++
        continue
      }
      const p = abs(f)
      const isDir = fs.existsSync(p) && fs.statSync(p).isDirectory()
      const targets = isDir ? listFiles(p).map((x) => path.relative(ROOT, x).replace(/\\/g, '/')) : [f]
      for (const t of targets) {
        if (DRY) overlay.set(abs(t), null)
        else {
          if (!removed.has(abs(t)) && !touched.has(abs(t))) removed.set(abs(t), { data: fs.readFileSync(abs(t)), mode: fs.statSync(abs(t)).mode })
          fs.rmSync(abs(t), { force: true })
          pruneEmptyDirs(path.dirname(abs(t)))
        }
        changedFiles.add(t)
        gone++
      }
    }
    if (!gone) return `SKIP nothing to remove (${missing} path(s) not there)`
    return `removed ${gone} file(s)${missing ? `, ${missing} path(s) were not there` : ''}`
  },

  /** Run one command. {cmd, tail?: 6, failOn?: RegExp, capture?: {name, regex} | [{name, regex}], optional?,
   *  expectFail?: the command must FAIL (a new test must be red before its code exists),
   *  touches?: [file, …] the command edits, e.g. package.json for `npm install`, restored on a rollback} */
  run(s) {
    if (DRY) return 'dry-run: not executed'
    if (NO_VERIFY) return 'SKIP --no-verify'
    for (const f of s.touches ?? []) {
      if (!fs.existsSync(abs(f))) continue
      if (!touched.has(abs(f))) touched.set(abs(f), fs.readFileSync(abs(f), 'utf8'))
      changedFiles.add(f)
    }
    const r = sh(s.cmd)
    if (s.expectFail) {
      if (r.code === 0) stop(`Expected this to FAIL (the test must be red first), but it passed: ${s.cmd}`)
      return `failed as expected (exit ${r.code})\n${C.d}${tail(r.out, s.tail ?? 6).replace(/^/gm, '      ')}${C.x}`
    }
    if (r.code) {
      if (s.optional) return `exit ${r.code} (optional)`
      stop(`Command failed (exit ${r.code}): ${s.cmd}\n${tail(r.out, 40)}`)
    }
    const text = strip(r.out)
    if (s.failOn && s.failOn.test(text))
      stop(`Output of "${s.cmd}" matched ${s.failOn}:\n${tail(r.out, 40)}`)
    for (const c of [].concat(s.capture ?? [])) {
      const m = text.match(c.regex)
      if (m) vars.set(c.name, m[1] ?? m[0])
      else out(`${C.y}    (could not capture "${c.name}")${C.x}`)
    }
    return `ok\n${C.d}${tail(r.out, s.tail ?? 6).replace(/^/gm, '      ')}${C.x}`
  },

  /** Run the plan's checks (default: jest, eslint, prettier, tsc --noEmit) and capture {{tests}} / {{testFiles}}.
   *  Fails on a non-zero exit or on any "Unhandled Rejection/Error" in the output.
   *  Override with plan.verify = ['cmd', …] or {commands: ['cmd', …]} on the step. */
  verify(s, plan) {
    if (DRY) return 'dry-run: not executed'
    if (NO_VERIFY) return 'SKIP --no-verify'
    // Default = scoped: only the files changed since the last commit, plus a full tsc (types cross files).
    // --full, plan.verify or step.commands bring back whole-project checks.
    const scoped = !FULL && !s.commands && !plan.verify
    const changed = [...changedFiles].filter((f) => exists(f))
    const code = changed.filter((f) => /\.(tsx?|jsx?)$/.test(f))
    const fmt = changed.filter((f) => /\.(tsx?|jsx?|json|css|md)$/.test(f))
    const list = (a) => a.map(q).join(' ')
    const cmds = scoped
      ? [
          ...(code.length
            ? [`npx jest --passWithNoTests --maxWorkers=2 --findRelatedTests ${list(code)}`]
            : []),
          ...(code.length ? [`npx eslint ${list(code)}`] : []),
          ...(fmt.length ? [`npx prettier --check ${list(fmt)}`] : []),
          'npx tsc --noEmit',
        ]
      : (s.commands ??
        plan.verify ?? [
          'npm test -- --maxWorkers=2',
          'npm run lint',
          'npm run format:check',
          'npm run typecheck',
        ])
    if (scoped) out(`${C.d}      scoped to ${changed.length} changed file(s); --full runs everything${C.x}`)
    for (const cmd of cmds) {
      const r = sh(cmd)
      const text = strip(r.out)
      if (r.code) stop(`Check failed (exit ${r.code}): ${cmd}\n${tail(r.out, 60)}`)
      const unhandled = text.match(
        /^.*(?:Cannot log after tests are done|Jest did not exit one second after|Unhandled (?:Rejection|Errors?)).*$/im,
      )
      if (unhandled)
        stop(
          `"${cmd}" reported an unhandled error (matched: ${unhandled[0].trim()}):\n${tail(r.out, 60)}`,
        )
      // A scoped run counts only some tests, so it must not overwrite the project totals in PROGRESS.md.
      if (scoped) continue
      const files = text.match(/Test Suites:\s+(?:\d+ failed, )?(?:\d+ skipped, )?(\d+) passed/)
      const tests = text.match(/Tests:\s+(?:\d+ failed, )?(?:\d+ skipped, )?(\d+) passed/)
      if (files) vars.set('testFiles', files[1])
      if (tests) vars.set('tests', tests[1])
    }
    return scoped
      ? `ok  scoped (${code.length} code file(s), ${fmt.length} formatted file(s)) + full tsc`
      : `ok  ${vars.get('testFiles') ?? '?'} files / ${vars.get('tests') ?? '?'} tests`
  },
  /** Update docs/PROGRESS.md: today's date, test counts, and insert a new entry once.
   *  {file, entry, before: 'anchor' | ['anchor', …]}  — `entry` is markdown whose first line identifies it;
   *  `before` is the line (or a list of alternatives, tried in order) the entry is inserted above.
   *  When none of them exist the entry is appended at the end of the file (set `orAppend: false` to stop instead). */
  progress(s) {
    const f = read(s.file)
    let t = f.text
    t = t.replace(/^(\s*(?:[-*]\s+)?Last updated:\s*).*$/m, `$1${vars.get('today')}`)
    if (vars.has('tests'))
      t = t.replace(/^(\s*(?:[-*]\s+)?Total tests passing:\s*).*$/m, `$1${vars.get('tests')}`)
    if (vars.has('testFiles'))
      t = t.replace(/^(\s*(?:[-*]\s+)?Test files:\s*).*$/m, `$1${vars.get('testFiles')}`)
    let note = ''
    if (s.entry) {
      const marker = s.entry.split('\n')[0].trim()
      const markerText = headingText(marker)
      const already =
        t.includes(marker) ||
        (markerText !== null && t.split('\n').some((l) => headingText(l) === markerText))
      if (!already) {
        const lines = t.split('\n')
        const anchors = [].concat(s.before ?? [])
        let at = -1
        for (const a of anchors) {
          const { hits } = locate(lines, a)
          if (hits.length > 1)
            stop(
              `${s.file}: «${a}» matches ${hits.length} lines (lines ${hits.map((i) => i + 1).join(', ')}) — make the anchor more specific`,
            )
          if (hits.length === 1) {
            at = hits[0]
            break
          }
        }
        if (at >= 0) {
          // The entry's headings sit one level below the heading it is inserted above, as its neighbours do.
          const anchorLevel = lines[at].match(/^\s*(#{1,6})\s/)
          const entry = anchorLevel ? shiftHeadings(s.entry, anchorLevel[1].length + 1) : s.entry
          lines.splice(at, 0, ...entry.split('\n'), '')
          t = lines.join('\n')
          note = anchorLevel
            ? ` (entry added at heading depth ${anchorLevel[1].length + 1})`
            : ' (entry added)'
        } else if (s.orAppend === false) {
          stop(
            `${s.file} entry anchor: none of ${anchors.map((a) => `«${a}»`).join(', ')} found${nearLines(lines, anchors[0] ?? '')}`,
          )
        } else {
          t = `${t.replace(/\n*$/, '\n')}\n${s.entry}\n`
          note = ` (entry APPENDED at the end of the file: no anchor found${nearLines(lines, anchors[0] ?? '').replace(/\n/g, ' ')})`
        }
      }
    }
    if (t === f.text) return 'SKIP already up to date'
    write(s.file, t, f.eol)
    return `updated${note}`
  },

  /** Stage ONLY the listed files and commit. {id, files: [], message} */
  commit(s, plan) {
    const allowed = plan.commitTypes ?? ['feat', 'fix', 'refactor', 'test']
    const mm = s.message.match(/^(\w+)(\([^)]+\))?!?: .+/)
    if (!mm || !allowed.includes(mm[1]))
      stop(`Commit message must start with one of ${allowed.join('/')}: «${s.message}»`)
    if (DRY) {
      vars.set(`hash.${s.id}`, `<hash.${s.id}>`)
      return `would commit ${s.files.length} file(s): ${s.message}`
    }
    // A listed path counts when it is on disk or still in the index (a deleted file); one that never existed is skipped.
    const known = sh('git ls-files').out.split('\n').map((x) => x.trim().replace(/\\/g, '/'))
    const files = s.files.filter((f) => {
      const g = f.replace(/\\/g, '/').replace(/\/$/, '')
      return exists(f) || known.some((k) => k === g || k.startsWith(g + '/'))
    })
    if (!files.length) stop(`Nothing to commit for «${s.message}»: none of its files exist`)
    const add = sh(`git add -A -- ${files.map(q).join(' ')}`)
    if (add.code) stop(`git add failed:\n${add.out}`)
    const staged = sh('git diff --cached --name-only')
      .out.split('\n')
      .map((x) => x.trim())
      .filter(Boolean)
    const want = files.map((f) => f.replace(/\\/g, '/').replace(/\/$/, ''))
    const extra = staged.filter((f) => !want.some((w) => f === w || f.startsWith(w + '/')))
    // On any refusal, unstage what this step added so a rollback leaves git exactly as it found it.
    const unstage = () => sh(`git reset -q -- ${files.map(q).join(' ')}`)
    if (extra.length) {
      unstage()
      stop(`Refusing to commit: other files are staged: ${extra.join(', ')}`)
    }
    if (!staged.length) {
      const hit = sh('git log --format=%h%x09%s -n 100')
        .out.split('\n')
        .find((l) => l.split('\t')[1] === s.message)
      if (hit) {
        vars.set(`hash.${s.id}`, hit.split('\t')[0])
        return `SKIP already committed (${hit.split('\t')[0]})`
      }
      stop(`Nothing to commit for «${s.message}» and no matching commit found`)
    }
    const c = sh(`git commit -m ${JSON.stringify(s.message)}`)
    if (c.code) {
      unstage()
      stop(`git commit failed:\n${tail(c.out, 30)}`)
    }
    const hash = sh('git rev-parse --short HEAD').out.trim()
    vars.set(`hash.${s.id}`, hash)
    // Only the committed files stop being rollback candidates; other pending edits stay protected.
    const norm = (x) => x.replace(/\\/g, '/').replace(/\/$/, '')
    const within = (rel) => files.some((f) => norm(f) === rel || rel.startsWith(norm(f) + '/'))
    for (const m of [touched, removed])
      for (const p of [...m.keys()]) if (within(norm(path.relative(ROOT, p)))) m.delete(p)
    for (const c of [...changedFiles]) if (within(norm(c))) changedFiles.delete(c)
    return `committed ${hash}`
  },
}

// ───────────────────────── Main ─────────────────────────
const TEXT_FIELDS = [
  'find',
  'with',
  'text',
  'content',
  'anchor',
  'line',
  'after',
  'before',
  'block',
  'skipIfContains',
  'entry',
]

async function main() {
  const plan = (await import(pathToFileURL(path.resolve(planPath)).href)).default
  if (!plan?.steps?.length) stop('Plan must export default { name, steps: [...] }')
  for (const [k, v] of Object.entries(plan.vars ?? {})) vars.set(k, String(v))
  for (const kv of SETS) {
    const i = kv.indexOf('=')
    if (i > 0) vars.set(kv.slice(0, i), kv.slice(i + 1))
  }
  out(
    `${C.c}▶ ${plan.name ?? planPath}${C.x}  ${DRY ? '(DRY RUN)' : ''}${NO_VERIFY ? '(no-verify)' : ''}`,
  )
  out(`${C.d}  phase-runner v2.3 (mobile)  log: ${path.relative(ROOT, logFile)}${C.x}`)
  if (!fs.existsSync(path.join(ROOT, '.git'))) stop('Run from the repo root (no .git here).')
  if (!ALLOW_DIRTY && !DRY) {
    const dirty = sh('git status --porcelain')
      .out.split('\n')
      .filter((l) => l.trim() && !l.slice(3).startsWith('.phase-runner/'))
    if (dirty.length)
      stop(`Working tree is not clean (use --allow-dirty to override):\n${dirty.join('\n')}`)
  }
  report.startHead = DRY ? null : sh('git rev-parse --short HEAD').out.trim()
  if (report.startHead) out(`${C.d}  starting at HEAD ${report.startHead}${C.x}`)

  let n = 0
  for (const raw of plan.steps) {
    n++
    const label = raw.title ?? `${raw.type} ${raw.file ?? raw.cmd ?? ''}`.trim()
    if (n < FROM) {
      out(`${C.d}${String(n).padStart(2)}. ${label}  (skipped: --from)${C.x}`)
      report.steps.push({ n, label, status: 'skipped', detail: '--from' })
      continue
    }
    try {
      const step = fill(raw)
      for (const k of TEXT_FIELDS)
        if (k in step) step[k] = Array.isArray(step[k]) ? step[k].map(dedent) : dedent(step[k])
      const h = handlers[step.type]
      if (!h) stop(`Step ${n}: unknown type «${step.type}»`)
      const res = h(step, plan)
      const skipped = res.startsWith('SKIP')
      out(
        `${skipped ? C.y : C.g}${String(n).padStart(2)}. ${skipped ? '↷' : '✔'}${C.x} ${label}  ${C.d}${res}${C.x}`,
      )
      report.steps.push({ n, label, status: skipped ? 'skipped' : 'ok', detail: strip(res) })
    } catch (e) {
      if (!(e instanceof StopError)) throw e
      out(`${C.r}${String(n).padStart(2)}. ✘ ${label}${C.x}`)
      out(`${C.r}   STOP: ${e.message}${C.x}`)
      report.steps.push({ n, label, status: 'failed', detail: e.message })
      report.failed = { step: n, label, message: e.message }
      if (!DRY && !KEEP && (touched.size || removed.size)) {
        rollback()
        out(`${C.y}   Rolled back uncommitted file changes. (Commits already made are kept.)${C.x}`)
      }
      process.exitCode = 1
      writeReport('failed')
      return
    }
  }
  out('')
  out(`${C.g}✔ Plan complete${C.x}${DRY ? ' (dry run — nothing was written)' : ''}`)
  if (!DRY) for (const [k, v] of vars) out(`  ${k}: ${v}`)
  if (!DRY) out(`  ${sh('git log --oneline -n 5').out.trim().replace(/\n/g, '\n  ')}`)
  writeReport(DRY ? 'dry-run-ok' : 'ok')
}

main().catch((e) => {
  out(`${C.r}${e instanceof StopError ? 'STOP: ' + e.message : e.stack}${C.x}`)
  report.failed = {
    step: null,
    label: 'runner',
    message: e instanceof StopError ? e.message : String(e.stack),
  }
  if (!DRY && !KEEP && (touched.size || removed.size)) rollback()
  try {
    writeReport('failed')
  } catch {}
  process.exit(1)
})
