import { useEffect, useState } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import useStore from './store/useStore'
import { loadSession, saveSession } from './lib/db'
import { supabase, isSupabaseConfigured } from './lib/supabase'

import BottomNav from './components/BottomNav'
import Toast from './components/Toast'
import OfflineBanner from './components/OfflineBanner'
import LoadingSpinner from './components/LoadingSpinner'

import Auth from './screens/Auth'
import Onboarding from './screens/Onboarding'
import Dashboard from './screens/Dashboard'
import Inventory from './screens/Inventory'
import Utang from './screens/Utang'
import CustomerProfile from './screens/CustomerProfile'
import Reports from './screens/Reports'
import Settings from './screens/Settings'

const MAIN_ROUTES = ['/dashboard', '/inventory', '/utang', '/reports', '/settings']

function RequireAuth({ children }) {
  const { session } = useStore()
  if (!session) return <Navigate to="/auth" replace />
  return children
}

function RequireStore({ children }) {
  const { session, storeId } = useStore()
  if (!session) return <Navigate to="/auth" replace />
  if (!storeId) return <Navigate to="/onboarding" replace />
  return children
}

export default function App() {
  const location = useLocation()
  const { session, storeId, setSession, setStoreInfo, loadAll } = useStore()
  const [booting, setBooting] = useState(true)

  useEffect(() => {
    async function boot() {
      // Check for Supabase Google OAuth session first
      if (isSupabaseConfigured) {
        const { data: { session: supaSession } } = await supabase.auth.getSession()
        if (supaSession?.user) {
          const saved = loadSession()
          const sess = {
            userId: supaSession.user.id,
            email: supaSession.user.email,
            storeId: saved?.storeId,
            storeName: saved?.storeName
          }
          saveSession(sess)
          setSession(sess)
          if (sess.storeId) {
            setStoreInfo(sess.storeId, sess.storeName || '')
            await loadAll(sess.storeId)
          }
          setBooting(false)
          return
        }
      }

      // Fall back to locally saved session (demo mode)
      const saved = loadSession()
      if (saved?.userId) {
        setSession(saved)
        if (saved.storeId) {
          setStoreInfo(saved.storeId, saved.storeName || '')
          await loadAll(saved.storeId)
        }
      }
      setBooting(false)
    }
    boot()

    // Listen for auth state changes (e.g. after Google redirect)
    if (isSupabaseConfigured) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, supaSession) => {
        if (event === 'SIGNED_IN' && supaSession?.user) {
          const saved = loadSession()
          const sess = {
            userId: supaSession.user.id,
            email: supaSession.user.email,
            storeId: saved?.storeId,
            storeName: saved?.storeName
          }
          saveSession(sess)
          setSession(sess)
          if (sess.storeId) {
            setStoreInfo(sess.storeId, sess.storeName || '')
            await loadAll(sess.storeId)
          }
        }
        if (event === 'SIGNED_OUT') {
          setSession(null)
        }
      })
      return () => subscription.unsubscribe()
    }
  }, [])

  if (booting) return <LoadingSpinner />

  const showNav = MAIN_ROUTES.includes(location.pathname)

  return (
    <div className="max-w-lg mx-auto relative min-h-screen">
      <OfflineBanner />
      <Toast />

      <Routes>
        <Route path="/auth" element={
          !session ? <Auth /> :
          !storeId ? <Navigate to="/onboarding" replace /> :
          <Navigate to="/dashboard" replace />
        } />
        <Route path="/onboarding" element={
          <RequireAuth><Onboarding /></RequireAuth>
        } />
        <Route path="/dashboard" element={
          <RequireStore><Dashboard /></RequireStore>
        } />
        <Route path="/inventory" element={
          <RequireStore><Inventory /></RequireStore>
        } />
        <Route path="/utang" element={
          <RequireStore><Utang /></RequireStore>
        } />
        <Route path="/utang/:customerId" element={
          <RequireStore><CustomerProfile /></RequireStore>
        } />
        <Route path="/reports" element={
          <RequireStore><Reports /></RequireStore>
        } />
        <Route path="/settings" element={
          <RequireStore><Settings /></RequireStore>
        } />
        <Route path="*" element={
          <Navigate to={!session ? '/auth' : !storeId ? '/onboarding' : '/dashboard'} replace />
        } />
      </Routes>

      {showNav && <BottomNav />}
    </div>
  )
}
