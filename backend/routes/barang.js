// =============================================
// routes/barang.js - CRUD Barang Dekorasi
// =============================================
// Semua route di file ini butuh JWT token (protected routes)

const express = require('express');
const router = express.Router();
const db = require('../database');
const verifyToken = require('../middleware/auth');

// Terapkan middleware verifyToken ke SEMUA route di file ini
router.use(verifyToken);

// ─── GET /api/barang ──────────────────────────────────────────────────────────
// Ambil semua data barang (bisa difilter & dicari)
router.get('/', (req, res) => {
  try {
    const { search, kategori } = req.query;

    let query = 'SELECT * FROM barang_dekorasi WHERE 1=1';
    const params = [];

    // Filter pencarian berdasarkan nama
    if (search) {
      query += ' AND nama_barang LIKE ?';
      params.push(`%${search}%`);
    }

    // Filter berdasarkan kategori
    if (kategori) {
      query += ' AND kategori = ?';
      params.push(kategori);
    }

    query += ' ORDER BY created_at DESC';

    const barang = db.prepare(query).all(...params);

    res.json({
      success: true,
      total: barang.length,
      data: barang
    });
  } catch (error) {
    console.error('Error get barang:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil data barang.' });
  }
});

// ─── GET /api/barang/:id ──────────────────────────────────────────────────────
// Ambil satu barang berdasarkan ID
router.get('/:id', (req, res) => {
  try {
    const barang = db.prepare('SELECT * FROM barang_dekorasi WHERE id = ?').get(req.params.id);

    if (!barang) {
      return res.status(404).json({ success: false, message: 'Barang tidak ditemukan.' });
    }

    res.json({ success: true, data: barang });
  } catch (error) {
    console.error('Error get barang by id:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil data barang.' });
  }
});

// ─── POST /api/barang ─────────────────────────────────────────────────────────
// Tambah barang baru
router.post('/', (req, res) => {
  try {
    const { nama_barang, kategori, stok, satuan, harga_sewa, kondisi, keterangan } = req.body;

    // Validasi field wajib
    if (!nama_barang || !kategori) {
      return res.status(400).json({
        success: false,
        message: 'Nama barang dan kategori wajib diisi.'
      });
    }

    const stmt = db.prepare(`
      INSERT INTO barang_dekorasi (nama_barang, kategori, stok, satuan, harga_sewa, kondisi, keterangan)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      nama_barang,
      kategori,
      stok || 0,
      satuan || 'pcs',
      harga_sewa || 0,
      kondisi || 'Baik',
      keterangan || null
    );

    // Ambil data yang baru disimpan
    const newBarang = db.prepare('SELECT * FROM barang_dekorasi WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      message: 'Barang berhasil ditambahkan.',
      data: newBarang
    });
  } catch (error) {
    console.error('Error tambah barang:', error);
    res.status(500).json({ success: false, message: 'Gagal menambahkan barang.' });
  }
});

// ─── PUT /api/barang/:id ──────────────────────────────────────────────────────
// Update data barang
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { nama_barang, kategori, stok, satuan, harga_sewa, kondisi, keterangan } = req.body;

    // Cek apakah barang ada
    const existing = db.prepare('SELECT id FROM barang_dekorasi WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Barang tidak ditemukan.' });
    }

    const stmt = db.prepare(`
      UPDATE barang_dekorasi
      SET nama_barang = ?, kategori = ?, stok = ?, satuan = ?,
          harga_sewa = ?, kondisi = ?, keterangan = ?,
          updated_at = datetime('now','localtime')
      WHERE id = ?
    `);

    stmt.run(nama_barang, kategori, stok, satuan, harga_sewa, kondisi, keterangan || null, id);

    const updatedBarang = db.prepare('SELECT * FROM barang_dekorasi WHERE id = ?').get(id);

    res.json({
      success: true,
      message: 'Barang berhasil diperbarui.',
      data: updatedBarang
    });
  } catch (error) {
    console.error('Error update barang:', error);
    res.status(500).json({ success: false, message: 'Gagal memperbarui barang.' });
  }
});

// ─── DELETE /api/barang/:id ───────────────────────────────────────────────────
// Hapus barang
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    // Cek apakah barang ada
    const existing = db.prepare('SELECT id FROM barang_dekorasi WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Barang tidak ditemukan.' });
    }

    db.prepare('DELETE FROM barang_dekorasi WHERE id = ?').run(id);

    res.json({
      success: true,
      message: 'Barang berhasil dihapus.'
    });
  } catch (error) {
    console.error('Error hapus barang:', error);
    res.status(500).json({ success: false, message: 'Gagal menghapus barang.' });
  }
});

module.exports = router;
