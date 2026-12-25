import { createContext, useContext, useMemo, useState } from 'react';

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const [cartLines, setCartLines] = useState([]);

  const addToCart = (item, quantity = 1) => {
    if (quantity < 1) return;
    setCartLines((current) => {
      const existing = current.find((line) => line.id === item.id);
      if (existing) {
        return current.map((line) =>
          line.id === item.id
            ? { ...line, quantity: line.quantity + quantity }
            : line
        );
      }
      return [...current, { ...item, quantity }];
    });
  };

  const setLineQuantity = (id, quantity) => {
    if (quantity < 1) {
      setCartLines((current) => current.filter((line) => line.id !== id));
      return;
    }
    setCartLines((current) =>
      current.map((line) => (line.id === id ? { ...line, quantity } : line))
    );
  };

  const removeLine = (id) => {
    setCartLines((current) => current.filter((line) => line.id !== id));
  };

  const clearCart = () => setCartLines([]);

  const totalItems = cartLines.reduce((sum, line) => sum + line.quantity, 0);
  const totalCost = cartLines.reduce(
    (sum, line) => sum + line.quantity * line.priceValue,
    0
  );

  const value = useMemo(
    () => ({
      cartLines,
      totalItems,
      totalCost,
      addToCart,
      setLineQuantity,
      removeLine,
      clearCart
    }),
    [cartLines, totalItems, totalCost]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside CartProvider');
  return context;
}
