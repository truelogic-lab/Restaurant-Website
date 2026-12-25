import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faStar,
  faMinus,
  faPlus,
  faMagnifyingGlass
} from '@fortawesome/free-solid-svg-icons';
import { useCart } from '../context/CartContext';
import foodOne from '../assets/food-1.jpg';
import foodTwo from '../assets/food-2.jpg';
import foodThree from '../assets/food-3.jpg';
import './MenuPage.css';

const categories = [
  'All',
  'Wood-Fired Pizza',
  'Garden Plates',
  'Fresh Juices',
  'Coffee & Tea',
  'Desserts'
];

const menuItems = [
  {
    id: 'garden-margherita',
    category: 'Wood-Fired Pizza',
    name: 'Garden Margherita',
    description: 'San Marzano tomatoes, fresh mozzarella, basil leaves from the nursery beds.',
    price: 1450,
    rating: 5,
    image: foodOne,
    tags: ['vegetarian', 'classic']
  },
  {
    id: 'wild-mushroom-pizza',
    category: 'Wood-Fired Pizza',
    name: 'Wild Mushroom & Thyme',
    description: 'Roasted local mushrooms, thyme, garlic cream and shaved parmesan.',
    price: 1650,
    rating: 5,
    image: foodTwo,
    tags: ['vegetarian']
  },
  {
    id: 'botanico-harvest-bowl',
    category: 'Garden Plates',
    name: 'Botanico Harvest Bowl',
    description: 'Crisp greens, roasted squash, heirloom tomatoes, herbs and lemon dressing.',
    price: 1200,
    rating: 4,
    image: foodThree,
    tags: ['vegan', 'seasonal']
  },
  {
    id: 'canopy-grilled-chicken',
    category: 'Garden Plates',
    name: 'Canopy Grilled Chicken',
    description: 'Charred herb chicken served with garden greens and warm flatbread.',
    price: 1550,
    rating: 5,
    image: foodOne,
    tags: ['signature']
  },
  {
    id: 'fern-terrace-salad',
    category: 'Garden Plates',
    name: 'Fern Terrace Salad',
    description: 'Shaved fennel, cucumber, avocado, toasted seeds and citrus vinaigrette.',
    price: 1100,
    rating: 4,
    image: foodTwo,
    tags: ['vegan']
  },
  {
    id: 'passion-garden-cooler',
    category: 'Fresh Juices',
    name: 'Passion Garden Cooler',
    description: 'Fresh passion fruit, mint leaves and sparkling water over crushed ice.',
    price: 550,
    rating: 5,
    image: foodThree,
    tags: ['cold']
  },
  {
    id: 'ginger-mint-infusion',
    category: 'Fresh Juices',
    name: 'Ginger & Mint Infusion',
    description: 'Cold-pressed ginger root with garden mint and a touch of lime.',
    price: 500,
    rating: 5,
    image: foodOne,
    tags: ['cold']
  },
  {
    id: 'eldoret-forest-coffee',
    category: 'Coffee & Tea',
    name: 'Eldoret Forest Coffee',
    description: 'Single-origin highland roast, brewed fresh to order.',
    price: 450,
    rating: 5,
    image: foodTwo,
    tags: ['hot']
  },
  {
    id: 'lemongrass-garden-tea',
    category: 'Coffee & Tea',
    name: 'Lemongrass Garden Tea',
    description: 'Fragrant lemongrass stalks steeped with wild honey.',
    price: 400,
    rating: 4,
    image: foodThree,
    tags: ['hot']
  },
  {
    id: 'honey-pistachio-tart',
    category: 'Desserts',
    name: 'Honey Pistachio Tart',
    description: 'Buttery pastry shell, roasted pistachio cream and wild blossom honey.',
    price: 750,
    rating: 5,
    image: foodOne,
    tags: ['sweet']
  },
  {
    id: 'citrus-olive-oil-cake',
    category: 'Desserts',
    name: 'Citrus Olive Oil Cake',
    description: 'Light sponge scented with orange zest and finished with cream.',
    price: 700,
    rating: 4,
    image: foodTwo,
    tags: ['sweet']
  },
  {
    id: 'spiced-chocolate-mousse',
    category: 'Desserts',
    name: 'Spiced Chocolate Mousse',
    description: 'Dark cocoa mousse with a hint of cardamom and roasted cocoa nibs.',
    price: 800,
    rating: 5,
    image: foodThree,
    tags: ['sweet', 'signature']
  }
];

const formatKes = (amount) => `KES ${amount.toLocaleString('en-KE')}`;

export default function MenuPage() {
  const { addToCart, totalItems } = useCart();
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [quantities, setQuantities] = useState({});
  const [instructions, setInstructions] = useState({});
  const [openInstructions, setOpenInstructions] = useState({});
  const [addedNotice, setAddedNotice] = useState('');

  const visibleItems = useMemo(() => {
    const q = search.trim().toLowerCase();
    return menuItems.filter((item) => {
      const inCategory = activeCategory === 'All' || item.category === activeCategory;
      if (!inCategory) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, search]);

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
        name: item.name,
        price: formatKes(item.price),
        priceValue: item.price,
        image: item.image,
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
            <h1 className="menu-title">
              Our <span>Menu</span>
            </h1>
            <p className="menu-lead">
              Everything is prepared to order in the garden kitchen using herbs
              and greens picked on the grounds at Ilulla.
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

        {visibleItems.length === 0 ? (
          <div className="menu-empty">
            <p>No dishes match “{search.trim()}” in {activeCategory === 'All' ? 'any category' : activeCategory}.</p>
            <button
              type="button"
              className="menu-empty-reset"
              onClick={() => {
                setSearch('');
                setActiveCategory('All');
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="menu-grid">
            {visibleItems.map((item) => {
              const quantity = quantities[item.id] || 0;
              const noteOpen = openInstructions[item.id];
              return (
                <article key={item.id} className="menu-item">
                  <div className="menu-item-media">
                    <img src={item.image} alt={item.name} loading="lazy" />
                    <span className="menu-item-category">{item.category}</span>
                  </div>
                  <div className="menu-item-body">
                    <div className="menu-item-top">
                      <h2 className="menu-item-name">{item.name}</h2>
                      <span className="menu-item-price">{formatKes(item.price)}</span>
                    </div>
                    <div className="menu-item-rating" aria-label={`Rated ${item.rating} out of 5`}>
                      {Array.from({ length: 5 }).map((_, index) => (
                        <FontAwesomeIcon
                          key={index}
                          icon={faStar}
                          className={index < item.rating ? 'star-filled' : 'star-empty'}
                        />
                      ))}
                    </div>
                    <p className="menu-item-desc">{item.description}</p>

                    {noteOpen && (
                      <textarea
                        className="menu-item-note"
                        rows={2}
                        value={instructions[item.id] || ''}
                        onChange={(e) =>
                          setInstructions((prev) => ({ ...prev, [item.id]: e.target.value }))
                        }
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

        <div className="menu-table-banner">
          <div className="menu-table-copy">
            <h2>Do You Have Any Dinner Plan Today? Reserve Your Table</h2>
            <p>
              Tables are set on the garden lawn daily from 11:00 AM to 8:00 PM.
              Walk-ins are welcome, or reserve ahead for larger groups.
            </p>
            <Link to="/book" className="menu-table-cta">
              Make Reservation
            </Link>
          </div>
          <div className="menu-table-visual">
            <img src={foodTwo} alt="Outdoor dining at Botanico" loading="lazy" />
          </div>
        </div>
      </div>
    </section>
  );
}
