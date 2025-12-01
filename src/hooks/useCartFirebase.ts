import { useState, useEffect } from 'react';
import { useAuth } from '../services/authContext';
import { database } from '../services/firebase';
import { ref, set, get, remove, onValue } from 'firebase/database';

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: any;
  category: string;
}

export const useCartFirebase = () => {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Listen for cart changes in real-time
  useEffect(() => {
    if (!user) {
      setCartItems([]);
      return;
    }

    setLoading(true);
    const cartRef = ref(database, `carts/${user.uid}`);

    // Set up real-time listener
    const unsubscribe = onValue(
      cartRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const cartData = snapshot.val();
          const items: CartItem[] = Object.values(cartData);
          setCartItems(items);
        } else {
          setCartItems([]);
        }
        setLoading(false);
        setError(null);
      },
      (error) => {
        console.error('Error loading cart:', error);
        setError('Failed to load cart');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [user]);

  const addItem = async (item: CartItem) => {
    if (!user) {
      setError('You must be logged in to add items');
      return;
    }

    try {
      setError(null);
      const cartRef = ref(database, `carts/${user.uid}/${item.id}`);
      
      // Check if item already exists
      const existingSnapshot = await get(cartRef);
      if (existingSnapshot.exists()) {
        // Item exists, increase quantity
        const existingItem = existingSnapshot.val();
        await set(cartRef, {
          ...existingItem,
          quantity: existingItem.quantity + item.quantity,
        });
      } else {
        // New item, add it
        await set(cartRef, item);
      }
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to add item to cart';
      setError(errorMsg);
      console.error('Error adding item to cart:', err);
      throw new Error(errorMsg);
    }
  };

  const updateQuantity = async (itemId: string, quantity: number) => {
    if (!user) {
      setError('You must be logged in');
      return;
    }

    try {
      setError(null);
      if (quantity <= 0) {
        // Remove item if quantity is 0 or less
        await removeItem(itemId);
      } else {
        const cartRef = ref(database, `carts/${user.uid}/${itemId}`);
        const snapshot = await get(cartRef);
        if (snapshot.exists()) {
          const item = snapshot.val();
          await set(cartRef, {
            ...item,
            quantity,
          });
        }
      }
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to update quantity';
      setError(errorMsg);
      console.error('Error updating quantity:', err);
    }
  };

  const removeItem = async (itemId: string) => {
    if (!user) {
      setError('You must be logged in');
      return;
    }

    try {
      setError(null);
      const cartRef = ref(database, `carts/${user.uid}/${itemId}`);
      await remove(cartRef);
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to remove item';
      setError(errorMsg);
      console.error('Error removing item:', err);
    }
  };

  const clearCart = async () => {
    if (!user) {
      setError('You must be logged in');
      return;
    }

    try {
      setError(null);
      const cartRef = ref(database, `carts/${user.uid}`);
      await remove(cartRef);
      setCartItems([]);
    } catch (err: any) {
      const errorMsg = err.message || 'Failed to clear cart';
      setError(errorMsg);
      console.error('Error clearing cart:', err);
    }
  };

  const getTotal = () => {
    return cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  };

  const getItemCount = () => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  };

  return {
    cartItems,
    loading,
    error,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    getTotal,
    getItemCount,
  };
};
