import { Navigate, useLocation } from 'react-router-dom'
import { useEffect, useState, type ReactNode } from 'react'
import { useAppState } from '../lib/useAppState'
import { supabase } from '../lib/supabase'
import MobileNav from './MobileNav'

export default function AppShell({ children }: { children: ReactNode }) {
  const location = useLocation()
  const { isDemo } = useAppState()
  const minimal = ['/', '/login', '/onboarding'].includes(location.pathname)

  const [signedIn, setSignedIn] = useState<boolean | null>(null)
  useEffect(() => {
    if (isDemo || !supabase) return
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session))
    })
    return () => subscription.unsubscribe()
  }, [isDemo])

  if (!isDemo && location.pathname !== '/' && location.pathname !== '/login') {
    if (signedIn === null) return <main className="app-background"><p className="loading-mark">Checking sign-in…</p></main>
    if (!signedIn) return <Navigate to="/login" replace />
    if (!['/swipe', '/for-you', '/liked', '/dna', '/onboarding', '/profile', '/settings'].includes(location.pathname)) return <Navigate to="/swipe" replace />
  }
  if (minimal) return <div className="app-background">{children}</div>
  return (
    <div className="app-background m-shell">
      <main className="app-main m-main">{children}</main>
      <MobileNav />
    </div>
  )
}
