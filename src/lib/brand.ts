/** Datos de marca de TEKKObuy.com (logo y flyer entregados por el cliente). */
export const STORE_NAME = 'TEKKObuy.com'
export const STORE_SLOGAN = 'Tecnología que te conecta'

/**
 * Chat directo de la tienda en WhatsApp Business. Es el mismo enlace que trae el QR del flyer;
 * /whatsapp-qr.svg lo codifica. Si el cliente cambia de QR, actualiza este enlace y regenera el SVG.
 */
export const STORE_CHAT_LINK = 'https://wa.me/message/73XIFASCKNSKO1?src=qr'
export const STORE_PHONE_DISPLAY = '320 392 8752'
export const STORE_QR_SRC = `${import.meta.env.BASE_URL}whatsapp-qr.svg`
