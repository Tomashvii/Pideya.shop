import { useStore } from '../context/StoreContext'
import { whatsappUrl } from '../lib/whatsapp'
import { CheckIcon } from './Icons'
import { usePaymentMethods } from '../lib/paymentMethods'
import { PaymentLogo } from './PaymentLogos'

/** Sección de portada: deja claro que se puede pagar por varios medios. */
export function PaymentMethodsSection() {
  const { settings } = useStore()
  const methods = usePaymentMethods()
  if (!methods?.length) return null
  return (
    <section aria-labelledby="pagos-title" id="pagos" className="surface scroll-mt-32 space-y-3 p-4 sm:scroll-mt-24 sm:space-y-8 sm:p-10">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-xl space-y-1 sm:space-y-3">
          <p className="eyebrow hidden sm:block">Medios de pago</p>
          <h2 id="pagos-title" className="type-title sm:type-section">Paga como prefieras.</h2>
          <p className="text-sm text-ink-mute sm:hidden">Pagas después de confirmar tu pedido.</p>
          <p className="hidden text-sm leading-relaxed text-ink-mute sm:block">
            Manejamos varios medios de pago. Cuando confirmamos tu pedido por WhatsApp, te enviamos los datos del que elijas. Sin tarjetas ni pasarelas.
          </p>
        </div>
        <ul className="hidden flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-soft sm:flex">
          {['Pagas después de confirmar', 'Comprobante por WhatsApp'].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <CheckIcon width={16} height={16} className="text-star-ink" /> {t}
            </li>
          ))}
        </ul>
      </div>
      <ul className="grid grid-cols-3 gap-2 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
        {methods.map((m) => (
          <li key={m.id} className="flex flex-col overflow-hidden rounded-xl border sm:rounded-2xl border-space-700 bg-space-900">
            <div className="flex h-12 items-center justify-center bg-white px-2 sm:h-28 sm:px-8">
              <PaymentLogo method={m} className="h-8 w-full max-w-[220px] text-sm sm:h-14 sm:text-2xl" />
            </div>
            <div className="hidden space-y-1 p-4 sm:block">
              <h3 className="font-display text-lg font-semibold tracking-[-0.015em]">{m.name}</h3>
              {m.detail && <p className="text-sm leading-relaxed text-ink-mute">{m.detail}</p>}
            </div>
          </li>
        ))}
      </ul>
      {settings.whatsapp_number && (
        <p className="hidden text-sm text-ink-mute sm:block">
          ¿Usas otro medio?{' '}
          <a
            href={whatsappUrl(settings.whatsapp_number, '¡Hola! Quiero saber qué otros medios de pago reciben.')}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-ink underline decoration-space-600 underline-offset-4 hover:decoration-ink"
          >
            Pregúntanos por WhatsApp
          </a>
          .
        </p>
      )}
    </section>
  )
}
