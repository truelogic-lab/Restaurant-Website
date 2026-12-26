import { createContext, useContext, useEffect, useMemo, useState } from 'react';

const CatalogContext = createContext(null);
const STORAGE_KEY = 'botanico_catalog_v1';

const defaultCatalog = {
  menuCategories: [
    'Wood-Fired Pizza',
    'Garden Plates',
    'Fresh Juices',
    'Coffee & Tea',
    'Desserts'
  ],
  plantCategories: [
    'Indoor Plants',
    'Outdoor Plants',
    'Herbs',
    'Succulents',
    'Pots & Planters'
  ],
  menuItems: [
    { id: 'garden-margherita', category: 'Wood-Fired Pizza', name: 'Garden Margherita', description: 'San Marzano tomatoes, fresh mozzarella, basil leaves from the nursery beds.', price: 1450, rating: 5, image: 'food-1', available: true, tags: ['vegetarian', 'classic'] },
    { id: 'wild-mushroom-pizza', category: 'Wood-Fired Pizza', name: 'Wild Mushroom & Thyme', description: 'Roasted local mushrooms, thyme, garlic cream and shaved parmesan.', price: 1650, rating: 5, image: 'food-2', available: true, tags: ['vegetarian'] },
    { id: 'botanico-harvest-bowl', category: 'Garden Plates', name: 'Botanico Harvest Bowl', description: 'Crisp greens, roasted squash, heirloom tomatoes, herbs and lemon dressing.', price: 1200, rating: 4, image: 'food-3', available: true, tags: ['vegan', 'seasonal'] },
    { id: 'canopy-grilled-chicken', category: 'Garden Plates', name: 'Canopy Grilled Chicken', description: 'Charred herb chicken served with garden greens and warm flatbread.', price: 1550, rating: 5, image: 'food-1', available: true, tags: ['signature'] },
    { id: 'fern-terrace-salad', category: 'Garden Plates', name: 'Fern Terrace Salad', description: 'Shaved fennel, cucumber, avocado, toasted seeds and citrus vinaigrette.', price: 1100, rating: 4, image: 'food-2', available: true, tags: ['vegan'] },
    { id: 'passion-garden-cooler', category: 'Fresh Juices', name: 'Passion Garden Cooler', description: 'Fresh passion fruit, mint leaves and sparkling water over crushed ice.', price: 550, rating: 5, image: 'food-3', available: true, tags: ['cold'] },
    { id: 'ginger-mint-infusion', category: 'Fresh Juices', name: 'Ginger & Mint Infusion', description: 'Cold-pressed ginger root with garden mint and a touch of lime.', price: 500, rating: 5, image: 'food-1', available: true, tags: ['cold'] },
    { id: 'eldoret-forest-coffee', category: 'Coffee & Tea', name: 'Eldoret Forest Coffee', description: 'Single-origin highland roast, brewed fresh to order.', price: 450, rating: 5, image: 'food-2', available: true, tags: ['hot'] },
    { id: 'lemongrass-garden-tea', category: 'Coffee & Tea', name: 'Lemongrass Garden Tea', description: 'Fragrant lemongrass stalks steeped with wild honey.', price: 400, rating: 4, image: 'food-3', available: true, tags: ['hot'] },
    { id: 'honey-pistachio-tart', category: 'Desserts', name: 'Honey Pistachio Tart', description: 'Buttery pastry shell, roasted pistachio cream and wild blossom honey.', price: 750, rating: 5, image: 'food-1', available: true, tags: ['sweet'] },
    { id: 'citrus-olive-oil-cake', category: 'Desserts', name: 'Citrus Olive Oil Cake', description: 'Light sponge scented with orange zest and finished with cream.', price: 700, rating: 4, image: 'food-2', available: true, tags: ['sweet'] },
    { id: 'spiced-chocolate-mousse', category: 'Desserts', name: 'Spiced Chocolate Mousse', description: 'Dark cocoa mousse with a hint of cardamom and roasted cocoa nibs.', price: 800, rating: 5, image: 'food-3', available: true, tags: ['sweet', 'signature'] }
  ],
  plantProducts: [
    { id: 'monstera-deliciosa', category: 'Indoor Plants', name: 'Monstera Deliciosa', description: 'Large split-leaf indoor plant, thrives in bright indirect light.', price: 2800, size: '60 cm pot', care: 'Water weekly', image: 'food-1', stock: 12, available: true },
    { id: 'fiddle-leaf-fig', category: 'Indoor Plants', name: 'Fiddle Leaf Fig', description: 'Tall architectural tree with broad glossy leaves for living rooms.', price: 3500, size: '120 cm pot', care: 'Bright light', image: 'food-2', stock: 8, available: true },
    { id: 'peace-lily', category: 'Indoor Plants', name: 'Peace Lily', description: 'Low-maintenance indoor plant that flowers through the year.', price: 1500, size: '40 cm pot', care: 'Shade tolerant', image: 'food-3', stock: 15, available: true },
    { id: 'frangipani-tree', category: 'Outdoor Plants', name: 'Frangipani Tree', description: 'Fragrant flowering tree, sun-loving and drought tolerant once settled.', price: 4200, size: '1.5 m sapling', care: 'Full sun', image: 'food-1', stock: 6, available: true },
    { id: 'bougainvillea-bush', category: 'Outdoor Plants', name: 'Bougainvillea Bush', description: 'Fast-growing flowering climber with vivid bracts for fences and walls.', price: 1900, size: '1 m pot', care: 'Full sun', image: 'food-2', stock: 10, available: true },
    { id: 'lemon-tree', category: 'Outdoor Plants', name: 'Dwarf Lemon Tree', description: 'Compact citrus tree that fruits within the first year in warm ground.', price: 3200, size: '90 cm pot', care: 'Sun and water', image: 'food-3', stock: 7, available: true },
    { id: 'mint-herb-pot', category: 'Herbs', name: 'Garden Mint Pot', description: 'Kitchen mint in a nursery pot, ready to transfer to a larger planter.', price: 450, size: '15 cm pot', care: 'Water often', image: 'food-1', stock: 24, available: true },
    { id: 'basil-pot', category: 'Herbs', name: 'Sweet Basil Pot', description: 'Aromatic basil for cooking, grows well on windowsills and beds.', price: 400, size: '15 cm pot', care: 'Bright light', image: 'food-2', stock: 20, available: true },
    { id: 'rosemary-pot', category: 'Herbs', name: 'Rosemary Pot', description: 'Drought-tolerant herb for kitchen gardens and sunny terraces.', price: 500, size: '20 cm pot', care: 'Low water', image: 'food-3', stock: 18, available: true },
    { id: 'aloe-vera', category: 'Succulents', name: 'Aloe Vera', description: 'Hardy succulent with medicinal gel, very low maintenance.', price: 650, size: '20 cm pot', care: 'Rarely water', image: 'food-1', stock: 22, available: true },
    { id: 'echeveria-rosette', category: 'Succulents', name: 'Echeveria Rosette', description: 'Compact rosette succulent with soft blue-green leaves.', price: 550, size: '12 cm pot', care: 'Bright light', image: 'food-2', stock: 16, available: true },
    { id: 'terracotta-planter', category: 'Pots & Planters', name: 'Terracotta Planter', description: 'Classic clay pot with drainage hole, suitable for most indoor plants.', price: 850, size: '30 cm diameter', care: 'For any plant', image: 'food-3', stock: 14, available: true },
    { id: 'ceramic-planter', category: 'Pots & Planters', name: 'Glazed Ceramic Planter', description: 'Neutral-toned planter for indoors, comes with a matching saucer.', price: 1200, size: '25 cm diameter', care: 'For any plant', image: 'food-1', stock: 10, available: true }
  ],
  settings: {
    restaurantName: 'Botanico Kitchen',
    phone: '+254 136 726 609',
    email: 'hello@botanico.co.ke',
    address: 'Ilulla, Eldoret, Kenya',
    openingHours: 'Mon-Fri 9:00 AM - 6:00 PM; Sat 9:00 AM - 4:00 PM; Sun closed',
    deliveryFee: 250,
    deliveryEnabled: true,
    collectionEnabled: true,
    newsletterEnabled: true
  }
};

function loadCatalog() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultCatalog;
    const parsed = JSON.parse(raw);
    return {
      menuCategories: parsed.menuCategories || defaultCatalog.menuCategories,
      plantCategories: parsed.plantCategories || defaultCatalog.plantCategories,
      menuItems: parsed.menuItems || defaultCatalog.menuItems,
      plantProducts: parsed.plantProducts || defaultCatalog.plantProducts,
      settings: { ...defaultCatalog.settings, ...(parsed.settings || {}) }
    };
  } catch {
    return defaultCatalog;
  }
}

export function CatalogProvider({ children }) {
  const [catalog, setCatalog] = useState(loadCatalog);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(catalog));
    } catch {
      // ignore quota
    }
  }, [catalog]);

  const addMenuItem = (item) =>
    setCatalog((prev) => ({
      ...prev,
      menuItems: [...prev.menuItems, { ...item, id: item.id || `menu-${Date.now()}` }]
    }));

  const updateMenuItem = (id, patch) =>
    setCatalog((prev) => ({
      ...prev,
      menuItems: prev.menuItems.map((m) => (m.id === id ? { ...m, ...patch } : m))
    }));

  const deleteMenuItem = (id) =>
    setCatalog((prev) => ({
      ...prev,
      menuItems: prev.menuItems.filter((m) => m.id !== id)
    }));

  const toggleMenuAvailable = (id) =>
    setCatalog((prev) => ({
      ...prev,
      menuItems: prev.menuItems.map((m) =>
        m.id === id ? { ...m, available: !m.available } : m
      )
    }));

  const addPlantProduct = (plant) =>
    setCatalog((prev) => ({
      ...prev,
      plantProducts: [...prev.plantProducts, { ...plant, id: plant.id || `plant-${Date.now()}` }]
    }));

  const updatePlantProduct = (id, patch) =>
    setCatalog((prev) => ({
      ...prev,
      plantProducts: prev.plantProducts.map((p) => (p.id === id ? { ...p, ...patch } : p))
    }));

  const deletePlantProduct = (id) =>
    setCatalog((prev) => ({
      ...prev,
      plantProducts: prev.plantProducts.filter((p) => p.id !== id)
    }));

  const togglePlantAvailable = (id) =>
    setCatalog((prev) => ({
      ...prev,
      plantProducts: prev.plantProducts.map((p) =>
        p.id === id ? { ...p, available: !p.available } : p
      )
    }));

  const updateSettings = (patch) =>
    setCatalog((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...patch }
    }));

  const addMenuCategory = (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setCatalog((prev) =>
      prev.menuCategories.includes(trimmed)
        ? prev
        : { ...prev, menuCategories: [...prev.menuCategories, trimmed] }
    );
  };

  const addPlantCategory = (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setCatalog((prev) =>
      prev.plantCategories.includes(trimmed)
        ? prev
        : { ...prev, plantCategories: [...prev.plantCategories, trimmed] }
    );
  };

  const resetCatalog = () => setCatalog(defaultCatalog);

  const value = useMemo(
    () => ({
      ...catalog,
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
      resetCatalog
    }),
    [catalog]
  );

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used inside CatalogProvider');
  return ctx;
}
