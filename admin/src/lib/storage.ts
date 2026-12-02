import { supabase, MEDIA_BUCKET } from './supabase'

export const MAX_IMAGE_MB = 8
export const MAX_VIDEO_MB = 50

export async function uploadMedia(file: File, folder: 'images' | 'videos'): Promise<string> {
  const ext = file.name.split('.').pop()?.toLowerCase() || 'bin'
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
  await supabase.storage.from(MEDIA_BUCKET).remove([path])
}
