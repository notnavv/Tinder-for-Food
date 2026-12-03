import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase, USE_MOCKS } from '../lib/supabase'

// signs in with a supabase anonymous account, so guest swipes still save
export default function GuestButton() {
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  if (USE_MOCKS || !supabase) return null
  const db = supabase

  async function start() {
    setBusy(true)
    setError(null)
    const { error } = await db.auth.signInAnonymously()
    setBusy(false)
    if (error) {
      setError('Guest mode isn’t available right now. Try creating an account instead.')
      return
    }
    navigate('/onboarding', { replace: true })
  }

  return (
    <>
      <button type="button" className="guest-link" disabled={busy} onClick={() => void start()}>
        {busy ? 'Starting…' : 'Continue as guest'}
      </button>
      {error && <p className="form-error guest-error" role="alert">{error}</p>}
    </>
  )
}
