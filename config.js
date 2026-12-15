const NAMA_TOKO = 'TOKO KASIR POS';
const ALAMAT_TOKO = 'Jl. Raya Utama No. 1';

const SUPABASE_URL = 'https://nncsyhzldqnnionptdtl.supabase.co';
const SUPABASE_KEY = 'sb_publishable_ti_C2K9utPMD7iCjsKXZig_u7KDCqrs';
const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// State Global
let userAktif = null;
let daftarProduk = [];
let daftarAkun = [];
let keranjang = [];
let totalBelanja = 0;
let sedangProses = false;
let dataStrukAktif = null;

// Helper DOM & Format
const $ = id => document.getElementById(id);
const rp = n => 'Rp ' + Number(n).toLocaleString('id-ID');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
}[c]));
const isAdmin = () => userAktif && userAktif.role === 'admin';

let toastTimer;
function toast(pesan) {
  const t = $('toast');
  t.textContent = pesan;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.hidden = true, 3000);
}