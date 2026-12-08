import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { apiRequest, getAdminToken, setAdminToken } from '../api/client';

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [offers, setOffers] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [whatsappNumber, setWhatsappNumber] = useState('919876543210');
  const [loading, setLoading] = useState(true);

  const [cart, setCart] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('mkh_cart') || '[]');
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  const [adminUser, setAdminUser] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    localStorage.setItem('mkh_cart', JSON.stringify(cart));
  }, [cart]);

  const loadPublicData = useCallback(
    async (retryAttempt = 0) => {
      try {
        const [healthRes, menuRes, offerRes, revRes] = await Promise.all([
          apiRequest('/api/health'),
          apiRequest('/api/menu'),
          apiRequest('/api/offers'),
          apiRequest('/api/reviews'),
        ]);
        if (healthRes.whatsappNumber) {
          setWhatsappNumber(healthRes.whatsappNumber);
        }
        setMenuItems(menuRes.items || []);
        setCategories(menuRes.categories || []);
        setOffers(offerRes.offers || []);
        setReviews(revRes.reviews || []);
        setLoading(false);
      } catch (err) {
        if (retryAttempt < 4) {
          setTimeout(() => loadPublicData(retryAttempt + 1), 1200);
          return;
        }
        showToast(err.message || 'Could not load restaurant data.', 'error');
        setLoading(false);
      }
    },
    [showToast]
  );

  const checkAdminSession = useCallback(async () => {
    if (!getAdminToken()) return;
    try {
      const res = await apiRequest('/api/auth/me');
      setAdminUser(res.admin);
    } catch {
      setAdminToken('');
      setAdminUser(null);
    }
  }, []);

  useEffect(() => {
    loadPublicData();
    checkAdminSession();
  }, [loadPublicData, checkAdminSession]);

  const addToCart = (item) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => c._id === item._id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    showToast(`Added ${item.name} to cart`);
  };

  const updateCartQuantity = (id, delta) => {
    setCart((prev) =>
      prev
        .map((c) => (c._id === id ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0)
    );
  };

  const removeFromCart = (id) => {
    setCart((prev) => prev.filter((c) => c._id !== id));
  };

  const clearCart = () => setCart([]);

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const loginAdmin = async (username, password) => {
    const res = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setAdminToken(res.token);
    setAdminUser(res.admin);
    showToast('Welcome to MANDI KING HOTEL Admin');
    return res;
  };

  const logoutAdmin = () => {
    setAdminToken('');
    setAdminUser(null);
    showToast('Logged out of Admin Dashboard', 'info');
  };

  return (
    <StoreContext.Provider
      value={{
        menuItems,
        categories,
        offers,
        reviews,
        setReviews,
        whatsappNumber,
        loading,
        loadPublicData,
        cart,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        cartTotal,
        adminUser,
        loginAdmin,
        logoutAdmin,
        toast,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
