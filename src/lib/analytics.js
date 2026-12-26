// What people do on the site, never who they are: no rider weight or other
// typed values are sent, only which bike, type, tab or control was used.

// The calculator keeps its inputs in the query string, so the address sent to
// analytics drops everything except campaign tags.
export function cleanLocation() {
  const { origin, pathname, search } = window.location
  const keep = [...new URLSearchParams(search)].filter(([k]) => k.startsWith('utm_'))
  const q = new URLSearchParams(keep).toString()
  return `${origin}${pathname}${q ? `?${q}` : ''}`
}

export function track(event, type, id) {
  window.gtag?.('event', event, { content_type: type, content_id: id, page_location: cleanLocation() })
}

// Each control counts once per visit, so dragging a slider isn't fifty events.
const seen = new Set()
export function trackInput(control) {
  if (seen.has(control)) return
  seen.add(control)
  track('calculator_input', 'input', control)
}

// The analytics tag wraps window.history.replaceState and logs a page view for
// each call. Going through the prototype updates the address without one.
export function replaceUrl(url) {
  History.prototype.replaceState.call(window.history, window.history.state, '', url)
}
