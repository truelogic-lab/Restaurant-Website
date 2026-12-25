import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faLeaf,
  faFire,
  faSeedling,
  faClock,
  faLocationDot,
  faCheck
} from '@fortawesome/free-solid-svg-icons';
import foodOne from '../assets/food-1.jpg';
import foodTwo from '../assets/food-2.jpg';
import foodThree from '../assets/food-3.jpg';
import './AboutPage.css';

const values = [
  {
    icon: faSeedling,
    title: 'Garden First',
    detail:
      'Herbs, greens and seasonal vegetables are picked from the beds behind the kitchen and used the same day.'
  },
  {
    icon: faFire,
    title: 'Wood-Fired Kitchen',
    detail:
      'Pizzas, flatbreads and grilled plates are finished over an open fire with local hardwood and charcoal.'
  },
  {
    icon: faLeaf,
    title: 'Simple Ingredients',
    detail:
      'Short menus built around what the garden and nearby farms are producing right now, not year-round imports.'
  }
];

const milestones = [
  { year: '2019', title: 'The first beds', detail: 'Four raised beds and a small outdoor oven behind the house.' },
  { year: '2021', title: 'The kitchen opens', detail: 'Weekend lunches become daily service with a short seasonal menu.' },
  { year: '2023', title: 'The garden grows', detail: 'Indigenous trees, a pond garden and the shaded canopy walk are planted.' },
  { year: '2026', title: 'Botanico Kitchen', detail: 'A full restaurant, garden and events space open to the public in Ilulla.' }
];

const hours = [
  { day: 'Monday – Friday', time: '9:00 AM – 6:00 PM' },
  { day: 'Saturday', time: '9:00 AM – 4:00 PM' },
  { day: 'Sunday', time: 'Closed' }
];

export default function AboutPage() {
  return (
    <section className="about-page">
      <div className="about-inner">
        <div className="about-hero">
          <div className="about-hero-copy">
            <p className="about-eyebrow">Our Story</p>
            <h1 className="about-title">
              Food grown <span>close to the plate.</span>
            </h1>
            <p className="about-lead">
              Botanico Kitchen sits inside a working garden in Ilulla, Eldoret.
              Everything we serve starts within sight of the dining terrace —
              from the herbs on the pizza to the greens in the salad bowls.
            </p>
            <div className="about-actions">
              <Link to="/menu" className="about-primary">
                See the menu
              </Link>
              <Link to="/book" className="about-secondary">
                Book a table
              </Link>
            </div>
          </div>

          <div className="about-hero-media">
            <div className="about-hero-block" aria-hidden="true" />
            <div className="about-hero-plate">
              <img src={foodOne} alt="Botanico Kitchen dish" />
            </div>
            <div className="about-hero-small">
              <img src={foodTwo} alt="Fresh from the garden" />
            </div>
          </div>
        </div>

        <div className="about-values">
          {values.map((item) => (
            <article key={item.title} className="about-value">
              <span className="about-value-icon" aria-hidden="true">
                <FontAwesomeIcon icon={item.icon} />
              </span>
              <h2>{item.title}</h2>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>

        <div className="about-story-grid">
          <div className="about-story-copy">
            <p className="about-eyebrow">How We Cook</p>
            <h2 className="about-subtitle">
              A short menu, a long garden.
            </h2>
            <p>
              Our kitchen works with a small set of suppliers: the garden beds
              out back, a dairy in Eldoret and a wood-fired oven we run every
              service. Menus change with what is ready to pick.
            </p>
            <p>
              We keep our dishes straightforward — olive oil, good bread, live
              fire — so the produce does the work. The result is a menu that
              feels different every few weeks without ever trying to be clever.
            </p>
            <ul className="about-checks">
              <li>
                <FontAwesomeIcon icon={faCheck} />
                Daily herb and greens harvest from the garden.
              </li>
              <li>
                <FontAwesomeIcon icon={faCheck} />
                Dough prepared and proofed in-house each morning.
              </li>
              <li>
                <FontAwesomeIcon icon={faCheck} />
                Seasonal menu changed every few weeks, not every season.
              </li>
            </ul>
          </div>

          <div className="about-story-media">
            <img src={foodThree} alt="Evening service at Botanico Kitchen" />
            <div className="about-story-caption">
              <span>Evening service</span>
              <span>Garden terrace</span>
            </div>
          </div>
        </div>

        <div className="about-milestones">
          <h2 className="about-section-title">Milestones</h2>
          <ol>
            {milestones.map((item) => (
              <li key={item.year}>
                <span className="about-milestone-year">{item.year}</span>
                <div>
                  <h3>{item.title}</h3>
                  <p>{item.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="about-visit">
          <div className="about-visit-info">
            <h2 className="about-section-title">Visit us</h2>
            <dl>
              <div>
                <dt>
                  <FontAwesomeIcon icon={faLocationDot} />
                  Address
                </dt>
                <dd>Ilulla, Eldoret, Kenya</dd>
              </div>
              <div>
                <dt>
                  <FontAwesomeIcon icon={faClock} />
                  Opening hours
                </dt>
                <dd>
                  {hours.map((row) => (
                    <span key={row.day} className="about-hours-row">
                      <span>{row.day}</span>
                      <strong>{row.time}</strong>
                    </span>
                  ))}
                </dd>
              </div>
            </dl>
            <div className="about-actions">
              <Link to="/reserve" className="about-primary">
                Reserve a table
              </Link>
              <Link to="/contact" className="about-secondary">
                Contact the team
              </Link>
            </div>
          </div>

          <div className="about-visit-map">
            <iframe
              title="Botanico Kitchen location"
              src="https://www.google.com/maps?q=Botanico+Ilulla+Eldoret&output=embed"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
