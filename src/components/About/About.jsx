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
            <img src={foodAbout} alt="Freshly prepared garden dish" />
          </div>
        </div>

        <div className="about-copy">
          <h2 className="about-title">
            About <span>Us</span>
          </h2>
          <p className="about-lead">
            Keep healthy food readily available. When you get hungry, you’re
            more likely to eat the first thing you see on the counter. Keep
            healthy food readily available. When you get hungry, you’re more
            likely to eat the first thing you see on the counter. Keep healthy
            food readily available
          </p>
          <Link to="/menu" className="about-btn">
            View More
          </Link>
        </div>
      </div>
    </section>
  );
}
