// =============================================
// database.js - Setup & Inisialisasi Database SQLite
// =============================================
// Kita pakai SQLite supaya tidak perlu install database server terpisah.
// File database otomatis dibuat di folder backend/database.db

const Database = require('better-sqlite3');
const path = require('path');

// Buat/buka file database
const db = new Database(path.join(__dirname, 'database.db'));

// Aktifkan WAL mode untuk performa lebih baik
db.pragma('journal_mode = WAL');

// ─── Buat Tabel Users ───────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    nama       TEXT    NOT NULL,
    email      TEXT    NOT NULL UNIQUE,
    password   TEXT    NOT NULL,
    role       TEXT    NOT NULL DEFAULT 'staff',   -- 'admin' atau 'staff'
    created_at TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
  )
`);

// ─── Buat Tabel Barang_Dekorasi ──────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS barang_dekorasi (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    nama_barang TEXT    NOT NULL,
    kategori    TEXT    NOT NULL,   -- contoh: 'Backdrop', 'Bunga', 'Lampu', dll
    stok        INTEGER NOT NULL DEFAULT 0,
    satuan      TEXT    NOT NULL DEFAULT 'pcs',
    harga_sewa  REAL    NOT NULL DEFAULT 0,
    kondisi     TEXT    NOT NULL DEFAULT 'Baik',  -- 'Baik', 'Rusak Ringan', 'Rusak Berat'
    keterangan  TEXT,
    created_at  TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
    updated_at  TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
  )
`);

// ─── Buat Tabel Jadwal_Sewa ──────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS jadwal_sewa (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    nama_penyewa   TEXT    NOT NULL,
    no_hp          TEXT    NOT NULL,
    nama_acara     TEXT    NOT NULL,
    tanggal_mulai  TEXT    NOT NULL,   -- format: YYYY-MM-DD
    tanggal_selesai TEXT   NOT NULL,
    lokasi         TEXT    NOT NULL,
    status         TEXT    NOT NULL DEFAULT 'Pending',  -- 'Pending', 'Dikonfirmasi', 'Selesai', 'Dibatalkan'
    total_harga    REAL    NOT NULL DEFAULT 0,
    catatan        TEXT,
    created_at     TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
    updated_at     TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
  )
`);

console.log('✅ Database dan tabel berhasil diinisialisasi');

module.exports = db;
