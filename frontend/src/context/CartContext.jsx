// context/CartContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { isUserLoggedIn } from '../utils/userUtils';

const CartContext = createContext({});

export const useCart = () => useContext(CartContext);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  // Load cart items on mount and when user changes
  useEffect(() => {
    loadCart();
  }, [user]); // Reload when user changes (login/logout)

  // Load cart from appropriate source (localStorage or database)
  const loadCart = async () => {
    setLoading(true);
    try {
      if (isUserLoggedIn() && user) {
        // Load from database for logged-in users
        await loadCartFromDatabase();
      } else {
        // Load from localStorage for guests
        loadCartFromLocalStorage();
      }
    } catch (error) {
      console.error('Error loading cart:', error);
      loadCartFromLocalStorage(); // Fallback to localStorage
    } finally {
      setLoading(false);
    }
  };

  // Load cart from localStorage (guest users)
  const loadCartFromLocalStorage = () => {
    const savedCart = localStorage.getItem('guestCart');
    if (savedCart) {
      try {
        setCartItems(JSON.parse(savedCart));
      } catch (error) {
        console.error('Error parsing cart from localStorage:', error);
        setCartItems([]);
      }
    } else {
      setCartItems([]);
    }
  };

  // Load cart from database (logged-in users)
  const loadCartFromDatabase = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/cart/${user._id}`);
      if (response.ok) {
        const data = await response.json();
        setCartItems(data.items || []);
        
        // Also sync localStorage cart to database if it exists
        const guestCart = localStorage.getItem('guestCart');
        if (guestCart) {
          const guestItems = JSON.parse(guestCart);
          if (guestItems.length > 0) {
            await mergeGuestCartToDatabase(guestItems);
            localStorage.removeItem('guestCart'); // Clear guest cart after merging
          }
        }
      }
    } catch (error) {
      console.error('Error loading cart from database:', error);
    }
  };

  // Merge guest cart items into user's database cart
  const mergeGuestCartToDatabase = async (guestItems) => {
    try {
      for (const item of guestItems) {
        await fetch(`http://localhost:5000/api/cart/${user._id}/items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productId: item.productId,
            size: item.size,
            quantity: item.quantity,
            price: item.price,
            product_name: item.product_name,
            image: item.image
          })
        });
      }
    } catch (error) {
      console.error('Error merging cart:', error);
    }
  };

  // Add item to cart
  const addToCart = async (item) => {
    if (isUserLoggedIn() && user) {
      // Add to database for logged-in users
      await addToDatabaseCart(item);
    } else {
      // Add to localStorage for guests
      addToLocalStorageCart(item);
    }
  };

  // Add item to localStorage cart
  const addToLocalStorageCart = (item) => {
    const updatedCart = [...cartItems];
    const existingItemIndex = updatedCart.findIndex(
      cartItem => cartItem.productId === item.productId && cartItem.size === item.size
    );

    if (existingItemIndex > -1) {
      updatedCart[existingItemIndex].quantity += item.quantity;
    } else {
      updatedCart.push(item);
    }

    setCartItems(updatedCart);
    localStorage.setItem('guestCart', JSON.stringify(updatedCart));
  };

  // Add item to database cart
  const addToDatabaseCart = async (item) => {
    try {
      const response = await fetch(`http://localhost:5000/api/cart/${user._id}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });

      if (response.ok) {
        await loadCartFromDatabase(); // Reload cart from database
      }
    } catch (error) {
      console.error('Error adding to database cart:', error);
    }
  };

  // Remove item from cart
  const removeFromCart = async (itemId) => {
    if (isUserLoggedIn() && user) {
      // Remove from database
      await removeFromDatabaseCart(itemId);
    } else {
      // Remove from localStorage
      removeFromLocalStorageCart(itemId);
    }
  };

  const removeFromLocalStorageCart = (itemId) => {
    const updatedCart = cartItems.filter(item => item._id !== itemId);
    setCartItems(updatedCart);
    localStorage.setItem('guestCart', JSON.stringify(updatedCart));
  };

  const removeFromDatabaseCart = async (itemId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/cart/${user._id}/items/${itemId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await loadCartFromDatabase(); // Reload cart from database
      }
    } catch (error) {
      console.error('Error removing from database cart:', error);
    }
  };

  // Update item quantity
  const updateQuantity = async (itemId, newQuantity) => {
    if (newQuantity < 1) return;

    if (isUserLoggedIn() && user) {
      // Update in database
      await updateDatabaseQuantity(itemId, newQuantity);
    } else {
      // Update in localStorage
      updateLocalStorageQuantity(itemId, newQuantity);
    }
  };

  const updateLocalStorageQuantity = (itemId, newQuantity) => {
    const updatedCart = cartItems.map(item => 
      item._id === itemId ? { ...item, quantity: newQuantity } : item
    );
    setCartItems(updatedCart);
    localStorage.setItem('guestCart', JSON.stringify(updatedCart));
  };

  const updateDatabaseQuantity = async (itemId, newQuantity) => {
    try {
      const response = await fetch(`http://localhost:5000/api/cart/${user._id}/items/${itemId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ quantity: newQuantity })
      });

      if (response.ok) {
        await loadCartFromDatabase(); // Reload cart from database
      }
    } catch (error) {
      console.error('Error updating quantity in database:', error);
    }
  };

  // Clear cart
  const clearCart = async () => {
    if (isUserLoggedIn() && user) {
      // Clear from database
      await clearDatabaseCart();
    } else {
      // Clear from localStorage
      clearLocalStorageCart();
    }
  };

  const clearLocalStorageCart = () => {
    setCartItems([]);
    localStorage.removeItem('guestCart');
  };

  const clearDatabaseCart = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/cart/${user._id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setCartItems([]);
      }
    } catch (error) {
      console.error('Error clearing database cart:', error);
    }
  };

  // Calculate totals
  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const calculateShipping = () => {
    return calculateSubtotal() > 75 ? 0 : 5.99;
  };

  const calculateTotal = () => {
    return calculateSubtotal() + calculateShipping();
  };

  const value = {
    cartItems,
    loading,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    calculateSubtotal,
    calculateShipping,
    calculateTotal,
    isUserLoggedIn: isUserLoggedIn(),
    loadCart
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};