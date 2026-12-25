import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAward, faBowlFood, faTruckFast } from '@fortawesome/free-solid-svg-icons';
import './WhyChoose.css';

const reasons = [
  {
    icon: faAward,
    title: 'Quality Food',
    detail:
      'Keep healthy food readily available. When you get hungry, you’re more likely to eat'
  },
  {
    icon: faBowlFood,
    title: 'Super Taste',
    detail:
      'Keep healthy food readily available. When you get hungry, you’re more likely to eat',
    featured: true
  },
  {
    icon: faTruckFast,
    title: 'Fast Delivery',
    detail:
      'Keep healthy food readily available. When you get hungry, you’re more likely to eat'
  }
];

export default function WhyChoose() {
  return (
    <section className="why">
      <div className="why-inner">
        <h2 className="why-title">
          Why choose our <span>Food</span>
        </h2>

        <div className="why-grid">
          {reasons.map((item) => (
            <article
              key={item.title}
              className={`why-item${item.featured ? ' is-featured' : ''}`}
            >
              <span className="why-icon" aria-hidden="true">
                <FontAwesomeIcon icon={item.icon} />
              </span>
              <h3>{item.title}</h3>
              <p>{item.detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
