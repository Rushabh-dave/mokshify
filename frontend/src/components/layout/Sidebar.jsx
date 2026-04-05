import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import {
  FiGrid,
  FiCalendar,
  FiShoppingBag,
  FiUser,
  FiLogOut,
  FiVideo,
  FiMenu,
  FiX,
} from 'react-icons/fi';
import './Sidebar.css';

const panditLinks = [
  { to: '/pandit/dashboard', icon: <FiGrid />, label: 'Dashboard' },
  { to: '/pandit/events', icon: <FiCalendar />, label: 'Events' },
  { to: '/pandit/orders', icon: <FiShoppingBag />, label: 'Orders' },
  { to: '/pandit/profile', icon: <FiUser />, label: 'Profile' },
];

const userLinks = [
  { to: '/user/dashboard', icon: <FiGrid />, label: 'Dashboard' },
  { to: '/user/orders', icon: <FiShoppingBag />, label: 'My Orders' },
  { to: '/user/profile', icon: <FiUser />, label: 'Profile' },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === 'pandit' ? panditLinks : userLinks;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}>
        <div className="sidebar__header">
          <div className="sidebar__brand">
            <span className="sidebar__brand-icon">🕉</span>
            <span className="sidebar__brand-text">Mokshify</span>
          </div>
          <button className="sidebar__close" onClick={onClose} aria-label="Close sidebar">
            <FiX />
          </button>
        </div>

        <nav className="sidebar__nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `sidebar__link ${isActive ? 'sidebar__link--active' : ''}`
              }
              onClick={onClose}
            >
              <span className="sidebar__link-icon">{link.icon}</span>
              <span className="sidebar__link-label">{link.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__footer">
          <div className="sidebar__user">
            <div className="sidebar__avatar">
              {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
            </div>
            <div className="sidebar__user-info">
              <p className="sidebar__user-name">{user?.full_name}</p>
              <p className="sidebar__user-role">{user?.role === 'pandit' ? 'Pandit' : 'User'}</p>
            </div>
          </div>
          <button className="sidebar__logout" onClick={handleLogout}>
            <FiLogOut />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
