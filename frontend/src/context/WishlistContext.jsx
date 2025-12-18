// context/WishlistContext.jsx
import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { isUserLoggedIn } from '../utils/userUtils';

const WishlistContext = createContext({});

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  // Load wishlist items on mount and when user changes
  useEffect(() => {
    loadWishlist();
  }, [user]); // Reload when user changes (login/logout)

  // Load wishlist from appropriate source (localStorage or database)
  const loadWishlist = async () => {
    setLoading(true);
    try {
      if (isUserLoggedIn() && user) {
        // Load from database for logged-in users
        await loadWishlistFromDatabase();
      } else {
        // Load from localStorage for guests
        loadWishlistFromLocalStorage();
      }
    } catch (error) {
      console.error('Error loading wishlist:', error);
      loadWishlistFromLocalStorage(); // Fallback to localStorage
    } finally {
      setLoading(false);
    }
  };

  // Load wishlist from localStorage (guest users)
  const loadWishlistFromLocalStorage = () => {
    const savedWishlist = localStorage.getItem('guestWishlist');
    if (savedWishlist) {
      try {
        setWishlistItems(JSON.parse(savedWishlist));
      } catch (error) {
        console.error('Error parsing wishlist from localStorage:', error);
        setWishlistItems([]);
      }
    } else {
      setWishlistItems([]);
    }
  };

  // Load wishlist from database (logged-in users)
  const loadWishlistFromDatabase = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/wishlist/${user._id}`);
      if (response.ok) {
        const data = await response.json();
        setWishlistItems(data.items || []);
        
        // Also sync localStorage wishlist to database if it exists
        const guestWishlist = localStorage.getItem('guestWishlist');
        if (guestWishlist) {
          const guestItems = JSON.parse(guestWishlist);
          if (guestItems.length > 0) {
            await mergeGuestWishlistToDatabase(guestItems);
            localStorage.removeItem('guestWishlist'); // Clear guest wishlist after merging
          }
        }
      }
    } catch (error) {
      console.error('Error loading wishlist from database:', error);
    }
  };

  // Merge guest wishlist items into user's database wishlist
  const mergeGuestWishlistToDatabase = async (guestItems) => {
    try {
      for (const item of guestItems) {
        await fetch(`http://localhost:5000/api/wishlist/${user._id}/items`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            productId: item.productId,
            product_name: item.product_name,
            price: item.price,
            image: item.image,
            size: item.size
          })
        });
      }
    } catch (error) {
      console.error('Error merging wishlist:', error);
    }
  };

  // Add item to wishlist
  const addToWishlist = async (item) => {
    if (isUserLoggedIn() && user) {
      // Add to database for logged-in users
      await addToDatabaseWishlist(item);
    } else {
      // Add to localStorage for guests
      addToLocalStorageWishlist(item);
    }
  };

  // Add item to localStorage wishlist
  const addToLocalStorageWishlist = (item) => {
    const updatedWishlist = [...wishlistItems];
    const existingItemIndex = updatedWishlist.findIndex(
      wishlistItem => wishlistItem.productId === item.productId
    );

    if (existingItemIndex === -1) {
      updatedWishlist.push(item);
      setWishlistItems(updatedWishlist);
      localStorage.setItem('guestWishlist', JSON.stringify(updatedWishlist));
      return { success: true, message: 'Item added to wishlist' };
    }
    return { success: false, message: 'Item already in wishlist' };
  };

  // Add item to database wishlist
  const addToDatabaseWishlist = async (item) => {
    try {
      const response = await fetch(`http://localhost:5000/api/wishlist/${user._id}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(item)
      });

      if (response.ok) {
        await loadWishlistFromDatabase(); // Reload wishlist from database
        return { success: true, message: 'Item added to wishlist' };
      } else if (response.status === 409) {
        return { success: false, message: 'Item already in wishlist' };
      }
      return { success: false, message: 'Failed to add to wishlist' };
    } catch (error) {
      console.error('Error adding to database wishlist:', error);
      return { success: false, message: 'Error adding to wishlist' };
    }
  };

  // Remove item from wishlist
  const removeFromWishlist = async (productId) => {
    if (isUserLoggedIn() && user) {
      // Remove from database
      await removeFromDatabaseWishlist(productId);
    } else {
      // Remove from localStorage
      removeFromLocalStorageWishlist(productId);
    }
  };

  const removeFromLocalStorageWishlist = (productId) => {
    const updatedWishlist = wishlistItems.filter(item => item.productId !== productId);
    setWishlistItems(updatedWishlist);
    localStorage.setItem('guestWishlist', JSON.stringify(updatedWishlist));
  };

  const removeFromDatabaseWishlist = async (productId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/wishlist/${user._id}/items/${productId}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await loadWishlistFromDatabase(); // Reload wishlist from database
      }
    } catch (error) {
      console.error('Error removing from database wishlist:', error);
    }
  };

  // Check if item is in wishlist
  const isInWishlist = (productId) => {
    return wishlistItems.some(item => item.productId === productId);
  };

  // Move item from wishlist to cart
  const moveToCart = async (productId, quantity = 1, size = null) => {
    const item = wishlistItems.find(item => item.productId === productId);
    if (!item) return { success: false, message: 'Item not found in wishlist' };

    // Here you would call your CartContext's addToCart function
    // For now, we'll return the item to be added
    return { 
      success: true, 
      item: { 
        ...item, 
        quantity: quantity,
        size: size || item.size || 'M' // Default size if not specified
      } 
    };
  };

  // Clear wishlist
  const clearWishlist = async () => {
    if (isUserLoggedIn() && user) {
      // Clear from database
      await clearDatabaseWishlist();
    } else {
      // Clear from localStorage
      clearLocalStorageWishlist();
    }
  };

  const clearLocalStorageWishlist = () => {
    setWishlistItems([]);
    localStorage.removeItem('guestWishlist');
  };

  const clearDatabaseWishlist = async () => {
    try {
      const response = await fetch(`http://localhost:5000/api/wishlist/${user._id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        setWishlistItems([]);
      }
    } catch (error) {
      console.error('Error clearing database wishlist:', error);
    }
  };

  const value = {
    wishlistItems,
    loading,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    moveToCart,
    clearWishlist,
    loadWishlist
  };

  return <WishlistContext.Provider value={value}>{children}</WishlistContext.Provider>;
};