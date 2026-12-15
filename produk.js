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
  if ($('modal-kelola').open) renderTabelKelola();
}

function renderProduk() {
  const q = $('cari').value.trim().toLowerCase();
  const list = q
    ? daftarProduk.filter(p => p.nama_barang.toLowerCase().includes(q) || p.kode_barang.toLowerCase().includes(q))
    : daftarProduk;

  $('list-produk').innerHTML = list.length ? list.map(p => {
    const habis = p.stok <= 0;
    const chip = habis
      ? '<span class="chip out">Habis</span>'
      : p.stok <= 5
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
        <td>${p.stok}</td>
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
  const fileFoto = $('f-foto').files[0];

  if (!kode_barang || !nama_barang) return toast('Kode dan nama barang wajib diisi');
  if (harga_jual < 0 || stok < 0) return toast('Harga dan stok tidak boleh minus');

  const btn = $('btn-simpan-produk');
  btn.disabled = true;
  btn.textContent = fileFoto ? 'Mengunggah foto…' : 'Menyimpan…';

  try {
    let foto_url = $('f-foto-lama').value || null;
    if (fileFoto) {
      foto_url = await uploadFotoProduk(fileFoto);
    }

    const payload = { kode_barang, nama_barang, harga_modal, harga_jual, stok, foto_url };
    const { error } = id
      ? await db.from('produk').update(payload).eq('id', id)
      : await db.from('produk').insert([payload]);

    if (error) {
      if (error.code === '23505') toast('Kode barang sudah dipakai produk lain!');
      else toast('Gagal menyimpan produk: ' + error.message);
      return;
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
  toast('Produk dihapus');
  if ($('f-id').value == id) resetFormProduk();
  await loadProduk();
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

// Event Listener Produk & Kelola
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
