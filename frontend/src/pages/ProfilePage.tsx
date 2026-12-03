import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader, PrimaryButton } from '../components/ui'
import { supabase } from '../lib/supabase'
import { useAppState } from '../lib/useAppState'

export default function ProfilePage() {
  const { displayName, email, saveProfile, resetDemo, isDemo, isGuest } = useAppState()
  const [draft, setDraft] = useState<string>()
  const [feedback, setFeedback] = useState<'saving' | 'saved' | 'error'>()
  const name = draft ?? displayName

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFeedback('saving')
    try {
      await saveProfile(name.trim() || 'Food explorer')
      setDraft(undefined)
      setFeedback('saved')
    } catch {
      setFeedback('error')
    }
  }

  return (
    <section className="page-wrap m-profile">
      <PageHeader eyebrow="Personalize" title="Your profile" description="Tune the defaults behind your deck." />
      <form className="paper-panel m-profile-card" onSubmit={save}>
        <div className="m-profile-hero">
          <span className="m-profile-avatar" aria-hidden="true">{displayName.slice(0, 1).toUpperCase()}</span>
          <span>Profile picture</span>
        </div>
        <label className="m-profile-row" htmlFor="profile-name">
          <span>Name:</span>
          <span className="m-profile-field">
            <input id="profile-name" maxLength={80} value={name} disabled={feedback === 'saving'} onChange={event => { setDraft(event.target.value); setFeedback(undefined) }} />
            <img src="/figma/icon-edit-pencil.svg" alt="" />
          </span>
        </label>
        <div className="m-profile-row">
          <span>Email:</span>
          <span className="m-profile-field"><span>{isDemo ? 'saved on this device' : isGuest ? 'guest, no email' : email}</span></span>
        </div>
        <Link className="m-profile-row m-profile-link" to="/liked">Go to swipe history for more</Link>
        {name.trim() !== displayName && <PrimaryButton className="m-small-button" disabled={feedback === 'saving'}>{feedback === 'saving' ? 'Saving…' : 'Save changes'}</PrimaryButton>}
        {feedback === 'saved' && <p className="form-notice" role="status">Name saved.</p>}
        {feedback === 'error' && <p className="form-error" role="alert">Could not save your name. Try again.</p>}
      </form>
      <div className="account-actions m-account-actions">
        {isDemo
          ? <button className="back-link" onClick={() => { resetDemo(); setDraft(undefined); setFeedback(undefined) }}>Reset demo data</button>
          : <button className="back-link" onClick={() => {
                // a guest can't sign back in, so make sure they mean it
                if (isGuest && !window.confirm('Leave guest mode? Your swipes stay saved, but you won’t be able to get back into this guest account.')) return
                void supabase?.auth.signOut()
              }}>{isGuest ? 'Leave guest mode' : 'Sign out'}</button>}
      </div>
    </section>
  )
}
