import { Link } from 'react-router-dom';
import foodMain from '../../assets/food-1.jpg';
import foodSide from '../../assets/food-2.jpg';
import foodSideTwo from '../../assets/food-3.jpg';
import './Hero.css';

export default function Hero() {
  return (
    <section id="home" className="hero">
      <div className="hero-inner">
        <div className="hero-copy">
          <p className="hero-eyebrow">— Restaurant</p>
          <h1 className="hero-title">
            We Serve
            <br />
            Delicious <span>Food</span>
          </h1>
          <p className="hero-lead">
            Freshly prepared plates, wood-fired pizza and cold drinks served
            daily in Ilulla, Eldoret. Dine in, collect or order delivery.
          </p>
          <Link to="/menu" className="hero-btn">
            See Menu
          </Link>
        </div>

        <div className="hero-visual">
          <div className="hero-curve" aria-hidden="true" />
          <div className="hero-plate-main">
            <img src={foodMain} alt="Signature grilled platter" />
          </div>
          <div className="hero-plate hero-plate-top">
            <img src={foodSide} alt="Fresh bowl of vegetables" />
          </div>
          <div className="hero-plate hero-plate-bottom">
            <img src={foodSideTwo} alt="Garden salad plate" />
          </div>
          <div className="hero-plate hero-plate-mini">
            <img src={foodSide} alt="Side dish" />
          </div>
        </div>
      </div>
    </section>
  );
}
