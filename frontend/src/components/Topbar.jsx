import { FiMenu, FiPlus } from 'react-icons/fi'
import { Link, useLocation } from 'react-router-dom'

const pageTitles = [
  { match: /^\/$/, title: 'Dashboard' },
  { match: /^\/applications$/, title: 'Applications' },
  { match: /^\/applications\/new$/, title: 'Add application' },
  { match: /^\/applications\/[^/]+\/edit$/, title: 'Edit application' },
  { match: /^\/applications\/[^/]+$/, title: 'Application details' },
]

function Topbar({ onMenuClick }) {
  const { pathname } = useLocation()
  const title = pageTitles.find(({ match }) => match.test(pathname))?.title ?? 'Dashboard'

  return (
    <header className="topbar">
      <button
        aria-label="Open navigation menu"
        className="menu-button"
        onClick={onMenuClick}
        type="button"
      >
        <FiMenu aria-hidden="true" />
      </button>
      <div className="topbar-heading">
        <span className="topbar-eyebrow">HIRETRACK / WORKSPACE</span>
        <h1>{title}</h1>
      </div>
      <Link className="button button--primary topbar-action" to="/applications/new">
        <FiPlus aria-hidden="true" />
        <span>Add application</span>
      </Link>
    </header>
  )
}

export default Topbar
