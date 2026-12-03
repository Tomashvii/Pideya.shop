import { supabase, MEDIA_BUCKET } from './supabase'

export const MAX_IMAGE_MB = 8
export const MAX_VIDEO_MB = 50

// Tipos permitidos y su extensión. La extensión se deriva del tipo, nunca del nombre del archivo.
// (El bucket product-media aplica la misma lista y el límite de 50 MB en el servidor.)
const ALLOWED: Record<'images' | 'videos', Record<string, string>> = {
  images: { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/gif': 'gif' },
  videos: { 'video/mp4': 'mp4', 'video/webm': 'webm', 'video/quicktime': 'mov' },
}

/** Firmas binarias ("magic bytes") para comprobar que el contenido coincide con el tipo declarado. */
async function sniff(file: File): Promise<string | null> {
  const b = new Uint8Array(await file.slice(0, 16).arrayBuffer())
  const at = (o: number, ...xs: number[]) => xs.every((x, i) => b[o + i] === x)
  const ascii = (o: number, s: string) => [...s].every((c, i) => b[o + i] === c.charCodeAt(0))
  if (at(0, 0xff, 0xd8, 0xff)) return 'image/jpeg'
  if (at(0, 0x89, 0x50, 0x4e, 0x47)) return 'image/png'
  if (ascii(0, 'GIF8')) return 'image/gif'
  if (ascii(0, 'RIFF') && ascii(8, 'WEBP')) return 'image/webp'
  if (at(0, 0x1a, 0x45, 0xdf, 0xa3)) return 'video/webm'
  if (ascii(4, 'ftyp')) return ascii(8, 'qt  ') ? 'video/quicktime' : 'video/mp4'
  return null
}

/** Devuelve un mensaje de error si el archivo no es válido, o null si se puede subir. */
export async function validateMedia(file: File, folder: 'images' | 'videos'): Promise<string | null> {
  const allowed = ALLOWED[folder]
  const limit = (folder === 'images' ? MAX_IMAGE_MB : MAX_VIDEO_MB) * 1024 * 1024
  if (!allowed[file.type]) return `${file.name}: formato no permitido`
  if (file.size === 0) return `${file.name}: el archivo está vacío`
  if (file.size > limit) return `${file.name} pesa más de ${limit / 1024 / 1024} MB`
  const real = await sniff(file)
  // mp4 y mov comparten contenedor (ISO BMFF); se aceptan entre sí.
  const iso = (t: string | null) => t === 'video/mp4' || t === 'video/quicktime'
  const ok = real === file.type || (iso(real) && iso(file.type))
  if (!ok) return `${file.name}: el contenido no coincide con su formato`
  return null
}

export async function uploadMedia(file: File, folder: 'images' | 'videos'): Promise<string> {
  const problem = await validateMedia(file, folder)
  if (problem) throw new Error(problem)
  const ext = ALLOWED[folder][file.type]
  const path = `${folder}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(path, file, {
    cacheControl: '31536000',
    contentType: file.type,
    upsert: false,
  })
  if (error) throw error
  return supabase.storage.from(MEDIA_BUCKET).getPublicUrl(path).data.publicUrl
}

/** Borra del bucket un archivo a partir de su URL pública (si es nuestro). */
export async function removeMediaByUrl(url: string) {
  const marker = `/object/public/${MEDIA_BUCKET}/`
  const i = url.indexOf(marker)
  if (i === -1) return
  const path = decodeURIComponent(url.slice(i + marker.length))
  if (!/^(images|videos)\/[\w-]+\.\w+$/.test(path)) return
  await supabase.storage.from(MEDIA_BUCKET).remove([path])
}
