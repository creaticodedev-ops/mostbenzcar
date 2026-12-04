const TARGET_RATIO = 3 / 2

/** Fill a 3:2 frame when the photo is already close to it. Keep the whole vehicle when the source is much wider or taller. */
export const applyPhotoFit = (img) => {
  if (!img?.naturalWidth || !img?.naturalHeight) return
  const ratio = img.naturalWidth / img.naturalHeight
  const drift = Math.abs(ratio - TARGET_RATIO) / TARGET_RATIO
  img.dataset.fit = drift > 0.18 ? 'contain' : 'cover'
}
