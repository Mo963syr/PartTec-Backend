const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
require('dotenv').config();

const carRoutes = require('./routes/car.Routes');
const userRoutes = require('./routes/user.Routes');
const partRoutes = require('./routes/part.Routes');
const cartRoutes = require('./routes/cart.Routes');
const orderRoutes = require('./routes/order.routes');
const modelsRoute = require('./routes/models');
const favoritesRoutes = require('./routes/favorites.Routes');
const req = require('./routes/recommendationOffer.Routes');
const deliveryRoutes = require('./routes/delivery.routes');
const Comment = require('./routes/comment.routes');
const admin = require('./routes/adminRoutes');
const paymentRoutes = require('./routes/payment.Routes');
const pricingRoutes = require('./routes/pricingRoutes');
const carBrands = require('./routes/carBrands.Routes');
const vinRoutes = require('./routes/vin.routes');
const warehouseRoutes = require('./routes/warehouse.routes');
const seedData = require('./seed/carSeeder');

const cors = require('cors');

const app = express();

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const allowedOrigins = [
  'https://parttec.netlify.app',
  'http://localhost:59567',
  'http://localhost:54284',
  'http://localhost:3000',
  'http://localhost:3001',
  'http://127.0.0.1:59567',
];

app.use(
  cors({
    origin: function (origin, callback) {
      // السماح للطلبات بدون origin (مثل curl أو تطبيقات الموبايل الأصلية)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
  }),
);

// Middlewares
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

if (!fs.existsSync(path.join(__dirname, 'uploads/parts'))) {
  fs.mkdirSync(path.join(__dirname, 'uploads/parts'), { recursive: true });
}

// خدمة الملفات الثابتة بعد CORS
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/parttec/uploads', express.static(path.join(__dirname, 'uploads')));

// في NestJS (main.ts)
// app.enableCors({
//   origin: true, // يسمح بالاتصال من أي بورت محلي لتطبيق Flutter
//   credentials: true,
// });
app.options('*', cors());

// ✅ اجمع كل الراوتات داخل Router واحد
const api = express.Router();

// app.js أو server.js

if (!fs.existsSync('uploads/parts')) {
  fs.mkdirSync('uploads/parts', { recursive: true });
}
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
api.use('/pricing', pricingRoutes);
api.use('/cars', carRoutes);
api.use('/car-brands', carBrands);
api.use('/admin', admin);
api.use('/user', userRoutes);
api.use('/auth', userRoutes);
api.use('/part', partRoutes);
api.use('/cart', cartRoutes);
api.use('/delivery', deliveryRoutes);
api.use('/order', orderRoutes);
api.use('/api/models', modelsRoute);
api.use('/favorites', favoritesRoutes);
api.use('/order', req);
api.use('/comment', Comment);
api.use('/payment', paymentRoutes);
api.use('/vin', vinRoutes);
api.use('/warehouses', warehouseRoutes);
// ✅ prefix مرة واحدة
app.use('/parttec', api);

// Health
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

function listEndpoints(app) {
  const routes = [];

  const normalizeSlashes = (s) => s.replace(/\/+/g, '/');

  function cleanMountPath(layer) {
    if (!layer?.regexp) return '';

    let s = layer.regexp.toString();

    s = s
      .replace(/^\/\^\\\//, '/')
      .replace(/\\\/\?\(\?=\\\/\|\$\)\$\/i$/, '') // شيل \/?(?=\/|$)$/i
      .replace(/\$\/i$/, '') // احتياط
      .replace(/\/i$/, '');

    s = s.replace(/\\\//g, '/');

    s = s.replace(/\/\?\(\?=\/\|\$\)/g, '');
    s = s.replace(/\(\?=\/\|\$\)/g, '');
    s = s.replace(/\/\?/g, ''); // لو بقيت

    s = s.replace(/^\^/, '').replace(/\$$/, '');

    if (s && !s.startsWith('/')) s = '/' + s;

    return normalizeSlashes(s);
  }

  function walk(stack, basePath = '') {
    stack.forEach((layer) => {
      if (layer.route) {
        const p = layer.route.path;
        const fullPath = normalizeSlashes(
          (basePath || '') + (p === '/' ? '' : p),
        );

        const methods = Object.keys(layer.route.methods)
          .filter((m) => layer.route.methods[m])
          .map((m) => m.toUpperCase());

        methods.forEach((m) =>
          routes.push({ method: m, path: fullPath || '/' }),
        );
        return;
      }

      // Router
      if (layer.name === 'router' && layer.handle?.stack) {
        const mount = cleanMountPath(layer);
        const nextBase = normalizeSlashes((basePath || '') + (mount || ''));
        walk(layer.handle.stack, nextBase);
      }
    });
  }

  walk(app._router?.stack || [], '');

  const grouped = new Map();
  routes
    .map((r) => ({
      method: r.method,
      path: normalizeSlashes(r.path).replace(/\/$/, '') || '/', // شيل / آخر المسار
    }))
    .sort((a, b) =>
      a.path === b.path
        ? a.method.localeCompare(b.method)
        : a.path.localeCompare(b.path),
    )
    .forEach(({ method, path }) => {
      if (!grouped.has(path)) grouped.set(path, new Set());
      grouped.get(path).add(method);
    });

  console.log('\n================= ✅ API ENDPOINTS =================');
  console.log('===================================================');
  console.log('✅ تم تحميل ميزة: رفع وضغط عدة صور (WebP) بنجاح!');
  console.log('📅 تاريخ التشغيل:', new Date().toLocaleString());
  [...grouped.entries()].forEach(([path, methodsSet]) => {
    const methods = [...methodsSet].sort().join(', ');
    console.log(`${methods.padEnd(22)} ${path}`);
  });
  console.log('====================================================\n');
}
console.log('===================================================');
/* ========================= */
process.env.TZ = 'Europe/Istanbul';
mongoose.set('strictQuery', true);
if (process.env.NODE_ENV !== 'test') {
  const PORT = process.env.PORT || 3001;
  const uri = process.env.MONGO_URI;
  const mongoOptions = {
    family: 4,
    serverSelectionTimeoutMS: 30000,
    socketTimeoutMS: 45000,
  };

  mongoose
    .connect(uri, mongoOptions)
    .then(async () => {
      console.log('✅ تم الاتصال بقاعدة بيانات PartTec في MongoDB Atlas');
      app.listen(PORT, () => {
        console.log(`🚀 الخادم يعمل على المنفذ ${PORT}`);

        listEndpoints(app);
      });
      await seedData();
    })
    .catch((err) => {
      console.error('❌ فشل الاتصال بقاعدة البيانات:', err.message);
      console.error(
        'إذا كان VPN يعمل، تأكد أن IP الخاص بالـ VPN مسموح في MongoDB Atlas Network Access.',
      );
    });
}

module.exports = app;
