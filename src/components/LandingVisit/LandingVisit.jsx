import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLocationDot,
  faClock,
  faPhone
} from '@fortawesome/free-solid-svg-icons';
import foodHero from '../../assets/food-3.jpg';
import './LandingVisit.css';

export default function LandingVisit() {
  return (
    <section className="landing-visit">
      <div className="landing-visit-inner">
        <div className="landing-visit-copy">
          <p className="landing-visit-eyebrow">Find us in Ilulla</p>
          <h2 className="landing-visit-title">
            Come for lunch, <span>stay for coffee.</span>
          </h2>
          <p className="landing-visit-lead">
            Drop in for a quick meal or book a table for a longer afternoon.
            Delivery across Eldoret and collection from the kitchen are also
            available.
          </p>

          <dl className="landing-visit-facts">
            <div>
              <dt>
                <FontAwesomeIcon icon={faLocationDot} />
                Location
              </dt>
              <dd>Ilulla, Eldoret, Kenya</dd>
            </div>
            <div>
              <dt>
                <FontAwesomeIcon icon={faClock} />
                Hours
              </dt>
              <dd>Mon–Fri 9:00 AM – 6:00 PM · Sat 9:00 AM – 4:00 PM · Sun closed</dd>
            </div>
            <div>
              <dt>
                <FontAwesomeIcon icon={faPhone} />
                Phone / WhatsApp
              </dt>
              <dd>+254 136 726 609</dd>
            </div>
          </dl>

          <div className="landing-visit-actions">
            <Link to="/book" className="landing-visit-primary">
              Book a table
            </Link>
            <Link to="/menu" className="landing-visit-secondary">
              Order online
            </Link>
          </div>
        </div>

        <div className="landing-visit-media">
          <img src={foodHero} alt="Botanico Kitchen dining" loading="lazy" />
        </div>
      </div>
    </section>
  );
}
