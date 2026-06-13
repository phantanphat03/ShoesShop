import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { useAuth } from "./AuthContext";
import cartService from "../services/cart.service";

const CartContext = createContext(undefined);

export function CartProvider({ children }) {
  const { isAuthenticated, isInitialized: authInitialized } = useAuth();

  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  const total = items.reduce((sum, item) => {
    const price = item.price ?? 0;
    const total = sum + (price * item.quantity);
    return Math.round(total * 100) / 100;
  }, 0);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const fetchCart = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      return;
    }
    try {
      setIsLoading(true);
      const cart = await cartService.getCart();
      setItems(cart?.items ?? []);
    } catch {
      setItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (!isAuthenticated) {
      setItems([]);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (authInitialized && isAuthenticated) {
      fetchCart();
    }
  }, [authInitialized, fetchCart, isAuthenticated]);

  const addToCart = async (inventoryId, quantity = 1) => {
    const newItem = await cartService.addItem(inventoryId, quantity);
    setItems((prev) => {
      const existing = prev.find((i) => i.id === newItem.id);
      if (existing) {
        return prev.map((i) => (i.id === newItem.id ? { ...i, quantity: newItem.quantity } : i));
      }
      return prev;
    });
    await fetchCart();
  };

  const updateQuantity = async (itemId, quantity) => {
    if (quantity <= 0) {
      await removeFromCart(itemId);
      return;
    }
    const updated = await cartService.updateItem(itemId, quantity);
    setItems((prev) =>
      prev.map((i) => (i.id === updated.id ? { ...i, quantity: updated.quantity } : i))
    );
  };

  const removeFromCart = async (itemId) => {
    await cartService.removeItem(itemId);
    setItems((prev) => prev.filter((i) => i.id !== itemId));
  };

  const clearCart = async () => {
    await cartService.clearCart();
    setItems([]);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        isLoading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        fetchCart,
        total,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart phải được dùng bên trong CartProvider");
  }
  return context;
}
