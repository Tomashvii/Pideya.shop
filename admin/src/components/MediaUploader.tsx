import { useRef, useState } from 'react'
import { uploadMedia, MAX_IMAGE_MB, MAX_VIDEO_MB } from '../lib/storage'
import { useToast } from './Toast'

interface Props {
  kind: 'images' | 'videos'
  value: string[]
  onChange: (urls: string[]) => void
  max?: number
}

export function MediaUploader({ kind, value, onChange, max = kind === 'images' ? 10 : 3 }: Props) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(0)
  const toast = useToast()
  const isImg = kind === 'images'
  const limitMb = isImg ? MAX_IMAGE_MB : MAX_VIDEO_MB

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return
    const room = max - value.length
    const list = Array.from(files).slice(0, room)
    if (files.length > room) toast(`Máximo ${max} ${isImg ? 'fotos' : 'videos'} por producto`, 'error')
    const ok: string[] = []
    setBusy(list.length)
    for (const f of list) {
      if (f.size > limitMb * 1024 * 1024) { toast(`${f.name} pesa más de ${limitMb} MB`, 'error'); setBusy(b => b - 1); continue }
      try { ok.push(await uploadMedia(f, kind)) }
      catch (e) { toast(`No se pudo subir ${f.name}: ${(e as Error).message}`, 'error') }
      setBusy(b => b - 1)
    }
    if (ok.length) onChange([...value, ...ok])
    if (input.current) input.current.value = ''
  }

  const move = (i: number, d: -1 | 1) => {
    const j = i + d
    if (j < 0 || j >= value.length) return
    const next = [...value];[next[i], next[j]] = [next[j], next[i]]
    onChange(next)
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {value.map((url, i) => (
          <div key={url} className="group relative aspect-square overflow-hidden rounded-xl border border-white/10 bg-space-800">
            {isImg
              ? <img src={url} alt="" className="h-full w-full object-cover" />
              : <video src={url} className="h-full w-full object-cover" muted playsInline controls preload="metadata" />}
            {isImg && i === 0 && <span className="badge absolute left-2 top-2 bg-star-300 text-space-950">Portada</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-black/80 p-2 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
              <div className="flex gap-1">
                <button type="button" aria-label="Mover a la izquierda" className="rounded bg-white/15 px-2 text-xs" onClick={() => move(i, -1)}>◀</button>
                <button type="button" aria-label="Mover a la derecha" className="rounded bg-white/15 px-2 text-xs" onClick={() => move(i, 1)}>▶</button>
              </div>
              <button type="button" className="rounded bg-rose-500/80 px-2 text-xs" onClick={() => onChange(value.filter(u => u !== url))}>Quitar</button>
            </div>
          </div>
        ))}
        {value.length < max && (
          <button type="button" onClick={() => input.current?.click()} disabled={busy > 0}
            onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); handleFiles(e.dataTransfer.files) }}
            className="flex aspect-square flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-nebula-400/40 text-sm text-slate-400 transition hover:border-nebula-400 hover:text-white">
            {busy > 0 ? <><span className="animate-spin text-2xl">✦</span>Subiendo {busy}…</>
              : <><span className="text-2xl">{isImg ? '📷' : '🎬'}</span>{isImg ? 'Añadir fotos' : 'Añadir video'}<span className="text-xs text-slate-500">máx. {limitMb} MB</span></>}
          </button>
        )}
      </div>
      <input ref={input} type="file" hidden multiple={isImg}
        accept={isImg ? 'image/jpeg,image/png,image/webp,image/gif' : 'video/mp4,video/webm,video/quicktime'}
        onChange={e => handleFiles(e.target.files)} />
    </div>
  )
}
