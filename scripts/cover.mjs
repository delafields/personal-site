#!/usr/bin/env node
// Thumbnail (cover) art for new code builds. See CLAUDE.md.
//
//   node --env-file=.env scripts/cover.mjs generate <slug> "<what the project is>" [options]
//   node scripts/cover.mjs pick <slug> <option number>
//
// "generate" makes one option for each style image in scripts/cover-styles/.
// Styles are never mixed: each request gets exactly one style image.
//
// Needs Node 20+ and OPENROUTER_API_KEY in the environment. No dependencies.

import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { createInterface } from 'node:readline/promises'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const stylesDir = path.join(root, 'scripts', 'cover-styles')
const optionsDir = path.join(root, 'scripts', 'cover-options')
const coversDir = path.join(root, 'public', 'covers')

const DEFAULT_MODEL = 'google/gemini-2.5-flash-image' // Nano Banana
const imageTypes = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' }
const extensions = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }

function fail(message) {
  console.error(message)
  process.exit(1)
}

function parseArgs(argv) {
  const positional = []
  const flags = {}
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--dry-run') flags.dryRun = true
    else if (arg.startsWith('--')) flags[arg.slice(2)] = argv[++i]
    else positional.push(arg)
  }
  return { positional, flags }
}

function checkSlug(slug) {
  if (!slug || !/^[a-z0-9][a-z0-9-]*$/.test(slug)) {
    fail('The slug must use only lowercase letters, numbers, and hyphens.')
  }
}

function listStyles() {
  if (!fs.existsSync(stylesDir)) return []
  return fs.readdirSync(stylesDir).filter((f) => imageTypes[path.extname(f).toLowerCase()]).sort()
}

function toDataUrl(file) {
  const type = imageTypes[path.extname(file).toLowerCase()]
  const data = fs.readFileSync(path.join(stylesDir, file)).toString('base64')
  return `data:${type};base64,${data}`
}

function buildPrompt(description) {
  return [
    `Thumbnail illustration for a small app. The app: ${description}`,
    'Show one clear scene or object that tells what the app does.',
    'Match the visual style of the reference image: the line work, the color palette, the texture, and the print feel.',
    'Do not copy the subject of the reference image.',
    'One single image, not a sheet of panels.',
    'No text, no letters, no logos, no user interface.',
  ].join(' ')
}

async function generate(slug, description, flags) {
  checkSlug(slug)
  if (!description) fail('Give a description: generate <slug> "<what the project is>"')

  const perStyle = Number(flags['per-style'] || 1)
  const aspect = flags.aspect || '4:3'
  const model = flags.model || process.env.COVER_MODEL || DEFAULT_MODEL
  const available = listStyles()
  const named = flags.styles ? flags.styles.split(',').map((f) => f.trim()) : null

  if (named) {
    const missing = named.filter((f) => !available.includes(f))
    if (missing.length) fail(`Not in ${path.relative(root, stylesDir)}: ${missing.join(', ')}`)
  }
  const styles = named || available
  if (!styles.length) fail(`Put one style image or more in ${path.relative(root, stylesDir)} first.`)

  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey && !flags.dryRun) fail('Set OPENROUTER_API_KEY in the environment first.')

  const jobs = []
  for (const style of styles) for (let i = 0; i < perStyle; i++) jobs.push(style)

  const outDir = path.join(optionsDir, slug)
  const prompt = buildPrompt(description)
  const start = fs.existsSync(outDir)
    ? fs.readdirSync(outDir).reduce((max, f) => Math.max(max, parseInt(f, 10) || 0), 0)
    : 0

  for (let i = 0; i < jobs.length; i++) {
    const number = start + i + 1
    const style = jobs[i]
    const styleName = path.parse(style).name

    if (flags.dryRun) {
      console.log(`Option ${number}: style=${styleName} model=${model} aspect=${aspect}`)
      continue
    }

    const response = await fetch('https://openrouter.ai/api/v1/images', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        prompt,
        n: 1,
        aspect_ratio: aspect,
        response_format: 'b64_json',
        input_references: [{ type: 'image_url', image_url: { url: toDataUrl(style) } }],
      }),
    })
    if (!response.ok) fail(`OpenRouter error ${response.status}: ${await response.text()}`)

    const result = await response.json()
    const image = result.data && result.data[0]
    if (!image) fail(`No image in the response: ${JSON.stringify(result).slice(0, 500)}`)

    let bytes
    if (image.b64_json) bytes = Buffer.from(image.b64_json, 'base64')
    else if (image.url) bytes = Buffer.from(await (await fetch(image.url)).arrayBuffer())
    else fail('The response has no image data.')

    fs.mkdirSync(outDir, { recursive: true })
    const file = path.join(outDir, `${number}-${styleName}${extensions[image.media_type] || '.png'}`)
    fs.writeFileSync(file, bytes)
    const cost = result.usage && result.usage.cost != null ? ` ($${result.usage.cost})` : ''
    console.log(`Option ${number}: ${path.relative(root, file)}${cost}`)
  }

  if (flags.dryRun) console.log(`prompt: ${prompt}`)
  else {
    console.log(`\nSelect one: node scripts/cover.mjs pick ${slug} <option number>`)
    if (process.platform === 'darwin') spawnSync('open', [outDir])

    // Ask only in a real Terminal, so that the script does not wait when a tool runs it.
    if (process.stdin.isTTY) {
      const terminal = createInterface({ input: process.stdin, output: process.stdout })
      const answer = (await terminal.question('\nWhich one? (number, or Return to keep all) ')).trim()
      terminal.close()
      if (answer) pick(slug, answer)
    }
  }
}

function pick(slug, number) {
  checkSlug(slug)
  const dir = path.join(optionsDir, slug)
  const match = fs.existsSync(dir)
    ? fs.readdirSync(dir).find((f) => f.startsWith(`${number}-`))
    : null
  if (!match) fail(`Option ${number} not found in ${path.relative(root, dir)}`)

  fs.mkdirSync(coversDir, { recursive: true })
  for (const old of fs.readdirSync(coversDir)) {
    if (path.parse(old).name === slug) fs.unlinkSync(path.join(coversDir, old))
  }
  const name = `${slug}${path.extname(match)}`
  const source = path.join(dir, match)
  const cover = path.join(coversDir, name)
  fs.copyFileSync(source, cover)
  if (!fs.readFileSync(source).equals(fs.readFileSync(cover))) fail(`The copy to public/covers/${name} failed. The options are still in ${path.relative(root, dir)}`)
  console.log(`Thumbnail set: public/covers/${name}`)
  console.log(`In assets/newCodeProjects.js use: cover: '/covers/${name}'`)

  // The copy is good, so delete the options for this build only.
  fs.rmSync(dir, { recursive: true })
  console.log(`Deleted ${path.relative(root, dir)}`)
}

const [command, ...rest] = process.argv.slice(2)
const { positional, flags } = parseArgs(rest)

if (command === 'generate') await generate(positional[0], positional[1], flags)
else if (command === 'pick') pick(positional[0], positional[1])
else fail('Usage:\n  node --env-file=.env scripts/cover.mjs generate <slug> "<what the project is>" [--per-style 1] [--styles a.jpg,b.jpg] [--aspect 4:3] [--model id] [--dry-run]\n  node scripts/cover.mjs pick <slug> <option number>')
