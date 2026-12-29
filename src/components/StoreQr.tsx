import { STORE_CHAT_LINK, STORE_PHONE_DISPLAY, STORE_QR_SRC } from '../lib/brand'
import { WhatsAppIcon } from './Icons'

/** QR del chat de la tienda. En el celular el QR no se puede escanear desde la misma pantalla, por eso también es un enlace. */
export function StoreQrCode({ className = 'w-40' }: { className?: string }) {
  return (
    <a
      href={STORE_CHAT_LINK}
      target="_blank"
      rel="noreferrer"
      className={`block shrink-0 rounded-2xl bg-white p-2.5 shadow-[0_0_0_1px_rgb(30_155_255/0.5),0_0_32px_-4px_rgb(30_155_255/0.55)] transition-transform duration-200 hover:-translate-y-0.5 ${className}`}
      aria-label="Abrir el chat de la tienda en WhatsApp"
    >
      <img src={STORE_QR_SRC} alt="Código QR para escribirle a la tienda por WhatsApp" width={200} height={200} className="h-auto w-full" loading="lazy" />
    </a>
  )
}

/** Bloque de contacto directo: texto, botón al chat y QR para escanear desde otro dispositivo. */
export function StoreContactSection() {
  return (
    <section
      aria-labelledby="contacto-title"
      className="neon-ring relative overflow-hidden rounded-3xl bg-space-900 p-5 sm:p-10"
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-star-500/20 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-neon-violet/15 blur-3xl" aria-hidden />
      <div className="relative grid items-center gap-8 md:grid-cols-[1fr_auto] md:gap-14">
        <div className="space-y-3 sm:space-y-5">
          <p className="eyebrow text-ice-300">Atención directa</p>
          <h2 id="contacto-title" className="type-title sm:type-section">¿Dudas o buscas algo que no ves aquí? Escríbenos.</h2>
          <p className="max-w-xl text-sm text-ink-soft sm:text-base sm:leading-[1.6]">
            <span className="hidden sm:inline">Escanea el código con tu celular o toca el botón para abrir el chat de la tienda en WhatsApp. </span>Te respondemos con disponibilidad, precio y envío.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <a href={STORE_CHAT_LINK} target="_blank" rel="noreferrer" className="btn-whatsapp">
              <WhatsAppIcon /> Abrir chat de WhatsApp
            </a>
            <p className="font-mono text-lg font-medium tracking-[0.04em] text-ink">{STORE_PHONE_DISPLAY}</p>
          </div>
        </div>
        {/* En el celular no se puede escanear la propia pantalla: ahí basta el botón. */}
        <div className="hidden flex-col items-center gap-2 sm:flex justify-self-center">
          <StoreQrCode className="w-44 sm:w-52" />
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-ink-mute">Escanéame</p>
        </div>
      </div>
    </section>
  )
}
