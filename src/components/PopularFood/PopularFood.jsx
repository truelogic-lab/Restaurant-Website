import { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faStar } from '@fortawesome/free-solid-svg-icons';
import { useCart } from '../../context/CartContext';
import foodOne from '../../assets/food-1.jpg';
import foodTwo from '../../assets/food-2.jpg';
import foodThree from '../../assets/food-3.jpg';
import './PopularFood.css';

const popularFoods = [
  {
    id: 'breakfast',
    name: 'Breakfast food',
    price: '$120.4',
    priceValue: 120.4,
    image: foodOne
  },
  {
    id: 'lunch',
    name: 'Lunch food',
    price: '$220.4',
    priceValue: 220.4,
    image: foodTwo,
    featured: true
  },
  {
    id: 'dinner',
    name: 'Dinner food',
    price: '$220.4',
    priceValue: 220.4,
    image: foodThree
  }
];

export default function PopularFood() {
  const [active, setActive] = useState(1);
  const { addToCart } = useCart();

  const orderItem = (item) => {
    addToCart(item, 1);
  };

  return (
    <section id="menu" className="popular">
      <div className="popular-inner">
        <h2 className="popular-title">
          Most Popular <span>Food</span>
        </h2>

        <div className="popular-grid">
          {popularFoods.map((item, index) => (
            <article
              key={item.id}
              className={`popular-item${item.featured ? ' is-featured' : ''}`}
              onMouseEnter={() => setActive(index)}
            >
              <div className="popular-image-wrap">
                <img src={item.image} alt={item.name} loading="lazy" />
              </div>
              <div className="popular-meta">
                <div>
                  <h3>{item.name}</h3>
                  <div className="popular-stars" aria-label="Rated 5 out of 5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <FontAwesomeIcon key={i} icon={faStar} />
                    ))}
                  </div>
                </div>
                <div className="popular-price-col">
                  <button
                    type="button"
                    className="popular-order-btn"
                    onClick={() => orderItem(item)}
                  >
                    Order Now
                  </button>
                  <span className="popular-price">{item.price}</span>
                </div>
              </div>
            </article>
          ))}
        </div>

        <div className="popular-dots" role="tablist" aria-label="Popular food slides">
          {popularFoods.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active === index}
              aria-label={`Show ${item.name}`}
              className={`popular-dot${active === index ? ' is-active' : ''}`}
              onClick={() => setActive(index)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
