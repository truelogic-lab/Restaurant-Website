import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faStar } from '@fortawesome/free-solid-svg-icons';
import { useCart } from '../../context/CartContext';
import { apiGet } from '../../lib/api';
import { resolveImage } from '../../lib/imageMap';
import './PopularFood.css';

const formatKes = value => `KES ${Number(value).toLocaleString('en-KE')}`;

export default function PopularFood() {
  const { addToCart } = useCart();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    apiGet('/api/public/menu')
      .then(data => {
        if (!active) return;
        setItems((Array.isArray(data?.items) ? data.items : []).filter(item => item.featured).slice(0, 3));
      })
      .catch(err => {
        if (active) setError(err.message || 'Could not load popular food');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => { active = false; };
  }, []);

  const orderItem = item => {
    addToCart({
      id: `menu-${item.id}`,
      productId: item.id,
      productType: 'menu',
      name: item.name,
      priceValue: Number(item.price),
      image: resolveImage(item.image),
      instructions: ''
    }, 1);
  };

  return (
    <section id="menu" className="popular">
      <div className="popular-inner">
        <h2 className="popular-title">Most Popular <span>Food</span></h2>

        {loading && <p>Loading featured dishes…</p>}
        {error && <p role="alert">{error}</p>}

        {!loading && !error && items.length === 0 && (
          <p>No featured dishes available at the moment.</p>
        )}

        {items.length > 0 && (
          <div className="popular-grid">
            {items.map(item => (
              <article key={item.id} className="popular-item">
                <div className="popular-image-wrap">
                  <img src={resolveImage(item.image)} alt={item.name} loading="lazy" />
                </div>
                <div className="popular-meta">
                  <div>
                    <h3>{item.name}</h3>
                    <div className="popular-stars" aria-label="Featured dish">
                      <FontAwesomeIcon icon={faStar} />
                    </div>
                  </div>
                  <div className="popular-price-col">
                    <button
                      type="button"
                      className="popular-order-btn"
                      onClick={() => orderItem(item)}
                    >
                      Add to cart
                    </button>
                    <span className="popular-price">{formatKes(item.price)}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        <div style={{ textAlign: 'center', marginTop: 24 }}>
          <Link to="/menu">View full menu</Link>
        </div>
      </div>
    </section>
  );
}
