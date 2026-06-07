// =============================================
// routes/auth.js - Route Login & Register
// =============================================

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database');

// ─── POST /api/auth/register ─────────────────────────────────────────────────
// Endpoint untuk mendaftarkan user baru
router.post('/register', (req, res) => {
  try {
    const { nama, email, password, role } = req.body;

    // Validasi: semua field wajib diisi
    if (!nama || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Nama, email, dan password wajib diisi.'
      });
    }

    // Cek apakah email sudah terdaftar
    const existingUser = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'Email sudah terdaftar. Gunakan email lain.'
      });
    }

    // Hash password sebelum disimpan (JANGAN simpan password plain text!)
    // angka 10 = "salt rounds" - makin besar makin aman tapi makin lambat
    const hashedPassword = bcrypt.hashSync(password, 10);

    // Simpan user baru ke database
    const stmt = db.prepare(
      'INSERT INTO users (nama, email, password, role) VALUES (?, ?, ?, ?)'
    );
    const result = stmt.run(nama, email, hashedPassword, role || 'staff');

    res.status(201).json({
      success: true,
      message: 'Registrasi berhasil!',
      data: { id: result.lastInsertRowid, nama, email, role: role || 'staff' }
    });
  } catch (error) {
    console.error('Error register:', error);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
});

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
// Endpoint untuk login dan mendapatkan JWT token
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;

    // Validasi input
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi.'
      });
    }

    // Cari user berdasarkan email
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.'
      });
    }

    // Bandingkan password yang diketik dengan hash di database
    const isPasswordValid = bcrypt.compareSync(password, user.password);

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.'
      });
    }

    // Buat JWT token yang berisi informasi user
    // Token ini akan expire dalam 24 jam
    const token = jwt.sign(
      { id: user.id, nama: user.nama, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );

    res.json({
      success: true,
      message: 'Login berhasil!',
      data: {
        token,
        user: { id: user.id, nama: user.nama, email: user.email, role: user.role }
      }
    });
  } catch (error) {
    console.error('Error login:', error);
    res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
});

// ─── GET /api/auth/profile ────────────────────────────────────────────────────
// Endpoint untuk cek profil user yang sedang login (butuh token)
const verifyToken = require('../middleware/auth');
router.get('/profile', verifyToken, (req, res) => {
  const user = db.prepare('SELECT id, nama, email, role, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
  }
  res.json({ success: true, data: user });
});

module.exports = router;
