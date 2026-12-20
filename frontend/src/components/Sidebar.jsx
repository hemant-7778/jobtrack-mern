import {
  FiBriefcase,
  FiGrid,
  FiPlus,
  FiTarget,
} from 'react-icons/fi'
import { NavLink } from 'react-router-dom'

const navigation = [
  { label: 'Dashboard', to: '/', icon: FiGrid, end: true },
  { label: 'Applications', to: '/applications', icon: FiBriefcase },
]

function Sidebar({ isOpen, onNavigate }) {
  return (
    <aside className={`sidebar${isOpen ? ' sidebar--open' : ''}`}>
      <NavLink aria-label="HireTrack home" className="brand" onClick={onNavigate} to="/">
        <span className="brand-mark"><FiTarget aria-hidden="true" /></span>
        <span className="brand-name">HireTrack</span>
      </NavLink>

      <div className="sidebar-label">WORKSPACE</div>
      <nav aria-label="Main navigation" className="sidebar-nav">
        {navigation.map(({ label, to, icon: Icon, end }) => (
          <NavLink
            className={({ isActive }) => `nav-link${isActive ? ' nav-link--active' : ''}`}
            end={end}
            key={to}
            onClick={onNavigate}
            to={to}
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-prompt-icon"><FiTarget aria-hidden="true" /></div>
        <p className="sidebar-prompt-title">Your next move starts here.</p>
        <p className="sidebar-prompt-copy">Keep every opportunity moving forward.</p>
        <NavLink className="sidebar-add-link" onClick={onNavigate} to="/applications/new">
          <FiPlus aria-hidden="true" />
          Add an application
        </NavLink>
      </div>
      <div className="sidebar-footer">Your Career Journey, Organized.</div>
    </aside>
  )
}

export default Sidebar
