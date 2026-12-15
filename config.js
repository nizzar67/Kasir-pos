// Identitas Toko (tampil di struk thermal & header)
const NAMA_TOKO = "d'Drinks.id";
const ALAMAT_TOKO = "Jl. Raya Sumberwudi-Karanggeneng Lamongan";

// Konfigurasi Supabase
const SUPABASE_URL = 'https://nncsyhzldqnnionptdtl.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_ti_C2K9utPMD7iCjsKXZig_u7KDCqrs';

const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// State Global
let daftarProduk = [];
let daftarAkun = [];
let daftarPromo = [];
let promoAktif = null;
let shiftAktif = null;
let keranjang = [];
let totalBelanja = 0;
let sedangProses = false;
let dataStrukAktif = null;
let userAktif = null;

// Helper Global
const $ = id => document.getElementById(id);
const rp = n => 'Rp ' + Number(n || 0).toLocaleString('id-ID');
const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const isAdmin = () => userAktif && userAktif.role === 'admin';
const namaUserAktif = () => (userAktif ? `${userAktif.nama_lengkap} (${userAktif.username})` : 'Sistem');

// Helper Zona Waktu WIB (Asia/Jakarta, UTC+7)
function getBagianWIB(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Jakarta',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  }).formatToParts(d);
  const map = {};
  parts.forEach(p => { map[p.type] = p.value; });
  return map;
}

function getTanggalWIB(dateInput = new Date()) {
  const p = getBagianWIB(dateInput);
  return `${p.year}-${p.month}-${p.day}`;
}

function getBulanWIB(dateInput = new Date()) {
  const p = getBagianWIB(dateInput);
  return `${p.year}-${p.month}`;
}

function formatWaktuWIB(dateInput = new Date()) {
  const d = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return d.toLocaleString('id-ID', {
    timeZone: 'Asia/Jakarta',
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  }) + ' WIB';
}

// Pencatat Log Audit Aktivitas Sensitif
async function catatAudit(aksi, detail) {
  try {
    await db.from('audit_log').insert([{
      aksi,
      detail,
      oleh: namaUserAktif()
    }]);
  } catch (e) {}
}

// Pencatat Riwayat Pergerakan Stok
async function catatStokLog(produkId, namaBarang, jenis, qtyUbah, stokSebelum, stokSesudah, keterangan) {
  try {
    await db.from('stok_log').insert([{
      produk_id: produkId,
      nama_barang: namaBarang,
      jenis,
      qty_ubah: qtyUbah,
      stok_sebelum: stokSebelum,
      stok_sesudah: stokSesudah,
      keterangan,
      oleh: namaUserAktif()
    }]);
  } catch (e) {}
}

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { el.hidden = true; }, 2800);
}
