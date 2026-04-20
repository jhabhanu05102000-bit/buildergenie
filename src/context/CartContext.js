"use client"
import React, { createContext, useContext, useState, useEffect } from 'react';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);

  // Load cart from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('builderGenieCart');
    if (stored) {
      try {
        setCart(JSON.parse(stored));
      } catch (e) {
        console.error("Error parsing builderGenieCart:", e);
      }
    }
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    // Sync cart state to localStorage whenever it changes
    // We want to handle empty carts too (clearing the storage or setting it to [])
    localStorage.setItem('builderGenieCart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, subcategory, category, initialQuantity = 1) => {
    if (!product) return;
    
    // Generate a unique ID for the cart item if it doesn't have one
    // Using product.id + roomKey as the base for search
    const roomKey = 'room_1';
    const cartItemId = `${product.id}_${roomKey}`;
    const qtyToAdd = parseInt(initialQuantity) || 1;
    
    setCart(prev => {
      // Find item by cartItemId first to be room-aware
      const idx = prev.findIndex(item => (item.cartItemId || item.id) === cartItemId);

      if (idx !== -1) {
        // Already in cart with same room context, increase quantity
        const updated = [...prev];
        updated[idx] = {
          ...updated[idx],
          quantity: (updated[idx].quantity || 0) + qtyToAdd
        };
        return updated;
      }

      // Add new item to cart with room metadata
      return [
        ...prev,
        { 
          // Spread product first to provide top-level properties (id, name, price, etc.)
          ...product,
          cartItemId,
          // Explicitly set these for compatibility with different parts of the app
          product, 
          subcategory: subcategory || product.subcategory_name || "", 
          category: category || product.category_name || "", 
          subcategoryName: subcategory || product.subcategory_name || "", 
          categoryName: category || product.category_name || "", 
          image_url: product.image_url || product.imageUrl || "",
          quantity: qtyToAdd,
          roomKey: roomKey, 
          roomName: 'Room 1'
        }
      ];
    });
  };

  const removeFromCart = (itemId) => {
    setCart(prev => prev.filter(item => {
      const matchId = item.cartItemId || item.id || item.product?.id;
      return matchId !== itemId;
    }));
  };

  const updateQuantity = (itemId, quantity) => {
    setCart(prev => prev.map(item => {
      const matchId = item.cartItemId || item.id || item.product?.id;
      return matchId === itemId ? { ...item, quantity } : item;
    }));
  };

  const clearCart = () => {
    setCart([]);
    localStorage.removeItem('builderGenieCart');
  };

  return (
    <CartContext.Provider value={{ cart, setCart, addToCart, removeFromCart, updateQuantity, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext); 