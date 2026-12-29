// A preview is the same credited frame at a smaller size. The full-view
// dialog always reads the original URL, even while the cover is loading.
export function coverSource(file) {
  const preview = globalThis.FLORA_PREVIEWS?.[file]
  return preview ? `src="${preview}" data-cover-source="${file}"` : `src="${file}"`
}

export async function upgradeCover(image) {
  const original = image?.dataset?.coverSource
  if (!original || !image.isConnected) return
  delete image.dataset.coverSource
  const full = new Image()
  full.fetchPriority = 'high'
  full.src = original
  try {
    await full.decode()
    if (image.isConnected) image.src = original
  } catch {
    // Keep the local preview visible on an intermittent connection.
  }
}
