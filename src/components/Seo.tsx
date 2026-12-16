import { useEffect } from 'react'

/**
 * Etiquetas SEO por página. Actualiza las etiquetas que ya trae index.html
 * (así los rastreadores sin JavaScript, como la vista previa de WhatsApp, ven valores por defecto)
 * y Google, que sí ejecuta JavaScript, ve las de cada página.
 * VITE_SITE_URL define el dominio canónico (p.ej. https://tekkobuy.com).
 */
const SITE_URL = ((import.meta.env.VITE_SITE_URL as string | undefined) || '').replace(/\/$/, '')

export const siteUrl = (path = '') => `${SITE_URL || window.location.origin}${path}`

const DEFAULT_IMAGE = '/og-image.png'

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.content = content
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

export function Seo({
  title,
  description,
  path,
  image,
  type = 'website',
  noindex = false,
  jsonLd,
}: {
  title: string
  description: string
  path: string
  image?: string | null
  type?: 'website' | 'product'
  noindex?: boolean
  jsonLd?: Record<string, unknown> | Record<string, unknown>[]
}) {
  const desc = description.length > 160 ? `${description.slice(0, 157).trimEnd()}…` : description
  const ld = jsonLd ? JSON.stringify(jsonLd) : ''

  useEffect(() => {
    const url = siteUrl(path)
    const img = image ? (image.startsWith('http') ? image : siteUrl(image)) : siteUrl(DEFAULT_IMAGE)
    document.title = title
    setMeta('name', 'description', desc)
    setMeta('name', 'robots', noindex ? 'noindex,follow' : 'index,follow')
    setCanonical(url)
    setMeta('property', 'og:type', type === 'product' ? 'product' : 'website')
    setMeta('property', 'og:title', title)
    setMeta('property', 'og:description', desc)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:image', img)
    setMeta('name', 'twitter:title', title)
    setMeta('name', 'twitter:description', desc)
    setMeta('name', 'twitter:image', img)

    let script: HTMLScriptElement | null = null
    if (ld) {
      script = document.createElement('script')
      script.type = 'application/ld+json'
      script.dataset.seo = 'page'
      script.textContent = ld
      document.head.appendChild(script)
    }
    return () => script?.remove()
  }, [title, desc, path, image, type, noindex, ld])

  return null
}
