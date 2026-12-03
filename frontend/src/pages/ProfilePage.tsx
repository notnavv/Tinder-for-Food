import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { PageHeader, PaperPanel, PrimaryButton } from '../components/ui'
import { supabase } from '../lib/supabase'
import { useAppState } from '../lib/useAppState'
import { useIsMobile } from '../lib/useIsMobile'

export default function ProfilePage() {
  const { displayName, email, saveProfile, resetDemo, avoidances, isDemo } = useAppState()
  const [draft, setDraft] = useState<string>()
  const [feedback, setFeedback] = useState<'saving' | 'saved' | 'error'>()
  const name = draft ?? displayName
  const mobile = useIsMobile()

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

  if (mobile) {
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
            <span className="m-profile-field"><span>{isDemo ? 'saved on this device' : email}</span></span>
          </div>
          <Link className="m-profile-row m-profile-link" to="/liked">Go to swipe history for more</Link>
          {name.trim() !== displayName && <PrimaryButton className="m-small-button" disabled={feedback === 'saving'}>{feedback === 'saving' ? 'Saving…' : 'Save changes'}</PrimaryButton>}
          {feedback === 'saved' && <p className="form-notice" role="status">Name saved.</p>}
          {feedback === 'error' && <p className="form-error" role="alert">Could not save your name. Try again.</p>}
        </form>
        <div className="account-actions m-account-actions">
          {isDemo
            ? <button className="back-link" onClick={() => { resetDemo(); setDraft(undefined); setFeedback(undefined) }}>Reset demo data</button>
            : <button className="back-link" onClick={() => { void supabase?.auth.signOut() }}>Sign out</button>}
        </div>
      </section>
    )
  }

  return (
    <section className="page-wrap account-page">
      <PageHeader eyebrow="Account" title="Your profile" />
      <div className="account-layout">
        <PaperPanel className="account-panel">
          <div className="profile-hero">
            <div className="profile-avatar large" aria-hidden="true">{displayName.slice(0, 1).toUpperCase()}</div>
            <div><h2>{displayName}</h2><p>{isDemo ? 'Demo profile · saved on this device' : email}</p></div>
          </div>
          <form className="stack-form" onSubmit={save}>
            <label htmlFor="profile-name">Display name</label>
            <input id="profile-name" className="pill-input" maxLength={80} value={name} disabled={feedback === 'saving'} onChange={event => { setDraft(event.target.value); setFeedback(undefined) }} />
            <PrimaryButton disabled={feedback === 'saving' || name.trim() === displayName}>{feedback === 'saving' ? 'Saving…' : 'Save name'}</PrimaryButton>
            {feedback === 'saved' && <p className="form-notice" role="status">Name saved.</p>}
            {feedback === 'error' && <p className="form-error" role="alert">Could not save your name. Try again.</p>}
          </form>
        </PaperPanel>
        <PaperPanel className="account-panel">
          <h2>Dining preferences</h2>
          <p>{avoidances ? `Filtering out ${avoidances.replace(/_/g, ' ')}` : 'No allergens selected for filtering.'}</p>
          <Link className="subtle-link" to="/onboarding">Edit preferences</Link>
        </PaperPanel>
      </div>
      <div className="account-actions">
        {isDemo ? <>
          <button className="back-link" onClick={() => { resetDemo(); setDraft(undefined); setFeedback(undefined) }}>Reset demo data</button>
        </> : <button className="back-link" onClick={() => { void supabase?.auth.signOut() }}>Sign out</button>}
      </div>
    </section>
  )
}
