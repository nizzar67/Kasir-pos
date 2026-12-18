let daftarStokLog = [];
let filterKategoriProduk = 'semua';

function normalisasiKategori(val) {
  const k = String(val || 'minuman').trim().toLowerCase();
  return k === 'makanan' ? 'makanan' : 'minuman';
}

// --- DATA REFERENSI RESTOCK (HPP d'Drinks & OKTOBER 2026 — TANPA HARGA OTOMATIS) ---
const REF_HPP_MENU = {"TEH": [{"nama": "ORIGINAL TEH", "bahan": ["Teh", "Gula", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Listrik, Gas", "Tenaga"]}, {"nama": "TEH RASA", "bahan": ["Teh", "Gula", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Serbuk Rasa", "Listrik, gas", "Tenaga"]}, {"nama": "MILK TEH", "bahan": ["Teh", "Gula", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "SKM", "Listrik, gas", "Tenaga"]}, {"nama": "BENG BENG TEA", "bahan": ["Teh", "Gula", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Beng-beng", "Listrik, gas", "Tenaga"]}, {"nama": "CAPPUCINO TEA", "bahan": ["Teh", "Gula", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Caphucino", "Listrik, gas", "Tenaga"]}, {"nama": "YAKULT TEA", "bahan": ["Teh", "Gula", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Yakult", "Listrik, gas", "Tenaga"]}, {"nama": "MILO TEA", "bahan": ["Teh", "Gula", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Milo", "Listrik, gas", "Tenaga"]}, {"nama": "JELLY TEA", "bahan": ["Teh", "Gula", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Jelly", "Listrik, gas", "Tenaga"]}], "CREAMY": [{"nama": "GREENTEA LATTE", "bahan": ["Serbuk Greentea", "Krimer", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "SKM", "Listrik, Gas", "Tenaga"]}, {"nama": "RED VELVET", "bahan": ["Serbuk Red Velvet", "Krimer", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "SKM", "Listrik, Gas", "Tenaga"]}, {"nama": "TARO CREAMY LATTE", "bahan": ["Serbuk Taro", "Krimer", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "SKM", "Listrik, Gas", "Tenaga"]}], "SEGER": [{"nama": "MELON SELASIH", "bahan": ["Marjan Melon", "Gula", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Selasih + Jeruk Nipis", "Listrik, Gas", "Tenaga"]}, {"nama": "MELON YAKULT", "bahan": ["Marjan Melon", "Gula", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Yakult", "Listrik, Gas", "Tenaga"]}, {"nama": "ES JERUK PERAS", "bahan": ["Jeruk peras", "Gula", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Listrik, Gas", "Tenaga"]}], "MILKY": [{"nama": "MILK / CHOCO MILK", "bahan": ["Krimer", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "SKM", "Listrik, Gas", "Tenaga"]}, {"nama": "JELLY MILK/ CHOCO", "bahan": ["Krimer", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "SKM", "Jelly", "Listrik, Gas", "Tenaga"]}, {"nama": "OREO MILK/CHOCO", "bahan": ["Krimer", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "SKM", "Oreo", "Listrik, Gas", "Tenaga"]}, {"nama": "OREO JELLY MILK/ CHOCO", "bahan": ["Krimer", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "SKM", "Jelly", "Oreo", "Listrik, Gas", "Tenaga"]}], "JELLY": [{"nama": "MILO JELLY", "bahan": ["Gula", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "SKM", "Milo", "Jelly", "Listrik, Gas", "Tenaga"]}, {"nama": "MILO TANPA JELLY", "bahan": ["Gula", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "SKM", "Milo", "Listrik, Gas", "Tenaga"]}, {"nama": "MANGGA JELLY", "bahan": ["Krimer", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "SKM", "Serbuk Mangga", "Jelly", "Listrik, Gas", "Tenaga"]}, {"nama": "MANGGA TANPA JELLY", "bahan": ["Krimer", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "SKM", "Serbuk Mangga", "Listrik, Gas", "Tenaga"]}, {"nama": "STROBERI JELLY", "bahan": ["Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "SKM", "Serbuk stroberi", "Jelly", "Cimory", "Listrik, Gas", "Tenaga"]}, {"nama": "STROBERI TANPA JELLY", "bahan": ["Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "SKM", "Serbuk stroberi", "Cimory", "Listrik, Gas", "Tenaga"]}], "SASHET": [{"nama": "ES COKLAT", "bahan": ["Champion", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "SKM", "Listrik, Gas", "Tenaga"]}, {"nama": "BENG BENG", "bahan": ["Beng beng", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Gula", "Listrik, Gas", "Tenaga"]}, {"nama": "CHOCOLATOS", "bahan": ["Chocolatos", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Gula", "Listrik, Gas", "Tenaga"]}, {"nama": "HILO", "bahan": ["Hilo", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Gula", "Listrik, Gas", "Tenaga"]}, {"nama": "Good Day Capucino", "bahan": ["Good Day Capucino", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Gula", "Listrik, Gas", "Tenaga"]}, {"nama": "GOOD DAY", "bahan": ["Good Day Moca", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Gula", "Listrik, Gas", "Tenaga"]}, {"nama": "GOOD DAY FREZZ", "bahan": ["Good Day Moca", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Gula", "Listrik, Gas", "Tenaga"]}, {"nama": "BONTEH MACHA", "bahan": ["Bonteh Macha", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Gula", "Listrik, Gas", "Tenaga"]}, {"nama": "BONTEH TEH TARIK", "bahan": ["Bonteh teh tarik", "Air", "Gelas Cup", "Sedotan", "Plastik Pres", "Kresek", "Es Batu", "Gula", "Listrik, Gas", "Tenaga"]}]};
const REF_OKTOBER_2026 = {"periode": "Oktober 2026", "saldo_awal": 1570500, "total_pengeluaran": 5175000, "total_pemasukan": 5640500, "laba_bersih": 465500, "saldo_akhir": 2036000, "item_pengeluaran": {"MAKANAN": ["beng beng drink", "cha cha", "chocolatos", "goodtime", "jajan", "jajan 1000an", "jajan 2000", "jajan 2000an", "jajan ohayo", "kentang", "mayo", "Mie gelas", "Naget", "Naget 1kg", "nextar", "Oreo", "Pentol", "pocky", "saos", "sarimi", "sosis", "tusuk gigi", "yupi"], "MINUMAN": ["Air", "beng beng", "champion", "chocolatos", "cup 16 oz", "Cup 22 oz", "Es batu", "galon", "Gelas 10 oz", "gelas 16 oz", "gelas 22 oz", "good day freez", "Gooday capucino", "Gula", "kresek", "macha", "marjan", "Milo", "Nutrisari", "oreo", "plastik", "plastik 1 kg", "plastik cetik", "Plastik pres", "sedotan", "Sedotan kecil", "Skm", "SKM Coklat", "skm putih", "Teh", "teh tarik"], "LAIN-LAIN": ["Gaji mbk dinda", "kresek", "LPG", "Pengamen", "termos"], "TITIPAN": []}};

const BAHAN_LABA_KEY = 'kasir_pos_bahan_laba_v1';
let daftarBahanLaba = [];

try {
  daftarBahanLaba = JSON.parse(localStorage.getItem(BAHAN_LABA_KEY) || '[]');
} catch (e) {
  daftarBahanLaba = [];
}

function simpanStateBahanLaba() {
  localStorage.setItem(BAHAN_LABA_KEY, JSON.stringify(daftarBahanLaba));
}

// Kompres foto di browser menjadi maks 450px (WebP ~35-50KB) sebelum upload
function kompresGambar(file, maxSize = 450, kualitas = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        let w = img.width;
        let h = img.height;
        if (w > maxSize || h > maxSize) {
          if (w > h) {
            h = Math.round((h * maxSize) / w);
            w = maxSize;
          } else {
            w = Math.round((w * maxSize) / h);
            h = maxSize;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        canvas.toBlob(
          blob => (blob ? resolve(blob) : reject(new Error('Gagal memproses gambar'))),
          'image/webp',
          kualitas
        );
      };
      img.onerror = () => reject(new Error('File bukan gambar yang valid'));
      img.src = e.target.result;
    };
    reader.onerror = () => reject(new Error('Gagal membaca file gambar'));
    reader.readAsDataURL(file);
  });
}

async function uploadFotoProduk(file) {
  const blobTerkompresi = await kompresGambar(file);
  const namaFile = `brg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}.webp`;

  const { error } = await db.storage
    .from('produk-foto')
    .upload(namaFile, blobTerkompresi, {
      contentType: 'image/webp',
      upsert: true
    });

  if (error) throw error;

  const { data } = db.storage.from('produk-foto').getPublicUrl(namaFile);
  return data.publicUrl;
}

async function loadProduk() {
  const { data, error } = await db.from('produk').select('*').order('nama_barang');
  if (error) {
    $('list-produk').innerHTML = `<div class="empty">Gagal memuat produk: ${esc(error.message)}</div>`;
    return;
  }
  daftarProduk = data || [];
  renderProduk();
  cekPeringatanStokMenipis();
  if ($('modal-kelola').open) renderTabelKelola();
  if ($('modal-restock') && $('modal-restock').open) renderModalRestock();
}

function cekPeringatanStokMenipis() {
  const banner = $('banner-stok-menipis');
  if (!banner) return;

  const menipis = daftarProduk.filter(p => Number(p.stok) <= Number(p.stok_min ?? 5));
  if (!menipis.length) {
    banner.hidden = true;
    return;
  }

  banner.hidden = false;
  const contoh = menipis.slice(0, 3).map(p => `${p.nama_barang} (sisa ${p.stok})`).join(', ');
  const sisaLain = menipis.length > 3 ? ` +${menipis.length - 3} lainnya` : '';
  $('lsb-detail').textContent = `${menipis.length} produk menipis: ${contoh}${sisaLain}`;
}

function renderProduk() {
  const q = $('cari').value.trim().toLowerCase();
  const list = daftarProduk.filter(p => {
    const kat = normalisasiKategori(p.kategori);
    if (filterKategoriProduk !== 'semua' && kat !== filterKategoriProduk) return false;
    if (!q) return true;
    return p.nama_barang.toLowerCase().includes(q) || p.kode_barang.toLowerCase().includes(q);
  });

  $('list-produk').innerHTML = list.length ? list.map(p => {
    const habis = p.stok <= 0;
    const minBatas = Number(p.stok_min ?? 5);
    const kat = normalisasiKategori(p.kategori);
    const chip = habis
      ? '<span class="chip out">Habis</span>'
      : p.stok <= minBatas
        ? `<span class="chip low">Sisa ${p.stok}</span>`
        : `<span class="chip">Stok ${p.stok}</span>`;

    const imgTag = p.foto_url
      ? `<img class="item-img" src="${esc(p.foto_url)}" alt="${esc(p.nama_barang)}" loading="lazy">`
      : '';

    return `<button class="item" data-id="${p.id}" ${habis ? 'disabled' : ''}>
      ${imgTag}
      <span class="kode">${esc(p.kode_barang)}</span>
      <span class="nama">${esc(p.nama_barang)}</span>
      <span class="kat-badge">${kat}</span>
      <span class="harga">${rp(p.harga_jual)}</span>${chip}
    </button>`;
  }).join('') : '<div class="empty">Produk tidak ditemukan</div>';
}

function renderTabelKelola() {
  const tbody = $('tabel-kelola');
  if (!daftarProduk.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:16px">Belum ada data barang.</td></tr>';
    return;
  }
  tbody.innerHTML = daftarProduk.map(p => {
    const thumb = p.foto_url
      ? `<img class="tbl-thumb" src="${esc(p.foto_url)}" alt="">`
      : '';
    return `
      <tr>
        <td><strong>${esc(p.kode_barang)}</strong></td>
        <td>${thumb}${esc(p.nama_barang)}</td>
        <td>${rp(p.harga_modal)}</td>
        <td><strong>${rp(p.harga_jual)}</strong></td>
        <td>${p.stok} <small style="color:var(--muted)">(min ${p.stok_min ?? 5})</small></td>
        <td>
          <div class="act-btns">
            <button type="button" class="btn-edit" data-aksi="edit" data-id="${p.id}">Edit</button>
            <button type="button" class="btn-del" data-aksi="hapus" data-id="${p.id}">Hapus</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function resetFormProduk() {
  $('f-id').value = '';
  $('f-foto-lama').value = '';
  $('form-produk').reset();
  $('f-modal').value = 0;
  $('f-stok-min').value = 5;
  if ($('f-kat-minuman')) $('f-kat-minuman').checked = true;
  if ($('f-kat-makanan')) $('f-kat-makanan').checked = false;
  $('f-preview').src = '';
  $('f-preview').hidden = true;
  $('btn-hapus-foto').hidden = true;
  $('form-judul').textContent = 'Tambah Produk Baru';
  $('btn-simpan-produk').textContent = 'Simpan Produk';
  $('btn-batal-edit').hidden = true;
}

function isiFormEdit(id) {
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');
  const p = daftarProduk.find(x => x.id === id);
  if (!p) return;
  $('f-id').value = p.id;
  $('f-kode').value = p.kode_barang;
  $('f-nama').value = p.nama_barang;
  $('f-modal').value = p.harga_modal;
  $('f-jual').value = p.harga_jual;
  $('f-stok').value = p.stok;
  $('f-stok-min').value = p.stok_min ?? 5;
  const katEdit = normalisasiKategori(p.kategori);
  if ($('f-kat-minuman')) $('f-kat-minuman').checked = katEdit === 'minuman';
  if ($('f-kat-makanan')) $('f-kat-makanan').checked = katEdit === 'makanan';
  $('f-foto').value = '';
  $('f-foto-lama').value = p.foto_url || '';

  if (p.foto_url) {
    $('f-preview').src = p.foto_url;
    $('f-preview').hidden = false;
    $('btn-hapus-foto').hidden = false;
  } else {
    $('f-preview').src = '';
    $('f-preview').hidden = true;
    $('btn-hapus-foto').hidden = true;
  }

  $('form-judul').textContent = 'Edit Produk: ' + p.nama_barang;
  $('btn-simpan-produk').textContent = 'Update Produk';
  $('btn-batal-edit').hidden = false;
  $('modal-kelola').scrollTo({ top: 0, behavior: 'smooth' });
}

async function simpanProduk(e) {
  e.preventDefault();
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');

  const id = $('f-id').value;
  const kode_barang = $('f-kode').value.trim().toUpperCase();
  const nama_barang = $('f-nama').value.trim();
  const harga_modal = Number($('f-modal').value) || 0;
  const harga_jual = Number($('f-jual').value) || 0;
  const stok = Number($('f-stok').value) || 0;
  const stok_min = Number($('f-stok-min').value) || 0;
  const fileFoto = $('f-foto').files[0];

  if (!kode_barang || !nama_barang) return toast('Kode dan nama barang wajib diisi');
  if (harga_jual < 0 || stok < 0) return toast('Harga dan stok tidak boleh minus');

  const produkLama = id ? daftarProduk.find(x => String(x.id) === String(id)) : null;

  const btn = $('btn-simpan-produk');
  btn.disabled = true;
  btn.textContent = fileFoto ? 'Mengunggah foto…' : 'Menyimpan…';

  try {
    let foto_url = $('f-foto-lama').value || null;
    if (fileFoto) {
      foto_url = await uploadFotoProduk(fileFoto);
    }

    const kategori = ($('f-kat-makanan') && $('f-kat-makanan').checked) ? 'makanan' : 'minuman';
    const payload = { kode_barang, nama_barang, kategori, harga_modal, harga_jual, stok, stok_min, foto_url };
    const { data: savedRow, error } = id
      ? await db.from('produk').update(payload).eq('id', id).select().single()
      : await db.from('produk').insert([payload]).select().single();

    if (error) {
      if (error.code === '23505') toast('Kode barang sudah dipakai produk lain!');
      else toast('Gagal menyimpan produk: ' + error.message);
      return;
    }

    if (produkLama) {
      if (Number(produkLama.harga_jual) !== harga_jual || Number(produkLama.harga_modal) !== harga_modal) {
        await catatAudit(
          'UBAH_HARGA',
          `${nama_barang} (${kode_barang}): Modal ${rp(produkLama.harga_modal)} -> ${rp(harga_modal)}, Jual ${rp(produkLama.harga_jual)} -> ${rp(harga_jual)}`
        );
      }
      if (Number(produkLama.stok) !== stok) {
        const diff = stok - Number(produkLama.stok);
        await catatStokLog(
          produkLama.id,
          nama_barang,
          'koreksi',
          diff,
          Number(produkLama.stok),
          stok,
          `Edit stok manual via Kelola Produk [HARGA:${harga_modal}]`
        );
      }
    } else if (savedRow && stok > 0) {
      await catatStokLog(savedRow.id, nama_barang, 'restock', stok, 0, stok, `Stok awal produk baru [HARGA:${harga_modal}]`);
    }

    toast(id ? 'Produk berhasil diperbarui' : 'Produk baru berhasil ditambahkan');
    resetFormProduk();
    await loadProduk();
  } catch (err) {
    toast('Gagal upload foto: ' + err.message);
  } finally {
    btn.disabled = false;
    btn.textContent = $('f-id').value ? 'Update Produk' : 'Simpan Produk';
  }
}

async function hapusProduk(id) {
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');
  const p = daftarProduk.find(x => x.id === id);
  if (!p || !confirm(`Hapus produk "${p.nama_barang}" secara permanen?`)) return;

  const { error } = await db.from('produk').delete().eq('id', id);
  if (error) {
    if (error.code === '23503') {
      return toast('Produk sudah pernah terjual (ada di riwayat). Ubah stok menjadi 0 saja.');
    }
    return toast('Gagal menghapus: ' + error.message);
  }
  await catatAudit('HAPUS_PRODUK', `Menghapus produk ${p.nama_barang} (${p.kode_barang})`);
  toast('Produk dihapus');
  if ($('f-id').value == id) resetFormProduk();
  await loadProduk();
}

// --- HELPER PARSE HARGA DARI LOG STOK ---
function ekstrakInfoHargaStok(logItem) {
  const ketAsli = String(logItem.keterangan || '');
  const match = ketAsli.match(/\[HARGA:(\d+)\]/);
  const ketBersih = ketAsli.replace(/\s*\[HARGA:\d+\]/g, '').trim() || '-';
  const qtyAbs = Math.abs(Number(logItem.qty_ubah) || 0);

  let hargaSatuan = 0;
  if (match) {
    hargaSatuan = Number(match[1]) || 0;
  } else {
    const p = daftarProduk.find(x => Number(x.id) === Number(logItem.produk_id) || x.nama_barang === logItem.nama_barang);
    if (p) {
      hargaSatuan = logItem.jenis === 'penjualan' ? (Number(p.harga_jual) || 0) : (Number(p.harga_modal) || 0);
    }
  }
  return {
    ketBersih,
    hargaSatuan,
    totalHarga: hargaSatuan * qtyAbs
  };
}

// --- NAVIGASI TAB DI MODAL RESTOCK, REKAP STOK & LABA ---
function pilihTabStokModal(tabName) {
  const tabs = ['input', 'rekap', 'laba', 'ref-hpp', 'ref-oktober'];
  tabs.forEach(t => {
    const el = $('tab-stok-' + t);
    if (el) el.hidden = t !== tabName;
  });
  document.querySelectorAll('#stok-subtabs .sub-tab').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.stokTab === tabName);
  });

  if (tabName === 'input') $('judul-modal-stok').textContent = 'Restock & Riwayat Stok';
  if (tabName === 'rekap') {
    $('judul-modal-stok').textContent = 'Rekap Stok Masuk/Keluar & Harga';
    renderRekapStokHarga();
  }
  if (tabName === 'laba') {
    $('judul-modal-stok').textContent = 'Hitung Laba Kotor & Laba Bersih';
    sinkronOmzetUntukLaba();
    renderDaftarBahanLaba();
  }
  if (tabName === 'ref-hpp') {
    $('judul-modal-stok').textContent = 'Referensi Menu & HPP (6 Kategori)';
    renderReferensiHpp();
  }
  if (tabName === 'ref-oktober') {
    $('judul-modal-stok').textContent = 'Referensi Arus Kas & Pengeluaran Oktober 2026';
    renderReferensiOktober();
  }
}

async function bukaModalRestock(pilihProdukId = null, tabAwal = 'input') {
  const admin = isAdmin();
  if ($('btn-hapus-semua-stoklog')) $('btn-hapus-semua-stoklog').hidden = !admin;
  if ($('th-aksi-stoklog')) $('th-aksi-stoklog').hidden = !admin;

  renderModalRestock(pilihProdukId);
  $('modal-restock').showModal();
  await loadStokLog();
  pilihTabStokModal(tabAwal);
}

function isiHargaDefaultRestock() {
  const admin = isAdmin();
  const inpHarga = $('rs-harga');
  const wrapModal = $('wrap-rs-update-modal');
  const infoAdmin = $('info-harga-admin');
  if (inpHarga) {
    inpHarga.value = '';
    inpHarga.disabled = !admin;
    inpHarga.placeholder = admin ? 'Input harga satuan manual' : 'Khusus Admin';
  }
  if (wrapModal) wrapModal.hidden = !admin;
  if (infoAdmin) {
    infoAdmin.textContent = admin
      ? 'Mode Admin aktif: masukkan harga satuan secara manual (tidak diisi otomatis).'
      : 'Input harga satuan dikunci — hanya Admin yang dapat mengisi harga.';
  }
  hitungTotalHargaInputRestock();
}

function hitungTotalHargaInputRestock() {
  const qty = Number($('rs-qty').value) || 0;
  const harga = Number($('rs-harga').value) || 0;
  if ($('rs-total-harga')) {
    $('rs-total-harga').value = rp(qty * harga);
  }
}

function renderModalRestock(pilihProdukId = null) {
  $('rs-produk').innerHTML = daftarProduk.map(p =>
    `<option value="${p.id}">${esc(p.nama_barang)} (Stok: ${p.stok} | Modal: ${rp(p.harga_modal)})</option>`
  ).join('');
  if (pilihProdukId) $('rs-produk').value = pilihProdukId;
  isiHargaDefaultRestock();

  if ($('rekap-stok-filter-produk')) {
    const valSebelum = $('rekap-stok-filter-produk').value;
    $('rekap-stok-filter-produk').innerHTML =
      '<option value="semua">Semua Produk</option>' +
      daftarProduk.map(p => `<option value="${p.id}">${esc(p.nama_barang)}</option>`).join('');
    if (valSebelum) $('rekap-stok-filter-produk').value = valSebelum;
  }

  const perluBeli = daftarProduk.filter(p => Number(p.stok) <= Number(p.stok_min ?? 5));
  const tbodyBelanja = $('tabel-belanja');
  if (!perluBeli.length) {
    tbodyBelanja.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:12px">Semua stok barang aman di atas batas minimum.</td></tr>';
  } else {
    tbodyBelanja.innerHTML = perluBeli.map(p => `
      <tr>
        <td><strong>${esc(p.kode_barang)}</strong></td>
        <td><strong>${esc(p.nama_barang)}</strong></td>
        <td><span class="chip ${p.stok <= 0 ? 'out' : 'low'}">${p.stok}</span></td>
        <td>${p.stok_min ?? 5}</td>
        <td><button type="button" class="btn-edit" data-pilih-restock="${p.id}">+ Restock</button></td>
      </tr>
    `).join('');
  }
}

async function simpanRestock(e) {
  e.preventDefault();
  const produkId = Number($('rs-produk').value);
  const jenis = $('rs-jenis').value;
  const qty = Number($('rs-qty').value) || 0;
  const hargaSatuan = isAdmin() ? (Number($('rs-harga').value) || 0) : 0;
  const ket = $('rs-ket').value.trim();
  const updateModal = $('rs-update-modal') && $('rs-update-modal').checked;

  const p = daftarProduk.find(x => Number(x.id) === produkId);
  if (!p || qty <= 0) return alert('Pilih produk dan jumlah yang valid');

  const stokSebelum = Number(p.stok) || 0;
  const delta = jenis === 'restock' ? qty : -qty;
  const stokSesudah = Math.max(0, stokSebelum + delta);

  const btn = $('btn-simpan-restock');
  btn.disabled = true;
  btn.textContent = 'Menyimpan…';

  const updatePayload = { stok: stokSesudah };
  if (updateModal && hargaSatuan >= 0) {
    updatePayload.harga_modal = hargaSatuan;
  }

  const { error } = await db.from('produk').update(updatePayload).eq('id', p.id);
  btn.disabled = false;
  btn.textContent = 'Simpan Pergerakan Stok & Harga';

  if (error) return alert('Gagal memperbarui stok: ' + error.message);

  const ketDenganHarga = `${ket} [HARGA:${hargaSatuan}]`;
  await catatStokLog(p.id, p.nama_barang, jenis, delta, stokSebelum, stokSesudah, ketDenganHarga);

  toast(`Stok ${p.nama_barang} diperbarui (${stokSebelum} -> ${stokSesudah}) • Total ${rp(qty * hargaSatuan)}`);
  $('form-restock').reset();
  await loadProduk();
  await loadStokLog();
}

async function loadStokLog() {
  const admin = isAdmin();
  const tbody = $('tabel-stok-log');
  const { data, error } = await db
    .from('stok_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(300);

  daftarStokLog = data || [];

  if (error || !daftarStokLog.length) {
    tbody.innerHTML = `<tr><td colspan="${admin ? 8 : 7}" style="text-align:center;color:var(--muted);padding:14px">Belum ada catatan pergerakan stok.</td></tr>`;
    return;
  }

  tbody.innerHTML = daftarStokLog.map(l => {
    const plus = l.qty_ubah > 0;
    const warna = plus ? '#137333' : 'var(--danger)';
    const infoHarga = ekstrakInfoHargaStok(l);
    return `
      <tr>
        <td style="white-space:nowrap;font-size:12px">${formatWaktuWIB(l.created_at)}</td>
        <td><strong>${esc(l.nama_barang)}</strong></td>
        <td><span class="pay-tag">${esc(l.jenis.toUpperCase())}</span></td>
        <td style="font-weight:800;color:${warna}">${plus ? '+' : ''}${l.qty_ubah}</td>
        <td>
          <strong>${rp(infoHarga.totalHarga)}</strong><br>
          <small style="color:var(--muted)">@${rp(infoHarga.hargaSatuan)}/item</small>
        </td>
        <td>${l.stok_sebelum} &rarr; <strong>${l.stok_sesudah}</strong></td>
        <td>${esc(infoHarga.ketBersih)}<br><small style="color:var(--muted)">Oleh: ${esc(l.oleh)}</small></td>
        ${admin ? `<td><button type="button" class="btn-del" data-hapus-stoklog-id="${esc(l.id)}">Hapus</button></td>` : ''}
      </tr>
    `;
  }).join('');
}

async function hapusSatuStokLog(id) {
  if (!isAdmin()) return alert('Akses ditolak: Khusus Admin');
  const item = daftarStokLog.find(x => String(x.id) === String(id));
  if (!item) return;
  if (!confirm(`Hapus catatan riwayat stok "${item.nama_barang}" ini?`)) return;

  const { error } = await db.from('stok_log').delete().eq('id', item.id);
  if (error) return alert('Gagal menghapus catatan stok: ' + error.message);

  await loadStokLog();
  renderRekapStokHarga();
  alert('Catatan riwayat stok berhasil dihapus.');
}

async function hapusSemuaStokLog() {
  if (!isAdmin()) return alert('Akses ditolak: Khusus Admin');
  if (!daftarStokLog.length) return alert('Riwayat pergerakan stok sudah kosong.');
  if (!confirm('Hapus SEMUA riwayat pergerakan stok secara permanen? (Jumlah stok produk saat ini tidak akan berubah)')) return;

  const btn = $('btn-hapus-semua-stoklog');
  btn.disabled = true;
  btn.textContent = 'Menghapus…';

  try {
    const ids = daftarStokLog.map(x => x.id);
    const { error } = await db.from('stok_log').delete().in('id', ids);
    if (error) throw error;

    await loadStokLog();
    renderRekapStokHarga();
    alert('Semua riwayat pergerakan stok berhasil dihapus.');
  } catch (e) {
    alert('Gagal menghapus semua riwayat stok: ' + e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Hapus Semua Riwayat';
  }
}

// --- TAB 2: HITUNG STOK BARANG MASUK & KELUAR BESERTA HARGANYA ---
function renderRekapStokHarga() {
  const filterProd = $('rekap-stok-filter-produk') ? $('rekap-stok-filter-produk').value : 'semua';
  const filterTgl = $('rekap-stok-tgl') ? $('rekap-stok-tgl').value : '';

  const logTerfilter = daftarStokLog.filter(l => {
    if (filterProd !== 'semua' && String(l.produk_id) !== String(filterProd)) return false;
    if (filterTgl && getTanggalWIB(l.created_at) !== filterTgl) return false;
    return true;
  });

  let totalMasukQty = 0;
  let totalMasukRp = 0;
  let totalKeluarQty = 0;
  let totalKeluarRp = 0;

  const perProduk = {};
  const listProdukDitampilkan = filterProd === 'semua'
    ? daftarProduk
    : daftarProduk.filter(p => String(p.id) === String(filterProd));

  listProdukDitampilkan.forEach(p => {
    perProduk[p.nama_barang] = {
      nama: p.nama_barang,
      hargaModal: Number(p.harga_modal) || 0,
      sisaStok: Number(p.stok) || 0,
      masukQty: 0,
      masukRp: 0,
      keluarQty: 0,
      keluarRp: 0
    };
  });

  logTerfilter.forEach(l => {
    const qtyUbah = Number(l.qty_ubah) || 0;
    const qtyAbs = Math.abs(qtyUbah);
    const infoHarga = ekstrakInfoHargaStok(l);

    if (!perProduk[l.nama_barang]) {
      perProduk[l.nama_barang] = {
        nama: l.nama_barang,
        hargaModal: infoHarga.hargaSatuan,
        sisaStok: 0,
        masukQty: 0,
        masukRp: 0,
        keluarQty: 0,
        keluarRp: 0
      };
    }

    if (qtyUbah > 0) {
      totalMasukQty += qtyAbs;
      totalMasukRp += infoHarga.totalHarga;
      perProduk[l.nama_barang].masukQty += qtyAbs;
      perProduk[l.nama_barang].masukRp += infoHarga.totalHarga;
    } else if (qtyUbah < 0) {
      totalKeluarQty += qtyAbs;
      totalKeluarRp += infoHarga.totalHarga;
      perProduk[l.nama_barang].keluarQty += qtyAbs;
      perProduk[l.nama_barang].keluarRp += infoHarga.totalHarga;
    }
  });

  let totalAsetQty = 0;
  let totalAsetRp = 0;
  Object.values(perProduk).forEach(item => {
    totalAsetQty += item.sisaStok;
    totalAsetRp += item.sisaStok * item.hargaModal;
  });

  const selisihQty = totalMasukQty - totalKeluarQty;
  const selisihRp = totalMasukRp - totalKeluarRp;

  $('rs-sum-masuk-qty').textContent = `${totalMasukQty} item`;
  $('rs-sum-masuk-rp').textContent = `Nilai Masuk: ${rp(totalMasukRp)}`;
  $('rs-sum-keluar-qty').textContent = `${totalKeluarQty} item`;
  $('rs-sum-keluar-rp').textContent = `Nilai Keluar: ${rp(totalKeluarRp)}`;
  $('rs-sum-selisih-qty').textContent = `${selisihQty >= 0 ? '+' : ''}${selisihQty} item`;
  $('rs-sum-selisih-rp').textContent = `Selisih Nilai: ${selisihRp >= 0 ? '+' : '-'}${rp(Math.abs(selisihRp))}`;
  $('rs-sum-aset-rp').textContent = rp(totalAsetRp);
  $('rs-sum-aset-qty').textContent = `${totalAsetQty} item tersedia di stok`;

  const tbody = $('tabel-rekap-stok-harga');
  const rows = Object.values(perProduk);
  if (!rows.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:14px">Belum ada data produk atau pergerakan stok.</td></tr>';
    return;
  }

  tbody.innerHTML = rows.map(r => `
    <tr>
      <td><strong>${esc(r.nama)}</strong></td>
      <td>${rp(r.hargaModal)}</td>
      <td style="color:#137333"><strong>+${r.masukQty} item</strong><br><small>${rp(r.masukRp)}</small></td>
      <td style="color:var(--danger)"><strong>-${r.keluarQty} item</strong><br><small>${rp(r.keluarRp)}</small></td>
      <td><strong>${r.sisaStok}</strong> item</td>
      <td><strong>${rp(r.sisaStok * r.hargaModal)}</strong></td>
    </tr>
  `).join('');
}

// --- TAB 3: HITUNG LABA KOTOR & LABA BERSIH (INPUT BAHAN PER KELOMPOK & PER ITEM) ---
async function sinkronOmzetUntukLaba() {
  const sumber = $('lb-sumber-omzet') ? $('lb-sumber-omzet').value : 'hari_ini';
  if (sumber === 'manual') {
    hitungLabaKotorBersih();
    return;
  }

  const { data } = await db
    .from('transaksi')
    .select('total_harga, status, created_at')
    .neq('status', 'void');

  const hariIni = getTanggalWIB();
  const bulanIni = getBulanWIB();
  let omzet = 0;

  (data || []).forEach(t => {
    if (sumber === 'hari_ini' && getTanggalWIB(t.created_at) !== hariIni) return;
    if (sumber === 'bulan_ini' && getBulanWIB(t.created_at) !== bulanIni) return;
    omzet += Number(t.total_harga) || 0;
  });

  if ($('lb-omzet-nominal')) $('lb-omzet-nominal').value = omzet;
  hitungLabaKotorBersih();
}

function tambahBahanLaba(e) {
  e.preventDefault();
  const kelompok = $('bh-kelompok').value.trim() || 'Umum';
  const nama = $('bh-nama').value.trim();
  const qty = Number($('bh-qty').value) || 0;
  const satuan = $('bh-satuan').value.trim() || 'pcs';
  const harga = Number($('bh-harga').value) || 0;
  const jenisBiaya = $('bh-jenis-biaya').value;

  if (!nama || qty <= 0) return alert('Masukkan nama bahan dan jumlah yang valid.');

  daftarBahanLaba.push({
    id: 'bh_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
    kelompok,
    nama,
    qty,
    satuan,
    harga,
    jenisBiaya,
    aktif: true
  });

  simpanStateBahanLaba();
  $('bh-nama').value = '';
  $('bh-qty').value = 1;
  $('bh-harga').value = '';
  renderDaftarBahanLaba();
}

function hitungLabaKotorBersih() {
  const omzet = Number($('lb-omzet-nominal') ? $('lb-omzet-nominal').value : 0) || 0;

  let totalBahanBaku = 0;
  let totalOperasional = 0;

  daftarBahanLaba.forEach(item => {
    if (!item.aktif) return;
    const sub = (Number(item.qty) || 0) * (Number(item.harga) || 0);
    if (item.jenisBiaya === 'operasional') totalOperasional += sub;
    else totalBahanBaku += sub;
  });

  const labaKotor = omzet - totalBahanBaku;
  const labaBersih = labaKotor - totalOperasional;
  const marginKotor = omzet > 0 ? ((labaKotor / omzet) * 100).toFixed(1) : '0';

  if ($('lb-hasil-omzet')) $('lb-hasil-omzet').textContent = rp(omzet);
  if ($('lb-hasil-hpp')) $('lb-hasil-hpp').textContent = rp(totalBahanBaku);
  if ($('lb-hasil-kotor')) {
    $('lb-hasil-kotor').textContent = (labaKotor < 0 ? '- ' : '') + rp(Math.abs(labaKotor));
    $('lb-hasil-kotor').style.color = labaKotor < 0 ? 'var(--danger)' : '#137333';
  }
  if ($('lb-margin-kotor')) $('lb-margin-kotor').textContent = `Margin Kotor: ${marginKotor}%`;
  if ($('lb-hasil-bersih')) {
    $('lb-hasil-bersih').textContent = (labaBersih < 0 ? '- ' : '') + rp(Math.abs(labaBersih));
  }
  if ($('lb-info-ops')) $('lb-info-ops').textContent = `Biaya Operasional Terpilih: ${rp(totalOperasional)}`;
}

function renderDaftarBahanLaba() {
  const wadah = $('wadah-kelompok-bahan');
  if (!wadah) return;

  hitungLabaKotorBersih();

  if (!daftarBahanLaba.length) {
    wadah.innerHTML = '<div class="empty" style="border:1px dashed var(--line);border-radius:10px;padding:18px">Belum ada item bahan/biaya. Tambahkan item di atas berdasarkan kelompok untuk menghitung laba kotor & laba bersih.</div>';
    return;
  }

  // Kelompokkan item berdasarkan nama kelompok
  const mapKelompok = {};
  daftarBahanLaba.forEach(item => {
    const k = item.kelompok || 'Umum';
    if (!mapKelompok[k]) mapKelompok[k] = [];
    mapKelompok[k].push(item);
  });

  wadah.innerHTML = Object.entries(mapKelompok).map(([namaKelompok, items]) => {
    const semuaAktif = items.every(i => i.aktif);
    const totalKelompokAktif = items
      .filter(i => i.aktif)
      .reduce((acc, i) => acc + (Number(i.qty) || 0) * (Number(i.harga) || 0), 0);
    const totalKelompokSemua = items
      .reduce((acc, i) => acc + (Number(i.qty) || 0) * (Number(i.harga) || 0), 0);

    return `
      <div class="group-calc-card">
        <div class="group-calc-head">
          <label style="display:flex;align-items:center;gap:8px;margin:0;cursor:pointer;color:#111111;font-weight:800;font-size:14px">
            <input type="checkbox" data-toggle-kelompok="${esc(namaKelompok)}" ${semuaAktif ? 'checked' : ''} style="width:17px;height:17px;accent-color:#111111">
            <span>Kelompok: ${esc(namaKelompok)}</span>
          </label>
          <div style="text-align:right">
            <span style="font-size:12px;color:var(--muted)">Subtotal Terpilih:</span>
            <strong style="font-size:15px;margin-left:4px">${rp(totalKelompokAktif)}</strong>
            ${totalKelompokAktif !== totalKelompokSemua ? `<br><small style="color:var(--muted)">Total semua item kelompok: ${rp(totalKelompokSemua)}</small>` : ''}
          </div>
        </div>
        <div class="tbl-wrap" style="margin-top:8px">
          <table class="tbl">
            <thead>
              <tr>
                <th style="width:36px">Hitung</th>
                <th>Nama Item</th>
                <th>Jenis</th>
                <th>Qty × Harga Satuan</th>
                <th>Subtotal Item</th>
                <th>Aksi Mandiri</th>
              </tr>
            </thead>
            <tbody>
              ${items.map(it => {
                const sub = (Number(it.qty) || 0) * (Number(it.harga) || 0);
                return `
                  <tr style="${it.aktif ? '' : 'opacity:0.55'}">
                    <td>
                      <input type="checkbox" data-toggle-item="${esc(it.id)}" ${it.aktif ? 'checked' : ''} style="width:16px;height:16px;accent-color:#111111">
                    </td>
                    <td><strong>${esc(it.nama)}</strong></td>
                    <td><span class="pay-tag">${it.jenisBiaya === 'operasional' ? 'Operasional' : 'Bahan / HPP'}</span></td>
                    <td>
                      <div style="display:flex;align-items:center;gap:4px;flex-wrap:wrap">
                        <input type="number" step="any" min="0.01" value="${it.qty}" data-edit-qty="${esc(it.id)}" class="inp-mini-num">
                        <span>${esc(it.satuan)} × Rp</span>
                        <input type="number" min="0" value="${it.harga}" data-edit-harga="${esc(it.id)}" class="inp-mini-num" style="width:86px">
                      </div>
                    </td>
                    <td><strong>${rp(sub)}</strong></td>
                    <td>
                      <div class="act-btns">
                        <button type="button" class="btn-edit" data-hitung-mandiri-id="${esc(it.id)}" title="Hitung item ini saja">Hitung Sendiri</button>
                        <button type="button" class="btn-del" data-hapus-bahan-id="${esc(it.id)}">Hapus</button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  }).join('');
}

// Pratinjau foto saat dipilih dari galeri/kamera
$('f-foto').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  const urlSementara = URL.createObjectURL(file);
  $('f-preview').src = urlSementara;
  $('f-preview').hidden = false;
  $('btn-hapus-foto').hidden = false;
});

$('btn-hapus-foto').addEventListener('click', () => {
  $('f-foto').value = '';
  $('f-foto-lama').value = '';
  $('f-preview').src = '';
  $('f-preview').hidden = true;
  $('btn-hapus-foto').hidden = true;
});

// Event Listener Produk, Kelola & Restock
$('cari').addEventListener('input', renderProduk);
if ($('f-kat-minuman') && $('f-kat-makanan')) {
  $('f-kat-minuman').addEventListener('change', () => {
    if ($('f-kat-minuman').checked) $('f-kat-makanan').checked = false;
    else $('f-kat-makanan').checked = true;
  });
  $('f-kat-makanan').addEventListener('change', () => {
    if ($('f-kat-makanan').checked) $('f-kat-minuman').checked = false;
    else $('f-kat-minuman').checked = true;
  });
}
if ($('filter-kat-produk')) {
  $('filter-kat-produk').addEventListener('click', e => {
    const b = e.target.closest('button[data-kat]');
    if (!b) return;
    filterKategoriProduk = b.dataset.kat;
    document.querySelectorAll('#filter-kat-produk .kat-pill').forEach(x => x.classList.toggle('active', x === b));
    renderProduk();
  });
}
$('btn-buka-kelola').addEventListener('click', () => {
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');
  resetFormProduk();
  renderTabelKelola();
  $('modal-kelola').showModal();
});
$('btn-tutup-kelola').addEventListener('click', () => $('modal-kelola').close());
$('btn-batal-edit').addEventListener('click', resetFormProduk);
$('btn-gen-kode').addEventListener('click', () => {
  $('f-kode').value = 'BRG' + String(Date.now()).slice(-5);
});
$('form-produk').addEventListener('submit', simpanProduk);
$('tabel-kelola').addEventListener('click', e => {
  const b = e.target.closest('button[data-aksi]');
  if (!b) return;
  const id = Number(b.dataset.id);
  if (b.dataset.aksi === 'edit') isiFormEdit(id);
  if (b.dataset.aksi === 'hapus') hapusProduk(id);
});

// Event Listener Drawer & Modal Restock + Rekap Stok + Laba
// Dipindahkan ke restock_hpp.js
// if ($('btn-buka-restock')) $('btn-buka-restock').addEventListener('click', () => bukaModalRestock(null, 'input'));
// if ($('btn-buka-laba')) $('btn-buka-laba').addEventListener('click', () => bukaModalRestock(null, 'laba'));
// if ($('btn-lihat-belanja')) $('btn-lihat-belanja').addEventListener('click', () => bukaModalRestock(null, 'input'));
if ($('btn-tutup-restock')) $('btn-tutup-restock').addEventListener('click', () => $('modal-restock').close());

if ($('stok-subtabs')) {
  $('stok-subtabs').addEventListener('click', e => {
    const b = e.target.closest('button[data-stok-tab]');
    if (b) pilihTabStokModal(b.dataset.stokTab);
  });
}

if ($('rs-produk')) $('rs-produk').addEventListener('change', isiHargaDefaultRestock);
if ($('rs-qty')) $('rs-qty').addEventListener('input', hitungTotalHargaInputRestock);
if ($('rs-harga')) $('rs-harga').addEventListener('input', hitungTotalHargaInputRestock);
if ($('form-restock')) $('form-restock').addEventListener('submit', simpanRestock);
if ($('btn-hapus-semua-stoklog')) $('btn-hapus-semua-stoklog').addEventListener('click', hapusSemuaStokLog);
if ($('tabel-stok-log')) {
  $('tabel-stok-log').addEventListener('click', e => {
    const b = e.target.closest('button[data-hapus-stoklog-id]');
    if (b) hapusSatuStokLog(b.dataset.hapusStoklogId);
  });
}
if ($('tabel-belanja')) {
  $('tabel-belanja').addEventListener('click', e => {
    const b = e.target.closest('button[data-pilih-restock]');
    if (!b) return;
    $('rs-produk').value = b.dataset.pilihRestock;
    $('rs-jenis').value = 'restock';
    isiHargaDefaultRestock();
    $('rs-qty').focus();
  });
}

// Event Listener Filter Tab 2 (Rekap Stok & Harga)
if ($('rekap-stok-filter-produk')) $('rekap-stok-filter-produk').addEventListener('change', renderRekapStokHarga);
if ($('rekap-stok-tgl')) $('rekap-stok-tgl').addEventListener('change', renderRekapStokHarga);
if ($('btn-reset-filter-rekap-stok')) {
  $('btn-reset-filter-rekap-stok').addEventListener('click', () => {
    $('rekap-stok-filter-produk').value = 'semua';
    $('rekap-stok-tgl').value = '';
    renderRekapStokHarga();
  });
}

// Event Listener Tab 3 (Hitung Laba Kotor & Laba Bersih)
if ($('lb-sumber-omzet')) $('lb-sumber-omzet').addEventListener('change', sinkronOmzetUntukLaba);
if ($('btn-sync-omzet-kasir')) $('btn-sync-omzet-kasir').addEventListener('click', sinkronOmzetUntukLaba);
if ($('lb-omzet-nominal')) $('lb-omzet-nominal').addEventListener('input', hitungLabaKotorBersih);
if ($('form-bahan-laba')) $('form-bahan-laba').addEventListener('submit', tambahBahanLaba);
if ($('btn-reset-bahan-laba')) {
  $('btn-reset-bahan-laba').addEventListener('click', () => {
    if (!daftarBahanLaba.length) return;
    if (!confirm('Hapus semua daftar item bahan & biaya?')) return;
    daftarBahanLaba = [];
    simpanStateBahanLaba();
    renderDaftarBahanLaba();
  });
}
if ($('wadah-kelompok-bahan')) {
  $('wadah-kelompok-bahan').addEventListener('change', e => {
    const chkKelompok = e.target.closest('input[data-toggle-kelompok]');
    if (chkKelompok) {
      const namaKel = chkKelompok.dataset.toggleKelompok;
      const status = chkKelompok.checked;
      daftarBahanLaba.forEach(it => {
        if ((it.kelompok || 'Umum') === namaKel) it.aktif = status;
      });
      simpanStateBahanLaba();
      renderDaftarBahanLaba();
      return;
    }

    const chkItem = e.target.closest('input[data-toggle-item]');
    if (chkItem) {
      const item = daftarBahanLaba.find(x => x.id === chkItem.dataset.toggleItem);
      if (item) item.aktif = chkItem.checked;
      simpanStateBahanLaba();
      renderDaftarBahanLaba();
      return;
    }

    const inpQty = e.target.closest('input[data-edit-qty]');
    if (inpQty) {
      const item = daftarBahanLaba.find(x => x.id === inpQty.dataset.editQty);
      if (item) item.qty = Math.max(0.01, Number(inpQty.value) || 0);
      simpanStateBahanLaba();
      renderDaftarBahanLaba();
      return;
    }

    const inpHarga = e.target.closest('input[data-edit-harga]');
    if (inpHarga) {
      const item = daftarBahanLaba.find(x => x.id === inpHarga.dataset.editHarga);
      if (item) item.harga = Math.max(0, Number(inpHarga.value) || 0);
      simpanStateBahanLaba();
      renderDaftarBahanLaba();
    }
  });

  $('wadah-kelompok-bahan').addEventListener('click', e => {
    const btnHapus = e.target.closest('button[data-hapus-bahan-id]');
    if (btnHapus) {
      daftarBahanLaba = daftarBahanLaba.filter(x => x.id !== btnHapus.dataset.hapusBahanId);
      simpanStateBahanLaba();
      renderDaftarBahanLaba();
      return;
    }

    const btnMandiri = e.target.closest('button[data-hitung-mandiri-id]');
    if (btnMandiri) {
      const idTarget = btnMandiri.dataset.hitungMandiriId;
      const target = daftarBahanLaba.find(x => x.id === idTarget);
      if (!target) return;
      daftarBahanLaba.forEach(it => {
        it.aktif = it.id === idTarget;
      });
      simpanStateBahanLaba();
      renderDaftarBahanLaba();
      const sub = (Number(target.qty) || 0) * (Number(target.harga) || 0);
      toast(`Menghitung mandiri "${target.nama}": ${target.qty} ${target.satuan} × ${rp(target.harga)} = ${rp(sub)}`);
    }
  });
}


// --- SUB-MENU 4: REFERENSI MENU & HPP (TANPA HARGA OTOMATIS, OVERWRITE JIKA DUPLIKAT) ---
function renderReferensiHpp() {
  const selKat = $('ref-hpp-kategori');
  const tbody = $('tabel-ref-hpp');
  if (!tbody) return;

  const admin = isAdmin();
  if ($('th-aksi-ref-hpp')) $('th-aksi-ref-hpp').hidden = !admin;

  if (selKat && selKat.options.length <= 1) {
    Object.keys(REF_HPP_MENU).forEach(kat => {
      const opt = document.createElement('option');
      opt.value = kat;
      opt.textContent = `${kat} (${REF_HPP_MENU[kat].length})`;
      selKat.appendChild(opt);
    });
  }

  const filterKat = selKat ? selKat.value : 'SEMUA';
  const q = ($('ref-hpp-cari')?.value || '').trim().toLowerCase();

  const rows = [];
  Object.entries(REF_HPP_MENU).forEach(([kat, list]) => {
    if (filterKat !== 'SEMUA' && kat !== filterKat) return;
    list.forEach((item, idx) => {
      const cocok = !q ||
        item.nama.toLowerCase().includes(q) ||
        item.bahan.some(b => b.toLowerCase().includes(q));
      if (!cocok) return;

      const existing = daftarProduk.find(
        p => String(p.nama_barang || '').trim().toLowerCase() === item.nama.trim().toLowerCase()
      );
      const statusHtml = existing
        ? '<span class="chip low">Ada (akan diganti)</span>'
        : '<span class="pay-tag">Baru</span>';

      rows.push(`
        <tr>
          <td><strong>${esc(kat)}</strong></td>
          <td><strong>${esc(item.nama)}</strong></td>
          <td style="font-size:12px;color:var(--muted)">${esc(item.bahan.join(', '))}</td>
          <td>${statusHtml}</td>
          ${admin ? `<td><button type="button" class="btn-edit" data-terapkan-hpp="${esc(kat)}||${idx}">${existing ? 'Ganti Menu' : 'Tambah ke Produk'}</button></td>` : ''}
        </tr>
      `);
    });
  });

  tbody.innerHTML = rows.length
    ? rows.join('')
    : `<tr><td colspan="${admin ? 5 : 4}" style="text-align:center;color:var(--muted);padding:14px">Tidak ada menu yang cocok dengan filter.</td></tr>`;
}

async function terapkanMenuHppKeProduk(kat, idx) {
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');
  const item = REF_HPP_MENU[kat]?.[idx];
  if (!item) return;

  const existing = daftarProduk.find(
    p => String(p.nama_barang || '').trim().toLowerCase() === item.nama.trim().toLowerCase()
  );

  // Buka dialog konfirmasi harga manual (tidak otomatis)
  const labelAksi = existing
    ? `Menu "${item.nama}" sudah ada. Data lama akan diganti.`
    : `Tambahkan menu baru "${item.nama}" (${kat}).`;

  const inputModal = prompt(`${labelAksi}\nMasukkan Harga Modal (Rp) manual oleh Admin:`, existing ? String(existing.harga_modal || 0) : '');
  if (inputModal === null) return;
  const hargaModal = Number(inputModal.replace(/[^0-9]/g, ''));
  if (isNaN(hargaModal) || hargaModal < 0) return alert('Harga Modal tidak valid');

  const inputJual = prompt(`Masukkan Harga Jual (Rp) untuk "${item.nama}" manual oleh Admin:`, existing ? String(existing.harga_jual || 0) : '');
  if (inputJual === null) return;
  const hargaJual = Number(inputJual.replace(/[^0-9]/g, ''));
  if (isNaN(hargaJual) || hargaJual < 0) return alert('Harga Jual tidak valid');

  const payload = {
    nama_barang: item.nama,
    kategori: kat,
    harga_modal: hargaModal,
    harga_jual: hargaJual
  };

  let error;
  if (existing) {
    ({ error } = await db.from('produk').update(payload).eq('id', existing.id));
  } else {
    payload.kode_barang = 'HPP' + String(Date.now()).slice(-5);
    payload.stok = 0;
    payload.stok_min = 5;
    ({ error } = await db.from('produk').insert([payload]));
  }

  if (error) return alert('Gagal menyimpan menu: ' + error.message);

  toast(existing ? `Menu "${item.nama}" diperbarui.` : `Menu "${item.nama}" ditambahkan.`);
  await loadProduk();
  renderReferensiHpp();
}

// --- SUB-MENU 5: REFERENSI ARUS KAS & PENGELUARAN OKTOBER 2026 ---
function renderReferensiOktober() {
  if ($('okt-saldo-awal')) $('okt-saldo-awal').textContent = rp(REF_OKTOBER_2026.saldo_awal);
  if ($('okt-pemasukan')) $('okt-pemasukan').textContent = rp(REF_OKTOBER_2026.total_pemasukan);
  if ($('okt-pengeluaran')) $('okt-pengeluaran').textContent = rp(REF_OKTOBER_2026.total_pengeluaran);
  if ($('okt-laba')) $('okt-laba').textContent = rp(REF_OKTOBER_2026.laba_bersih);
  if ($('okt-saldo-akhir')) $('okt-saldo-akhir').textContent = rp(REF_OKTOBER_2026.saldo_akhir);

  const tbody = $('tabel-ref-okt');
  if (!tbody) return;

  const admin = isAdmin();
  if ($('th-aksi-ref-okt')) $('th-aksi-ref-okt').hidden = !admin;

  const filterKat = $('ref-okt-kategori')?.value || 'SEMUA';
  const q = ($('ref-okt-cari')?.value || '').trim().toLowerCase();

  const rows = [];
  Object.entries(REF_OKTOBER_2026.item_pengeluaran).forEach(([kat, list]) => {
    if (filterKat !== 'SEMUA' && kat !== filterKat) return;
    list.forEach(nama => {
      if (q && !nama.toLowerCase().includes(q)) return;
      rows.push(`
        <tr>
          <td><span class="pay-tag">${esc(kat)}</span></td>
          <td><strong>${esc(nama)}</strong></td>
          ${admin ? `<td><button type="button" class="btn-edit" data-kirim-okt-laba="${esc(kat)}||${esc(nama)}">Kirim ke Form Laba</button></td>` : ''}
        </tr>
      `);
    });
  });

  tbody.innerHTML = rows.length
    ? rows.join('')
    : `<tr><td colspan="${admin ? 3 : 2}" style="text-align:center;color:var(--muted);padding:14px">Tidak ada item pengeluaran untuk filter ini.</td></tr>`;
}

// Event Listener Sub-Menu 4 (Ref HPP)
if ($('ref-hpp-kategori')) $('ref-hpp-kategori').addEventListener('change', renderReferensiHpp);
if ($('ref-hpp-cari')) $('ref-hpp-cari').addEventListener('input', renderReferensiHpp);
if ($('tabel-ref-hpp')) {
  $('tabel-ref-hpp').addEventListener('click', e => {
    const b = e.target.closest('button[data-terapkan-hpp]');
    if (!b) return;
    const [kat, idxStr] = b.dataset.terapkanHpp.split('||');
    terapkanMenuHppKeProduk(kat, Number(idxStr));
  });
}

// Event Listener Sub-Menu 5 (Ref Oktober 2026)
if ($('ref-okt-kategori')) $('ref-okt-kategori').addEventListener('change', renderReferensiOktober);
if ($('ref-okt-cari')) $('ref-okt-cari').addEventListener('input', renderReferensiOktober);
if ($('tabel-ref-okt')) {
  $('tabel-ref-okt').addEventListener('click', e => {
    const b = e.target.closest('button[data-kirim-okt-laba]');
    if (!b) return;
    if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');
    const [kat, nama] = b.dataset.kirimOktLaba.split('||');
    pilihTabStokModal('laba');
    if ($('bh-kelompok')) $('bh-kelompok').value = `Oktober 2026 - ${kat}`;
    if ($('bh-nama')) $('bh-nama').value = nama;
    if ($('bh-harga')) {
      $('bh-harga').value = '';
      $('bh-harga').focus();
    }
    toast(`"${nama}" disalin ke Form Laba. Silakan Admin isi harga manual.`);
  });
}
