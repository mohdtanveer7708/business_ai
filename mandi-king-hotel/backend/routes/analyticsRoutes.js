const express = require('express');
const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const Review = require('../models/Review');
const SpecialOffer = require('../models/SpecialOffer');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

function toDateKey(dt) {
  const d = new Date(dt);
  if (Number.isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function toMonthKey(dt) {
  const d = new Date(dt);
  if (Number.isNaN(d.getTime())) return '';
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

router.get('/dashboard', requireAdmin, async (req, res) => {
  try {
    const range = String(req.query.range || '30d');
    const [allOrders, menuItems, reviews, offers] = await Promise.all([
      Order.find().sort({ createdAt: -1 }),
      MenuItem.find().sort({ createdAt: 1 }),
      Review.find().sort({ createdAt: -1 }),
      SpecialOffer.find().sort({ createdAt: -1 }),
    ]);

    const now = new Date();
    const todayKey = toDateKey(now);
    const yesterdayDt = new Date(now);
    yesterdayDt.setDate(yesterdayDt.getDate() - 1);
    const yesterdayKey = toDateKey(yesterdayDt);

    const rangeDays = range === '7d' ? 7 : range === '30d' ? 30 : range === '90d' ? 90 : null;
    const rangeStart = rangeDays
      ? new Date(now.getTime() - rangeDays * 24 * 60 * 60 * 1000)
      : null;
    const prevStart = rangeDays
      ? new Date(now.getTime() - rangeDays * 2 * 24 * 60 * 60 * 1000)
      : null;

    const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const rangedOrders = rangeStart
      ? allOrders.filter((o) => new Date(o.createdAt) >= rangeStart)
      : allOrders;

    const prevRangedOrders =
      rangeStart && prevStart
        ? allOrders.filter((o) => {
            const d = new Date(o.createdAt);
            return d >= prevStart && d < rangeStart;
          })
        : [];

    const nonCancelledAll = allOrders.filter((o) => o.status !== 'Cancelled');
    const nonCancelledRanged = rangedOrders.filter((o) => o.status !== 'Cancelled');
    const nonCancelledPrev = prevRangedOrders.filter((o) => o.status !== 'Cancelled');

    // Core KPIs (100% real DB)
    const todayRevenue = nonCancelledAll
      .filter((o) => toDateKey(o.createdAt) === todayKey)
      .reduce((s, o) => s + Number(o.totalAmount || 0), 0);

    const yesterdayRevenue = nonCancelledAll
      .filter((o) => toDateKey(o.createdAt) === yesterdayKey)
      .reduce((s, o) => s + Number(o.totalAmount || 0), 0);

    const monthlySales = nonCancelledAll
      .filter((o) => new Date(o.createdAt) >= thirtyDaysAgo)
      .reduce((s, o) => s + Number(o.totalAmount || 0), 0);

    const totalRevenue = nonCancelledRanged.reduce((s, o) => s + Number(o.totalAmount || 0), 0);
    const previousRevenue = nonCancelledPrev.reduce((s, o) => s + Number(o.totalAmount || 0), 0);

    const paidRevenue = nonCancelledRanged
      .filter((o) => o.paymentStatus === 'Paid')
      .reduce((s, o) => s + Number(o.totalAmount || 0), 0);

    const pendingPaymentsAmount = nonCancelledRanged
      .filter((o) => o.paymentStatus !== 'Paid')
      .reduce((s, o) => s + Number(o.totalAmount || 0), 0);

    const activeOrders = allOrders.filter((o) =>
      ['Pending', 'Preparing', 'Out for Delivery'].includes(o.status)
    ).length;

    // Customer aggregation across all orders
    const customerMap = new Map();
    allOrders.forEach((o) => {
      const key = String(o.phone || o.customerName || '').trim().toLowerCase();
      if (!key) return;
      const cur = customerMap.get(key) || {
        key,
        name: o.customerName,
        phone: o.phone,
        address: o.address,
        ordersCount: 0,
        totalSpent: 0,
        lastOrderAt: o.createdAt,
        dishCounts: {},
      };
      cur.ordersCount += 1;
      if (o.status !== 'Cancelled') {
        cur.totalSpent += Number(o.totalAmount || 0);
      }
      if (new Date(o.createdAt) > new Date(cur.lastOrderAt)) {
        cur.lastOrderAt = o.createdAt;
        cur.address = o.address || cur.address;
      }
      (o.items || []).forEach((it) => {
        cur.dishCounts[it.name] = (cur.dishCounts[it.name] || 0) + Number(it.quantity || 1);
      });
      customerMap.set(key, cur);
    });

    const customers = Array.from(customerMap.values())
      .map((c) => {
        const fav = Object.entries(c.dishCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
        return { ...c, favoriteDish: fav };
      })
      .sort((a, b) => b.totalSpent - a.totalSpent);

    const repeatCustomers = customers.filter((c) => c.ordersCount > 1).length;

    // Top-selling food items in selected range
    const dishStats = new Map();
    nonCancelledRanged.forEach((o) => {
      (o.items || []).forEach((it) => {
        const cur = dishStats.get(it.name) || {
          name: it.name,
          units: 0,
          revenue: 0,
          price: Number(it.price || 0),
        };
        const qty = Number(it.quantity || 1);
        cur.units += qty;
        cur.revenue += Number(it.price || 0) * qty;
        dishStats.set(it.name, cur);
      });
    });

    const topSellingItems = Array.from(dishStats.values())
      .map((item) => {
        const menuMatch = menuItems.find((m) => m.name === item.name);
        return {
          ...item,
          menuItemId: menuMatch?._id || null,
          category: menuMatch?.category || 'Signature Dish',
          image: menuMatch?.image || '/images/hero-mandi.jpg',
        };
      })
      .sort((a, b) => b.units - a.units || b.revenue - a.revenue);

    const bestsellingFood = topSellingItems[0] || null;

    // Order status counts (for selected range)
    const statuses = ['Pending', 'Preparing', 'Out for Delivery', 'Delivered', 'Cancelled'];
    const orderStatusCounts = statuses.map((status) => ({
      status,
      count: rangedOrders.filter((o) => o.status === status).length,
    }));

    // Daily 7-day real revenue series
    const weeklySeries = [];
    for (let i = 6; i >= 0; i -= 1) {
      const dt = new Date(now);
      dt.setDate(dt.getDate() - i);
      const key = toDateKey(dt);
      const label = dt.toLocaleDateString('en-IN', { weekday: 'short' });
      const dayOrders = nonCancelledAll.filter((o) => toDateKey(o.createdAt) === key);
      weeklySeries.push({
        key,
        label,
        revenue: dayOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0),
        paidRevenue: dayOrders
          .filter((o) => o.paymentStatus === 'Paid')
          .reduce((s, o) => s + Number(o.totalAmount || 0), 0),
        orders: dayOrders.length,
      });
    }

    // Monthly 6-month real revenue series
    const monthlySeries = [];
    for (let i = 5; i >= 0; i -= 1) {
      const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = toMonthKey(dt);
      const label = dt.toLocaleDateString('en-IN', { month: 'short' });
      const monthOrders = nonCancelledAll.filter((o) => toMonthKey(o.createdAt) === key);
      monthlySeries.push({
        key,
        label,
        revenue: monthOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0),
        paidRevenue: monthOrders
          .filter((o) => o.paymentStatus === 'Paid')
          .reduce((s, o) => s + Number(o.totalAmount || 0), 0),
        orders: monthOrders.length,
      });
    }

    // Dynamic range series for selected date filter
    let rangeSeries = weeklySeries;
    if (range === '30d') {
      rangeSeries = [];
      for (let i = 29; i >= 0; i -= 5) {
        const end = new Date(now);
        end.setDate(end.getDate() - i + 4);
        const start = new Date(now);
        start.setDate(start.getDate() - i);
        const label = `${start.getDate()} ${start.toLocaleDateString('en-IN', { month: 'short' })}`;
        const bucketOrders = nonCancelledAll.filter((o) => {
          const d = new Date(o.createdAt);
          return d >= start && d <= end;
        });
        rangeSeries.push({
          key: toDateKey(start),
          label,
          revenue: bucketOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0),
          orders: bucketOrders.length,
        });
      }
    } else if (range === '90d' || range === 'all') {
      rangeSeries = monthlySeries;
    }

    // Category performance (real dish counts + real ordered revenue)
    const catMap = new Map();
    MenuItem.MENU_CATEGORIES.forEach((c) => {
      catMap.set(c, { category: c, dishCount: 0, availableCount: 0, revenue: 0, unitsSold: 0 });
    });
    menuItems.forEach((m) => {
      const entry = catMap.get(m.category) || {
        category: m.category,
        dishCount: 0,
        availableCount: 0,
        revenue: 0,
        unitsSold: 0,
      };
      entry.dishCount += 1;
      if (m.isAvailable) entry.availableCount += 1;
      catMap.set(m.category, entry);
    });
    nonCancelledRanged.forEach((o) => {
      (o.items || []).forEach((it) => {
        const match = menuItems.find((m) => m.name === it.name);
        const cat = match?.category || 'Arabian Special Items';
        const entry = catMap.get(cat);
        if (entry) {
          const qty = Number(it.quantity || 1);
          entry.unitsSold += qty;
          entry.revenue += Number(it.price || 0) * qty;
        }
      });
    });

    const categoryPerformance = Array.from(catMap.values()).sort(
      (a, b) => b.revenue - a.revenue || b.dishCount - a.dishCount
    );

    // Order type & payment method breakdown
    const orderTypeBreakdown = ['Delivery', 'Dine-In', 'Takeaway'].map((type) => {
      const list = nonCancelledRanged.filter((o) => (o.orderType || 'Delivery') === type);
      return {
        type,
        orders: list.length,
        revenue: list.reduce((s, o) => s + Number(o.totalAmount || 0), 0),
      };
    });

    // Inventory alerts (low stock or hidden dishes)
    const inventoryAlerts = menuItems
      .filter((m) => {
        const stock = m.stockCount !== undefined ? Number(m.stockCount) : 25;
        const threshold = m.lowStockThreshold !== undefined ? Number(m.lowStockThreshold) : 5;
        return !m.isAvailable || stock <= threshold;
      })
      .map((m) => ({
        _id: m._id,
        name: m.name,
        category: m.category,
        stockCount: m.stockCount !== undefined ? Number(m.stockCount) : 25,
        lowStockThreshold: m.lowStockThreshold !== undefined ? Number(m.lowStockThreshold) : 5,
        isAvailable: m.isAvailable,
      }));

    // Sales comparison
    const revenueDeltaPct =
      previousRevenue > 0
        ? Math.round(((totalRevenue - previousRevenue) / previousRevenue) * 100)
        : totalRevenue > 0
        ? 100
        : 0;
    const ordersDeltaPct =
      prevRangedOrders.length > 0
        ? Math.round(((rangedOrders.length - prevRangedOrders.length) / prevRangedOrders.length) * 100)
        : rangedOrders.length > 0
        ? 100
        : 0;

    return res.json({
      range,
      kpis: {
        todayRevenue,
        yesterdayRevenue,
        monthlySales,
        totalRevenue,
        paidRevenue,
        pendingPaymentsAmount,
        totalOrders: rangedOrders.length,
        allTimeOrders: allOrders.length,
        activeOrders,
        totalCustomers: customers.length,
        repeatCustomers,
        totalReviews: reviews.length,
        activeOffers: offers.filter((o) => o.isActive).length,
        totalMenuItems: menuItems.length,
        availableMenuItems: menuItems.filter((m) => m.isAvailable).length,
        avgOrderValue:
          nonCancelledRanged.length > 0
            ? Math.round(totalRevenue / nonCancelledRanged.length)
            : 0,
      },
      bestsellingFood,
      topSellingItems,
      orderStatusCounts,
      weeklySeries,
      monthlySeries,
      rangeSeries,
      salesComparison: {
        currentRevenue: totalRevenue,
        previousRevenue,
        revenueDeltaPct,
        currentOrders: rangedOrders.length,
        previousOrders: prevRangedOrders.length,
        ordersDeltaPct,
        orderTypeBreakdown,
      },
      categoryPerformance,
      inventoryAlerts,
      customers,
      recentTransactions: allOrders.slice(0, 10),
      updatedAt: new Date().toISOString(),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || 'Failed to compute dashboard analytics.' });
  }
});

module.exports = router;
