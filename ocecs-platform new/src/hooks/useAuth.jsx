import { createContext, useContext, useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)   // { type:'admin'|'teacher', teacher?:{} }
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const saved = sessionStorage.getItem('ocecs_session')
    if (saved) {
      try { setSession(JSON.parse(saved)) } catch {}
    }
    setLoading(false)
  }, [])

  function login(sessionData) {
    setSession(sessionData)
    sessionStorage.setItem('ocecs_session', JSON.stringify(sessionData))
  }

  function logout() {
    setSession(null)
    sessionStorage.removeItem('ocecs_session')
  }

  return (
    <AuthContext.Provider value={{ session, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}

// PIN-based login — checks against teachers table
export async function loginWithPin(teacherName, pin, type) {
  if (type === 'admin') {
    // Admin PIN is stored in env or hardcoded default
    const adminPin = import.meta.env.VITE_ADMIN_PIN || '0000'
    if (pin === adminPin) return { type: 'admin' }
    return { error: 'Incorrect admin PIN.' }
  }

  const { data, error } = await supabase
    .from('teachers')
    .select('*')
    .eq('id', teacherName)
    .eq('pin', pin)
    .eq('active', true)
    .single()

  if (error || !data) return { error: 'Incorrect PIN or account inactive.' }
  return { type: 'teacher', teacher: data }
}
