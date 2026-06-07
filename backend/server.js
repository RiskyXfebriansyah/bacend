// =============================================
// server.js - Entry Point / File Utama Backend
// =============================================
// Jalankan dengan: node server.js  atau  npm run dev

require('dotenv').config(); // Load variabel dari file .env

const express = require('express');
const cors = require('cors');
const db = require('./database'); // Ini akan menginisialisasi database

const app = express();
const PORT = process.env.PORT || 8080;

// ─── Middleware Global ────────────────────────────────────────────────────────

// CORS: Izinkan frontend untuk mengakses API ini dari origin berbeda
app.use(cors({
  origin: '*', // Di production, ganti dengan URL frontend kamu
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// JSON Parser: Supaya Express bisa membaca body request dalam format JSON
app.use(express.json());

// ─── Routes ──────────────────────────────────────────────────────────────────

// Route utama untuk cek API masih hidup
app.get('/', (req, res) => {
  res.json({
    success: true,
    message: '🌸 Selamat datang di API Yoja Dekorasi!',
    version: '1.0.0',
    endpoints: {
      auth: '/api/auth (POST /login, POST /register)',
      barang: '/api/barang (GET, POST, PUT, DELETE)',
      jadwal: '/api/jadwal (GET, POST, PUT, DELETE)'
    }
  });
});

// Gabungkan semua route
app.use('/api/auth', require('./routes/auth'));
app.use('/api/barang', require('./routes/barang'));
app.use('/api/jadwal', require('./routes/jadwal'));

// ─── Handler 404 ─────────────────────────────────────────────────────────────
// Dijalankan jika tidak ada route yang cocok
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.url} tidak ditemukan.`
  });
});

// ─── Global Error Handler ─────────────────────────────────────────────────────
// Menangkap error yang tidak tertangani
app.use((err, req, res, next) => {
  console.error('Unhandled Error:', err);
  res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan pada server.'
  });
});

// ─── Jalankan Server ──────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
  console.log(`📋 Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app; // Export untuk testing
