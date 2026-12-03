import { NavLink } from 'react-router-dom'

function Icon({ name }: { name: 'profile' | 'settings' | 'cards' }) {
  return <img className={`m-nav-icon m-nav-icon-${name}`} src={`/figma/icon-${name}.svg`} alt="" draggable={false} />
}

function SparkleIcon() {
  return (
    <svg className="m-nav-icon" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#4d3324" strokeWidth="1.4" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 3c.6 4.2 2.3 6.4 7 7-4.7.6-6.4 2.8-7 7-.6-4.2-2.3-6.4-7-7 4.7-.6 6.4-2.8 7-7Z" />
      <path d="M18.5 15.5c.2 1.4.8 2.1 2.3 2.3-1.5.2-2.1.9-2.3 2.3-.2-1.4-.8-2.1-2.3-2.3 1.5-.2 2.1-.9 2.3-2.3Z" />
    </svg>
  )
}

function DnaIcon() {
  return (
    <svg className="m-nav-icon" width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="#4d3324" strokeWidth="1.4" strokeLinecap="round" aria-hidden="true">
      <path d="M7 3c0 5 10 7 10 12 0 2.5-2.5 4-5 6M17 3c0 5-10 7-10 12 0 2.5 2.5 4 5 6M8 5h8M9 8h6M8 14h8M8 17h8" />
    </svg>
  )
}

const circle = ({ isActive }: { isActive: boolean }) => `m-nav-circle${isActive ? ' active' : ''}`
const inPill = ({ isActive }: { isActive: boolean }) => `m-nav-pill-item${isActive ? ' active' : ''}`

// bottom nav from the figma (glass pill + glass circles)
export default function MobileNav() {
  return (
    <nav className="m-nav" aria-label="Main navigation">
      <div className="m-nav-pill">
        <NavLink to="/profile" className={inPill} aria-label="Profile"><Icon name="profile" /></NavLink>
        <NavLink to="/settings" className={inPill} aria-label="Settings"><Icon name="settings" /></NavLink>
      </div>
      <NavLink to="/swipe" className={circle} aria-label="Swipe deck"><Icon name="cards" /></NavLink>
      <NavLink to="/for-you" className={circle} aria-label="For you"><SparkleIcon /></NavLink>
      <NavLink to="/dna" className={circle} aria-label="Food DNA"><DnaIcon /></NavLink>
    </nav>
  )
}
