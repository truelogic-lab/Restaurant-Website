import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import foodOne from '../../assets/food-1.jpg';
import foodTwo from '../../assets/food-2.jpg';
import './CustomersSay.css';

export default function CustomersSay() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('');

  const subscribe = (event) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^\S+@\S+\.\S+$/.test(trimmed)) {
      setStatus('Enter a valid email address.');
      return;
    }
    setStatus('Thank you. You are subscribed.');
    setEmail('');
  };

  return (
    <section id="newsletter" className="say">
      <div className="say-inner">
        <h2 className="say-title">
          Stay <span>Updated</span>
        </h2>

        <div className="say-layout">
          <div className="say-copy">
            <p className="say-quote">
              Subscribe for seasonal menus, garden events and kitchen updates.
            </p>

            <form className="say-form" onSubmit={subscribe} noValidate>
              <label htmlFor="say-email" className="say-label">
                Email Address
              </label>
              <div className="say-form-row">
                <input
                  id="say-email"
                  type="email"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    if (status) setStatus('');
                  }}
                  placeholder="name@example.com"
                  autoComplete="email"
                />
                <button type="submit" className="say-submit">
                  Subscribe
                </button>
              </div>
            </form>

            {status && (
              <p className={`say-status${status.startsWith('Thank') ? ' is-ok' : ' is-error'}`} role="status">
                {status}
              </p>
            )}

            <div className="say-controls">
              <button type="button" className="say-arrow" aria-label="Previous">
                <FontAwesomeIcon icon={faArrowLeft} />
              </button>
              <div className="say-thumbs">
                <span className="say-thumb is-active">
                  <img src={foodTwo} alt="" />
                </span>
                <span className="say-thumb">
                  <img src={foodOne} alt="" />
                </span>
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
