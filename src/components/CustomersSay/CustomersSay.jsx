import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faStar, faArrowLeft, faArrowRight } from '@fortawesome/free-solid-svg-icons';
import foodOne from '../../assets/food-1.jpg';
import foodTwo from '../../assets/food-2.jpg';
import './CustomersSay.css';

export default function CustomersSay() {
  return (
    <section id="testimonials" className="say">
      <div className="say-inner">
        <h2 className="say-title">
          Customers <span>Say</span>
        </h2>

        <div className="say-layout">
          <div className="say-copy">
            <div className="say-person">
              <span className="say-avatar" aria-hidden="true">
                <img src={foodOne} alt="" />
              </span>
              <h3>Mary Lukach</h3>
            </div>

            <div className="say-stars" aria-label="Rated 5 out of 5">
              {Array.from({ length: 5 }).map((_, i) => (
                <FontAwesomeIcon key={i} icon={faStar} />
              ))}
            </div>

            <p className="say-quote">
              “Keep healthy food readily available. When you get hungry, you’re
              more likely to eat keep healthy food readily available. When you
              get hungry, you’re more likely to eat”
            </p>

            <div className="say-controls">
              <button type="button" className="say-arrow" aria-label="Previous review">
                <FontAwesomeIcon icon={faArrowLeft} />
              </button>
              <div className="say-thumbs">
                <span className="say-thumb is-active">
                  <img src={foodTwo} alt="Guest" />
                </span>
                <span className="say-thumb">
                  <img src={foodOne} alt="Guest" />
                </span>
                <span className="say-thumb">
                  <img src={foodTwo} alt="Guest" />
                </span>
              </div>
              <button type="button" className="say-arrow" aria-label="Next review">
                <FontAwesomeIcon icon={faArrowRight} />
              </button>
            </div>
          </div>

          <div className="say-visual">
            <div className="say-block" aria-hidden="true" />
            <div className="say-plate">
              <img src={foodOne} alt="Restaurant plate" />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
