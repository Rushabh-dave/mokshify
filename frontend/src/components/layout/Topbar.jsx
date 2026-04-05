import { useAuth } from '../../contexts/AuthContext';
import { FiMenu, FiBell, FiSearch } from 'react-icons/fi';
import './Topbar.css';

export default function Topbar({ title, subtitle, onMenuClick }) {
  const { user } = useAuth();

  return (
    <header className="topbar">
      <div className="topbar__left">
        <button className="topbar__menu-btn" onClick={onMenuClick} aria-label="Open menu">
          <FiMenu />
        </button>
        <div className="topbar__title-area">
          <h1 className="topbar__title">{title}</h1>
          {subtitle && <p className="topbar__subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="topbar__right">
        <div className="topbar__search">
          <FiSearch />
          <input type="text" placeholder="Search..." className="topbar__search-input" />
        </div>
        <button className="topbar__notification" aria-label="Notifications">
          <FiBell />
          <span className="topbar__notification-dot" />
        </button>
        <div className="topbar__profile">
          <div className="topbar__avatar">
            {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
          </div>
        </div>
      </div>
    </header>
  );
}
