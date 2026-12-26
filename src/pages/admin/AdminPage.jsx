import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faPlus,
  faPen,
  faTrash,
  faCheck,
  faEyeSlash,
  faRotateLeft,
  faGear,
  faBowlFood,
  faSeedling
} from '@fortawesome/free-solid-svg-icons';
import { useCatalog } from '../../context/CatalogContext';
import { useAuth } from '../../context/AuthContext';
import foodOne from '../../assets/food-1.jpg';
import foodTwo from '../../assets/food-2.jpg';
import foodThree from '../../assets/food-3.jpg';
import './AdminPage.css';

const imageMap = { 'food-1': foodOne, 'food-2': foodTwo, 'food-3': foodThree };
const formatKes = (amount) => `KES ${Number(amount).toLocaleString('en-KE')}`;

export default function AdminPage() {
  const {
    menuCategories,
    plantCategories,
    menuItems,
    plantProducts,
    settings,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleMenuAvailable,
    addPlantProduct,
    updatePlantProduct,
    deletePlantProduct,
    togglePlantAvailable,
    updateSettings,
    addMenuCategory,
    addPlantCategory,
    resetCatalog,
    loading: catalogLoading,
    error: catalogError
  } = useCatalog();
  const { user, logout } = useAuth();

  const [tab, setTab] = useState('menu');

  useEffect(() => {
    setMenuDraft((current) => ({
      ...current,
      category: current.category || menuCategories[0] || ''
    }));

    setPlantDraft((current) => ({
      ...current,
      category: current.category || plantCategories[0] || ''
    }));

    setSettingsDraft(settings);
  }, [menuCategories, plantCategories, settings]);



  const [menuDraft, setMenuDraft] = useState({
    name: '',
    category: menuCategories[0] || '',
    price: '',
    description: '',
    image: 'food-1',
    available: true
  });
  const [editingMenuId, setEditingMenuId] = useState(null);

  const [plantDraft, setPlantDraft] = useState({
    name: '',
    category: plantCategories[0] || '',
    price: '',
    description: '',
    size: '',
    care: '',
    stock: '10',
    image: 'food-1',
    available: true
  });
  const [editingPlantId, setEditingPlantId] = useState(null);

  const [newMenuCategory, setNewMenuCategory] = useState('');
  const [newPlantCategory, setNewPlantCategory] = useState('');
  const [settingsDraft, setSettingsDraft] = useState(settings);
  const [settingsSaved, setSettingsSaved] = useState(false);

  const resetMenuDraft = () =>
    setMenuDraft({
      name: '',
      category: menuCategories[0] || '',
      price: '',
      description: '',
      image: 'food-1',
      available: true
    });

  const resetPlantDraft = () =>
    setPlantDraft({
      name: '',
      category: plantCategories[0] || '',
      price: '',
      description: '',
      size: '',
      care: '',
      stock: '10',
      image: 'food-1',
      available: true
    });

  const submitMenu = (event) => {
    event.preventDefault();
    const price = Number(menuDraft.price);
    if (!menuDraft.name.trim() || !Number.isFinite(price) || price <= 0) return;
    const payload = {
      name: menuDraft.name.trim(),
      category: menuDraft.category,
      price,
      description: menuDraft.description.trim(),
      image: menuDraft.image,
      available: menuDraft.available,
      rating: 5,
      tags: []
    };
    if (editingMenuId) {
      updateMenuItem(editingMenuId, payload);
      setEditingMenuId(null);
    } else {
      addMenuItem(payload);
    }
    resetMenuDraft();
  };

  const startEditMenu = (item) => {
    setEditingMenuId(item.id);
    setMenuDraft({
      name: item.name,
      category: item.category,
      price: String(item.price),
      description: item.description,
      image: item.image,
      available: item.available !== false
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submitPlant = (event) => {
    event.preventDefault();
    const price = Number(plantDraft.price);
    const stock = Number(plantDraft.stock);
    if (!plantDraft.name.trim() || !Number.isFinite(price) || price <= 0) return;
    const payload = {
      name: plantDraft.name.trim(),
      category: plantDraft.category,
      price,
      description: plantDraft.description.trim(),
      size: plantDraft.size.trim(),
      care: plantDraft.care.trim(),
      stock: Number.isFinite(stock) ? stock : 0,
      image: plantDraft.image,
      available: plantDraft.available
    };
    if (editingPlantId) {
      updatePlantProduct(editingPlantId, payload);
      setEditingPlantId(null);
    } else {
      addPlantProduct(payload);
    }
    resetPlantDraft();
  };

  const startEditPlant = (plant) => {
    setEditingPlantId(plant.id);
    setPlantDraft({
      name: plant.name,
      category: plant.category,
      price: String(plant.price),
      description: plant.description,
      size: plant.size || '',
      care: plant.care || '',
      stock: String(plant.stock ?? 0),
      image: plant.image,
      available: plant.available !== false
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const saveSettings = (event) => {
    event.preventDefault();
    updateSettings({
      ...settingsDraft,
      deliveryFee: Number(settingsDraft.deliveryFee) || 0
    });
    setSettingsSaved(true);
    setTimeout(() => setSettingsSaved(false), 1800);
  };

  return (
    <section className="admin">
      <div className="admin-inner">
        <div className="admin-header">
          <div>
            <p className="admin-eyebrow">Admin</p>
            <h1 className="admin-title">Botanico Dashboard</h1>
            <p className="admin-lead">
              Signed in as {user?.name || 'admin'} ({user?.role || 'admin'}).
              Manage menu items, plant shop inventory and website settings.
            </p>
          </div>
          <div className="admin-header-actions">
            <Link to="/" className="admin-link">
              Back to site
            </Link>
            <button type="button" className="admin-reset" onClick={logout}>
              Sign out
            </button>
            <button
              type="button"
              className="admin-reset"
              onClick={resetCatalog}
              disabled={catalogLoading}
            >
              <FontAwesomeIcon icon={faRotateLeft} />
              Refresh catalogue
            </button>
          </div>
        </div>

        {catalogError && (
          <p role="alert" className="admin-error">{catalogError}</p>
        )}

        {catalogLoading && (
          <p role="status">Loading catalogue from database…</p>
        )}

        <div className="admin-nav-row">
          <Link to="/admin" className="admin-nav-link is-current">Dashboard</Link>
          <Link to="/admin/orders" className="admin-nav-link">Orders</Link>
          <Link to="/admin/reservations" className="admin-nav-link">Reservations</Link>
          <Link to="/admin/photoshoots" className="admin-nav-link">Photoshoots</Link>
          <Link to="/admin/events" className="admin-nav-link">Events</Link>
          <Link to="/admin/customers" className="admin-nav-link">Customers</Link>
          <Link to="/admin/payments" className="admin-nav-link">Payments</Link>
          <Link to="/admin/staff" className="admin-nav-link">Staff</Link>
          <Link to="/admin/reports" className="admin-nav-link">Reports</Link>
        </div>

        <div className="admin-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'menu'}
            className={`admin-tab${tab === 'menu' ? ' is-active' : ''}`}
            onClick={() => setTab('menu')}
          >
            <FontAwesomeIcon icon={faBowlFood} />
            Menu ({menuItems.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'plants'}
            className={`admin-tab${tab === 'plants' ? ' is-active' : ''}`}
            onClick={() => setTab('plants')}
          >
            <FontAwesomeIcon icon={faSeedling} />
            Plant shop ({plantProducts.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'settings'}
            className={`admin-tab${tab === 'settings' ? ' is-active' : ''}`}
            onClick={() => setTab('settings')}
          >
            <FontAwesomeIcon icon={faGear} />
            Settings
          </button>
        </div>

        {tab === 'menu' && (
          <div className="admin-section">
            <div className="admin-section-head">
              <h2>{editingMenuId ? 'Edit menu item' : 'Add menu item'}</h2>
              {editingMenuId && (
                <button
                  type="button"
                  className="admin-cancel"
                  onClick={() => {
                    setEditingMenuId(null);
                    resetMenuDraft();
                  }}
                >
                  Cancel edit
                </button>
              )}
            </div>

            <form className="admin-form" onSubmit={submitMenu} noValidate>
              <div className="admin-grid">
                <label>
                  Name
                  <input
                    type="text"
                    value={menuDraft.name}
                    onChange={(e) => setMenuDraft({ ...menuDraft, name: e.target.value })}
                    placeholder="Dish name"
                  />
                </label>
                <label>
                  Category
                  <select
                    value={menuDraft.category}
                    onChange={(e) => setMenuDraft({ ...menuDraft, category: e.target.value })}
                  >
                    {menuCategories.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </label>
                <label>
                  Price (KES)
                  <input
                    type="number"
                    min="0"
                    value={menuDraft.price}
                    onChange={(e) => setMenuDraft({ ...menuDraft, price: e.target.value })}
                    placeholder="1450"
                  />
                </label>
                <label>
                  Image
                  <select
                    value={menuDraft.image}
                    onChange={(e) => setMenuDraft({ ...menuDraft, image: e.target.value })}
                  >
                    <option value="food-1">Food 1</option>
                    <option value="food-2">Food 2</option>
                    <option value="food-3">Food 3</option>
                  </select>
                </label>
              </div>
              <label>
                Description
                <textarea
                  rows={2}
                  value={menuDraft.description}
                  onChange={(e) => setMenuDraft({ ...menuDraft, description: e.target.value })}
                  placeholder="Short dish description"
                />
              </label>
              <label className="admin-checkbox">
                <input
                  type="checkbox"
                  checked={menuDraft.available}
                  onChange={(e) => setMenuDraft({ ...menuDraft, available: e.target.checked })}
                />
                Available on the menu
              </label>
              <div className="admin-form-actions">
                <button type="submit" className="admin-primary">
                  <FontAwesomeIcon icon={editingMenuId ? faCheck : faPlus} />
                  {editingMenuId ? 'Save changes' : 'Add item'}
                </button>
              </div>
            </form>

            <div className="admin-category-row">
              <input
                type="text"
                value={newMenuCategory}
                onChange={(e) => setNewMenuCategory(e.target.value)}
                placeholder="New menu category"
              />
              <button
                type="button"
                className="admin-secondary"
                onClick={() => {
                  addMenuCategory(newMenuCategory);
                  setNewMenuCategory('');
                }}
              >
                <FontAwesomeIcon icon={faPlus} />
                Add category
              </button>
            </div>

            <ul className="admin-list">
              {menuItems.map((item) => (
                <li key={item.id} className="admin-row">
                  <img src={imageMap[item.image] || foodOne} alt={item.name} className="admin-thumb" />
                  <div className="admin-row-body">
                    <div className="admin-row-top">
                      <strong>{item.name}</strong>
                      <span>{formatKes(item.price)}</span>
                    </div>
                    <p>
                      {item.category}
                      {!item.available && <span className="admin-off-tag"> · unavailable</span>}
                    </p>
                  </div>
                  <div className="admin-row-actions">
                    <button type="button" onClick={() => toggleMenuAvailable(item.id)} title={item.available ? 'Mark unavailable' : 'Mark available'}>
                      <FontAwesomeIcon icon={item.available ? faEyeSlash : faCheck} />
                    </button>
                    <button type="button" onClick={() => startEditMenu(item)} title="Edit">
                      <FontAwesomeIcon icon={faPen} />
                    </button>
                    <button
                      type="button"
                      className="admin-delete"
                      onClick={() => {
                        if (window.confirm(`Delete ${item.name}?`)) deleteMenuItem(item.id);
                      }}
                      title="Delete"
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === 'plants' && (
          <div className="admin-section">
            <div className="admin-section-head">
              <h2>{editingPlantId ? 'Edit plant' : 'Add plant product'}</h2>
              {editingPlantId && (
                <button
                  type="button"
                  className="admin-cancel"
                  onClick={() => {
                    setEditingPlantId(null);
                    resetPlantDraft();
                  }}
                >
                  Cancel edit
                </button>
              )}
            </div>

            <form className="admin-form" onSubmit={submitPlant} noValidate>
              <div className="admin-grid">
                <label>
                  Name
                  <input type="text" value={plantDraft.name} onChange={(e) => setPlantDraft({ ...plantDraft, name: e.target.value })} placeholder="Plant name" />
                </label>
                <label>
                  Category
                  <select value={plantDraft.category} onChange={(e) => setPlantDraft({ ...plantDraft, category: e.target.value })}>
                    {plantCategories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </label>
                <label>
                  Price (KES)
                  <input type="number" min="0" value={plantDraft.price} onChange={(e) => setPlantDraft({ ...plantDraft, price: e.target.value })} placeholder="1500" />
                </label>
                <label>
                  Stock
                  <input type="number" min="0" value={plantDraft.stock} onChange={(e) => setPlantDraft({ ...plantDraft, stock: e.target.value })} />
                </label>
                <label>
                  Size label
                  <input type="text" value={plantDraft.size} onChange={(e) => setPlantDraft({ ...plantDraft, size: e.target.value })} placeholder="60 cm pot" />
                </label>
                <label>
                  Care note
                  <input type="text" value={plantDraft.care} onChange={(e) => setPlantDraft({ ...plantDraft, care: e.target.value })} placeholder="Water weekly" />
                </label>
                <label>
                  Image
                  <select value={plantDraft.image} onChange={(e) => setPlantDraft({ ...plantDraft, image: e.target.value })}>
                    <option value="food-1">Image 1</option>
                    <option value="food-2">Image 2</option>
                    <option value="food-3">Image 3</option>
                  </select>
                </label>
              </div>
              <label>
                Description
                <textarea rows={2} value={plantDraft.description} onChange={(e) => setPlantDraft({ ...plantDraft, description: e.target.value })} placeholder="Short description" />
              </label>
              <label className="admin-checkbox">
                <input type="checkbox" checked={plantDraft.available} onChange={(e) => setPlantDraft({ ...plantDraft, available: e.target.checked })} />
                Available in the plant shop
              </label>
              <div className="admin-form-actions">
                <button type="submit" className="admin-primary">
                  <FontAwesomeIcon icon={editingPlantId ? faCheck : faPlus} />
                  {editingPlantId ? 'Save changes' : 'Add plant'}
                </button>
              </div>
            </form>

            <div className="admin-category-row">
              <input type="text" value={newPlantCategory} onChange={(e) => setNewPlantCategory(e.target.value)} placeholder="New plant category" />
              <button type="button" className="admin-secondary" onClick={() => { addPlantCategory(newPlantCategory); setNewPlantCategory(''); }}>
                <FontAwesomeIcon icon={faPlus} />
                Add category
              </button>
            </div>

            <ul className="admin-list">
              {plantProducts.map((plant) => (
                <li key={plant.id} className="admin-row">
                  <img src={imageMap[plant.image] || foodOne} alt={plant.name} className="admin-thumb" />
                  <div className="admin-row-body">
                    <div className="admin-row-top">
                      <strong>{plant.name}</strong>
                      <span>{formatKes(plant.price)}</span>
                    </div>
                    <p>
                      {plant.category} · stock {plant.stock ?? 0}
                      {!plant.available && <span className="admin-off-tag"> · unavailable</span>}
                    </p>
                  </div>
                  <div className="admin-row-actions">
                    <button type="button" onClick={() => togglePlantAvailable(plant.id)} title={plant.available ? 'Mark unavailable' : 'Mark available'}>
                      <FontAwesomeIcon icon={plant.available ? faEyeSlash : faCheck} />
                    </button>
                    <button type="button" onClick={() => startEditPlant(plant)} title="Edit">
                      <FontAwesomeIcon icon={faPen} />
                    </button>
                    <button
                      type="button"
                      className="admin-delete"
                      onClick={() => {
                        if (window.confirm(`Delete ${plant.name}?`)) deletePlantProduct(plant.id);
                      }}
                      title="Delete"
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === 'settings' && (
          <div className="admin-section">
            <div className="admin-section-head">
              <h2>Website settings</h2>
            </div>
            <form className="admin-form" onSubmit={saveSettings}>
              <div className="admin-grid">
                <label>
                  Restaurant name
                  <input type="text" value={settingsDraft.restaurantName} onChange={(e) => setSettingsDraft({ ...settingsDraft, restaurantName: e.target.value })} />
                </label>
                <label>
                  Phone
                  <input type="text" value={settingsDraft.phone} onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })} />
                </label>
                <label>
                  Email
                  <input type="email" value={settingsDraft.email} onChange={(e) => setSettingsDraft({ ...settingsDraft, email: e.target.value })} />
                </label>
                <label>
                  Address
                  <input type="text" value={settingsDraft.address} onChange={(e) => setSettingsDraft({ ...settingsDraft, address: e.target.value })} />
                </label>
                <label>
                  Delivery fee (KES)
                  <input type="number" min="0" value={settingsDraft.deliveryFee} onChange={(e) => setSettingsDraft({ ...settingsDraft, deliveryFee: e.target.value })} />
                </label>
              </div>
              <label>
                Opening hours
                <textarea rows={2} value={settingsDraft.openingHours} onChange={(e) => setSettingsDraft({ ...settingsDraft, openingHours: e.target.value })} />
              </label>
              <div className="admin-toggle-row">
                <label className="admin-checkbox">
                  <input type="checkbox" checked={settingsDraft.deliveryEnabled} onChange={(e) => setSettingsDraft({ ...settingsDraft, deliveryEnabled: e.target.checked })} />
                  Delivery enabled
                </label>
                <label className="admin-checkbox">
                  <input type="checkbox" checked={settingsDraft.collectionEnabled} onChange={(e) => setSettingsDraft({ ...settingsDraft, collectionEnabled: e.target.checked })} />
                  Collection enabled
                </label>
                <label className="admin-checkbox">
                  <input type="checkbox" checked={settingsDraft.newsletterEnabled} onChange={(e) => setSettingsDraft({ ...settingsDraft, newsletterEnabled: e.target.checked })} />
                  Newsletter enabled
                </label>
              </div>
              <div className="admin-form-actions">
                <button type="submit" className="admin-primary">
                  <FontAwesomeIcon icon={faCheck} />
                  Save settings
                </button>
                {settingsSaved && <span className="admin-saved" role="status">Saved</span>}
              </div>
            </form>
          </div>
        )}
      </div>
    </section>
  );
}
