/**
 * Custom Hook: useCart
 * Manages cart state and API interactions
 */

import { useState, useEffect } from 'react';
import { apiService } from '../services/api';

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: any;
}

export const useCart = () => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch cart on mount
  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = async () => {
    setLoading(true);
    setError(null);
    const response = await apiService.getCart();
    if (response.success && response.data) {
      setCartItems(response.data);
    } else {
      setError(response.error || 'Failed to load cart');
    }
    setLoading(false);
  };

  const addItem = async (item: CartItem) => {
    setLoading(true);
    setError(null);
    const response = await apiService.addToCart(item.id, item.quantity);
    if (response.success && response.data) {
      setCartItems(response.data);
    } else {
      setError(response.error || 'Failed to add item');
    }
    setLoading(false);
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    setLoading(true);
    setError(null);
    const response = await apiService.updateCartItem(itemId, quantity);
    if (response.success && response.data) {
      setCartItems(response.data);
    } else {
      setError(response.error || 'Failed to update quantity');
    }
    setLoading(false);
  };

  const removeItem = async (itemId: string) => {
    setLoading(true);
    setError(null);
    const response = await apiService.removeFromCart(itemId);
    if (response.success && response.data) {
      setCartItems(response.data);
    } else {
      setError(response.error || 'Failed to remove item');
    }
    setLoading(false);
  };

  const clear = async () => {
    setLoading(true);
    setError(null);
    const response = await apiService.clearCart();
    if (response.success) {
      setCartItems([]);
    } else {
      setError(response.error || 'Failed to clear cart');
    }
    setLoading(false);
  };

  const total = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return {
    cartItems,
    loading,
    error,
    total,
    addItem,
    updateQuantity,
    removeItem,
    clear,
    loadCart,
  };
};
