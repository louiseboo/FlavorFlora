// DOM images only. The standalone edition uses embedded data and never calls out.
export function recoverImages() {
  if (!['http:', 'https:'].includes(location.protocol)) return
  const waiting = new WeakMap()
  const delays = [1200, 4500]

  function cancel(img) {
    const pending = waiting.get(img)
    if (pending) clearTimeout(pending.timer)
    waiting.delete(img)
  }

  function repeat(img, job) {
    if (waiting.get(img) !== job) return
    clearTimeout(job.timer)
    if (!img.isConnected || img.getAttribute('src') !== job.path || img.naturalWidth) {
      cancel(img)
      return
    }
    // An online event will resume the current image, if the reader still has it open.
    if (!navigator.onLine) return
    if (!img.complete) return
    job.attempt++
    // WebKit may ignore assigning the existing URL after a failed request.
    img.removeAttribute('src')
    img.setAttribute('src', job.path)
  }

  document.addEventListener('error', ({target: img}) => {
    if (!(img instanceof HTMLImageElement) || img.srcset) return
    const path = img.getAttribute('src')
    if (!path) return
    let url
    try { url = new URL(path, document.baseURI) } catch { return }
    if (url.origin !== location.origin || !['http:', 'https:'].includes(url.protocol)) return
    let job = waiting.get(img)
    if (!job || job.path !== path) {
      cancel(img)
      job = {path, attempt: 0}
      waiting.set(img, job)
    }
    if (job.attempt >= delays.length) {
      cancel(img)
      return
    }
    clearTimeout(job.timer)
    job.timer = setTimeout(() => repeat(img, job), delays[job.attempt])
  }, true)
  document.addEventListener('load', ({target}) => {
    if (target instanceof HTMLImageElement) cancel(target)
  }, true)
  window.addEventListener('online', () => {
    for (const img of document.images) {
      const job = waiting.get(img)
      if (job) repeat(img, job)
    }
  })
}
