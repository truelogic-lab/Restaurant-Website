import { useEffect, useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faPaperPlane } from '@fortawesome/free-solid-svg-icons';
import { apiGet, apiPost } from '../../lib/api';
import './Footer.css';

export default function Footer() {
  const [settings, setSettings] = useState({});
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiGet('/api/public/settings')
      .then(data => setSettings(data.settings || {}))
      .catch(err => console.error('Footer settings unavailable:', err));
  }, []);

  const subscribe = async event => {
    event.preventDefault();
    setMessage('');
    setSubmitting(true);

    try {
      await apiPost('/api/newsletter', { email });
      setMessage('Subscription successful.');
      setEmail('');
    } catch (err) {
      setMessage(err.message || 'Could not subscribe. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const hours = (settings.opening_hours || '').split(';').map(x => x.trim()).filter(Boolean);

  return (
    <footer id="contact" className="footer">
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="footer-logo-mark">B</span>
          <span className="footer-logo-text">
            {settings.restaurant_name || 'Botanico Kitchen'}
          </span>
        </div>

        <div className="footer-col">
          <h3>Opening Hours</h3>
          {hours.length
            ? hours.map((hour, index) => <p key={index}>{hour}</p>)
            : <p>Opening hours available on request.</p>}
        </div>

        <div className="footer-col">
          <h3>Contact us</h3>
          <p>{settings.restaurant_address || 'Contact us for our location'}</p>
          <p>{settings.restaurant_phone || ''}</p>
          <p>{settings.restaurant_email || ''}</p>
        </div>

        {settings.newsletter_enabled !== 'false' && (
          <div className="footer-col">
            <h3>Subscribe Us</h3>
            <form className="footer-subscribe" onSubmit={subscribe}>
              <input
                type="email"
                required
                value={email}
                onChange={event => setEmail(event.target.value)}
                placeholder="Email address"
                aria-label="Email address"
                maxLength={200}
              />
              <button type="submit" aria-label="Subscribe" disabled={submitting}>
                <FontAwesomeIcon icon={faPaperPlane} />
              </button>
            </form>
            {message && <p role="status">{message}</p>}
          </div>
        )}
      </div>
    </footer>
  );
}
