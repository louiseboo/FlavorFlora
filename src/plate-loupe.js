// The lens enlarges the same crop as the reader. No extra file, canvas
// snapshot or second calibration scale, even on a file:// page.
let close

export function closeLoupe() {
  close?.()
}

export function toggleLoupe(button) {
  if (close) return closeLoupe()
  const frame = button.closest('.printWindow')
  const photo = frame.querySelector('.growingPrint img')
  const pane = document.createElement('div')
  const glass = document.createElement('span')
  const duplicate = photo.cloneNode()
  pane.className = 'glassTrack'
  pane.setAttribute('aria-hidden', 'true')
  glass.className = 'glassLens'
  duplicate.alt = ''
  duplicate.removeAttribute('fetchpriority')
  glass.append(duplicate)
  pane.append(glass)
  frame.append(pane)
  frame.classList.add('inspecting')
  button.setAttribute('aria-pressed', 'true')
  button.setAttribute('aria-describedby', 'glassHelp')

  const power = 2.2
  let width, height, diameter, pending
  let x = 0.5,
    y = 0.46
  const clamp = (value) => Math.max(0, Math.min(value, 1))
  function paint() {
    pending = 0
    const px = width * x,
      py = height * y
    // The rim stops at the edge. The point of interest can still reach
    // either edge of the source, even when looking at a printed scale.
    const left = clamp((px - diameter / 2) / (width - diameter)) * (width - diameter)
    const top = clamp((py - diameter / 2) / (height - diameter)) * (height - diameter)
    glass.style.transform = `translate3d(${left}px,${top}px,0)`
    duplicate.style.transform = `translate3d(${px * (1 - power) - left}px,${py * (1 - power) - top}px,0)`
  }
  function move(a, b) {
    x = clamp(a)
    y = clamp(b)
    if (!pending) pending = requestAnimationFrame(paint)
  }
  function measure() {
    width = frame.clientWidth
    height = frame.clientHeight
    if (!width || !height) return
    diameter = Math.min(242, Math.round(Math.min(width, height) * 0.54))
    glass.style.width = glass.style.height = diameter + 'px'
    duplicate.style.width = width * power + 'px'
    duplicate.style.height = height * power + 'px'
    const base = getComputedStyle(photo)
    duplicate.style.objectFit = base.objectFit
    duplicate.style.objectPosition = base.objectPosition
    move(x, y)
  }
  measure()
  const observer = new ResizeObserver(measure)
  observer.observe(frame)
  const track = (e) => {
    if (!e.isPrimary) return
    frame.classList.add('glassUsed')
    if (e.type === 'pointerdown') {
      pane.setPointerCapture(e.pointerId)
      button.focus({ preventScroll: true })
    }
    move(e.offsetX / width, e.offsetY / height)
  }
  pane.addEventListener('pointerdown', track)
  pane.addEventListener('pointermove', track)
  function onKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopPropagation()
      closeLoupe()
      button.focus({ preventScroll: true })
      return
    }
    if (e.metaKey || e.altKey || e.ctrlKey || !e.key.startsWith('Arrow')) return
    frame.classList.add('glassUsed')
    const inc = e.shiftKey ? 0.15 : 0.05
    e.preventDefault()
    e.stopPropagation()
    move(
      x + (e.key === 'ArrowLeft' ? -inc : e.key === 'ArrowRight' ? inc : 0),
      y + (e.key === 'ArrowUp' ? -inc : e.key === 'ArrowDown' ? inc : 0),
    )
  }
  frame.addEventListener('keydown', onKey)
  close = () => {
    close = undefined
    cancelAnimationFrame(pending)
    observer.disconnect()
    frame.removeEventListener('keydown', onKey)
    frame.classList.remove('inspecting', 'glassUsed')
    button.setAttribute('aria-pressed', 'false')
    button.removeAttribute('aria-describedby')
    pane.remove()
  }
}
