import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faMagnifyingGlass,
  faMinus,
  faPlus,
  faLeaf,
  faTruckFast,
  faHandHoldingHeart,
  faCheck
} from '@fortawesome/free-solid-svg-icons';
import { useCart } from '../context/CartContext';
import foodOne from '../assets/food-1.jpg';
import foodTwo from '../assets/food-2.jpg';
import foodThree from '../assets/food-3.jpg';
import './PlantshopPage.css';

const categories = ['All', 'Indoor Plants', 'Outdoor Plants', 'Herbs', 'Succulents', 'Pots & Planters'];

const plants = [
  {
    id: 'monstera-deliciosa',
    category: 'Indoor Plants',
    name: 'Monstera Deliciosa',
    description: 'Large split-leaf indoor plant, thrives in bright indirect light.',
    price: 2800,
    size: '60 cm pot',
    care: 'Water weekly',
    image: foodOne
  },
  {
    id: 'fiddle-leaf-fig',
    category: 'Indoor Plants',
    name: 'Fiddle Leaf Fig',
    description: 'Tall architectural tree with broad glossy leaves for living rooms.',
    price: 3500,
    size: '120 cm pot',
    care: 'Bright light',
    image: foodTwo
  },
  {
    id: 'peace-lily',
    category: 'Indoor Plants',
    name: 'Peace Lily',
    description: 'Low-maintenance indoor plant that flowers through the year.',
    price: 1500,
    size: '40 cm pot',
    care: 'Shade tolerant',
    image: foodThree
  },
  {
    id: 'frangipani-tree',
    category: 'Outdoor Plants',
    name: 'Frangipani Tree',
    description: 'Fragrant flowering tree, sun-loving and drought tolerant once settled.',
    price: 4200,
    size: '1.5 m sapling',
    care: 'Full sun',
    image: foodOne
  },
  {
    id: 'bougainvillea-bush',
    category: 'Outdoor Plants',
    name: 'Bougainvillea Bush',
    description: 'Fast-growing flowering climber with vivid bracts for fences and walls.',
    price: 1900,
    size: '1 m pot',
    care: 'Full sun',
    image: foodTwo
  },
  {
    id: 'lemon-tree',
    category: 'Outdoor Plants',
    name: 'Dwarf Lemon Tree',
    description: 'Compact citrus tree that fruits within the first year in warm ground.',
    price: 3200,
    size: '90 cm pot',
    care: 'Sun and water',
    image: foodThree
  },
  {
    id: 'mint-herb-pot',
    category: 'Herbs',
    name: 'Garden Mint Pot',
    description: 'Kitchen mint in a nursery pot, ready to transfer to a larger planter.',
    price: 450,
    size: '15 cm pot',
    care: 'Water often',
    image: foodOne
  },
  {
    id: 'basil-pot',
    category: 'Herbs',
    name: 'Sweet Basil Pot',
    description: 'Aromatic basil for cooking, grows well on windowsills and beds.',
    price: 400,
    size: '15 cm pot',
    care: 'Bright light',
    image: foodTwo
  },
  {
    id: 'rosemary-pot',
    category: 'Herbs',
    name: 'Rosemary Pot',
    description: 'Drought-tolerant herb for kitchen gardens and sunny terraces.',
    price: 500,
    size: '20 cm pot',
    care: 'Low water',
    image: foodThree
  },
  {
    id: 'aloe-vera',
    category: 'Succulents',
    name: 'Aloe Vera',
    description: 'Hardy succulent with medicinal gel, very low maintenance.',
    price: 650,
    size: '20 cm pot',
    care: 'Rarely water',
    image: foodOne
  },
  {
    id: 'echeveria-rosette',
    category: 'Succulents',
    name: 'Echeveria Rosette',
    description: 'Compact rosette succulent with soft blue-green leaves.',
    price: 550,
    size: '12 cm pot',
    care: 'Bright light',
    image: foodTwo
  },
  {
    id: 'terracotta-planter',
    category: 'Pots & Planters',
    name: 'Terracotta Planter',
    description: 'Classic clay pot with drainage hole, suitable for most indoor plants.',
    price: 850,
    size: '30 cm diameter',
    care: 'For any plant',
    image: foodThree
  },
  {
    id: 'ceramic-planter',
    category: 'Pots & Planters',
    name: 'Glazed Ceramic Planter',
    description: 'Neutral-toned planter for indoors, comes with a matching saucer.',
    price: 1200,
    size: '25 cm diameter',
    care: 'For any plant',
    image: foodOne
  }
];

const perks = [
  { icon: faLeaf, title: 'Healthy Stock', detail: 'Plants grown and inspected on the nursery benches before sale.' },
  { icon: faTruckFast, title: 'Eldoret Delivery', detail: 'Same-day delivery for orders placed before midday.' },
  { icon: faHandHoldingHeart, title: 'Aftercare', detail: 'Free repotting advice for the first month after purchase.' }
];

const formatKes = (amount) => `KES ${amount.toLocaleString('en-KE')}`;

export default function PlantshopPage() {
  const { addToCart, totalItems } = useCart();
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [quantities, setQuantities] = useState({});
  const [addedNotice, setAddedNotice] = useState('');

  const visiblePlants = useMemo(() => {
    const q = search.trim().toLowerCase();
    return plants.filter((plant) => {
      const matchCategory = activeCategory === 'All' || plant.category === activeCategory;
      if (!matchCategory) return false;
      if (!q) return true;
      return (
        plant.name.toLowerCase().includes(q) ||
        plant.description.toLowerCase().includes(q) ||
        plant.category.toLowerCase().includes(q) ||
        plant.care.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, search]);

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
        name: plant.name,
        price: formatKes(plant.price),
        priceValue: plant.price,
        image: plant.image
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
            <h1 className="plantshop-title">
              The <span>Plant Shop</span>
            </h1>
            <p className="plantshop-lead">
              Indoor and outdoor plants, herbs, succulents and planters from the
              Botanico nursery in Ilulla. Order for delivery across Eldoret or
              collect from the gate.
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

        {visiblePlants.length === 0 ? (
          <div className="plantshop-empty">
            <p>No plants match “{search.trim()}” in {activeCategory === 'All' ? 'any category' : activeCategory}.</p>
            <button
              type="button"
              className="plantshop-empty-reset"
              onClick={() => {
                setSearch('');
                setActiveCategory('All');
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="plantshop-grid">
            {visiblePlants.map((plant) => {
              const quantity = quantities[plant.id] || 0;
              return (
                <article key={plant.id} className="plantshop-item">
                  <div className="plantshop-item-media">
                    <img src={plant.image} alt={plant.name} loading="lazy" />
                    <span className="plantshop-item-category">{plant.category}</span>
                  </div>
                  <div className="plantshop-item-body">
                    <div className="plantshop-item-top">
                      <h2>{plant.name}</h2>
                      <span className="plantshop-item-price">{formatKes(plant.price)}</span>
                    </div>
                    <p className="plantshop-item-desc">{plant.description}</p>
                    <p className="plantshop-item-meta">
                      {plant.size} · {plant.care}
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

        <div className="plantshop-banner">
          <div className="plantshop-banner-copy">
            <h2>Looking for something specific?</h2>
            <p>
              The nursery carries extra stock each week beyond what is listed
              online. Send a note if you need a particular plant, quantity or
              size.
            </p>
            <Link to="/contact" className="plantshop-banner-cta">
              Ask the nursery
            </Link>
          </div>
          <div className="plantshop-banner-visual">
            <img src={foodTwo} alt="Botanico plant nursery" loading="lazy" />
          </div>
        </div>
      </div>
    </section>
  );
}
