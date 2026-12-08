import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { io } from 'socket.io-client';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Crown,
  ShieldCheck,
  Plus,
  Minus,
  Edit3,
  Trash2,
  Upload,
  Tag,
  ClipboardList,
  UtensilsCrossed,
  Loader2,
  Save,
  IndianRupee,
  ShoppingBag,
  Users,
  TrendingUp,
  ArrowRight,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  X,
  MessageCircle,
  ExternalLink,
  Flame,
  Clock,
  AlertTriangle,
  CreditCard,
  Receipt,
  Calendar,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import { useStore } from '../context/StoreContext';
import AdminSidebar from '../components/admin/AdminSidebar';
import AdminTopBar from '../components/admin/AdminTopBar';
import AnimatedCounter from '../components/admin/AnimatedCounter';
import {
  MiniSparkline,
  RevenueAreaChart,
  OrderStatusDonut,
  SalesBarChart,
} from '../components/admin/AdminCharts';
import {
  CategoriesSection,
  CustomersSection,
  AnalyticsSection,
  SettingsSection,
} from '../components/admin/AdminSections';

const MENU_CATEGORIES = [
  'Chicken Mandi',
  'Mutton Mandi',
  'Fish Mandi',
  'Biryani',
  'BBQ & Grilled Items',
  'Arabian Special Items',
  'Starters',
  'Beverages',
  'Desserts',
];

const OFFER_TYPES = ["Today's Special", 'Family Combo', 'Weekend Deal', 'Discount Banner'];

const ORDER_STATUSES = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];

const STATUS_STYLE = {
  Pending: 'bg-amber-500/15 text-amber-300 border-amber-500/35',
  Preparing: 'bg-sky-500/15 text-sky-300 border-sky-500/35',
  'Out for Delivery': 'bg-violet-500/15 text-violet-300 border-violet-500/35',
  Delivered: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35',
  Cancelled: 'bg-rose-500/15 text-rose-300 border-rose-500/35',
};

const STATUS_STROKE = {
  Pending: '#F59E0B',
  Preparing: '#38BDF8',
  'Out for Delivery': '#A78BFA',
  Delivered: '#10B981',
  Cancelled: '#F43F5E',
};

const EMPTY_MENU_FORM = {
  name: '',
  category: 'Chicken Mandi',
  description: '',
  price: '',
  image: '/images/hero-mandi.jpg',
  badge: '',
  stockCount: 25,
  lowStockThreshold: 5,
  isAvailable: true,
};

const EMPTY_OFFER_FORM = {
  title: '',
  offerType: "Today's Special",
  description: '',
  discountText: '',
  promoCode: '',
  priceText: '',
  isActive: true,
};

const SOCKET_URL = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '') || undefined;

export default function AdminDashboard() {
  const { adminUser, loginAdmin, logoutAdmin, loadPublicData, whatsappNumber, showToast } =
    useStore();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  // Navigation & filter state
  const [activeTab, setActiveTab] = useState('dashboard');
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [dateRange, setDateRange] = useState('30d');
  const [timeframe, setTimeframe] = useState('weekly');

  // Real-time & loading state
  const [socketConnected, setSocketConnected] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Real database state
  const [dashboardData, setDashboardData] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [offers, setOffers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [healthInfo, setHealthInfo] = useState(null);

  // Menu filters & form
  const [menuCategoryFilter, setMenuCategoryFilter] = useState('All');
  const [menuForm, setMenuForm] = useState(EMPTY_MENU_FORM);
  const [editingMenuId, setEditingMenuId] = useState(null);
  const [uploadingImg, setUploadingImg] = useState(false);
  const [savingMenu, setSavingMenu] = useState(false);

  // Offer form
  const [offerForm, setOfferForm] = useState(EMPTY_OFFER_FORM);
  const [editingOfferId, setEditingOfferId] = useState(null);
  const [savingOffer, setSavingOffer] = useState(false);

  // Orders filter & POS Billing Modal
  const [orderStatusFilter, setOrderStatusFilter] = useState('All');
  const [posOpen, setPosOpen] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [posCart, setPosCart] = useState([]);
  const [posForm, setPosForm] = useState({
    customerName: '',
    phone: '',
    address: 'Table 1 (Dine-In)',
    orderType: 'Dine-In',
    paymentMethod: 'UPI',
    paymentStatus: 'Paid',
    notes: '',
  });

  const fetchAdminData = useCallback(
    async (silent = false) => {
      if (!adminUser) return;
      if (!silent) setLoadingData(true);
      setRefreshing(true);
      try {
        const [dashRes, mRes, oRes, ordRes, revRes, hRes] = await Promise.all([
          apiRequest(`/api/analytics/dashboard?range=${dateRange}`),
          apiRequest('/api/menu?includeUnavailable=true'),
          apiRequest('/api/offers?all=true'),
          apiRequest('/api/orders'),
          apiRequest('/api/reviews'),
          apiRequest('/api/health'),
        ]);
        setDashboardData(dashRes);
        setMenuItems(mRes.items || []);
        setOffers(oRes.offers || []);
        setOrders(ordRes.orders || []);
        setReviews(revRes.reviews || []);
        setHealthInfo(hRes);
      } catch (err) {
        showToast(err.message, 'error');
      } finally {
        setLoadingData(false);
        setRefreshing(false);
      }
    },
    [adminUser, dateRange, showToast]
  );

  useEffect(() => {
    fetchAdminData(false);
  }, [fetchAdminData]);

  // Real-Time Socket.IO Subscription
  useEffect(() => {
    if (!adminUser) return undefined;

    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 10,
    });

    socket.on('connect', () => setSocketConnected(true));
    socket.on('disconnect', () => setSocketConnected(false));

    socket.on('order:created', (order) => {
      showToast(
        `New order #${String(order?._id || '').slice(-6).toUpperCase()} from ${order?.customerName} (₹${Number(
          order?.totalAmount || 0
        ).toLocaleString('en-IN')})`
      );
      fetchAdminData(true);
    });

    socket.on('payment:completed', (order) => {
      showToast(
        `Payment received: ₹${Number(order?.totalAmount || 0).toLocaleString('en-IN')} (${
          order?.paymentMethod || 'Paid'
        })`
      );
    });

    socket.on('inventory:alert', (alerts) => {
      const first = Array.isArray(alerts) ? alerts[0] : alerts;
      if (first?.name) {
        showToast(`Low stock alert: ${first.name} (${first.stockCount} left)`, 'info');
      }
    });

    socket.on('dashboard:refresh', () => {
      fetchAdminData(true);
    });

    return () => {
      socket.disconnect();
      setSocketConnected(false);
    };
  }, [adminUser, fetchAdminData, showToast]);

  // Auth Handler
  const handleLogin = async (e) => {
    e.preventDefault();
    setLoggingIn(true);
    try {
      await loginAdmin(username, password);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoggingIn(false);
    }
  };

  // Menu Handlers
  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('image', file);
    setUploadingImg(true);
    try {
      const res = await apiRequest('/api/upload', { method: 'POST', body: fd });
      setMenuForm((prev) => ({ ...prev, image: res.imageUrl }));
      showToast('Food image uploaded!');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setUploadingImg(false);
    }
  };

  const handleSaveMenu = async (e) => {
    e.preventDefault();
    setSavingMenu(true);
    try {
      const payload = {
        ...menuForm,
        price: Number(menuForm.price),
        stockCount: Number(menuForm.stockCount ?? 25),
        lowStockThreshold: Number(menuForm.lowStockThreshold ?? 5),
      };
      if (editingMenuId) {
        await apiRequest(`/api/menu/${editingMenuId}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        showToast('Menu item updated!');
      } else {
        await apiRequest('/api/menu', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        showToast('New dish added to menu!');
      }
      setEditingMenuId(null);
      setMenuForm(EMPTY_MENU_FORM);
      await fetchAdminData(true);
      await loadPublicData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingMenu(false);
    }
  };

  const handleQuickPriceUpdate = async (item, newPrice) => {
    const parsed = Number(newPrice);
    if (Number.isNaN(parsed) || parsed < 0) return;
    try {
      await apiRequest(`/api/menu/${item._id}`, {
        method: 'PUT',
        body: JSON.stringify({ price: parsed }),
      });
      showToast(`Updated ${item.name} to ₹${parsed}`);
      await fetchAdminData(true);
      await loadPublicData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleRestockDish = async (item, addAmount = 15) => {
    try {
      const nextStock = Number(item.stockCount ?? 0) + addAmount;
      await apiRequest(`/api/menu/${item._id}`, {
        method: 'PUT',
        body: JSON.stringify({ stockCount: nextStock, isAvailable: true }),
      });
      showToast(`Restocked ${item.name} (${nextStock} portions available)`);
      await fetchAdminData(true);
      await loadPublicData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleAvailability = async (item) => {
    try {
      await apiRequest(`/api/menu/${item._id}`, {
        method: 'PUT',
        body: JSON.stringify({ isAvailable: !item.isAvailable }),
      });
      showToast(`${item.name} marked ${!item.isAvailable ? 'Available' : 'Hidden'}`);
      await fetchAdminData(true);
      await loadPublicData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteMenu = async (id) => {
    try {
      await apiRequest(`/api/menu/${id}`, { method: 'DELETE' });
      showToast('Menu item deleted.', 'info');
      await fetchAdminData(true);
      await loadPublicData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Offer Handlers
  const handleSaveOffer = async (e) => {
    e.preventDefault();
    setSavingOffer(true);
    try {
      if (editingOfferId) {
        await apiRequest(`/api/offers/${editingOfferId}`, {
          method: 'PUT',
          body: JSON.stringify(offerForm),
        });
        showToast('Offer updated!');
      } else {
        await apiRequest('/api/offers', {
          method: 'POST',
          body: JSON.stringify(offerForm),
        });
        showToast('Special offer published!');
      }
      setEditingOfferId(null);
      setOfferForm(EMPTY_OFFER_FORM);
      await fetchAdminData(true);
      await loadPublicData();
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingOffer(false);
    }
  };

  const handleToggleOffer = async (offer) => {
    try {
      await apiRequest(`/api/offers/${offer._id}`, {
        method: 'PUT',
        body: JSON.stringify({ isActive: !offer.isActive }),
      });
      showToast(`Offer ${!offer.isActive ? 'activated' : 'paused'}`);
      await fetchAdminData(true);
      await loadPublicData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteOffer = async (id) => {
    try {
      await apiRequest(`/api/offers/${id}`, { method: 'DELETE' });
      showToast('Offer deleted.', 'info');
      await fetchAdminData(true);
      await loadPublicData();
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // Order & Payment Handlers
  const handleOrderUpdate = async (orderId, updates) => {
    try {
      await apiRequest(`/api/orders/${orderId}`, {
        method: 'PUT',
        body: JSON.stringify(updates),
      });
      if (updates.status) showToast(`Order marked ${updates.status}`);
      else if (updates.paymentStatus === 'Paid') showToast('Payment marked Paid');
      await fetchAdminData(true);
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // POS Billing Cart Helpers
  const addPosDish = (dish) => {
    setPosCart((prev) => {
      const idx = prev.findIndex((p) => p.menuItemId === dish._id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [
        ...prev,
        {
          menuItemId: dish._id,
          name: dish.name,
          price: Number(dish.price),
          quantity: 1,
        },
      ];
    });
  };

  const updatePosQty = (menuItemId, delta) => {
    setPosCart((prev) =>
      prev
        .map((p) => (p.menuItemId === menuItemId ? { ...p, quantity: p.quantity + delta } : p))
        .filter((p) => p.quantity > 0)
    );
  };

  const posTotal = posCart.reduce((s, it) => s + it.price * it.quantity, 0);

  const handleCreatePosOrder = async (e) => {
    e.preventDefault();
    if (posCart.length === 0) {
      showToast('Select at least one food item for the bill.', 'error');
      return;
    }
    setSavingOrder(true);
    try {
      await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify({
          ...posForm,
          items: posCart,
          totalAmount: posTotal,
        }),
      });
      showToast(`Bill recorded (₹${posTotal.toLocaleString('en-IN')})`);
      setPosOpen(false);
      setPosCart([]);
      setPosForm({
        customerName: '',
        phone: '',
        address: 'Table 1 (Dine-In)',
        orderType: 'Dine-In',
        paymentMethod: 'UPI',
        paymentStatus: 'Paid',
        notes: '',
      });
      await fetchAdminData(true);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSavingOrder(false);
    }
  };

  const handleExportCsv = () => {
    const rows = [
      ['Order ID', 'Customer', 'Phone', 'Type', 'Payment', 'Pay Status', 'Order Status', 'Total (INR)', 'Items', 'Date'],
      ...orders.map((o) => [
        String(o._id).slice(-6).toUpperCase(),
        `"${(o.customerName || '').replace(/"/g, '""')}"`,
        o.phone || '',
        o.orderType || 'Delivery',
        o.paymentMethod || 'WhatsApp COD',
        o.paymentStatus || 'Pending',
        o.status,
        o.totalAmount,
        `"${(o.items || []).map((i) => `${i.name} x${i.quantity}`).join('; ')}"`,
        o.createdAt || '',
      ]),
    ];
    const csv = rows.map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'mandi-king-sales-report.csv';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Sales report CSV downloaded.');
  };

  // ======================== LOGIN SCREEN ========================
  if (!adminUser) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4 bg-[#050507] relative overflow-hidden">
        <div className="absolute -top-32 -right-32 w-96 h-96 bg-gold-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-32 -left-32 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl pointer-events-none" />

        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-md space-y-4 relative z-10"
        >
          <form
            onSubmit={handleLogin}
            className="rounded-3xl p-8 luxury-glass border border-gold-500/30 shadow-2xl space-y-5"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl gold-gradient text-obsidian flex items-center justify-center shadow-gold">
                  <Crown className="w-6 h-6" />
                </div>
                <div>
                  <h1 className="font-serif text-xl font-bold gold-text">MANDI KING HOTEL</h1>
                  <p className="text-xs text-cream-200/65">Luxury SaaS Restaurant Portal</p>
                </div>
              </div>
              <ShieldCheck className="w-5 h-5 text-gold-400/75" />
            </div>

            <div className="p-3.5 rounded-2xl bg-black/50 border border-gold-500/20 text-xs text-cream-100/80">
              Owner login credentials: <strong className="text-gold-300">admin</strong> /{' '}
              <strong className="text-gold-300">mandiking</strong>
            </div>

            <div>
              <label className="block text-xs font-semibold text-cream-100/80 mb-1.5">
                Username
              </label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-sm text-cream-50 focus:outline-none focus:border-gold-400"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-cream-100/80 mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-sm text-cream-50 focus:outline-none focus:border-gold-400"
              />
            </div>

            <motion.button
              type="submit"
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              disabled={loggingIn}
              className="w-full py-3 rounded-xl gold-gradient text-obsidian font-extrabold text-sm shadow-gold flex items-center justify-center gap-2"
            >
              {loggingIn && <Loader2 className="w-4 h-4 animate-spin" />}
              Sign In to Admin Suite
            </motion.button>
          </form>

          <div className="text-center">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-cream-200/60 hover:text-gold-300 transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" /> Back to Restaurant Website
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  // Derived data from real backend response
  const kpis = dashboardData?.kpis || {};
  const bestsellingFood = dashboardData?.bestsellingFood || null;
  const topSellingItems = dashboardData?.topSellingItems || [];
  const inventoryAlerts = dashboardData?.inventoryAlerts || [];
  const weeklySeries = dashboardData?.weeklySeries || [];
  const monthlySeries = dashboardData?.monthlySeries || [];
  const activeSeries = timeframe === 'weekly' ? weeklySeries : monthlySeries;
  const statusBreakdown = (dashboardData?.orderStatusCounts || []).map((s) => ({
    ...s,
    stroke: STATUS_STROKE[s.status] || '#D4AF37',
  }));
  const pendingOrders = orders.filter((o) =>
    ['Pending', 'Preparing', 'Out for Delivery'].includes(o.status)
  );

  const q = searchQuery.trim().toLowerCase();
  const filteredMenuItems = menuItems.filter((item) => {
    const catMatch = menuCategoryFilter === 'All' || item.category === menuCategoryFilter;
    const textMatch =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return catMatch && textMatch;
  });

  const filteredOrders = orders.filter((ord) => {
    const stMatch =
      orderStatusFilter === 'All'
        ? true
        : orderStatusFilter === 'Active'
        ? ['Pending', 'Preparing', 'Out for Delivery'].includes(ord.status)
        : ord.status === orderStatusFilter;
    const textMatch =
      !q ||
      ord.customerName?.toLowerCase().includes(q) ||
      ord.phone?.toLowerCase().includes(q) ||
      String(ord._id).toLowerCase().includes(q) ||
      (ord.items || []).some((i) => i.name.toLowerCase().includes(q));
    return stMatch && textMatch;
  });

  const filteredOffers = offers.filter(
    (o) =>
      !q ||
      o.title.toLowerCase().includes(q) ||
      o.offerType.toLowerCase().includes(q) ||
      (o.promoCode || '').toLowerCase().includes(q)
  );

  const maxTopUnits = Math.max(1, ...topSellingItems.map((i) => i.units || 1));

  return (
    <div className="min-h-screen flex bg-[#050507] text-cream-50 relative">
      {/* Subtle Ambient Gold Aura */}
      <div
        className="pointer-events-none fixed top-0 right-0 w-[560px] h-[560px] bg-gold-500/[0.045] rounded-full blur-3xl"
        aria-hidden="true"
      />

      <AdminSidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        collapsed={collapsed}
        setCollapsed={setCollapsed}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        activeOrdersCount={pendingOrders.length}
        menuCount={menuItems.length}
        adminUser={adminUser}
        onLogout={logoutAdmin}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminTopBar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenMobileMenu={() => setMobileOpen(true)}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          onQuickAddDish={() => {
            setEditingMenuId(null);
            setMenuForm(EMPTY_MENU_FORM);
            setActiveTab('menu');
          }}
          onOpenPosBilling={() => setPosOpen(true)}
          pendingOrders={pendingOrders}
          inventoryAlerts={inventoryAlerts}
          socketConnected={socketConnected}
          refreshing={refreshing}
          onRefresh={() => fetchAdminData(true)}
          dateRange={dateRange}
          setDateRange={setDateRange}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1460px] w-full mx-auto">
          {loadingData ? (
            <div className="space-y-6 animate-pulse">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div key={i} className="h-32 rounded-[22px] bg-white/[0.04] border border-gold-500/10" />
                ))}
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-8 h-80 rounded-[22px] bg-white/[0.04]" />
                <div className="lg:col-span-4 h-80 rounded-[22px] bg-white/[0.04]" />
              </div>
            </div>
          ) : (
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* ==================== 1. DASHBOARD ==================== */}
                {activeTab === 'dashboard' && (
                  <>
                    {/* Mobile / Tablet Date Range Filter Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-cream-200/70">
                        <Calendar className="w-4 h-4 text-gold-400" />
                        <span>
                          Showing live database metrics for{' '}
                          <strong className="text-gold-300 uppercase">{dateRange}</strong>
                        </span>
                      </div>
                      <div className="inline-flex xl:hidden items-center rounded-xl bg-white/[0.04] p-1 border border-gold-500/15">
                        {['7d', '30d', '90d', 'all'].map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setDateRange(r)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase ${
                              dateRange === r
                                ? 'gold-gradient text-obsidian'
                                : 'text-cream-200/60'
                            }`}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 6 Animated & Clickable KPI Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                      {/* 1. Today's Revenue */}
                      <motion.button
                        type="button"
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setActiveTab('analytics')}
                        className="text-left luxury-glass luxury-glass-hover rounded-[22px] p-4 sm:p-5 flex flex-col justify-between"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-cream-200/55">
                              Today&apos;s Revenue
                            </p>
                            <p className="font-serif text-xl sm:text-2xl font-extrabold text-cream-50 mt-1.5">
                              <AnimatedCounter value={kpis.todayRevenue || 0} prefix="₹" />
                            </p>
                          </div>
                          <div className="w-9 h-9 rounded-xl gold-gradient text-obsidian flex items-center justify-center shadow-gold shrink-0">
                            <IndianRupee className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between">
                          <span className="text-[10px] text-cream-200/60 tabular-nums">
                            Yesterday: ₹{Number(kpis.yesterdayRevenue || 0).toLocaleString('en-IN')}
                          </span>
                          <MiniSparkline data={weeklySeries.map((d) => d.revenue)} color="#D4AF37" />
                        </div>
                      </motion.button>

                      {/* 2. Total Orders */}
                      <motion.button
                        type="button"
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => {
                          setOrderStatusFilter('All');
                          setActiveTab('orders');
                        }}
                        className="text-left luxury-glass luxury-glass-hover rounded-[22px] p-4 sm:p-5 flex flex-col justify-between"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-cream-200/55">
                              Total Orders
                            </p>
                            <p className="font-serif text-xl sm:text-2xl font-extrabold text-cream-50 mt-1.5">
                              <AnimatedCounter value={kpis.totalOrders || 0} />
                            </p>
                          </div>
                          <div className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-500/30 text-sky-300 flex items-center justify-center shrink-0">
                            <ShoppingBag className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between">
                          <span className="text-[10px] text-sky-300 font-semibold tabular-nums">
                            Avg: ₹{Number(kpis.avgOrderValue || 0).toLocaleString('en-IN')}
                          </span>
                          <MiniSparkline data={weeklySeries.map((d) => d.orders)} color="#38BDF8" />
                        </div>
                      </motion.button>

                      {/* 3. Active Orders */}
                      <motion.button
                        type="button"
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => {
                          setOrderStatusFilter('Active');
                          setActiveTab('orders');
                        }}
                        className="text-left luxury-glass luxury-glass-hover rounded-[22px] p-4 sm:p-5 flex flex-col justify-between"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-cream-200/55">
                              Active Orders
                            </p>
                            <p className="font-serif text-xl sm:text-2xl font-extrabold text-amber-300 mt-1.5">
                              <AnimatedCounter value={kpis.activeOrders || 0} />
                            </p>
                          </div>
                          <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center justify-center shrink-0">
                            <Clock className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[10px]">
                          <span className="text-amber-200/70">Kitchen & delivery queue</span>
                          <span className="text-gold-300 font-bold">Manage →</span>
                        </div>
                      </motion.button>

                      {/* 4. Total Customers */}
                      <motion.button
                        type="button"
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setActiveTab('customers')}
                        className="text-left luxury-glass luxury-glass-hover rounded-[22px] p-4 sm:p-5 flex flex-col justify-between"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-cream-200/55">
                              Total Customers
                            </p>
                            <p className="font-serif text-xl sm:text-2xl font-extrabold text-cream-50 mt-1.5">
                              <AnimatedCounter value={kpis.totalCustomers || 0} />
                            </p>
                          </div>
                          <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 flex items-center justify-center shrink-0">
                            <Users className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[10px]">
                          <span className="text-emerald-300 font-semibold tabular-nums">
                            {kpis.repeatCustomers || 0} repeat
                          </span>
                          <span className="text-cream-200/55 tabular-nums">
                            {kpis.totalReviews || 0} reviews
                          </span>
                        </div>
                      </motion.button>

                      {/* 5. Bestselling Food */}
                      <motion.button
                        type="button"
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setActiveTab('menu')}
                        className="text-left luxury-glass luxury-glass-hover rounded-[22px] p-4 sm:p-5 flex flex-col justify-between"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-cream-200/55">
                              Bestselling Food
                            </p>
                            <p className="font-serif text-sm sm:text-base font-bold text-cream-50 mt-1.5 truncate">
                              {bestsellingFood ? bestsellingFood.name : 'No Orders Yet'}
                            </p>
                          </div>
                          <div className="w-9 h-9 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 flex items-center justify-center shrink-0">
                            <Flame className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[10px]">
                          <span className="text-gold-300 font-bold tabular-nums">
                            {bestsellingFood ? `${bestsellingFood.units} sold` : `${menuItems.length} dishes`}
                          </span>
                          <span className="text-cream-200/55">Food Menu →</span>
                        </div>
                      </motion.button>

                      {/* 6. Monthly Sales */}
                      <motion.button
                        type="button"
                        whileHover={{ y: -3 }}
                        whileTap={{ scale: 0.99 }}
                        onClick={() => setActiveTab('analytics')}
                        className="text-left luxury-glass luxury-glass-hover rounded-[22px] p-4 sm:p-5 flex flex-col justify-between"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-cream-200/55">
                              Monthly Sales
                            </p>
                            <p className="font-serif text-xl sm:text-2xl font-extrabold text-gold-300 mt-1.5">
                              <AnimatedCounter value={kpis.monthlySales || 0} prefix="₹" />
                            </p>
                          </div>
                          <div className="w-9 h-9 rounded-xl bg-violet-500/15 border border-violet-500/30 text-violet-300 flex items-center justify-center shrink-0">
                            <TrendingUp className="w-4 h-4" />
                          </div>
                        </div>
                        <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center justify-between text-[10px]">
                          <span className="text-emerald-300 font-semibold tabular-nums">
                            Paid: ₹{Number(kpis.paidRevenue || 0).toLocaleString('en-IN')}
                          </span>
                          <span className="text-gold-300 font-bold">Details →</span>
                        </div>
                      </motion.button>
                    </div>

                    {/* Charts Row 1: Interactive Revenue Chart + Order Status Overview */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                      <div className="lg:col-span-8">
                        <RevenueAreaChart
                          data={activeSeries}
                          timeframe={timeframe}
                          setTimeframe={setTimeframe}
                          onClickDetails={() => setActiveTab('analytics')}
                        />
                      </div>
                      <div className="lg:col-span-4">
                        <OrderStatusDonut
                          breakdown={statusBreakdown}
                          total={kpis.totalOrders || 0}
                          onSelectStatus={(st) => {
                            setOrderStatusFilter(st);
                            setActiveTab('orders');
                          }}
                        />
                      </div>
                    </div>

                    {/* Charts Row 2: Sales Comparison + Inventory Alerts */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                      <div className="lg:col-span-7">
                        <SalesBarChart
                          data={activeSeries}
                          title={
                            timeframe === 'weekly'
                              ? '7-Day Revenue Comparison'
                              : '6-Month Sales Comparison'
                          }
                          comparison={dashboardData?.salesComparison}
                        />
                      </div>

                      {/* Real-Time Inventory Alerts */}
                      <div className="lg:col-span-5 luxury-glass rounded-[22px] p-5 sm:p-6 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-4">
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-400">
                                Stock Monitor
                              </span>
                              <h3 className="font-serif text-lg font-bold text-cream-50 mt-0.5">
                                Inventory Alerts
                              </h3>
                            </div>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold tabular-nums border ${
                                inventoryAlerts.length > 0
                                  ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                  : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                              }`}
                            >
                              {inventoryAlerts.length} alerts
                            </span>
                          </div>

                          {inventoryAlerts.length === 0 ? (
                            <div className="py-8 text-center rounded-2xl bg-black/40 border border-white/[0.05]">
                              <CheckCircle2 className="w-7 h-7 text-emerald-400 mx-auto mb-2" />
                              <p className="text-xs font-semibold text-cream-50">
                                All {menuItems.length} Dishes Well Stocked
                              </p>
                              <p className="text-[11px] text-cream-200/55 mt-1">
                                Low-stock alerts trigger automatically as orders arrive.
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                              {inventoryAlerts.map((item) => (
                                <div
                                  key={item._id}
                                  className="p-3 rounded-xl bg-black/45 border border-rose-500/25 flex items-center justify-between gap-3"
                                >
                                  <div className="flex items-center gap-2.5 min-w-0">
                                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0" />
                                    <div className="min-w-0">
                                      <p className="text-xs font-bold text-cream-50 truncate">
                                        {item.name}
                                      </p>
                                      <p className="text-[11px] text-rose-300/80">
                                        {item.isAvailable
                                          ? `${item.stockCount} portions remaining`
                                          : 'Out of stock / Hidden'}
                                      </p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() => handleRestockDish(item, 15)}
                                    className="px-2.5 py-1 rounded-lg gold-gradient text-obsidian text-[11px] font-extrabold shrink-0"
                                  >
                                    +15 Stock
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => setActiveTab('menu')}
                          className="mt-4 text-xs font-semibold text-gold-300 hover:underline self-end flex items-center gap-1"
                        >
                          Manage Menu Stock <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Bottom Row: Top-Selling Food Items + Recent Transaction Activity */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                      {/* Top-Selling Food Items */}
                      <div className="lg:col-span-5 luxury-glass rounded-[22px] p-5 sm:p-6">
                        <div className="flex items-center justify-between gap-2 mb-4">
                          <div>
                            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-400">
                              Real Sales Rank
                            </span>
                            <h2 className="font-serif text-lg font-bold text-cream-50 mt-0.5">
                              Top-Selling Food Items
                            </h2>
                          </div>
                          <button
                            type="button"
                            onClick={() => setActiveTab('menu')}
                            className="text-xs font-semibold text-gold-300 hover:underline flex items-center gap-1"
                          >
                            Food Menu <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {topSellingItems.length === 0 ? (
                          <div className="py-10 text-center rounded-2xl bg-black/40 border border-dashed border-gold-500/20">
                            <UtensilsCrossed className="w-7 h-7 text-gold-400/50 mx-auto mb-2" />
                            <p className="text-xs font-semibold text-cream-50">
                              No food sales recorded in this period
                            </p>
                            <button
                              type="button"
                              onClick={() => setPosOpen(true)}
                              className="mt-3 px-3.5 py-1.5 rounded-xl gold-gradient text-obsidian text-xs font-extrabold"
                            >
                              Create First Bill
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {topSellingItems.slice(0, 5).map((item, idx) => {
                              const pct = Math.max(12, Math.round((item.units / maxTopUnits) * 100));
                              return (
                                <motion.div
                                  key={item.name}
                                  whileHover={{ x: 3 }}
                                  onClick={() => setActiveTab('menu')}
                                  className="p-3 rounded-2xl bg-black/45 border border-gold-500/15 hover:border-gold-400/40 cursor-pointer flex items-center gap-3 transition-colors"
                                >
                                  <div className="relative shrink-0">
                                    <img
                                      src={item.image || '/images/hero-mandi.jpg'}
                                      alt={item.name}
                                      className="w-12 h-12 rounded-xl object-cover border border-gold-500/30"
                                    />
                                    <span className="absolute -top-1.5 -left-1.5 w-5 h-5 rounded-full gold-gradient text-obsidian text-[10px] font-extrabold flex items-center justify-center">
                                      {idx + 1}
                                    </span>
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center justify-between gap-2">
                                      <p className="text-xs font-bold text-cream-50 truncate">
                                        {item.name}
                                      </p>
                                      <span className="text-xs font-extrabold text-gold-300 tabular-nums shrink-0">
                                        ₹{Number(item.revenue).toLocaleString('en-IN')}
                                      </span>
                                    </div>
                                    <div className="flex items-center justify-between text-[11px] text-cream-200/55 mt-0.5">
                                      <span className="truncate">{item.category}</span>
                                      <span className="tabular-nums shrink-0">{item.units} sold</span>
                                    </div>
                                    <div className="mt-1.5 h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                                      <div
                                        className="h-full gold-gradient rounded-full"
                                        style={{ width: `${pct}%` }}
                                      />
                                    </div>
                                  </div>
                                </motion.div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Recent Transaction Activity */}
                      <div className="lg:col-span-7 luxury-glass rounded-[22px] p-5 sm:p-6 flex flex-col justify-between">
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                            <div>
                              <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gold-400">
                                Live Ledger
                              </span>
                              <h2 className="font-serif text-lg font-bold text-cream-50 mt-0.5">
                                Recent Transaction Activity
                              </h2>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => setPosOpen(true)}
                                className="px-3 py-1.5 rounded-xl gold-gradient text-obsidian text-xs font-extrabold shadow-gold"
                              >
                                + Quick Bill
                              </button>
                              <button
                                type="button"
                                onClick={() => setActiveTab('orders')}
                                className="text-xs font-semibold text-gold-300 hover:underline flex items-center gap-1"
                              >
                                All Orders <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {orders.length === 0 ? (
                            <div className="py-12 text-center rounded-2xl bg-black/40 border border-dashed border-gold-500/20">
                              <Receipt className="w-8 h-8 text-gold-400/50 mx-auto mb-2" />
                              <p className="text-sm font-semibold text-cream-50">
                                No transactions recorded yet
                              </p>
                              <p className="text-xs text-cream-200/55 mt-1 max-w-sm mx-auto">
                                Real orders placed via storefront WhatsApp checkout or Quick Bill
                                appear here instantly.
                              </p>
                            </div>
                          ) : (
                            <div className="space-y-2.5">
                              {orders.slice(0, 5).map((ord) => {
                                const isPaid = ord.paymentStatus === 'Paid';
                                return (
                                  <div
                                    key={ord._id}
                                    className="p-3.5 rounded-2xl bg-black/45 border border-gold-500/15 hover:border-gold-400/35 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                  >
                                    <div className="min-w-0">
                                      <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-extrabold text-gold-300 tabular-nums">
                                          #{String(ord._id).slice(-6).toUpperCase()}
                                        </span>
                                        <span className="text-sm font-bold text-cream-50 truncate">
                                          {ord.customerName}
                                        </span>
                                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-cream-200/75">
                                          {ord.paymentMethod || 'WhatsApp COD'}
                                        </span>
                                        <span
                                          className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                                            isPaid
                                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                              : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                          }`}
                                        >
                                          {ord.paymentStatus || 'Pending'}
                                        </span>
                                      </div>
                                      <p className="text-xs text-cream-100/65 truncate mt-1">
                                        {(ord.items || [])
                                          .map((i) => `${i.name} ×${i.quantity}`)
                                          .join(', ')}
                                      </p>
                                    </div>

                                    <div className="flex items-center gap-2 shrink-0">
                                      <span className="text-sm font-extrabold text-cream-50 tabular-nums">
                                        ₹{Number(ord.totalAmount).toLocaleString('en-IN')}
                                      </span>
                                      {!isPaid && ord.status !== 'Cancelled' && (
                                        <button
                                          type="button"
                                          onClick={() =>
                                            handleOrderUpdate(ord._id, { paymentStatus: 'Paid' })
                                          }
                                          className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-[11px] font-bold transition-colors"
                                        >
                                          Mark Paid
                                        </button>
                                      )}
                                      <select
                                        value={ord.status}
                                        onChange={(e) =>
                                          handleOrderUpdate(ord._id, { status: e.target.value })
                                        }
                                        className={`px-2.5 py-1.5 rounded-xl border text-[11px] font-bold bg-black/80 focus:outline-none ${
                                          STATUS_STYLE[ord.status] || STATUS_STYLE.Pending
                                        }`}
                                      >
                                        {ORDER_STATUSES.map((st) => (
                                          <option key={st} value={st} className="bg-[#0B0A08] text-white">
                                            {st}
                                          </option>
                                        ))}
                                      </select>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* ==================== 2. FOOD MENU ==================== */}
                {activeTab === 'menu' && (
                  <div className="space-y-5">
                    <div className="flex items-center gap-2 overflow-x-auto pb-1">
                      {['All', ...MENU_CATEGORIES].map((cat) => (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setMenuCategoryFilter(cat)}
                          className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
                            menuCategoryFilter === cat
                              ? 'gold-gradient text-obsidian border-transparent shadow-gold font-bold'
                              : 'bg-white/[0.03] text-cream-100/70 border-gold-500/20 hover:border-gold-400/45'
                          }`}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      <form
                        onSubmit={handleSaveMenu}
                        className="lg:col-span-4 luxury-glass rounded-[22px] p-6 space-y-4 self-start"
                      >
                        <div className="flex items-center justify-between">
                          <h2 className="font-serif text-lg font-bold text-cream-50">
                            {editingMenuId ? 'Edit Dish' : 'Add New Dish'}
                          </h2>
                          <UtensilsCrossed className="w-4 h-4 text-gold-400" />
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-cream-100/80 mb-1">
                            Food Name *
                          </label>
                          <input
                            type="text"
                            required
                            value={menuForm.name}
                            onChange={(e) => setMenuForm({ ...menuForm, name: e.target.value })}
                            placeholder="e.g. Royal Mutton Mandi"
                            className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-sm text-cream-50 focus:outline-none focus:border-gold-400"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-semibold text-cream-100/80 mb-1">
                              Category *
                            </label>
                            <select
                              value={menuForm.category}
                              onChange={(e) =>
                                setMenuForm({ ...menuForm, category: e.target.value })
                              }
                              className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-xs text-cream-50"
                            >
                              {MENU_CATEGORIES.map((c) => (
                                <option key={c} value={c} className="bg-[#0B0A08]">
                                  {c}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-cream-100/80 mb-1">
                              Price (₹) *
                            </label>
                            <input
                              type="number"
                              required
                              min="0"
                              value={menuForm.price}
                              onChange={(e) => setMenuForm({ ...menuForm, price: e.target.value })}
                              className="w-full px-3 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-sm text-cream-50"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-cream-100/80 mb-1">
                            Description *
                          </label>
                          <textarea
                            rows={2}
                            required
                            value={menuForm.description}
                            onChange={(e) =>
                              setMenuForm({ ...menuForm, description: e.target.value })
                            }
                            className="w-full px-3.5 py-2 rounded-xl bg-black/60 border border-gold-500/25 text-sm text-cream-50"
                          />
                        </div>

                        <div className="grid grid-cols-3 gap-2.5">
                          <div>
                            <label className="block text-[11px] font-semibold text-cream-100/80 mb-1">
                              Stock Qty
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={menuForm.stockCount}
                              onChange={(e) =>
                                setMenuForm({ ...menuForm, stockCount: e.target.value })
                              }
                              className="w-full px-2.5 py-2 rounded-xl bg-black/60 border border-gold-500/25 text-xs text-cream-50"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-cream-100/80 mb-1">
                              Alert At
                            </label>
                            <input
                              type="number"
                              min="0"
                              value={menuForm.lowStockThreshold}
                              onChange={(e) =>
                                setMenuForm({ ...menuForm, lowStockThreshold: e.target.value })
                              }
                              className="w-full px-2.5 py-2 rounded-xl bg-black/60 border border-gold-500/25 text-xs text-cream-50"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-cream-100/80 mb-1">
                              Badge
                            </label>
                            <input
                              type="text"
                              value={menuForm.badge}
                              onChange={(e) => setMenuForm({ ...menuForm, badge: e.target.value })}
                              placeholder="Special"
                              className="w-full px-2.5 py-2 rounded-xl bg-black/60 border border-gold-500/25 text-xs text-cream-50"
                            />
                          </div>
                        </div>

                        <label className="flex items-center gap-2 text-xs text-cream-100 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={menuForm.isAvailable}
                            onChange={(e) =>
                              setMenuForm({ ...menuForm, isAvailable: e.target.checked })
                            }
                            className="accent-gold-500"
                          />
                          Available on Storefront Menu
                        </label>

                        <div>
                          <label className="block text-xs font-semibold text-cream-100/80 mb-1">
                            Food Image
                          </label>
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              value={menuForm.image}
                              onChange={(e) => setMenuForm({ ...menuForm, image: e.target.value })}
                              className="flex-1 px-3 py-2 rounded-xl bg-black/60 border border-gold-500/25 text-xs text-cream-50"
                            />
                            <label className="cursor-pointer px-3 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-gold-500/30 text-gold-300 text-xs font-semibold flex items-center gap-1 shrink-0">
                              {uploadingImg ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Upload className="w-3.5 h-3.5" />
                              )}
                              Upload
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageUpload}
                                className="hidden"
                              />
                            </label>
                          </div>
                        </div>

                        <div className="flex gap-2 pt-2">
                          {editingMenuId && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMenuId(null);
                                setMenuForm(EMPTY_MENU_FORM);
                              }}
                              className="px-4 py-2.5 rounded-xl border border-gold-500/25 text-xs text-cream-100"
                            >
                              Cancel
                            </button>
                          )}
                          <motion.button
                            type="submit"
                            whileHover={{ scale: 1.01 }}
                            whileTap={{ scale: 0.98 }}
                            disabled={savingMenu}
                            className="flex-1 py-2.5 rounded-xl gold-gradient text-obsidian text-sm font-extrabold shadow-gold flex items-center justify-center gap-1.5"
                          >
                            {savingMenu ? (
                              <Loader2 className="w-4 h-4 animate-spin" />
                            ) : (
                              <Save className="w-4 h-4" />
                            )}
                            {editingMenuId ? 'Update Dish' : 'Add Dish'}
                          </motion.button>
                        </div>
                      </form>

                      <div className="lg:col-span-8 space-y-3">
                        {filteredMenuItems.map((item) => {
                          const stock = item.stockCount !== undefined ? Number(item.stockCount) : 25;
                          const threshold =
                            item.lowStockThreshold !== undefined ? Number(item.lowStockThreshold) : 5;
                          const isLow = stock <= threshold;
                          return (
                            <motion.div
                              key={item._id}
                              layout
                              whileHover={{ y: -2 }}
                              className="p-4 rounded-2xl luxury-glass luxury-glass-hover flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                            >
                              <div className="flex items-center gap-3.5 min-w-0">
                                <img
                                  src={item.image || '/images/hero-mandi.jpg'}
                                  alt={item.name}
                                  className="w-16 h-16 rounded-2xl object-cover border border-gold-500/30 shrink-0"
                                />
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="font-bold text-cream-50 text-sm truncate">
                                      {item.name}
                                    </h3>
                                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-black/60 text-gold-300 border border-gold-500/25">
                                      {item.category}
                                    </span>
                                    <span
                                      className={`text-[10px] px-2 py-0.5 rounded-full font-semibold tabular-nums border ${
                                        isLow
                                          ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                          : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/25'
                                      }`}
                                    >
                                      {stock} left
                                    </span>
                                  </div>
                                  <p className="text-xs text-cream-100/60 line-clamp-1 mt-0.5">
                                    {item.description}
                                  </p>
                                </div>
                              </div>

                              <div className="flex items-center gap-2 shrink-0">
                                <div className="flex items-center gap-1 bg-black/60 border border-gold-500/25 rounded-xl px-2.5 py-1.5">
                                  <span className="text-xs text-gold-400 font-bold">₹</span>
                                  <input
                                    type="number"
                                    defaultValue={item.price}
                                    onBlur={(e) => {
                                      if (Number(e.target.value) !== item.price) {
                                        handleQuickPriceUpdate(item, e.target.value);
                                      }
                                    }}
                                    className="w-16 bg-transparent text-sm font-bold text-cream-50 focus:outline-none tabular-nums"
                                    title="Edit price and click outside to save"
                                  />
                                </div>

                                {isLow && (
                                  <button
                                    type="button"
                                    onClick={() => handleRestockDish(item, 15)}
                                    className="px-2.5 py-1.5 rounded-xl gold-gradient text-obsidian text-[11px] font-extrabold"
                                  >
                                    +15
                                  </button>
                                )}

                                <button
                                  type="button"
                                  onClick={() => handleToggleAvailability(item)}
                                  className="p-2 rounded-xl bg-black/60 text-cream-200/75 hover:text-gold-300 border border-white/[0.06]"
                                  title={item.isAvailable ? 'Hide from menu' : 'Show on menu'}
                                >
                                  {item.isAvailable ? (
                                    <Eye className="w-4 h-4" />
                                  ) : (
                                    <EyeOff className="w-4 h-4 text-rose-400" />
                                  )}
                                </button>

                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingMenuId(item._id);
                                    setMenuForm({
                                      name: item.name,
                                      category: item.category,
                                      description: item.description,
                                      price: item.price,
                                      image: item.image,
                                      badge: item.badge || '',
                                      stockCount: stock,
                                      lowStockThreshold: threshold,
                                      isAvailable: item.isAvailable,
                                    });
                                  }}
                                  className="p-2 rounded-xl bg-black/60 text-gold-300 hover:bg-gold-500/15 border border-white/[0.06]"
                                  title="Edit dish"
                                >
                                  <Edit3 className="w-4 h-4" />
                                </button>

                                <button
                                  type="button"
                                  onClick={() => handleDeleteMenu(item._id)}
                                  className="p-2 rounded-xl bg-black/60 text-rose-400 hover:bg-rose-500/15 border border-white/[0.06]"
                                  title="Delete dish"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* ==================== 3. CATEGORIES ==================== */}
                {activeTab === 'categories' && (
                  <CategoriesSection
                    categories={MENU_CATEGORIES}
                    menuItems={menuItems}
                    categoryPerformance={dashboardData?.categoryPerformance || []}
                    onSelectCategory={(cat) => {
                      setMenuCategoryFilter(cat);
                      setActiveTab('menu');
                    }}
                    onAddInCategory={(cat) => {
                      setEditingMenuId(null);
                      setMenuForm({ ...EMPTY_MENU_FORM, category: cat });
                      setMenuCategoryFilter(cat);
                      setActiveTab('menu');
                    }}
                  />
                )}

                {/* ==================== 4. ORDERS & BILLING ==================== */}
                {activeTab === 'orders' && (
                  <div className="space-y-5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-center gap-2 overflow-x-auto pb-1">
                        {['All', 'Active', ...ORDER_STATUSES].map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setOrderStatusFilter(st)}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all ${
                              orderStatusFilter === st
                                ? 'gold-gradient text-obsidian border-transparent shadow-gold font-bold'
                                : 'bg-white/[0.03] text-cream-100/70 border-gold-500/20 hover:border-gold-400/45'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>

                      <motion.button
                        type="button"
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setPosOpen(true)}
                        className="px-4 py-2 rounded-xl gold-gradient text-obsidian text-xs font-extrabold shadow-gold flex items-center gap-1.5 self-start sm:self-auto"
                      >
                        <Receipt className="w-4 h-4" /> New POS Bill / Order
                      </motion.button>
                    </div>

                    {filteredOrders.length === 0 ? (
                      <div className="text-center py-14 rounded-[22px] luxury-glass text-cream-200/65 text-sm">
                        <ClipboardList className="w-9 h-9 text-gold-400/50 mx-auto mb-2" />
                        No orders match this filter yet.
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {filteredOrders.map((ord) => {
                          const cleanPhone = String(ord.phone || '').replace(/\D/g, '');
                          const isPaid = ord.paymentStatus === 'Paid';
                          return (
                            <motion.div
                              key={ord._id}
                              layout
                              className="p-5 rounded-2xl luxury-glass luxury-glass-hover flex flex-col md:flex-row md:items-center justify-between gap-4"
                            >
                              <div className="space-y-1 min-w-0">
                                <div className="flex flex-wrap items-center gap-2.5">
                                  <span className="font-extrabold text-gold-300 text-xs tabular-nums">
                                    #{String(ord._id).slice(-6).toUpperCase()}
                                  </span>
                                  <span className="font-bold text-cream-50 text-sm">
                                    {ord.customerName}
                                  </span>
                                  <span className="text-xs text-cream-200/65 tabular-nums">
                                    {ord.phone}
                                  </span>
                                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.06] text-cream-200/80">
                                    {ord.orderType || 'Delivery'} • {ord.paymentMethod || 'WhatsApp COD'}
                                  </span>
                                  <span
                                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                                      isPaid
                                        ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                        : 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                    }`}
                                  >
                                    {ord.paymentStatus || 'Pending'}
                                  </span>
                                  {cleanPhone.length >= 10 && (
                                    <a
                                      href={`https://wa.me/${cleanPhone}`}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-[10px] font-semibold text-emerald-300 hover:bg-emerald-500/25"
                                    >
                                      <MessageCircle className="w-3 h-3" /> Chat
                                    </a>
                                  )}
                                </div>
                                <p className="text-xs text-cream-100/65">{ord.address}</p>
                                <p className="text-xs text-gold-200/90 mt-1">
                                  {(ord.items || [])
                                    .map((i) => `${i.name} ×${i.quantity}`)
                                    .join(', ')}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                                <span className="text-lg font-extrabold text-gold-300 tabular-nums">
                                  ₹{Number(ord.totalAmount).toLocaleString('en-IN')}
                                </span>
                                {!isPaid && ord.status !== 'Cancelled' && (
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleOrderUpdate(ord._id, { paymentStatus: 'Paid' })
                                    }
                                    className="px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs font-bold flex items-center gap-1 transition-colors"
                                  >
                                    <CreditCard className="w-3.5 h-3.5" /> Mark Paid
                                  </button>
                                )}
                                <select
                                  value={ord.status}
                                  onChange={(e) =>
                                    handleOrderUpdate(ord._id, { status: e.target.value })
                                  }
                                  className={`px-3 py-2 rounded-xl border text-xs font-bold bg-black/80 focus:outline-none ${
                                    STATUS_STYLE[ord.status] || STATUS_STYLE.Pending
                                  }`}
                                >
                                  {ORDER_STATUSES.map((s) => (
                                    <option key={s} value={s} className="bg-[#0B0A08] text-white">
                                      {s}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </motion.div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* ==================== 5. CUSTOMERS ==================== */}
                {activeTab === 'customers' && (
                  <CustomersSection
                    customers={dashboardData?.customers || []}
                    reviews={reviews}
                    searchQuery={searchQuery}
                  />
                )}

                {/* ==================== 6. OFFERS & DISCOUNTS ==================== */}
                {activeTab === 'offers' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <form
                      onSubmit={handleSaveOffer}
                      className="lg:col-span-4 luxury-glass rounded-[22px] p-6 space-y-4 self-start"
                    >
                      <div className="flex items-center justify-between">
                        <h2 className="font-serif text-lg font-bold text-cream-50">
                          {editingOfferId ? 'Edit Offer' : 'Create Special Offer'}
                        </h2>
                        <Tag className="w-4 h-4 text-gold-400" />
                      </div>

                      <input
                        type="text"
                        required
                        value={offerForm.title}
                        onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
                        placeholder="Offer Title *"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-sm text-cream-50"
                      />

                      <div className="grid grid-cols-2 gap-3">
                        <select
                          value={offerForm.offerType}
                          onChange={(e) =>
                            setOfferForm({ ...offerForm, offerType: e.target.value })
                          }
                          className="px-3 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-xs text-cream-50"
                        >
                          {OFFER_TYPES.map((t) => (
                            <option key={t} value={t} className="bg-[#0B0A08]">
                              {t}
                            </option>
                          ))}
                        </select>
                        <input
                          type="text"
                          required
                          value={offerForm.discountText}
                          onChange={(e) =>
                            setOfferForm({ ...offerForm, discountText: e.target.value })
                          }
                          placeholder="Badge e.g. 20% OFF *"
                          className="px-3 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-sm text-cream-50"
                        />
                      </div>

                      <textarea
                        rows={2}
                        required
                        value={offerForm.description}
                        onChange={(e) =>
                          setOfferForm({ ...offerForm, description: e.target.value })
                        }
                        placeholder="Offer description *"
                        className="w-full px-3.5 py-2 rounded-xl bg-black/60 border border-gold-500/25 text-sm text-cream-50"
                      />

                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={offerForm.promoCode}
                          onChange={(e) =>
                            setOfferForm({
                              ...offerForm,
                              promoCode: e.target.value.toUpperCase(),
                            })
                          }
                          placeholder="Promo Code"
                          className="px-3 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-sm text-cream-50"
                        />
                        <input
                          type="text"
                          value={offerForm.priceText}
                          onChange={(e) =>
                            setOfferForm({ ...offerForm, priceText: e.target.value })
                          }
                          placeholder="e.g. Combo ₹999"
                          className="px-3 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-sm text-cream-50"
                        />
                      </div>

                      <div className="flex gap-2">
                        {editingOfferId && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingOfferId(null);
                              setOfferForm(EMPTY_OFFER_FORM);
                            }}
                            className="px-4 py-2.5 rounded-xl border border-gold-500/25 text-xs text-cream-100"
                          >
                            Cancel
                          </button>
                        )}
                        <motion.button
                          type="submit"
                          whileHover={{ scale: 1.01 }}
                          whileTap={{ scale: 0.98 }}
                          disabled={savingOffer}
                          className="flex-1 py-2.5 rounded-xl gold-gradient text-obsidian text-sm font-extrabold shadow-gold flex items-center justify-center gap-1.5"
                        >
                          {savingOffer ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            <Plus className="w-4 h-4" />
                          )}
                          {editingOfferId ? 'Update Offer' : 'Publish Offer'}
                        </motion.button>
                      </div>
                    </form>

                    <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-4 self-start">
                      {filteredOffers.map((o) => (
                        <div
                          key={o._id}
                          className="p-5 rounded-2xl luxury-glass luxury-glass-hover flex flex-col justify-between gap-4"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-gold-400">{o.offerType}</span>
                              <span className="px-2.5 py-0.5 rounded-full gold-gradient text-obsidian text-[11px] font-extrabold">
                                {o.discountText}
                              </span>
                            </div>
                            <h3 className="font-serif text-base font-bold text-cream-50 mt-2">
                              {o.title}
                            </h3>
                            <p className="text-xs text-cream-100/70 mt-1">{o.description}</p>
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-white/[0.06]">
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-gold-300 font-semibold">
                                {o.promoCode || o.priceText || 'Direct Deal'}
                              </span>
                              {o.promoCode && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    navigator.clipboard?.writeText(o.promoCode);
                                    showToast(`Copied promo code ${o.promoCode}`);
                                  }}
                                  className="p-1 rounded bg-white/[0.05] text-cream-200/70 hover:text-gold-300"
                                  title="Copy promo code"
                                >
                                  <Copy className="w-3 h-3" />
                                </button>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleToggleOffer(o)}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold border ${
                                  o.isActive
                                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                    : 'bg-white/5 text-cream-200/50 border-white/10'
                                }`}
                              >
                                {o.isActive ? 'Active' : 'Paused'}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingOfferId(o._id);
                                  setOfferForm({
                                    title: o.title,
                                    offerType: o.offerType,
                                    description: o.description,
                                    discountText: o.discountText,
                                    promoCode: o.promoCode || '',
                                    priceText: o.priceText || '',
                                    isActive: o.isActive,
                                  });
                                }}
                                className="p-1.5 rounded-lg bg-black/60 text-gold-300 hover:bg-gold-500/15"
                                title="Edit offer"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteOffer(o._id)}
                                className="p-1.5 rounded-lg bg-black/60 text-rose-400 hover:bg-rose-500/15"
                                title="Delete offer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ==================== 7. ANALYTICS ==================== */}
                {activeTab === 'analytics' && (
                  <AnalyticsSection
                    dashboardData={dashboardData}
                    timeframe={timeframe}
                    setTimeframe={setTimeframe}
                    dateRange={dateRange}
                    setDateRange={setDateRange}
                    statusBreakdown={statusBreakdown}
                    onExportCsv={handleExportCsv}
                  />
                )}

                {/* ==================== 8. SETTINGS ==================== */}
                {activeTab === 'settings' && (
                  <SettingsSection
                    adminUser={adminUser}
                    healthInfo={healthInfo}
                    whatsappNumber={whatsappNumber}
                    socketConnected={socketConnected}
                    onLogout={logoutAdmin}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          )}
        </main>
      </div>

      {/* ================= MOBILE-FRIENDLY POS BILLING MODAL ================= */}
      <AnimatePresence>
        {posOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setPosOpen(false)}
            />
            <motion.form
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              onSubmit={handleCreatePosOrder}
              className="relative z-10 w-full max-w-2xl rounded-3xl p-5 sm:p-6 luxury-glass border border-gold-500/35 shadow-2xl space-y-4 my-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-cream-50">
                    Quick POS Billing & Order Entry
                  </h3>
                  <p className="text-xs text-cream-200/60">
                    Tap dishes to build a multi-item bill — updates inventory & live revenue
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPosOpen(false)}
                  className="p-2 rounded-xl text-cream-200/60 hover:text-white hover:bg-white/5"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Tap-to-add Dish Grid */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-gold-400 mb-2">
                  Tap Dishes to Add
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-44 overflow-y-auto pr-1">
                  {menuItems
                    .filter((m) => m.isAvailable)
                    .map((dish) => {
                      const inBill = posCart.find((p) => p.menuItemId === dish._id);
                      return (
                        <div
                          key={dish._id}
                          className="p-2.5 rounded-xl bg-black/50 border border-gold-500/15 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-cream-50 truncate">{dish.name}</p>
                            <p className="text-[11px] text-gold-300 tabular-nums">
                              ₹{dish.price}
                            </p>
                          </div>
                          {inBill ? (
                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => updatePosQty(dish._id, -1)}
                                className="w-7 h-7 rounded-lg bg-white/10 text-white flex items-center justify-center"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-xs font-bold w-5 text-center tabular-nums">
                                {inBill.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updatePosQty(dish._id, 1)}
                                className="w-7 h-7 rounded-lg gold-gradient text-obsidian flex items-center justify-center"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => addPosDish(dish)}
                              className="px-3 py-1.5 rounded-lg bg-white/[0.08] hover:bg-gold-500/20 text-xs font-bold text-gold-300 shrink-0"
                            >
                              + Add
                            </button>
                          )}
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Customer & Payment Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  placeholder="Customer Name *"
                  value={posForm.customerName}
                  onChange={(e) => setPosForm({ ...posForm, customerName: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-sm text-cream-50"
                />
                <input
                  type="text"
                  required
                  placeholder="Phone Number *"
                  value={posForm.phone}
                  onChange={(e) => setPosForm({ ...posForm, phone: e.target.value })}
                  className="px-3.5 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-sm text-cream-50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <select
                  value={posForm.orderType}
                  onChange={(e) => setPosForm({ ...posForm, orderType: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-xs text-cream-50"
                >
                  <option value="Dine-In" className="bg-[#0B0A08]">Dine-In</option>
                  <option value="Delivery" className="bg-[#0B0A08]">Delivery</option>
                  <option value="Takeaway" className="bg-[#0B0A08]">Takeaway</option>
                </select>
                <select
                  value={posForm.paymentMethod}
                  onChange={(e) => setPosForm({ ...posForm, paymentMethod: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-xs text-cream-50"
                >
                  <option value="UPI" className="bg-[#0B0A08]">UPI</option>
                  <option value="Cash" className="bg-[#0B0A08]">Cash</option>
                  <option value="Card" className="bg-[#0B0A08]">Card</option>
                  <option value="WhatsApp COD" className="bg-[#0B0A08]">WhatsApp COD</option>
                </select>
                <select
                  value={posForm.paymentStatus}
                  onChange={(e) => setPosForm({ ...posForm, paymentStatus: e.target.value })}
                  className="px-3 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-xs text-cream-50"
                >
                  <option value="Paid" className="bg-[#0B0A08]">Paid Now</option>
                  <option value="Pending" className="bg-[#0B0A08]">Payment Pending</option>
                </select>
              </div>

              <input
                type="text"
                required
                placeholder="Table Number or Delivery Address *"
                value={posForm.address}
                onChange={(e) => setPosForm({ ...posForm, address: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-gold-500/25 text-sm text-cream-50"
              />

              {/* Total & Submit */}
              <div className="pt-3 border-t border-gold-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <span className="text-xs text-cream-200/60">Bill Total ({posCart.length} items)</span>
                  <p className="font-serif text-2xl font-extrabold text-gold-300 tabular-nums">
                    ₹{posTotal.toLocaleString('en-IN')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setPosOpen(false)}
                    className="px-4 py-2.5 rounded-xl text-xs font-semibold text-cream-100/70 hover:bg-white/5"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingOrder || posCart.length === 0}
                    className="px-5 py-2.5 rounded-xl gold-gradient text-obsidian text-xs font-extrabold shadow-gold flex items-center gap-1.5 disabled:opacity-50"
                  >
                    {savingOrder ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <CheckCircle2 className="w-4 h-4" />
                    )}
                    Complete Bill
                  </button>
                </div>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
