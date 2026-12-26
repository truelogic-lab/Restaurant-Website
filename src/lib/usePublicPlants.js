import { useEffect, useState } from 'react';
import { apiGet } from './api';

export function usePublicPlants() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState('loading');

  useEffect(() => {
    let cancelled = false;
    apiGet('/api/public/plants')
      .then((data) => {
        if (cancelled) return;
        setProducts(data.products || []);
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

  return { products, loading, source };
}
