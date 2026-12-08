const fs = require('fs');
const path = require('path');
const http = require('http');
const express = require('express');
const cors = require('cors');
const { Server } = require('socket.io');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
require('dotenv').config();

const { connectDB, closeDB, getDbMode } = require('./config/db');
const { seedIfEmpty } = require('./seed/seedData');

const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRoutes');
const offerRoutes = require('./routes/offerRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

const app = express();
const server = http.createServer(app);
const PORT = Number(process.env.PORT || 5001);

const allowedOrigins = (
  process.env.CORS_ORIGINS || 'http://localhost:5174,http://127.0.0.1:5174,http://127.0.0.1:5001'
)
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const corsOrigin = allowedOrigins.includes('*') ? true : allowedOrigins;

const io = new Server(server, {
  cors: {
    origin: corsOrigin,
    credentials: true,
  },
});

app.set('io', io);

io.on('connection', (socket) => {
  socket.emit('socket:connected', { status: 'connected', ts: new Date().toISOString() });
});

app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.get('/api/health', (_, res) => {
  res.json({
    status: 'ok',
    brand: 'MANDI KING HOTEL',
    dbMode: getDbMode(),
    realtime: 'socket.io',
    whatsappNumber: process.env.WHATSAPP_NUMBER || '919876543210',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/offers', offerRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/analytics', analyticsRoutes);

// Serve built frontend bundle if present (single-port production/preview mode)
const distDir = path.join(__dirname, '..', 'frontend', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api') || req.path.startsWith('/uploads') || req.path.startsWith('/socket.io')) {
      return next();
    }
    return res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  if (err && err.message) {
    return res.status(400).json({ error: err.message });
  }
  return res.status(500).json({ error: 'Internal server error.' });
});

async function start() {
  const dbInfo = await connectDB();
  await seedIfEmpty();
  server.listen(PORT, () => {
    console.log(
      `MANDI KING HOTEL API + Socket.IO running on http://127.0.0.1:${PORT} (DB: ${dbInfo.mode})`
    );
  });

  process.on('SIGINT', async () => {
    server.close();
    await closeDB();
    process.exit(0);
  });
}

if (require.main === module) {
  start().catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
}

module.exports = { app, server, io, start };
