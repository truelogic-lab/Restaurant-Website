import { Link } from 'react-router-dom';
import foodAbout from '../../assets/food-2.jpg';
import './About.css';

export default function About() {
  return (
    <section id="about" className="about-section">
      <div className="about-inner">
        <div className="about-visual">
          <div className="about-block" aria-hidden="true" />
          <div className="about-plate">
            <img src={foodAbout} alt="Freshly prepared kitchen dish" />
          </div>
        </div>

        <div className="about-copy">
          <h2 className="about-title">
            About <span>Us</span>
          </h2>
          <p className="about-lead">
            Botanico Kitchen is a neighbourhood restaurant in Ilulla, Eldoret,
            serving wood-fired pizzas, seasonal plates, fresh juices and
            coffee. Everything is prepared to order from local produce, and
            tables are open every day from 9:00 AM to 6:00 PM.
          </p>
          <Link to="/about" className="about-btn">
            View More
          </Link>
        </div>
      </div>
    </section>
  );
}
