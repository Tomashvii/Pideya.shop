import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from './supabase'

interface AuthState {
  session: Session | null
  isAdmin: boolean
  loading: boolean
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthState>({ session: null, isAdmin: false, loading: true, signOut: async () => {} })

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    const check = async (s: Session | null) => {
      setSession(s)
      if (!s) { setIsAdmin(false); setLoading(false); return }
      const { data } = await supabase.from('admins').select('user_id').eq('user_id', s.user.id).maybeSingle()
      if (alive) { setIsAdmin(Boolean(data)); setLoading(false) }
    }
    // onAuthStateChange emite INITIAL_SESSION al suscribirse. Se difiere la consulta
    // para no llamar a Supabase dentro del callback (evita bloqueos del cliente).
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'TOKEN_REFRESHED') { setSession(s); return }
      setTimeout(() => check(s), 0)
    })
    return () => { alive = false; sub.subscription.unsubscribe() }
  }, [])

  return (
    <AuthContext.Provider value={{ session, isAdmin, loading, signOut: async () => { await supabase.auth.signOut() } }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext)
