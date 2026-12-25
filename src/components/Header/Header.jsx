import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faCartShopping, faBars, faXmark, faChevronDown } from '@fortawesome/free-solid-svg-icons';
import { useCart } from '../../context/CartContext';
import './Header.css';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About us', to: '/about' },
  { label: 'Menu', to: '/menu' },
  { label: 'Testimonials', to: '/testimonials' },
  {
    label: 'Bookings',
    children: [
      { label: 'Book a table', to: '/book' },
      { label: 'Reserve', to: '/reserve' },
      { label: 'Book a photoshoot', to: '/photoshoot' },
      { label: 'Request an event', to: '/events' }
    ]
  },
  { label: 'Contact us', to: '/contact' }
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const [bookingsOpen, setBookingsOpen] = useState(false);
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

  return (
    <header className="header">
      <div className="header-inner">
        <Link to="/" className="logo" onClick={closeMenus}>
          <span className="logo-mark">B</span>
          <span className="logo-text">Botanico Kitchen</span>
        </Link>

        <nav className={`nav${open ? ' is-open' : ''}`}>
          <ul>
            {navLinks.map((link) =>
              link.children ? (
                <li key={link.label} className="nav-dropdown">
                  <button
                    type="button"
                    className="nav-dropdown-trigger"
                    aria-expanded={bookingsOpen}
                    onClick={() => setBookingsOpen((v) => !v)}
                  >
                    {link.label}
                    <FontAwesomeIcon icon={faChevronDown} />
                  </button>
                  <ul className={`nav-dropdown-menu${bookingsOpen ? ' is-open' : ''}`}>
                    {link.children.map((child) => (
                      <li key={child.to}>
                        <Link to={child.to} onClick={closeMenus}>
                          {child.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </li>
              ) : (
                <li key={link.to}>
                  <Link to={link.to} onClick={closeMenus}>
                    {link.label}
                  </Link>
                </li>
              )
            )}
          </ul>
        </nav>

        <div className="header-actions">
          <button type="button" className="icon-btn" aria-label="Search" onClick={() => { closeMenus(); navigate('/search'); }}>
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
          <button
            type="button"
            className="menu-toggle"
            aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen((v) => !v)}
          >
            <FontAwesomeIcon icon={open ? faXmark : faBars} />
          </button>
        </div>
      </div>
    </header>
  );
}
