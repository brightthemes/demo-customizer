// Records the option each setting the panel shows has on the demo, into src/demo.json, for the panel to open on
// (a reader can't tell layouts and sections from the page, and can be wrong): it asks the demo's Ghost to render its home page with each option
// (the x-ghost-preview header, as the panel does) and keeps the one whose render matches the page as it is.
// Run after `npm run sync`, and again when a demo's settings change in Ghost Admin. A demo that refuses the
// requests (a Cloudflare challenge) keeps its previous entry; the panel then falls back to the theme's default.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { themes } from '../src/catalog.js'
import { overrides } from '../src/config.js'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'src/demo.json')
const settings = JSON.parse(readFileSync(join(root, 'src/themes.json'), 'utf8'))
const previous = existsSync(out) ? JSON.parse(readFileSync(out, 'utf8')) : {}
const only = process.argv.slice(2)
const agent = 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36'

// The page's markup without what changes from one request to the next.
const normalize = (html) => html
  .replace(/<script\b[^>]*\bsrc=[^>]*>\s*<\/script>/g, '')
  .replace(/<script[^>]*ld\+json[\s\S]*?<\/script>/g, '')
  .replace(/\sdata-banner-(off|ready)(="[^"]*")?/g, '')
  .replace(/\?v=[\w-]+/g, '')
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/>\s*</g, '>\n<')

async function render(url, custom) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'user-agent': agent, 'x-ghost-preview': 'custom=' + encodeURIComponent(JSON.stringify(custom)) },
      })
      if (response.ok) return normalize(await response.text())
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 1500))
  }
  throw new Error('No answer from ' + url)
}

async function record(slug) {
  const demo = `https://${slug}.brightthemes.com`
  const shown = (overrides[slug]?.show || []).filter((key) => settings[slug]?.[key] && ['select', 'boolean'].includes(settings[slug][key].type))
  const options = (key) => (settings[slug][key].type === 'boolean' ? [true, false] : settings[slug][key].options)
  const base = await render(demo + '/', {})
  if (base.length < 10000 || base.includes('<title>Just a moment')) throw new Error('refused (Cloudflare challenge?)')
  const values = {}
  for (const key of shown) {
    const matching = []
    for (const option of options(key)) {
      if (base === await render(demo + '/', { [key]: option })) matching.push(option)
    }
    if (matching.length === 1) values[key] = String(matching[0])
  }
  return values
}

const result = { ...previous }
const queue = themes.map(({ slug }) => slug).filter((slug) => settings[slug] && (!only.length || only.includes(slug)))
await Promise.all(Array.from({ length: 4 }, async () => {
  while (queue.length) {
    const slug = queue.shift()
    try {
      result[slug] = await record(slug)
      console.log(slug, Object.keys(result[slug]).length + ' values')
    } catch (error) {
      console.warn(slug, 'kept the previous entry:', error.message)
    }
  }
}))
writeFileSync(out, JSON.stringify(Object.fromEntries(Object.entries(result).sort()), null, 2) + '\n')
