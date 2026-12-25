import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faFire,
  faClock,
  faMugHot,
  faMotorcycle
} from '@fortawesome/free-solid-svg-icons';
import './LandingAbout.css';

const points = [
  {
    icon: faFire,
    title: 'Wood-Fired Kitchen',
    detail: 'Pizzas and grilled plates finished over live fire every service.'
  },
  {
    icon: faMugHot,
    title: 'Fresh Daily Menu',
    detail: 'Breads, sauces and juices prepared in-house each morning.'
  },
  {
    icon: faMotorcycle,
    title: 'Delivery & Collection',
    detail: 'Order ahead for collection at Ilulla or delivery across Eldoret.'
  },
  {
    icon: faClock,
    title: 'Open Every Day',
    detail: 'Lunch and afternoon service from 9:00 AM to 6:00 PM, Saturday to 4:00 PM.'
  }
];

export default function LandingAbout() {
  return (
    <section className="landing-about">
      <div className="landing-about-inner">
        <div className="landing-about-header">
          <h2 className="landing-about-title">
            Why Choose <span>Botanico Kitchen</span>
          </h2>
          <p className="landing-about-lead">
            A restaurant built around honest cooking, fast service and a menu
            that changes with what is fresh each week.
          </p>
        </div>

        <div className="landing-about-grid">
          {points.map((item) => (
            <article key={item.title} className="landing-about-item">
              <span className="landing-about-icon" aria-hidden="true">
                <FontAwesomeIcon icon={item.icon} />
              </span>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>

        <div className="landing-about-actions">
          <Link to="/menu" className="landing-about-primary">
            Browse the menu
          </Link>
          <Link to="/book" className="landing-about-secondary">
            Book a table
          </Link>
        </div>
      </div>
    </section>
  );
}
