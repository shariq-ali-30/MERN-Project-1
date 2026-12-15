"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api";

const AuthContext = createContext(null);
const CartContext = createContext(null);

export function Providers({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState(null);
  const [cartLoading, setCartLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    const currentToken = typeof window !== "undefined" ? window.localStorage.getItem("dineflow_token") : null;
    if (!currentToken) {
      setCart(null);
      return null;
    }
    setCartLoading(true);
    try {
      const result = await api("/cart", { token: currentToken });
      setCart(result.cart || null);
      return result.cart || null;
    } finally {
      setCartLoading(false);
    }
  }, []);

  useEffect(() => {
    const stored = window.localStorage.getItem("dineflow_token");
    if (!stored) {
      Promise.resolve().then(() => setAuthLoading(false));
      return;
    }
    api("/auth/me", { token: stored })
      .then(result => {
        setToken(stored);
        setUser(result.user || result.data || null);
      })
      .catch(() => {
        window.localStorage.removeItem("dineflow_token");
        setToken(null);
        setUser(null);
      })
      .finally(() => setAuthLoading(false));
  }, []);

  useEffect(() => {
    if (user && token) {
      Promise.resolve().then(() => refreshCart()).catch(() => setCart(null));
    } else {
      Promise.resolve().then(() => setCart(null));
    }
  }, [user, token, refreshCart]);

  const login = useCallback(async (credentials) => {
    const result = await api("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    window.localStorage.setItem("dineflow_token", result.token);
    setToken(result.token);
    setUser(result.user);
    return result;
  }, []);

  const signup = useCallback((details) =>
    api("/auth/signup", { method: "POST", body: JSON.stringify(details) }), []);

  const logout = useCallback(async () => {
    try {
      if (token) await api("/auth/logout", { method: "POST", token });
    } catch {
      // Clear the local session even if the API is temporarily unavailable.
    }
    window.localStorage.removeItem("dineflow_token");
    setToken(null);
    setUser(null);
    setCart(null);
  }, [token]);

  const addToCart = useCallback(async (foodId, quantity = 1) => {
    const result = await api("/cart", {
      method: "POST",
      body: JSON.stringify({ foodId, quantity }),
    });
    setCart(result.cart || null);
    return result;
  }, []);

  const updateCartItem = useCallback(async (itemId, quantity) => {
    const result = await api("/cart/" + itemId, {
      method: "PUT",
      body: JSON.stringify({ quantity }),
    });
    setCart(result.cart || null);
    return result;
  }, []);

  const removeCartItem = useCallback(async itemId => {
    const result = await api("/cart/" + itemId, { method: "DELETE" });
    setCart(result.cart || null);
    return result;
  }, []);

  const clearCart = useCallback(async () => {
    const result = await api("/cart", { method: "DELETE" });
    setCart(result.cart || null);
    return result;
  }, []);

  const updateLocalUser = useCallback(updates => setUser(current => current ? { ...current, ...updates } : current), []);

  const authValue = useMemo(() => ({
    user, token, loading: authLoading, login, signup, logout, updateLocalUser,
    isAdmin: user?.role === "admin",
    isStaff: user?.role === "staff" || user?.role === "admin",
  }), [user, token, authLoading, login, signup, logout, updateLocalUser]);

  const cartValue = useMemo(() => ({
    cart, loading: cartLoading, refreshCart, addToCart, updateCartItem, removeCartItem, clearCart,
    count: (cart?.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 0), 0),
    subtotal: (cart?.items || []).length ? (cart.items || []).reduce((sum, item) => sum + (Number(item.food?.price) || 0) * item.quantity, 0) : 0,
  }), [cart, cartLoading, refreshCart, addToCart, updateCartItem, removeCartItem, clearCart]);

  return (
    <AuthContext.Provider value={authValue}>
      <CartContext.Provider value={cartValue}>{children}</CartContext.Provider>
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside Providers");
  return value;
};

export const useCart = () => {
  const value = useContext(CartContext);
  if (!value) throw new Error("useCart must be used inside Providers");
  return value;
};
