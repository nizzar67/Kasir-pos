let daftarStokLog = [];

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
  const list = q
    ? daftarProduk.filter(p => p.nama_barang.toLowerCase().includes(q) || p.kode_barang.toLowerCase().includes(q))
    : daftarProduk;

  $('list-produk').innerHTML = list.length ? list.map(p => {
    const habis = p.stok <= 0;
    const minBatas = Number(p.stok_min ?? 5);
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

    const payload = { kode_barang, nama_barang, harga_modal, harga_jual, stok, stok_min, foto_url };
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
          'Edit stok manual via Kelola Produk'
        );
      }
    } else if (savedRow && stok > 0) {
      await catatStokLog(savedRow.id, nama_barang, 'restock', stok, 0, stok, 'Stok awal produk baru');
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

// --- FITUR RESTOCK, JEJAK PERGERAKAN STOK & HAPUS RIWAYAT ---
async function bukaModalRestock(pilihProdukId = null) {
  const admin = isAdmin();
  if ($('btn-hapus-semua-stoklog')) $('btn-hapus-semua-stoklog').hidden = !admin;
  if ($('th-aksi-stoklog')) $('th-aksi-stoklog').hidden = !admin;

  renderModalRestock(pilihProdukId);
  $('modal-restock').showModal();
  await loadStokLog();
}

function renderModalRestock(pilihProdukId = null) {
  $('rs-produk').innerHTML = daftarProduk.map(p =>
    `<option value="${p.id}">${esc(p.nama_barang)} (Stok saat ini: ${p.stok})</option>`
  ).join('');
  if (pilihProdukId) $('rs-produk').value = pilihProdukId;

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
  const ket = $('rs-ket').value.trim();

  const p = daftarProduk.find(x => Number(x.id) === produkId);
  if (!p || qty <= 0) return alert('Pilih produk dan jumlah yang valid');

  const stokSebelum = Number(p.stok) || 0;
  const delta = jenis === 'restock' ? qty : -qty;
  const stokSesudah = Math.max(0, stokSebelum + delta);

  const btn = $('btn-simpan-restock');
  btn.disabled = true;
  btn.textContent = 'Menyimpan…';

  const { error } = await db.from('produk').update({ stok: stokSesudah }).eq('id', p.id);
  btn.disabled = false;
  btn.textContent = 'Simpan Pergerakan Stok';

  if (error) return alert('Gagal memperbarui stok: ' + error.message);

  await catatStokLog(p.id, p.nama_barang, jenis, delta, stokSebelum, stokSesudah, ket);
  toast(`Stok ${p.nama_barang} diperbarui (${stokSebelum} -> ${stokSesudah})`);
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
    .limit(120);

  daftarStokLog = data || [];

  if (error || !daftarStokLog.length) {
    tbody.innerHTML = `<tr><td colspan="${admin ? 7 : 6}" style="text-align:center;color:var(--muted);padding:14px">Belum ada catatan pergerakan stok.</td></tr>`;
    return;
  }

  tbody.innerHTML = daftarStokLog.map(l => {
    const plus = l.qty_ubah > 0;
    const warna = plus ? '#137333' : 'var(--danger)';
    return `
      <tr>
        <td style="white-space:nowrap;font-size:12px">${formatWaktuWIB(l.created_at)}</td>
        <td><strong>${esc(l.nama_barang)}</strong></td>
        <td><span class="pay-tag">${esc(l.jenis.toUpperCase())}</span></td>
        <td style="font-weight:800;color:${warna}">${plus ? '+' : ''}${l.qty_ubah}</td>
        <td>${l.stok_sebelum} &rarr; <strong>${l.stok_sesudah}</strong></td>
        <td>${esc(l.keterangan || '-')}<br><small style="color:var(--muted)">Oleh: ${esc(l.oleh)}</small></td>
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
    alert('Semua riwayat pergerakan stok berhasil dihapus.');
  } catch (e) {
    alert('Gagal menghapus semua riwayat stok: ' + e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Hapus Semua Riwayat';
  }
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

if ($('btn-buka-restock')) $('btn-buka-restock').addEventListener('click', () => bukaModalRestock());
if ($('btn-lihat-belanja')) $('btn-lihat-belanja').addEventListener('click', () => bukaModalRestock());
if ($('btn-tutup-restock')) $('btn-tutup-restock').addEventListener('click', () => $('modal-restock').close());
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
    $('rs-qty').focus();
  });
}
