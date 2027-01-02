'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  DEFAULT_SETTINGS,
  SEED_SERVICES,
  SEED_PORTFOLIO,
  SEED_TEAM,
  SEED_CLIENTS,
  SEED_FAQS,
} from '@/lib/seedData';

export interface CartItem {
  id: string;
  title: string;
  price: number;
  deliveryDays: string;
  quantity: number;
}

export interface AuthUser {
  email: string;
  name: string;
  role: 'admin' | 'editor' | 'user';
}

const TOKEN_KEY = 'musafir_jwt';

const mapSeed = (arr: any[]) => arr.map((x) => ({ ...x, id: x.slug || x.id }));

const AppContext = createContext<any>(null);

export function useApp() {
  return useContext(AppContext);
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [services, setServices] = useState<any[]>(() => mapSeed(SEED_SERVICES));
  const [portfolio, setPortfolio] = useState<any[]>(() => mapSeed(SEED_PORTFOLIO));
  const [teamMembers, setTeamMembers] = useState<any[]>(() => mapSeed(SEED_TEAM));
  const [clients, setClients] = useState<any[]>(() => mapSeed(SEED_CLIENTS));
  const [faqs, setFaqs] = useState<any[]>(() => mapSeed(SEED_FAQS));
  const [settings, setSettings] = useState<any>(DEFAULT_SETTINGS);

  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<any>(null);
  const [toast, setToast] = useState<{ message: string; id: number } | null>(null);

  const [token, setToken] = useState<string>('');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState('');

  const [orders, setOrders] = useState<any[]>([]);
  const [emailLogs, setEmailLogs] = useState<any[]>([]);
  const [notificationEmail, setNotificationEmail] = useState(DEFAULT_SETTINGS.notificationEmail);

  const showToast = useCallback((message: string) => {
    const id = Date.now();
    setToast({ message, id });
    window.setTimeout(() => {
      setToast((prev) => (prev && prev.id === id ? null : prev));
    }, 3000);
  }, []);

  const loadCatalog = useCallback(async () => {
    try {
      const res = await fetch('/api/catalog');
      if (res.ok) {
        const data = await res.json();
        if (data.services?.length) setServices(data.services);
        if (data.portfolio?.length) setPortfolio(data.portfolio);
        if (data.teamMembers?.length) setTeamMembers(data.teamMembers);
        if (data.clients?.length) setClients(data.clients);
        if (data.faqs?.length) setFaqs(data.faqs);
        if (data.settings) setSettings(data.settings);
      }
    } catch {
      // Seed defaults remain visible
    }
  }, []);

  useEffect(() => {
    loadCatalog();
  }, [loadCatalog]);

  const loadAdminDashboard = useCallback(async (jwtToken: string) => {
    try {
      const res = await fetch('/api/admin/dashboard', {
        headers: jwtToken ? { Authorization: `Bearer ${jwtToken}` } : undefined,
        credentials: 'include',
      });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data.orders)) setOrders(data.orders);
        if (Array.isArray(data.emailLogs)) setEmailLogs(data.emailLogs);
        if (data.notificationEmail) setNotificationEmail(data.notificationEmail);
      }
    } catch {
      // ignore offline
    }
  }, []);

  useEffect(() => {
    let stored = '';
    try {
      stored = window.sessionStorage.getItem(TOKEN_KEY) || '';
    } catch {
      stored = '';
    }
    if (!stored) {
      setAuthReady(true);
      return;
    }
    setToken(stored);
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${stored}` },
      credentials: 'include',
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error('unauth'))))
      .then((data) => {
        setUser(data.user);
        setAuthReady(true);
        if (data.user?.role === 'admin') loadAdminDashboard(stored);
      })
      .catch(() => {
        try {
          window.sessionStorage.removeItem(TOKEN_KEY);
        } catch {}
        setToken('');
        setUser(null);
        setAuthReady(true);
      });
  }, [loadAdminDashboard]);

  const login = useCallback(
    async (email: string, password: string) => {
      setAuthError('');
      try {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ email, password }),
        });
        const data = await res.json();
        if (!res.ok || !data.token) {
          setAuthError(data.error || 'Invalid email or password.');
          return false;
        }
        try {
          window.sessionStorage.setItem(TOKEN_KEY, data.token);
        } catch {}
        setToken(data.token);
        setUser(data.user);
        if (data.user?.role === 'admin') await loadAdminDashboard(data.token);
        showToast('Signed in successfully');
        return true;
      } catch {
        setAuthError('Could not reach backend server.');
        return false;
      }
    },
    [loadAdminDashboard, showToast]
  );

  const logout = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'include' });
    } catch {}
    try {
      window.sessionStorage.removeItem(TOKEN_KEY);
    } catch {}
    setToken('');
    setUser(null);
    setOrders([]);
    setEmailLogs([]);
    showToast('Signed out');
  }, [showToast]);

  const addToCart = useCallback(
    (svc: any, openDrawer = true) => {
      setCart((prev) => {
        const existing = prev.find((i) => i.id === svc.id);
        if (existing) return prev.map((i) => (i.id === svc.id ? { ...i, quantity: i.quantity + 1 } : i));
        return [
          ...prev,
          { id: svc.id, title: svc.title, price: Number(svc.price) || 0, deliveryDays: svc.deliveryDays || '', quantity: 1 },
        ];
      });
      showToast(`Added "${svc.title}" to cart`);
      if (openDrawer) setCartOpen(true);
    },
    [showToast]
  );

  const updateCartQty = useCallback((id: string, delta: number) => {
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, quantity: i.quantity + delta } : i)).filter((i) => i.quantity > 0));
  }, []);

  const removeFromCart = useCallback((id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const submitOrderOrInquiry = useCallback(async (payload: any) => {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const text = await res.text();
    let data: any = {};
    try {
      data = text ? JSON.parse(text) : {};
    } catch {
      throw new Error(res.ok ? 'Unexpected server response.' : text || 'Submission failed.');
    }
    if (!res.ok) throw new Error(data.error || 'Submission failed.');
    return data;
  }, []);

  const saveCmsDoc = useCallback(
    async (col: string, slug: string, data: any) => {
      try {
        const headers = { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
        const res = await fetch(`/api/admin/cms/${col}/${encodeURIComponent(slug)}`, {
          method: 'PUT',
          headers,
          credentials: 'include',
          body: JSON.stringify(data),
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          showToast(body.error || 'Failed to save changes');
          return;
        }
        const patch = (setter: any) =>
          setter((prev: any[]) =>
            prev.some((x) => x.id === slug)
              ? prev.map((x) => (x.id === slug ? { ...data, id: slug, slug } : x))
              : [...prev, { ...data, id: slug, slug }]
          );
        if (col === 'services') patch(setServices);
        if (col === 'portfolio') patch(setPortfolio);
        if (col === 'teamMembers') patch(setTeamMembers);
        if (col === 'clients') patch(setClients);
        if (col === 'faqs') patch(setFaqs);
        showToast('Changes saved');
      } catch {
        showToast('Network error while saving');
      }
    },
    [token, showToast]
  );

  const deleteCmsDoc = useCallback(
    async (col: string, slug: string) => {
      try {
        const headers = token ? { Authorization: `Bearer ${token}` } : undefined;
        const res = await fetch(`/api/admin/cms/${col}/${encodeURIComponent(slug)}`, {
          method: 'DELETE',
          headers,
          credentials: 'include',
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          showToast(body.error || 'Failed to delete entry');
          return;
        }
        const drop = (setter: any) => setter((prev: any[]) => prev.filter((x) => x.id !== slug));
        if (col === 'services') drop(setServices);
        if (col === 'portfolio') drop(setPortfolio);
        if (col === 'teamMembers') drop(setTeamMembers);
        if (col === 'clients') drop(setClients);
        if (col === 'faqs') drop(setFaqs);
        showToast('Entry deleted');
      } catch {
        showToast('Network error while deleting');
      }
    },
    [token, showToast]
  );

  const updateOrderStatus = useCallback(
    async (code: string, status: string) => {
      try {
        const res = await fetch(`/api/admin/orders/${encodeURIComponent(code)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          credentials: 'include',
          body: JSON.stringify({ status }),
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          showToast(body.error || 'Failed to update order status');
          return;
        }
        setOrders((prev) => prev.map((o) => (o.id === code ? { ...o, status } : o)));
        showToast(`Order marked ${status}`);
      } catch {
        showToast('Network error while updating order');
      }
    },
    [token, showToast]
  );

  const deleteOrder = useCallback(
    async (code: string) => {
      try {
        const res = await fetch(`/api/admin/orders/${encodeURIComponent(code)}`, {
          method: 'DELETE',
          headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          credentials: 'include',
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          showToast(body.error || 'Failed to delete order');
          return;
        }
        setOrders((prev) => prev.filter((o) => o.id !== code));
        showToast('Order removed');
      } catch {
        showToast('Network error while deleting order');
      }
    },
    [token, showToast]
  );

  const saveSettings = useCallback(
    async (publicSettings: any, notifEmail: string) => {
      try {
        const res = await fetch('/api/admin/settings', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
          credentials: 'include',
          body: JSON.stringify({ ...publicSettings, notificationEmail: notifEmail }),
        });
        const body = await res.json().catch(() => ({}));
        if (!res.ok) {
          showToast(body.error || 'Failed to save settings');
          return;
        }
        setSettings((prev: any) => ({ ...prev, ...publicSettings }));
        setNotificationEmail(notifEmail);
        showToast('Settings updated');
      } catch {
        showToast('Network error while saving settings');
      }
    },
    [token, showToast]
  );

  const uploadImage = useCallback(
    async (file: File, folder: 'portfolio' | 'team' | 'misc' = 'misc') => {
      if (!file.type.startsWith('image/')) {
        throw new Error('Please choose an image file.');
      }
      if (file.size > 10 * 1024 * 1024) {
        throw new Error('Image must be 10 MB or smaller.');
      }
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        credentials: 'include',
        body: JSON.stringify({ dataUrl, folder }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data.url) {
        throw new Error(data.error || 'Image upload failed.');
      }
      return data.url as string;
    },
    [token]
  );

  const cartCount = cart.reduce((s, i) => s + i.quantity, 0);
  const cartTotal = cart.reduce((s, i) => s + i.price * i.quantity, 0);
  const isAdmin = user?.role === 'admin';

  return (
    <AppContext.Provider
      value={{
        services,
        portfolio,
        teamMembers,
        clients,
        faqs,
        settings,
        notificationEmail,
        cart,
        cartCount,
        cartTotal,
        cartOpen,
        setCartOpen,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        chatOpen,
        setChatOpen,
        activeProject,
        setActiveProject,
        user,
        isAdmin,
        authReady,
        authError,
        login,
        logout,
        orders,
        emailLogs,
        saveCmsDoc,
        deleteCmsDoc,
        updateOrderStatus,
        deleteOrder,
        saveSettings,
        uploadImage,
        submitOrderOrInquiry,
        toast,
        showToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}
