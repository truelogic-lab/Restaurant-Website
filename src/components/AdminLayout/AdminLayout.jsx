import { NavLink, Link, Outlet, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faGauge,
  faReceipt,
  faCalendarCheck,
  faCamera,
  faChampagneGlasses,
  faUsers,
  faCreditCard,
  faUserShield,
  faChartColumn,
  faArrowLeft,
  faRightFromBracket
} from '@fortawesome/free-solid-svg-icons';
import { useAuth } from '../../context/AuthContext';
import './AdminLayout.css';

const links = [
  { to: '/admin', label: 'Dashboard', icon: faGauge, end: true },
  { to: '/admin/orders', label: 'Orders', icon: faReceipt },
  { to: '/admin/reservations', label: 'Reservations', icon: faCalendarCheck },
  { to: '/admin/photoshoots', label: 'Photoshoots', icon: faCamera },
  { to: '/admin/events', label: 'Events', icon: faChampagneGlasses },
  { to: '/admin/customers', label: 'Customers', icon: faUsers },
  { to: '/admin/payments', label: 'Payments', icon: faCreditCard },
  { to: '/admin/staff', label: 'Staff', icon: faUserShield },
  { to: '/admin/reports', label: 'Reports', icon: faChartColumn }
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link to="/admin" className="admin-side-brand">
          <span className="admin-side-mark">B</span>
          <span>Botanico Admin</span>
        </Link>

        <nav className="admin-side-nav" aria-label="Admin navigation">
          {links.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `admin-side-link${isActive ? ' is-active' : ''}`
              }
            >
              <FontAwesomeIcon icon={item.icon} />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-side-footer">
          <div className="admin-side-user">
            <span className="admin-side-user-name">{user?.name || 'Admin'}</span>
            <span className="admin-side-user-role">{user?.role || 'admin'}</span>
          </div>
          <div className="admin-side-footer-actions">
            <Link to="/" className="admin-side-action">
              <FontAwesomeIcon icon={faArrowLeft} />
              Back to site
            </Link>
            <button
              type="button"
              className="admin-side-action admin-side-signout"
              onClick={() => {
                logout();
                navigate('/admin/login', { replace: true });
              }}
            >
              <FontAwesomeIcon icon={faRightFromBracket} />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <Outlet />
      </div>
    </div>
  );
}
