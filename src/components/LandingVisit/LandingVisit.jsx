import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLocationDot,
  faClock,
  faPhone
} from '@fortawesome/free-solid-svg-icons';
import { apiGet } from '../../lib/api';
import foodHero from '../../assets/food-3.jpg';
import './LandingVisit.css';

export default function LandingVisit() {
  const [settings, setSettings] = useState({});

  useEffect(() => {
    apiGet('/api/public/settings')
      .then(data => setSettings(data.settings || {}))
      .catch(err => console.error('Visit settings unavailable:', err));
  }, []);

  return (
    <section className="landing-visit">
      <div className="landing-visit-inner">
        <div className="landing-visit-copy">
          <p className="landing-visit-eyebrow">
            {settings.restaurant_address || 'Visit Botanico Kitchen'}
          </p>
          <h2 className="landing-visit-title">
            Come for lunch, <span>stay for coffee.</span>
          </h2>
          <p className="landing-visit-lead">
            Visit us for a meal, book a table or order from our kitchen.
          </p>

          <dl className="landing-visit-facts">
            <div>
              <dt><FontAwesomeIcon icon={faLocationDot} /> Location</dt>
              <dd>{settings.restaurant_address || 'Contact us for our location'}</dd>
            </div>
            <div>
              <dt><FontAwesomeIcon icon={faClock} /> Hours</dt>
              <dd>{settings.opening_hours || 'Contact us for opening hours'}</dd>
            </div>
            <div>
              <dt><FontAwesomeIcon icon={faPhone} /> Phone / WhatsApp</dt>
              <dd>{settings.restaurant_phone || 'Contact us'}</dd>
            </div>
          </dl>

          <div className="landing-visit-actions">
            <Link to="/book" className="landing-visit-primary">Book a table</Link>
            <Link to="/menu" className="landing-visit-secondary">Order online</Link>
          </div>
        </div>

        <div className="landing-visit-media">
          <img src={foodHero} alt="Botanico Kitchen dining" loading="lazy" />
        </div>
      </div>
    </section>
  );
}
