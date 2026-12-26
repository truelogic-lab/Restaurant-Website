import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMagnifyingGlass, faMinus, faPlus, faLeaf,
  faTruckFast, faHandHoldingHeart
} from '@fortawesome/free-solid-svg-icons';
import { useCart } from '../context/CartContext';
import { apiGet } from '../lib/api';
import { resolveImage } from '../lib/imageMap';
import './PlantshopPage.css';

const formatKes = (amount) => `KES ${Number(amount).toLocaleString('en-KE')}`;

const perks = [
  { icon: faLeaf, title: 'Healthy Stock', detail: 'Plants grown and inspected on the nursery benches before sale.' },
  { icon: faTruckFast, title: 'Eldoret Delivery', detail: 'Same-day delivery for orders placed before midday.' },
  { icon: faHandHoldingHeart, title: 'Aftercare', detail: 'Free repotting advice for the first month after purchase.' }
];

export default function PlantshopPage() {
  const { addToCart, totalItems } = useCart();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [quantities, setQuantities] = useState({});
  const [addedNotice, setAddedNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiGet('/api/public/plants')
      .then((data) => {
        if (cancelled) return;
        setProducts(Array.isArray(data?.products) ? data.products : []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load plants');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category)));
    return ['All', ...unique];
  }, [products]);

  const visiblePlants = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((plant) => {
      const matchCategory = activeCategory === 'All' || plant.category === activeCategory;
      if (!matchCategory) return false;
      if (!q) return true;
      return (
        plant.name.toLowerCase().includes(q) ||
        (plant.description || '').toLowerCase().includes(q) ||
        plant.category.toLowerCase().includes(q) ||
        (plant.care || '').toLowerCase().includes(q)
      );
    });
  }, [products, activeCategory, search]);

  const adjustQuantity = (id, delta) => {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  const handleAddToCart = (plant) => {
    const qty = quantities[plant.id] || 1;
    addToCart(
      {
        id: `plant-${plant.id}`,
        productId: plant.id,
        productType: 'plant',
        name: plant.name,
        price: formatKes(plant.price),
        priceValue: Number(plant.price),
        image: resolveImage(plant.image)
      },
      qty
    );
    setQuantities((prev) => ({ ...prev, [plant.id]: 0 }));
    setAddedNotice(`Added ${qty} x ${plant.name} to cart`);
  };

  return (
    <section className="plantshop">
      <div className="plantshop-inner">
        <div className="plantshop-header">
          <div>
            <p className="plantshop-eyebrow">Nursery</p>
            <h1 className="plantshop-title">The <span>Plant Shop</span></h1>
            <p className="plantshop-lead">
              Indoor and outdoor plants, herbs, succulents and planters from the Botanico nursery.
              Order for delivery across Eldoret or collect from the gate.
            </p>
          </div>
          <Link to="/cart" className="plantshop-cart-link">
            View cart{totalItems > 0 ? ` (${totalItems})` : ''}
          </Link>
        </div>

        <div className="plantshop-controls">
          <div className="plantshop-search">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search plants, herbs or pots"
              aria-label="Search plant shop"
            />
          </div>
          <div className="plantshop-tabs" role="tablist" aria-label="Plant categories">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={activeCategory === cat}
                className={`plantshop-tab${activeCategory === cat ? ' is-active' : ''}`}
                onClick={() => setActiveCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {loading && <div className="plantshop-empty"><p>Loading plant shop…</p></div>}
        {error && <div className="plantshop-empty"><p>{error}</p></div>}
        {!loading && !error && visiblePlants.length === 0 && (
          <div className="plantshop-empty">
            <p>No plants match “{search.trim()}” in {activeCategory === 'All' ? 'any category' : activeCategory}.</p>
            <button
              type="button"
              className="plantshop-empty-reset"
              onClick={() => { setSearch(''); setActiveCategory('All'); }}
            >
              Clear filters
            </button>
          </div>
        )}

        {!loading && !error && visiblePlants.length > 0 && (
          <div className="plantshop-grid">
            {visiblePlants.map((plant, index) => {
              const quantity = quantities[plant.id] || 0;
              return (
                <article key={plant.id} className="plantshop-item">
                  <div className="plantshop-item-media">
                    <img src={resolveImage(plant.image, index)} alt={plant.name} loading="lazy" />
                    <span className="plantshop-item-category">{plant.category}</span>
                  </div>
                  <div className="plantshop-item-body">
                    <div className="plantshop-item-top">
                      <h2>{plant.name}</h2>
                      <span className="plantshop-item-price">{formatKes(plant.price)}</span>
                    </div>
                    <p className="plantshop-item-desc">{plant.description}</p>
                    <p className="plantshop-item-meta">
                      {(plant.size || '') + (plant.care ? ' · ' + plant.care : '')}
                    </p>
                    <div className="plantshop-item-controls">
                      <div className="plantshop-quantity">
                        <button
                          type="button"
                          onClick={() => adjustQuantity(plant.id, -1)}
                          disabled={quantity === 0}
                          aria-label={`Remove one ${plant.name}`}
                        >
                          <FontAwesomeIcon icon={faMinus} />
                        </button>
                        <span>{quantity || 1}</span>
                        <button
                          type="button"
                          onClick={() => adjustQuantity(plant.id, 1)}
                          aria-label={`Add one ${plant.name}`}
                        >
                          <FontAwesomeIcon icon={faPlus} />
                        </button>
                      </div>
                      <button
                        type="button"
                        className="plantshop-add-btn"
                        onClick={() => handleAddToCart(plant)}
                      >
                        Add To Cart
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {addedNotice && (
          <div className="plantshop-notice" role="status">
            <span>{addedNotice}</span>
            <Link to="/cart">Review cart</Link>
          </div>
        )}

        <div className="plantshop-perks">
          {perks.map((perk) => (
            <article key={perk.title} className="plantshop-perk">
              <span className="plantshop-perk-icon" aria-hidden="true">
                <FontAwesomeIcon icon={perk.icon} />
              </span>
              <div>
                <h3>{perk.title}</h3>
                <p>{perk.detail}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
