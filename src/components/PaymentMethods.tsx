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
    <section aria-labelledby="pagos-title" id="pagos" className="surface scroll-mt-24 space-y-8 p-6 sm:p-10">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="max-w-xl space-y-3">
          <p className="eyebrow">Medios de pago</p>
          <h2 id="pagos-title" className="type-section">Paga como prefieras.</h2>
          <p className="text-sm leading-relaxed text-ink-mute">
            Manejamos varios medios de pago. Cuando confirmamos tu pedido por WhatsApp, te enviamos los datos del que elijas. Sin tarjetas ni pasarelas.
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-soft">
          {['Pagas después de confirmar', 'Comprobante por WhatsApp'].map((t) => (
            <li key={t} className="flex items-center gap-2">
              <CheckIcon width={16} height={16} className="text-star-ink" /> {t}
            </li>
          ))}
        </ul>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {methods.map((m) => (
          <li key={m.id} className="flex flex-col overflow-hidden rounded-2xl border border-space-700 bg-space-900">
            <div className="flex h-28 items-center justify-center bg-white px-8">
              <PaymentLogo method={m} className="h-14 w-full max-w-[220px] text-2xl" />
            </div>
            <div className="space-y-1 p-4">
              <h3 className="font-display text-lg font-semibold tracking-[-0.015em]">{m.name}</h3>
              {m.detail && <p className="text-sm leading-relaxed text-ink-mute">{m.detail}</p>}
            </div>
          </li>
        ))}
      </ul>
      {settings.whatsapp_number && (
        <p className="text-sm text-ink-mute">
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
