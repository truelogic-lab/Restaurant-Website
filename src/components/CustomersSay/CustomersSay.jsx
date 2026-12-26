import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import { apiPost } from '../../lib/api';
import foodOne from '../../assets/food-1.jpg';
import foodTwo from '../../assets/food-2.jpg';
import './CustomersSay.css';

export default function CustomersSay() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: 'idle', message: '' });
  const [busy, setBusy] = useState(false);

  const subscribe = async (event) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^\S+@\S+\.\S+$/.test(trimmed)) {
      setStatus({ type: 'error', message: 'Enter a valid email address.' });
      return;
    }
    setBusy(true);
    setStatus({ type: 'idle', message: '' });
    try {
      await apiPost('/api/newsletter', { email: trimmed });
      setStatus({ type: 'ok', message: 'Thank you. You are subscribed.' });
      setEmail('');
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Could not subscribe' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section id="newsletter" className="say">
      <div className="say-inner">
        <h2 className="say-title">Stay <span>Updated</span></h2>

        <div className="say-layout">
          <div className="say-copy">
            <p className="say-quote">
              Subscribe for seasonal menus, garden events and kitchen updates.
            </p>

            <form className="say-form" onSubmit={subscribe} noValidate>
              <label htmlFor="say-email" className="say-label">Email Address</label>
              <div className="say-form-row">
                <input
                  id="say-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (status.type !== 'idle') setStatus({ type: 'idle', message: '' });
                  }}
                  placeholder="name@example.com"
                  autoComplete="email"
                />
                <button type="submit" className="say-submit" disabled={busy}>
                  {busy ? '…' : 'Subscribe'}
                </button>
              </div>
            </form>

            {status.type !== 'idle' && (
              <p className={`say-status${status.type === 'ok' ? ' is-ok' : ' is-error'}`} role="status">
                {status.message}
              </p>
            )}

            <div className="say-controls">
              <button type="button" className="say-arrow" aria-label="Previous">
                <FontAwesomeIcon icon={faArrowLeft} />
              </button>
              <div className="say-thumbs">
                <span className="say-thumb is-active"><img src={foodTwo} alt="" /></span>
                <span className="say-thumb"><img src={foodOne} alt="" /></span>
              </div>
              <button type="button" className="say-arrow" aria-label="Next">
                <FontAwesomeIcon icon={faArrowRight} />
              </button>
            </div>
          </div>

          <div className="say-visual">
            <div className="say-block" aria-hidden="true" />
            <div className="say-plate">
              <img src={foodOne} alt="Botanico Kitchen dish" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
