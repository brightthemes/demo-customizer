// "Hosted on Synaps Media" after the footer's "Published with Ghost" line, on the demos Synaps Media hosts. A Synaps
// site is told by its address (*.synaps.media) or, once on its own domain, by its files on cdn.synaps.media; the
// demos hosted elsewhere don't get it. Runs in the preview iframe too, so a preview's footer matches the page.
const SYNAPS = 'https://www.synapsmedia.com/?ref=brightthemes'

function onSynaps(doc) {
  if (/(^|\.)synaps\.media$/.test(doc.location.hostname)) return true
  return !!doc.querySelector('[src*="//cdn.synaps.media/"], [href*="//cdn.synaps.media/"], [srcset*="//cdn.synaps.media/"]')
}

export function addHostedOn(doc = document) {
  if (!onSynaps(doc) || doc.querySelector('[data-hosted-on]')) return
  // The Ghost link in the "Published with Ghost" text (a page can link to ghost.org elsewhere too)
  const ghost = [...doc.querySelectorAll('a[href^="https://ghost.org"]')]
    .find((a) => /Published with/i.test(a.parentElement.textContent))
  if (!ghost) return

  const link = doc.createElement('a')
  link.href = SYNAPS
  link.className = ghost.className
  link.textContent = 'Synaps Media'

  const holder = ghost.parentElement
  if (holder.tagName === 'SPAN') {
    // "Published with Ghost" in its own span; the line can go on in the next one ("& Theme.")
    const next = holder.nextElementSibling
    const end = next?.matches('[data-footer-theme]') ? next : holder
    const span = doc.createElement('span')
    span.className = holder.className
    span.setAttribute('data-hosted-on', '')
    span.append('Hosted on ', link, /\.\s*$/.test(end.textContent) ? '.' : '')
    end.after(' ', span)
  } else {
    // In the copyright line: "… · Published with Ghost & Theme"
    const last = ghost.nextElementSibling?.tagName === 'A' ? ghost.nextElementSibling : ghost
    const mark = doc.createElement('span')
    mark.setAttribute('data-hosted-on', '')
    mark.append(' · Hosted on ', link)
    last.after(mark)
  }
}
