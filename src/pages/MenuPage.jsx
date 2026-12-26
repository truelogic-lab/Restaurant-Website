import { useMemo, useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faStar, faMinus, faPlus, faMagnifyingGlass } from '@fortawesome/free-solid-svg-icons';
import { useCart } from '../context/CartContext';
import { apiGet } from '../lib/api';
import { resolveImage } from '../lib/imageMap';
import './MenuPage.css';

const formatKes = (amount) => `KES ${Number(amount).toLocaleString('en-KE')}`;

export default function MenuPage() {
  const { addToCart, totalItems } = useCart();
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState(['All']);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [quantities, setQuantities] = useState({});
  const [instructions, setInstructions] = useState({});
  const [openInstructions, setOpenInstructions] = useState({});
  const [addedNotice, setAddedNotice] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    apiGet('/api/public/menu')
      .then((data) => {
        if (cancelled) return;
        const menuItems = Array.isArray(data?.items)
          ? data.items.filter((item) => item && typeof item === 'object')
          : [];

        const menuCategories = Array.isArray(data?.categories)
          ? data.categories
              .filter((category) => category && typeof category.name === 'string' && category.name.trim())
              .map((category) => category.name.trim())
          : [];

        setItems(menuItems);
        setCategories(['All', ...new Set(menuCategories)]);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load menu');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((item) => {
      const inCategory = activeCategory === 'All' || item.category === activeCategory;
      if (!inCategory) return false;
      if (!q) return true;
      return (
        String(item.name || '').toLowerCase().includes(q) ||
        String(item.description || '').toLowerCase().includes(q) ||
        String(item.category || '').toLowerCase().includes(q)
      );
    });
  }, [items, activeCategory, search]);

  const adjustQuantity = (id, delta) => {
    setQuantities((prev) => {
      const next = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: next };
    });
  };

  const toggleInstructions = (id) => {
    setOpenInstructions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddToCart = (item) => {
    const qty = quantities[item.id] || 1;
    const note = (instructions[item.id] || '').trim();
    addToCart(
      {
        id: `menu-${item.id}`,
        productId: item.id,
        productType: 'menu',
        name: item.name,
        price: formatKes(item.price),
        priceValue: Number(item.price),
        image: resolveImage(item.image),
        instructions: note
      },
      qty
    );
    setQuantities((prev) => ({ ...prev, [item.id]: 0 }));
    setInstructions((prev) => ({ ...prev, [item.id]: '' }));
    setOpenInstructions((prev) => ({ ...prev, [item.id]: false }));
    setAddedNotice(`Added ${qty} x ${item.name} to cart`);
  };

  return (
    <section className="menu-page">
      <div className="menu-inner">
        <div className="menu-header">
          <div>
            <p className="menu-eyebrow">Outdoor Kitchen &amp; Bar</p>
            <h1 className="menu-title">Our <span>Menu</span></h1>
            <p className="menu-lead">
              Everything is prepared to order in the kitchen using fresh local produce.
            </p>
          </div>
          <Link to="/cart" className="menu-cart-link">
            View cart{totalItems > 0 ? ` (${totalItems})` : ''}
          </Link>
        </div>

        <div className="menu-controls">
          <div className="menu-search">
            <FontAwesomeIcon icon={faMagnifyingGlass} />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes, drinks or ingredients"
              aria-label="Search menu"
            />
          </div>
          <div className="menu-tabs" role="tablist" aria-label="Menu categories">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={activeCategory === category}
                className={`menu-tab${activeCategory === category ? ' is-active' : ''}`}
                onClick={() => setActiveCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {loading && <p className="menu-empty"><span>Loading menu…</span></p>}
        {error && <p className="menu-empty"><span>{error}</span></p>}
        {!loading && !error && visibleItems.length === 0 && (
          <div className="menu-empty">
            <p>No dishes match “{search.trim()}” in {activeCategory === 'All' ? 'any category' : activeCategory}.</p>
            <button
              type="button"
              className="menu-empty-reset"
              onClick={() => { setSearch(''); setActiveCategory('All'); }}
            >
              Clear filters
            </button>
          </div>
        )}

        {!loading && !error && visibleItems.length > 0 && (
          <div className="menu-grid">
            {visibleItems.map((item, index) => {
              const quantity = quantities[item.id] || 0;
              const noteOpen = openInstructions[item.id];
              return (
                <article key={item.id} className="menu-item">
                  <div className="menu-item-media">
                    <img src={resolveImage(item.image, index)} alt={item.name} loading="lazy" />
                    <span className="menu-item-category">{item.category || 'Menu'}</span>
                  </div>
                  <div className="menu-item-body">
                    <div className="menu-item-top">
                      <h2 className="menu-item-name">{item.name || 'Untitled item'}</h2>
                      <span className="menu-item-price">{formatKes(item.price)}</span>
                    </div>
                    <div className="menu-item-rating" aria-label="Rated 5 out of 5">
                      {Array.from({ length: 5 }).map((_, starIndex) => (
                        <FontAwesomeIcon
                          key={starIndex}
                          icon={faStar}
                          className={starIndex < (item.featured ? 5 : 4) ? 'star-filled' : 'star-empty'}
                        />
                      ))}
                    </div>
                    <p className="menu-item-desc">{item.description || ''}</p>

                    {noteOpen && (
                      <textarea
                        className="menu-item-note"
                        rows={2}
                        value={instructions[item.id] || ''}
                        onChange={(e) => setInstructions((prev) => ({ ...prev, [item.id]: e.target.value }))}
                        placeholder="Special instructions (allergies, no onions, extra sauce)"
                        maxLength={160}
                      />
                    )}

                    <div className="menu-item-footer">
                      <button
                        type="button"
                        className="menu-item-note-toggle"
                        onClick={() => toggleInstructions(item.id)}
                      >
                        {noteOpen ? 'Hide instructions' : 'Add special instructions'}
                      </button>
                      <div className="menu-item-controls">
                        <div className="menu-quantity">
                          <button
                            type="button"
                            onClick={() => adjustQuantity(item.id, -1)}
                            disabled={quantity === 0}
                            aria-label={`Remove one ${item.name}`}
                          >
                            <FontAwesomeIcon icon={faMinus} />
                          </button>
                          <span>{quantity || 1}</span>
                          <button
                            type="button"
                            onClick={() => adjustQuantity(item.id, 1)}
                            aria-label={`Add one ${item.name}`}
                          >
                            <FontAwesomeIcon icon={faPlus} />
                          </button>
                        </div>
                        <button
                          type="button"
                          className="menu-add-btn"
                          onClick={() => handleAddToCart(item)}
                        >
                          Add To Cart
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {addedNotice && (
          <div className="menu-notice" role="status">
            <span>{addedNotice}</span>
            <Link to="/cart">Review cart</Link>
          </div>
        )}
      </div>
    </section>
  );
}
