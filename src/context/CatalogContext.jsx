import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import { apiGet, apiPost, apiPatch, apiPut, apiRequest } from '../lib/api';

const CatalogContext = createContext(null);

const defaultSettings = {
  restaurantName: 'Botanico Kitchen',
  phone: '',
  email: '',
  address: '',
  openingHours: '',
  deliveryFee: 0,
  deliveryEnabled: false,
  collectionEnabled: false,
  newsletterEnabled: false
};

const settingKeys = {
  restaurantName: 'restaurant_name',
  phone: 'restaurant_phone',
  email: 'restaurant_email',
  address: 'restaurant_address',
  openingHours: 'opening_hours',
  deliveryFee: 'delivery_fee',
  deliveryEnabled: 'delivery_enabled',
  collectionEnabled: 'collection_enabled',
  newsletterEnabled: 'newsletter_enabled'
};

const readBoolean = (value) => value === true || value === 'true';

const readSettings = (source = {}) => ({
  restaurantName: source.restaurant_name ?? defaultSettings.restaurantName,
  phone: source.restaurant_phone ?? defaultSettings.phone,
  email: source.restaurant_email ?? defaultSettings.email,
  address: source.restaurant_address ?? defaultSettings.address,
  openingHours: source.opening_hours ?? defaultSettings.openingHours,
  deliveryFee: Number(source.delivery_fee ?? defaultSettings.deliveryFee),
  deliveryEnabled: readBoolean(source.delivery_enabled),
  collectionEnabled: readBoolean(source.collection_enabled),
  newsletterEnabled: readBoolean(source.newsletter_enabled)
});

const writeSettings = (settings) => Object.fromEntries(
  Object.entries(settings).map(([key, value]) => [settingKeys[key], value])
);

const menuPayload = (item) => ({
  name: item.name,
  category: item.category,
  description: item.description || '',
  price: Number(item.price),
  image: item.image || '',
  available: item.available !== false
});

const plantPayload = (plant) => ({
  name: plant.name,
  category: plant.category,
  description: plant.description || '',
  price: Number(plant.price),
  size: plant.size || '',
  care: plant.care || '',
  stock: Number(plant.stock ?? 0),
  image: plant.image || '',
  available: plant.available !== false
});

export function CatalogProvider({ children }) {
  const { isAdmin, loading: authLoading } = useAuth();

  const [catalog, setCatalog] = useState({
    menuCategories: [],
    plantCategories: [],
    menuItems: [],
    plantProducts: [],
    settings: defaultSettings
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refreshCatalog = useCallback(async () => {
    if (!isAdmin) return;

    setLoading(true);
    setError('');

    try {
      const [menu, plants, categories, settings] = await Promise.all([
        apiGet('/api/admin/menu', { auth: true }),
        apiGet('/api/admin/plants', { auth: true }),
        apiGet('/api/admin/categories', { auth: true }),
        apiGet('/api/admin/settings', { auth: true })
      ]);

      const plantProducts = Array.isArray(plants?.products) ? plants.products : [];

      setCatalog({
        menuCategories: (Array.isArray(categories?.categories) ? categories.categories : []).map((category) => category.name),
        plantCategories: [
          ...new Set(plantProducts.map((plant) => plant.category).filter(Boolean))
        ],
        menuItems: Array.isArray(menu?.items) ? menu.items : [],
        plantProducts,
        settings: {
          ...defaultSettings,
          ...readSettings(settings?.settings || {})
        }
      });
    } catch (err) {
      setError(err.message || 'Could not load catalogue from the database');
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (authLoading) return;

    if (isAdmin) {
      refreshCatalog();
      return;
    }

    setCatalog({
      menuCategories: [],
      plantCategories: [],
      menuItems: [],
      plantProducts: [],
      settings: defaultSettings
    });
    setLoading(false);
  }, [authLoading, isAdmin, refreshCatalog]);

  const runMutation = async (request) => {
    setError('');

    try {
      await request();
      await refreshCatalog();
    } catch (err) {
      setError(err.message || 'The change could not be saved');
      throw err;
    }
  };

  const addMenuItem = (item) =>
    runMutation(() =>
      apiPost('/api/admin/menu', menuPayload(item), { auth: true })
    );

  const updateMenuItem = (id, patch) => {
    const current = catalog.menuItems.find((item) => item.id === id);

    if (!current) {
      return Promise.reject(new Error('Menu item not found'));
    }

    return runMutation(() =>
      apiPatch(
        `/api/admin/menu?id=${encodeURIComponent(id)}`,
        menuPayload({ ...current, ...patch }),
        { auth: true }
      )
    );
  };

  const deleteMenuItem = (id) =>
    runMutation(() =>
      apiRequest(`/api/admin/menu?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        auth: true
      })
    );

  const toggleMenuAvailable = (id) => {
    const item = catalog.menuItems.find((entry) => entry.id === id);

    return item
      ? updateMenuItem(id, { available: !item.available })
      : Promise.reject(new Error('Menu item not found'));
  };

  const addPlantProduct = (plant) =>
    runMutation(() =>
      apiPost('/api/admin/plants', plantPayload(plant), { auth: true })
    );

  const updatePlantProduct = (id, patch) => {
    const current = catalog.plantProducts.find((plant) => plant.id === id);

    if (!current) {
      return Promise.reject(new Error('Plant not found'));
    }

    return runMutation(() =>
      apiPatch(
        `/api/admin/plants?id=${encodeURIComponent(id)}`,
        plantPayload({ ...current, ...patch }),
        { auth: true }
      )
    );
  };

  const deletePlantProduct = (id) =>
    runMutation(() =>
      apiRequest(`/api/admin/plants?id=${encodeURIComponent(id)}`, {
        method: 'DELETE',
        auth: true
      })
    );

  const togglePlantAvailable = (id) => {
    const plant = catalog.plantProducts.find((entry) => entry.id === id);

    return plant
      ? updatePlantProduct(id, { available: !plant.available })
      : Promise.reject(new Error('Plant not found'));
  };

  const updateSettings = (patch) =>
    runMutation(() =>
      apiPut(
        '/api/admin/settings',
        writeSettings({ ...catalog.settings, ...patch }),
        { auth: true }
      )
    );

  const addMenuCategory = (name) => {
    const trimmed = name.trim();

    if (!trimmed) return Promise.resolve();

    return runMutation(() =>
      apiPost('/api/admin/categories', { name: trimmed }, { auth: true })
    );
  };

  // Plant categories are derived from actual plant records.
  // Adding a plant with a new category persists that category in Neon.
  const addPlantCategory = (name) => {
    const trimmed = name.trim();

    if (!trimmed) return;

    setCatalog((current) => ({
      ...current,
      plantCategories: current.plantCategories.includes(trimmed)
        ? current.plantCategories
        : [...current.plantCategories, trimmed]
    }));
  };

  const value = useMemo(() => ({
    ...catalog,
    loading,
    error,
    refreshCatalog,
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
    resetCatalog: refreshCatalog
  }), [catalog, loading, error, refreshCatalog]);

  return (
    <CatalogContext.Provider value={value}>
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const context = useContext(CatalogContext);

  if (!context) {
    throw new Error('useCatalog must be used inside CatalogProvider');
  }

  return context;
}
