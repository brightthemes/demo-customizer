// Reads a setting's current value from the page, with the reader `npm run sync` worked out from the theme's templates
// (or one from `overrides`):
//   { css: '--var' }                     a CSS variable (colors are returned as hex)
//   { css: '--var', scale: '--prefix-' } a CSS variable set to one of --prefix-<option>
//   { css: '--var', values }             a CSS variable whose value values maps to an option (e.g. 600 → Semibold)
//   { attr: 'data-x', values? }          the attribute's value (values maps it to an option)
//   { has: 'selector' }                  a boolean: whether the selector matches
//   { match: { option: 'selector' }, scope?, otherwise?, then? }
//                                        the first option whose selector matches; else `otherwise` when `scope`
//                                        is on the page, else the `then` reader
// Returns null when the page doesn't show it.

export function toHex(value, doc = document) {
  if (!value) return null
  const probe = doc.createElement('span')
  probe.style.color = ''
  probe.style.color = value
  if (!probe.style.color) return null
  probe.style.display = 'none'
  doc.body.append(probe)
  const rgb = getComputedStyle(probe).color
  probe.remove()
  const match = rgb.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/)
  if (!match) return null
  return '#' + match.slice(1, 4).map((n) => Number(n).toString(16).padStart(2, '0')).join('')
}

export function readSetting(reader, setting, doc = document) {
  if (!reader) return null
  const style = getComputedStyle(doc.body)
  const prop = (name) => style.getPropertyValue(name).trim()

  if (reader.match) {
    for (const [option, selector] of Object.entries(reader.match)) {
      if (doc.querySelector(selector)) return option
    }
    if (reader.otherwise && (!reader.scope || doc.querySelector(reader.scope))) return reader.otherwise
    return reader.then ? readSetting(reader.then, setting, doc) : null
  }
  if (reader.has) return doc.querySelector(reader.has) ? 'true' : 'false'
  if (reader.attr) {
    const el = doc.querySelector('[' + reader.attr + ']')
    if (!el) return null
    const value = el.getAttribute(reader.attr)
    return reader.values ? (reader.values[value] ?? null) : value
  }
  if (reader.css) {
    const value = prop(reader.css)
    if (!value) return null
    if (reader.scale) {
      const options = (setting.options || []).map((option) => (typeof option === 'object' ? option.value : option))
      return options.find((option) => prop(reader.scale + option) === value) ?? null
    }
    if (reader.values) return reader.values[value] ?? null
    return setting.type === 'color' ? toHex(value, doc) : value
  }
  return null
}

// The font the theme itself uses for headings or body text, for the "Theme font" option: the theme's --font-heading /
// --font-body on the body, else a heading or paragraph that is on show (not a hidden label such as Gazet's
// "Breaking news", set in the system font).
export function themeFont(which, doc = document) {
  const first = (value) => value.split(',')[0].replace(/["']/g, '').trim()
  const variable = getComputedStyle(doc.body).getPropertyValue(which === 'heading' ? '--font-heading' : '--font-body')
  if (variable && !variable.includes('var(')) return first(variable)
  const selector = which === 'heading' ? 'h1, h2, h3' : 'main p, p'
  const el = [...doc.querySelectorAll(selector)].find((node) => node.getBoundingClientRect().width > 40) || doc.body
  return first(getComputedStyle(el).fontFamily)
}

// Ghost's own font choice, when the site has one.
export function ghostFont(which, doc = document) {
  return getComputedStyle(doc.documentElement).getPropertyValue(which === 'heading' ? '--gh-font-heading' : '--gh-font-body').replace(/["']/g, '').trim()
}

// Shows a value on the page right away, while Ghost renders it: CSS variables and data-* attributes only, the
// readers above in reverse. Returns false for the rest (classes, markup), which wait for Ghost's render.
export function writeSetting(reader, value, doc = document) {
  if (!reader || value === null || value === undefined || value === '') return false
  if (reader.css) {
    let raw = reader.scale ? 'var(' + reader.scale + value + ')' : value
    if (reader.values) raw = Object.keys(reader.values).find((key) => reader.values[key] === value)
    if (raw === undefined) return false
    // On <html> and on <body> too, where themes such as Bright set the setting's variable
    doc.documentElement.style.setProperty(reader.css, raw)
    doc.body.style.setProperty(reader.css, raw)
    return true
  }
  if (reader.attr) {
    let raw = value
    if (reader.values) raw = Object.keys(reader.values).find((key) => reader.values[key] === value)
    const elements = doc.querySelectorAll('[' + reader.attr + ']')
    if (raw === undefined || !elements.length) return false
    for (const el of elements) el.setAttribute(reader.attr, raw)
    return true
  }
  return false
}

// Whether the page shows a dark background (the theme's dark scheme, a dark theme, the system preference), from the
// first background color set on <body> or <html>. A canvas reads any color format (color-mix(), oklch()…) as RGB.
let canvas = null
export function isDark(doc = document) {
  const view = doc.defaultView || window
  for (const el of [doc.body, doc.documentElement]) {
    if (!el) continue
    const color = view.getComputedStyle(el).backgroundColor
    if (!color || color === 'transparent' || /^rgba\(.*,\s*0\)$/.test(color)) continue
    canvas ||= document.createElement('canvas')
    canvas.width = canvas.height = 1
    const context = canvas.getContext('2d', { willReadFrequently: true })
    context.clearRect(0, 0, 1, 1)
    context.fillStyle = '#fff'
    context.fillStyle = color
    context.fillRect(0, 0, 1, 1)
    const [r, g, b, a] = context.getImageData(0, 0, 1, 1).data
    if (a === 0) continue
    return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.5
  }
  return false
}

// Ghost's fonts, shown right away while Ghost renders: what Ghost adds to the page for them (the Bunny Fonts
// stylesheet, --gh-font-heading / --gh-font-body, the gh-font-* body classes), with a few more weights than it
// may load. An empty value takes our choice off, back to the page's own.
const slug = (name) => name.toLowerCase().replace(/\s+/g, '-')

export function writeFonts(heading, body, doc = document) {
  doc.querySelector('link[data-bt-fonts]')?.remove()
  const families = [heading, body].filter(Boolean).map((name) => slug(name) + ':400,400i,500,600,700,700i')
  if (families.length) {
    const link = doc.createElement('link')
    link.rel = 'stylesheet'
    link.href = 'https://fonts.bunny.net/css?family=' + [...new Set(families)].join('|')
    link.setAttribute('data-bt-fonts', '')
    doc.head.append(link)
  }
  for (const [which, name] of [['heading', heading], ['body', body]]) {
    if (name) doc.documentElement.style.setProperty('--gh-font-' + which, name)
    else doc.documentElement.style.removeProperty('--gh-font-' + which)
    if (!name) continue
    for (const cls of [...doc.body.classList]) if (cls.startsWith('gh-font-' + which + '-')) doc.body.classList.remove(cls)
    doc.body.classList.add('gh-font-' + which + '-' + slug(name))
  }
}
