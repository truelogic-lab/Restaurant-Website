import { useEffect, useState } from 'react';
import { apiGet } from './api';

export function usePublicMenu() {
  const [items, setItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState('loading');

  useEffect(() => {
    let cancelled = false;
    apiGet('/api/public/menu')
      .then((data) => {
        if (cancelled) return;
        setItems(data.items || []);
        setCategories((data.categories || []).map((c) => c.name));
        setSource(data.source || 'db');
      })
      .catch(() => {
        if (!cancelled) setSource('fallback');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  return { items, categories, loading, source };
}
