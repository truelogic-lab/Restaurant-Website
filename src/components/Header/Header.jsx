import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMagnifyingGlass,
  faCartShopping,
  faBars,
  faXmark,
  faChevronDown,
  faTableCells,
  faCalendarCheck,
  faCamera,
  faChampagneGlasses
} from '@fortawesome/free-solid-svg-icons';
import { useCart } from '../../context/CartContext';
import './Header.css';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About us', to: '/about' },
  { label: 'Menu', to: '/menu' },
  { label: 'Plant shop', to: '/plantshop' },
  { label: 'Contact us', to: '/contact' }
];

const bookingItems = [
  {
    label: 'Book a table',
    to: '/book',
    icon: faTableCells,
    detail: 'Pick a date, zone and party size in four steps.'
  },
  {
    label: 'Reserve a table',
    to: '/reserve',
    icon: faCalendarCheck,
    detail: 'Quick reservation form with time slot.'
  },
  {
    label: 'Book a photoshoot',
    to: '/photoshoot',
    icon: faCamera,
    detail: 'Garden portrait, family or brand shoot.'
  },
  {
    label: 'Request an event',
    to: '/events',
    icon: faChampagneGlasses,
    detail: 'Private dinners, birthdays or custom events.'
  }
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [bookingsOpen, setBookingsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { totalItems } = useCart();

  const closeMenus = () => {
    setOpen(false);
    setBookingsOpen(false);
  };

  useEffect(() => {
    closeMenus();
  }, [location.pathname]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setBookingsOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') setBookingsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo" onClick={closeMenus}>
          <span className="logo-mark">B</span>
          <span className="logo-text">Botanico Kitchen</span>
        </Link>

        <nav className={`nav${open ? ' is-open' : ''}`}>
          <ul>
            {navLinks.slice(0, 4).map((link) => (
              <li key={link.to}>
                <Link to={link.to} onClick={closeMenus}>
                  {link.label}
                </Link>
              </li>
            ))}

            <li ref={dropdownRef} className="nav-dropdown">
              <button
                type="button"
                className={`nav-dropdown-trigger${bookingsOpen ? ' is-open' : ''}`}
                aria-expanded={bookingsOpen}
                aria-haspopup="true"
                onClick={() => setBookingsOpen((v) => !v)}
              >
                Bookings
                <FontAwesomeIcon icon={faChevronDown} />
              </button>

              <div className={`nav-dropdown-panel${bookingsOpen ? ' is-open' : ''}`}>
                {bookingItems.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={closeMenus}
                    className="nav-dropdown-item"
                  >
                    <span className="nav-dropdown-icon" aria-hidden="true">
                      <FontAwesomeIcon icon={item.icon} />
                    </span>
                    <span className="nav-dropdown-text">
                      <span className="nav-dropdown-title">{item.label}</span>
                      <span className="nav-dropdown-detail">{item.detail}</span>
                    </span>
                  </Link>
                ))}
              </div>
            </li>

            <li>
              <Link to="/contact" onClick={closeMenus}>
                Contact us
              </Link>
            </li>
          </ul>

          <Link to="/book" className="nav-mobile-cta" onClick={closeMenus}>
            Book a table
          </Link>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            aria-label="Search"
            onClick={() => {
              closeMenus();
              navigate('/search');
            }}
          >
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </button>
          <button
            type="button"
            className="icon-btn cart-btn"
            aria-label="Open cart"
            onClick={() => {
              closeMenus();
              navigate('/cart');
            }}
          >
            <FontAwesomeIcon icon={faCartShopping} />
            {totalItems > 0 && <span className="cart-badge">{totalItems}</span>}
          </button>
          <Link to="/book" className="header-cta">
            Book a table
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            <FontAwesomeIcon icon={open ? faXmark : faBars} />
          </button>
        </div>
      </div>
    </header>
  );
}
