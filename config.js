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

function toast(msg) {
  const el = $('toast');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toast.t);
  toast.t = setTimeout(() => { el.hidden = true; }, 2800);
}
