import { useCallback, useEffect, useState } from 'react'

/**
 * Draft or signed-contract preview. `load` returns the contract HTML.
 * The signed PDF download is a separate action and is only rendered when `pdfUrl` is set.
 */
export default function ContractPreview({
  title,
  reference,
  note,
  load,
  pdfUrl = '',
  downloadLabel,
  awaitingLabel,
  loadingLabel,
  errorLabel,
  retryLabel,
  fullscreenLabel,
  closeLabel,
}) {
  const [html, setHtml] = useState('')
  const [state, setState] = useState('loading')
  const [fullscreen, setFullscreen] = useState(false)

  const run = useCallback(async () => {
    setState('loading')
    try {
      const next = await load()
      if (!next) throw new Error('empty')
      setHtml(next)
      setState('ready')
    } catch {
      setState('error')
    }
  }, [load])

  useEffect(() => {
    run()
  }, [run])

  useEffect(() => {
    if (!fullscreen) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') setFullscreen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [fullscreen])

  const frame = state === 'ready' ? (
    <iframe
      title={title}
      srcDoc={html}
      sandbox=""
      className="h-[min(70vh,36rem)] w-full bg-white"
    />
  ) : null

  return (
    <section className="overflow-hidden rounded-2xl border border-borderColor/80 bg-white text-left">
      <header className="flex flex-wrap items-start justify-between gap-3 border-b border-borderColor/70 px-4 py-3">
        <div className="min-w-0">
          <h3 className="font-display text-lg text-ink">{title}</h3>
          {reference ? <p className="mt-0.5 text-xs tracking-[0.08em] text-muted">{reference}</p> : null}
          {note ? <p className="mt-1 text-sm leading-relaxed text-muted">{note}</p> : null}
        </div>
        <div className="flex flex-wrap gap-2">
          {state === 'ready' ? (
            <button
              type="button"
              onClick={() => setFullscreen(true)}
              className="rounded-lg border border-borderColor px-3 py-2 text-xs font-semibold text-ink"
            >
              {fullscreenLabel}
            </button>
          ) : null}
          {pdfUrl ? (
            <a
              href={pdfUrl}
              className="rounded-lg bg-[#a80014] px-3 py-2 text-xs font-semibold text-white"
            >
              {downloadLabel}
            </a>
          ) : awaitingLabel ? (
            <p className="max-w-[16rem] text-xs leading-relaxed text-muted">{awaitingLabel}</p>
          ) : null}
        </div>
      </header>

      {state === 'loading' ? (
        <p className="px-4 py-10 text-center text-sm text-muted">{loadingLabel}</p>
      ) : null}
      {state === 'error' ? (
        <div className="px-4 py-8 text-center">
          <p className="text-sm text-[#8a1c1c]">{errorLabel}</p>
          <button type="button" onClick={run} className="mt-3 text-sm font-semibold text-[#a80014]">
            {retryLabel}
          </button>
        </div>
      ) : null}
      {frame}

      {fullscreen && frame ? (
        <div className="fixed inset-0 z-[90] flex flex-col bg-[#07090c]" role="dialog" aria-modal="true" aria-label={title}>
          <div className="flex items-center justify-between gap-3 px-4 py-3 text-white">
            <p className="truncate text-sm">{title}{reference ? ` · ${reference}` : ''}</p>
            <button type="button" onClick={() => setFullscreen(false)} className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink">
              {closeLabel}
            </button>
          </div>
          <iframe title={title} srcDoc={html} sandbox="" className="min-h-0 w-full flex-1 bg-white" />
        </div>
      ) : null}
    </section>
  )
}
