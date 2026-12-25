import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faMagnifyingGlass, faCartShopping, faBars, faXmark } from '@fortawesome/free-solid-svg-icons';
import { useCart } from '../../context/CartContext';
import './Header.css';

const navLinks = [
  { label: 'Home', href: '/' },
  { label: 'About us', href: '/#about' },
  { label: 'Menu', href: '/#menu' },
  { label: 'Testimonials', href: '/#testimonials' },
  { label: 'Contact us', href: '/#contact' }
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { totalItems } = useCart();

  return (
    <header className="header">
      <div className="header-inner">
        <a href="/" className="logo" onClick={() => setOpen(false)}>
          <span className="logo-mark">P</span>
          <span className="logo-text">Botanico Kitchen</span>
        </a>

        <nav className={`nav${open ? ' is-open' : ''}`}>
          <ul>
            {navLinks.map((link) => (
              <li key={link.label}>
                <a href={link.href} onClick={() => setOpen(false)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-actions">
          <button type="button" className="icon-btn" aria-label="Search">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
          </button>
          <button
            type="button"
            className="icon-btn cart-btn"
            aria-label="Open cart"
            onClick={() => {
              setOpen(false);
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
