import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase, supabaseConfigured } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { Logo } from '../components/Logo'

export function Login() {
  const { session, isAdmin, loading, signOut } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  if (!loading && session && isAdmin) return <Navigate to="/productos" replace />

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true); setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message === 'Invalid login credentials' ? 'Correo o contraseña incorrectos' : error.message)
    setBusy(false)
  }

  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <div className="glass w-full max-w-sm p-8 shadow-2xl shadow-nebula-500/10">
        <div className="mb-2 flex justify-center"><Logo /></div>
        <p className="mb-6 text-center text-sm text-slate-400">Centro de mando de la tienda</p>

        {!supabaseConfigured && (
          <p className="mb-4 rounded-xl border border-star-300/40 bg-star-300/10 p-3 text-xs text-star-300">
            Falta configurar Supabase: crea <code>admin/.env.local</code> con VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.
          </p>
        )}
        {session && !isAdmin && !loading && (
          <div className="mb-4 rounded-xl border border-rose-400/40 bg-rose-500/10 p-3 text-xs text-rose-200">
            {session.user.email} no tiene permisos de administrador.
            <button className="ml-1 underline" onClick={signOut}>Usar otra cuenta</button>
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="label" htmlFor="email">Correo</label>
            <input id="email" className="input" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="pw">Contraseña</label>
            <input id="pw" className="input" type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} />
          </div>
          {error && <p className="text-sm text-rose-300">{error}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Despegando…' : 'Entrar 🚀'}</button>
        </form>
      </div>
    </div>
  )
}
