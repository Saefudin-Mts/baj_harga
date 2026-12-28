
import {
  createContext,
  useContext,
  useEffect,
  useState
} from 'react'

import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  async function loadProfile(userId) {
    if (!supabase || !userId) {
      setProfile(null)
      return null
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('id, full_name, email, role, is_active')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Gagal mengambil profil:', error.message)
      setProfile(null)
      return null
    }

    if (!data.is_active) {
      setProfile(null)
      return null
    }

    setProfile(data)
    return data
  }

  useEffect(() => {
    if (!supabase) {
      setLoading(false)
      return
    }

    let mounted = true

    async function initialize() {
      const {
        data: { session: currentSession }
      } = await supabase.auth.getSession()

      if (!mounted) return

      setSession(currentSession)

      if (currentSession?.user) {
        await loadProfile(currentSession.user.id)
      }

      if (mounted) setLoading(false)
    }

    initialize()

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (!mounted) return

      setSession(newSession)

      if (!newSession) {
        setProfile(null)
        setLoading(false)
        return
      }

      // Hindari menjalankan query Supabase di dalam callback auth.
      if (event === 'SIGNED_IN' || event === 'USER_UPDATED') {
        setTimeout(() => {
          if (mounted) {
            loadProfile(newSession.user.id)
          }
        }, 0)
      }
    })

    return () => {
      mounted = false
      subscription.unsubscribe()
    }
  }, [])

  async function login(email, password) {
    if (!supabase) {
      return {
        success: false,
        message: 'Konfigurasi Supabase belum tersedia.'
      }
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password
    })

    if (error) {
      return {
        success: false,
        message: error.message
      }
    }

    const userProfile = await loadProfile(data.user.id)

    if (!userProfile) {
      await supabase.auth.signOut()

      return {
        success: false,
        message: 'Profil tidak ditemukan atau akun tidak aktif.'
      }
    }

    return {
      success: true,
      profile: userProfile
    }
  }

  async function logout() {
    if (!supabase) return

    const { error } = await supabase.auth.signOut()

    if (error) {
      throw error
    }

    setSession(null)
    setProfile(null)
  }

  const value = {
    session,
    user: session?.user ?? null,
    profile,
    loading,
    isAuthenticated: Boolean(session && profile),
    isAdmin: profile?.role === 'admin',
    isSales: profile?.role === 'sales',
    login,
    logout
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider')
  }

  return context
}
