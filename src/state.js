import { themes, headingFonts, bodyFonts } from './catalog.js'
import { controlsFor, pageGroup } from './config.js'
import { render, currentDocument } from './preview.js'
import { readSetting, writeSetting, writeFonts, themeFont, ghostFont } from './read.js'

const names = (list, own) => [{ value: '', label: own || 'Theme font' }, ...list.map((name) => ({ value: name, label: name }))]

// A few brand colors to try, after the theme's own
const presetColors = ['#4f46e5', '#0d9488', '#ea580c', '#171717']

// Short choices show as segments, on/off as a switch, longer lists as a select.
function controlKind(setting) {
  if (setting.type === 'boolean') return 'switch'
  if (setting.type === 'color') return 'color'
  const labels = setting.options.map((option) => option.label)
  if (labels.length >= 2 && labels.length <= 3 && labels.join('').length <= 22) return 'segments'
  return 'select'
}

function readAccent() {
  const raw = getComputedStyle(document.documentElement).getPropertyValue('--ghost-accent-color').trim()
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) return raw.toLowerCase()
  const match = raw.match(/rgba?\(\s*(\d+)[,\s]+(\d+)[,\s]+(\d+)/)
  if (!match) return '#1a1a1a'
  return '#' + [match[1], match[2], match[3]].map((n) => Number(n).toString(16).padStart(2, '0')).join('')
}

export function createCustomize(themeId, host) {
  const { settings, covers } = controlsFor(themeId, pageGroup())
  return {
    panel: null,
    drag: null,
    shown: null,
    themeId,
    themeName: themes.find((item) => item.slug === themeId)?.name || themeId.charAt(0).toUpperCase() + themeId.slice(1),
    settings,
    covers,
    accent: '#1a1a1a',
    defaultAccent: '#1a1a1a',
    accentChanged: false,
    initialHeading: '',
    initialBody: '',
    fontsChanged: false,
    heading: '',
    body: '',
    cover: '',
    values: {},
    current: {},
    busy: false,
    failed: false,
    headingOptions: names(headingFonts),
    bodyOptions: names(bodyFonts),
    timer: null,
    applying: 0,

    // What the demo shows now, read from the page before the panel draws its controls.
    init() {
      this.accent = this.defaultAccent = readAccent()
      this.heading = this.initialHeading = ghostFont('heading')
      this.body = this.initialBody = ghostFont('body')
      this.headingOptions = names(headingFonts, this.heading ? '' : themeFont('heading'))
      this.bodyOptions = names(bodyFonts, this.body ? '' : themeFont('body'))
      for (const setting of this.settings) {
        let value = null
        if (setting.demo !== undefined) value = setting.demo
        else try { value = readSetting(setting.read, setting) } catch {}
        if (value === null || value === undefined) value = setting.type === 'boolean' ? String(Boolean(setting.default)) : setting.default
        if (value !== null && value !== undefined) this.current[setting.key] = String(value)
      }
    },

    // White on every page, with an edge and a shadow so they hold on light and dark themes; black while open.
    buttonClass(name) {
      const shadow = 'shadow-[0_1px_3px_rgb(0_0_0/0.12),0_8px_24px_-2px_rgb(0_0_0/0.36)]'
      if (name && this.panel === name) return 'bg-neutral-900 text-white border-neutral-600 ' + shadow
      return 'bg-white text-neutral-900 border-neutral-300 hover:bg-neutral-100 ' + shadow
    },

    kind(setting) {
      return controlKind(setting)
    },

    presets() {
      return [this.defaultAccent, ...presetColors.filter((color) => color !== this.defaultAccent)]
    },

    customAccent() {
      return !this.presets().includes(this.accent)
    },

    changed(setting) {
      return setting.key in this.values && this.values[setting.key] !== this.current[setting.key]
    },

    anyChanged() {
      return (this.accentChanged && this.accent !== this.defaultAccent)
        || this.heading !== this.initialHeading
        || this.body !== this.initialBody
        || Boolean(this.cover)
        || this.settings.some((setting) => this.changed(setting))
    },

    shownValue(setting) {
      return this.values[setting.key] ?? this.current[setting.key] ?? ''
    },

    catalog() {
      return themes.filter((item) => item.slug !== this.themeId)
    },

    reveal() {
      this.el = this.$el
      const show = () => {
        this.$el.hidden = false
      }
      if ('requestIdleCallback' in window) requestIdleCallback(show, { timeout: 2000 })
      else setTimeout(show, 1500)
    },

    toggle(name) {
      if (this.panel === name) {
        this.close()
        return
      }
      this.shown = name
      this.panel = name
    },

    close() {
      if (!this.panel) return
      this.panel = null
      setTimeout(() => {
        if (!this.panel) this.shown = null
      }, 300)
    },

    // Phones: drag the sheet down by its grab bar or header to close it; a short drag springs back.
    dragStart(event) {
      if (!this.panel || event.button > 0 || !matchMedia('(max-width: 639.98px)').matches) return
      if (event.target.closest('button, a, select, input')) return
      this.drag = { id: event.pointerId, y: event.clientY, t: event.timeStamp, dy: 0, v: 0 }
      event.currentTarget.setPointerCapture(event.pointerId)
      this.$refs.sheet.style.transition = 'none'
    },

    dragMove(event) {
      const drag = this.drag
      if (!drag || event.pointerId !== drag.id) return
      const dy = Math.max(0, event.clientY - drag.y)
      const dt = event.timeStamp - drag.t
      if (dt > 0) drag.v = (dy - drag.dy) / dt
      drag.dy = dy
      drag.t = event.timeStamp
      this.$refs.sheet.style.translate = '0 ' + dy + 'px'
    },

    dragEnd(event) {
      const drag = this.drag
      if (!drag || event.pointerId !== drag.id) return
      this.drag = null
      const sheet = this.$refs.sheet
      sheet.style.transition = ''
      sheet.style.translate = ''
      if (drag.dy > Math.min(120, sheet.offsetHeight / 4) || (drag.dy > 24 && drag.v > 0.5)) this.close()
    },

    buyUrl() {
      return 'https://brightthemes.com/themes/' + this.themeId + '?ref=demo'
    },

    docsUrl() {
      return 'https://brightthemes.com/docs/' + this.themeId + '?ref=demo'
    },

    detailsUrl(item) {
      return 'https://brightthemes.com/themes/' + item.slug + '?ref=demo'
    },

    themesUrl() {
      return 'https://brightthemes.com/themes?ref=demo'
    },

    // While the color picker moves, only the color variable changes; Ghost renders the page when it's let go.
    previewAccent(hex) {
      if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return
      currentDocument().documentElement.style.setProperty('--ghost-accent-color', hex)
    },

    setAccent(hex) {
      if (!/^#[0-9a-fA-F]{6}$/.test(hex)) return
      this.accent = hex
      this.accentChanged = true
      this.previewAccent(hex)
      this.update()
    },

    // The font shows at once, as Ghost would add it; Ghost's render follows.
    setFont(which, value) {
      this[which] = value
      this.fontsChanged = true
      try { writeFonts(this.heading, this.body, currentDocument()) } catch {}
      this.update()
    },

    setCover(src) {
      this.cover = src
      this.update()
    },

    // Settings the page holds in a CSS variable or a data-* attribute change at once; Ghost's render follows.
    previewValue(setting, value) {
      try { writeSetting(setting.read, value, currentDocument()) } catch {}
    },

    resetValue(setting) {
      delete this.values[setting.key]
      this.previewValue(setting, this.current[setting.key] ?? '')
      this.update()
    },

    // Back to the demo as it loaded: Ghost renders the page with nothing changed.
    resetAll() {
      const doc = currentDocument()
      this.values = {}
      this.accent = this.defaultAccent
      this.accentChanged = false
      try { doc.documentElement.style.removeProperty('--ghost-accent-color') } catch {}
      this.heading = this.initialHeading
      this.body = this.initialBody
      if (this.fontsChanged) try { writeFonts(this.heading, this.body, doc) } catch {}
      this.fontsChanged = false
      this.cover = ''
      for (const setting of this.settings) {
        if (setting.key in this.current) this.previewValue(setting, this.current[setting.key])
      }
      this.update()
    },

    setValue(setting, value) {
      this.values[setting.key] = value
      this.previewValue(setting, value)
      this.update()
    },

    // The values chosen so far, on a page Ghost has just rendered (it may predate the last change).
    local(doc) {
      if (this.accentChanged) doc.documentElement.style.setProperty('--ghost-accent-color', this.accent)
      if (this.fontsChanged) writeFonts(this.heading, this.body, doc)
      for (const setting of this.settings) {
        if (setting.key in this.values) writeSetting(setting.read, this.values[setting.key], doc)
      }
    },

    custom() {
      const result = {}
      for (const setting of this.settings) {
        if (!(setting.key in this.values)) continue
        const value = this.values[setting.key]
        result[setting.key] = setting.type === 'boolean' ? value === 'true' : value
      }
      return result
    },

    update() {
      clearTimeout(this.timer)
      this.timer = setTimeout(() => this.apply(), 50)
    },

    async apply() {
      const token = ++this.applying
      this.busy = true
      this.failed = false
      try {
        await render({
          accent: this.accentChanged ? this.accent : '',
          heading: this.heading,
          body: this.body,
          cover: this.cover,
          custom: this.custom(),
        }, host, (doc) => this.local(doc))
      } catch {
        if (token === this.applying) this.failed = true
      } finally {
        if (token === this.applying) this.busy = false
      }
    },

    colorValue(setting) {
      const value = this.shownValue(setting)
      return /^#[0-9a-fA-F]{6}$/.test(value) ? value : '#000000'
    },

    fillSelect(el, options, value) {
      el.replaceChildren()
      for (const option of options) {
        const node = document.createElement('option')
        node.value = option.value
        node.textContent = option.label
        el.appendChild(node)
      }
      el.value = value || ''
    },

    thumb(src) {
      return src.replace('/content/images/', '/content/images/size/w100/')
    },
  }
}
