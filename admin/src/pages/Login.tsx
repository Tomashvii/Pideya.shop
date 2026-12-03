import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase, supabaseConfigured } from '../lib/supabase'
import { useAuth } from '../lib/auth'
import { Logo } from '../components/Logo'
import { ThemeToggle } from '../components/ThemeToggle'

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
    <div className="relative flex min-h-screen items-center justify-center px-4">
      <ThemeToggle className="absolute right-4 top-4" />
      <div className="glass w-full max-w-sm p-6 sm:p-8">
        <div className="mb-2 flex justify-center"><Logo /></div>
        <p className="mb-6 text-center text-sm text-ink-mute">Centro de mando de la tienda</p>

        {!supabaseConfigured && (
          <p className="mb-5 border-l-2 border-star-500 pl-3 text-xs text-star-ink">
            Falta configurar Supabase: crea <code>admin/.env.local</code> con VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY.
          </p>
        )}
        {session && !isAdmin && !loading && (
          <div className="mb-5 border-l-2 border-danger pl-3 text-xs text-danger">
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
          {error && <p className="text-sm text-danger">{error}</p>}
          <button className="btn-primary w-full" disabled={busy}>{busy ? 'Entrando…' : 'Entrar'}</button>
        </form>
      </div>
    </div>
  )
}
