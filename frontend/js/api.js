// =============================================
// api.js - Konfigurasi & Helper untuk Fetch API
// =============================================
// Satu tempat untuk mengatur BASE_URL backend.
// Kalau backend dipindah, cukup ganti di sini saja.

// GANTI URL INI saat deploy ke Render:
// const BASE_URL = 'https://nama-app-kamu.onrender.com/api';
const BASE_URL = 'http://localhost:3000/api';

/**
 * Helper function untuk fetch dengan JWT token.
 * Ini menggabungkan base URL, headers Authorization, dan JSON parsing.
 *
 * @param {string} endpoint   - Contoh: '/barang' atau '/jadwal/5'
 * @param {string} method     - 'GET', 'POST', 'PUT', 'DELETE'
 * @param {object} body       - Data yang dikirim (untuk POST/PUT)
 * @returns {Promise<object>} - Response JSON dari server
 */
async function apiFetch(endpoint, method = 'GET', body = null) {
  const token = localStorage.getItem('token'); // Ambil token dari localStorage

  const options = {
    method,
    headers: {
      'Content-Type': 'application/json',
    }
  };

  // Tambahkan Authorization header kalau ada token
  if (token) {
    options.headers['Authorization'] = `Bearer ${token}`;
  }

  // Tambahkan body untuk POST dan PUT
  if (body) {
    options.body = JSON.stringify(body);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, options);
  const data = await response.json();

  // Jika server mengembalikan 401 (token expired/invalid), paksa logout
  if (response.status === 401) {
    localStorage.clear();
    window.location.href = 'login.html';
    return;
  }

  return data;
}
