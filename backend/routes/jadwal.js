// =============================================
// routes/jadwal.js - CRUD Jadwal Sewa
// =============================================

const express = require('express');
const router = express.Router();
const db = require('../database');
const verifyToken = require('../middleware/auth');

// Semua route di file ini butuh JWT token
router.use(verifyToken);

// ─── GET /api/jadwal ──────────────────────────────────────────────────────────
// Ambil semua jadwal (bisa filter status)
router.get('/', (req, res) => {
  try {
    const { status, search } = req.query;

    let query = 'SELECT * FROM jadwal_sewa WHERE 1=1';
    const params = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    if (search) {
      query += ' AND (nama_penyewa LIKE ? OR nama_acara LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY tanggal_mulai ASC';

    const jadwal = db.prepare(query).all(...params);

    res.json({
      success: true,
      total: jadwal.length,
      data: jadwal
    });
  } catch (error) {
    console.error('Error get jadwal:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil data jadwal.' });
  }
});

// ─── GET /api/jadwal/:id ──────────────────────────────────────────────────────
// Ambil satu jadwal berdasarkan ID
router.get('/:id', (req, res) => {
  try {
    const jadwal = db.prepare('SELECT * FROM jadwal_sewa WHERE id = ?').get(req.params.id);

    if (!jadwal) {
      return res.status(404).json({ success: false, message: 'Jadwal tidak ditemukan.' });
    }

    res.json({ success: true, data: jadwal });
  } catch (error) {
    console.error('Error get jadwal by id:', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil data jadwal.' });
  }
});

// ─── POST /api/jadwal ─────────────────────────────────────────────────────────
// Tambah jadwal baru
router.post('/', (req, res) => {
  try {
    const {
      nama_penyewa, no_hp, nama_acara,
      tanggal_mulai, tanggal_selesai,
      lokasi, status, total_harga, catatan
    } = req.body;

    // Validasi field wajib
    if (!nama_penyewa || !no_hp || !nama_acara || !tanggal_mulai || !tanggal_selesai || !lokasi) {
      return res.status(400).json({
        success: false,
        message: 'Nama penyewa, no HP, nama acara, tanggal, dan lokasi wajib diisi.'
      });
    }

    // Validasi tanggal: tanggal_mulai tidak boleh lebih besar dari tanggal_selesai
    if (new Date(tanggal_mulai) > new Date(tanggal_selesai)) {
      return res.status(400).json({
        success: false,
        message: 'Tanggal mulai tidak boleh lebih besar dari tanggal selesai.'
      });
    }

    const stmt = db.prepare(`
      INSERT INTO jadwal_sewa (nama_penyewa, no_hp, nama_acara, tanggal_mulai, tanggal_selesai, lokasi, status, total_harga, catatan)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const result = stmt.run(
      nama_penyewa, no_hp, nama_acara,
      tanggal_mulai, tanggal_selesai,
      lokasi,
      status || 'Pending',
      total_harga || 0,
      catatan || null
    );

    const newJadwal = db.prepare('SELECT * FROM jadwal_sewa WHERE id = ?').get(result.lastInsertRowid);

    res.status(201).json({
      success: true,
      message: 'Jadwal berhasil ditambahkan.',
      data: newJadwal
    });
  } catch (error) {
    console.error('Error tambah jadwal:', error);
    res.status(500).json({ success: false, message: 'Gagal menambahkan jadwal.' });
  }
});

// ─── PUT /api/jadwal/:id ──────────────────────────────────────────────────────
// Update jadwal
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const {
      nama_penyewa, no_hp, nama_acara,
      tanggal_mulai, tanggal_selesai,
      lokasi, status, total_harga, catatan
    } = req.body;

    const existing = db.prepare('SELECT id FROM jadwal_sewa WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Jadwal tidak ditemukan.' });
    }

    const stmt = db.prepare(`
      UPDATE jadwal_sewa
      SET nama_penyewa = ?, no_hp = ?, nama_acara = ?,
          tanggal_mulai = ?, tanggal_selesai = ?,
          lokasi = ?, status = ?, total_harga = ?, catatan = ?,
          updated_at = datetime('now','localtime')
      WHERE id = ?
    `);

    stmt.run(
      nama_penyewa, no_hp, nama_acara,
      tanggal_mulai, tanggal_selesai,
      lokasi, status, total_harga, catatan || null,
      id
    );

    const updatedJadwal = db.prepare('SELECT * FROM jadwal_sewa WHERE id = ?').get(id);

    res.json({
      success: true,
      message: 'Jadwal berhasil diperbarui.',
      data: updatedJadwal
    });
  } catch (error) {
    console.error('Error update jadwal:', error);
    res.status(500).json({ success: false, message: 'Gagal memperbarui jadwal.' });
  }
});

// ─── DELETE /api/jadwal/:id ───────────────────────────────────────────────────
// Hapus jadwal
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const existing = db.prepare('SELECT id FROM jadwal_sewa WHERE id = ?').get(id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Jadwal tidak ditemukan.' });
    }

    db.prepare('DELETE FROM jadwal_sewa WHERE id = ?').run(id);

    res.json({ success: true, message: 'Jadwal berhasil dihapus.' });
  } catch (error) {
    console.error('Error hapus jadwal:', error);
    res.status(500).json({ success: false, message: 'Gagal menghapus jadwal.' });
  }
});

module.exports = router;
