async function loadProduk() {
  const { data, error } = await db.from('produk').select('*').order('id', { ascending: true });
  if (error) {
    $('list-produk').innerHTML = `<div class="empty" style="color:var(--danger)">Produk gagal dimuat: ${esc(error.message)}</div>`;
    return;
  }
  daftarProduk = data;
  renderProduk();
  if (isAdmin()) renderTabelKelola();
}

function renderProduk() {
  const q = $('cari').value.trim().toLowerCase();
  const hasil = daftarProduk.filter(p =>
    p.nama_barang.toLowerCase().includes(q) ||
    p.kode_barang.toLowerCase().includes(q)
  );
  if (!hasil.length) {
    $('list-produk').innerHTML = `<div class="empty">${daftarProduk.length ? 'Tidak ada barang yang cocok.' : 'Belum ada produk.'}</div>`;
    return;
  }
  $('list-produk').innerHTML = hasil.map(p => {
    const habis = p.stok <= 0;
    const chip = habis ? '<span class="chip out">Habis</span>'
      : p.stok <= 5 ? `<span class="chip low">Sisa ${p.stok}</span>`
      : `<span class="chip">Stok ${p.stok}</span>`;
    return `<button class="item" data-id="${p.id}" ${habis ? 'disabled' : ''}>
      <span class="kode">${esc(p.kode_barang)}</span>
      <span class="nama">${esc(p.nama_barang)}</span>${chip}
      <span class="harga">${rp(p.harga_jual)}</span></button>`;
  }).join('');
}

function renderTabelKelola() {
  if (!isAdmin()) return;
  const tbody = $('tabel-kelola');
  if (!daftarProduk.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:16px">Belum ada data barang.</td></tr>';
    return;
  }
  tbody.innerHTML = daftarProduk.map(p => `
    <tr>
      <td><strong>${esc(p.kode_barang)}</strong></td>
      <td>${esc(p.nama_barang)}</td>
      <td>${rp(p.harga_modal)}</td>
      <td>${rp(p.harga_jual)}</td>
      <td>${p.stok}</td>
      <td>
        <div class="act-btns">
          <button type="button" class="btn-edit" data-aksi="edit" data-id="${p.id}">Edit</button>
          <button type="button" class="btn-del" data-aksi="hapus" data-id="${p.id}">Hapus</button>
        </div>
      </td>
    </tr>
  `).join('');
}

function resetFormProduk() {
  $('f-id').value = '';
  $('form-produk').reset();
  $('f-modal').value = 0;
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
  $('form-judul').textContent = 'Edit Produk: ' + p.nama_barang;
  $('btn-simpan-produk').textContent = 'Update Produk';
  $('btn-batal-edit').hidden = false;
  $('modal-kelola').scrollTo({ top: 0, behavior: 'smooth' });
}

async function simpanProduk(e) {
  e.preventDefault();
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');

  const id = $('f-id').value;
  const payload = {
    kode_barang: $('f-kode').value.trim().toUpperCase(),
    nama_barang: $('f-nama').value.trim(),
    harga_modal: Number($('f-modal').value) || 0,
    harga_jual: Number($('f-jual').value) || 0,
    stok: Number($('f-stok').value) || 0
  };

  if (!payload.kode_barang || !payload.nama_barang) return toast('Kode dan nama barang wajib diisi');

  const btn = $('btn-simpan-produk');
  btn.disabled = true;
  btn.textContent = 'Menyimpan…';

  const res = id
    ? await db.from('produk').update(payload).eq('id', Number(id))
    : await db.from('produk').insert([payload]);

  btn.disabled = false;

  if (res.error) {
    btn.textContent = id ? 'Update Produk' : 'Simpan Produk';
    if (res.error.code === '23505') return toast('Kode barang sudah dipakai produk lain!');
    return toast('Gagal menyimpan: ' + res.error.message);
  }

  toast(id ? 'Produk berhasil diperbarui' : 'Produk baru berhasil ditambahkan');
  resetFormProduk();
  await loadProduk();
}

async function hapusProduk(id) {
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');
  const p = daftarProduk.find(x => x.id === id);
  if (!p) return;
  if (!confirm(`Yakin ingin menghapus "${p.nama_barang}"?`)) return;

  const { error } = await db.from('produk').delete().eq('id', id);
  if (error) {
    if (error.code === '23503') {
      return toast('Produk tidak bisa dihapus karena sudah ada di riwayat transaksi. Ubah stok menjadi 0 saja.');
    }
    return toast('Gagal menghapus: ' + error.message);
  }

  keranjang = keranjang.filter(k => k.id !== id);
  renderKeranjang();
  toast('Produk dihapus');
  if ($('f-id').value == id) resetFormProduk();
  await loadProduk();
}

// Event Listener Produk
$('cari').addEventListener('input', renderProduk);
$('btn-buka-kelola').addEventListener('click', () => {
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');
  resetFormProduk();
  $('modal-kelola').showModal();
});
$('btn-tutup-kelola').addEventListener('click', () => $('modal-kelola').close());
$('btn-batal-edit').addEventListener('click', resetFormProduk);
$('btn-gen-kode').addEventListener('click', () => {
  $('f-kode').value = 'BRG' + String(Math.floor(100 + Math.random() * 900));
});
$('form-produk').addEventListener('submit', simpanProduk);
$('tabel-kelola').addEventListener('click', e => {
  const b = e.target.closest('button[data-aksi]');
  if (!b) return;
  const id = Number(b.dataset.id);
  if (b.dataset.aksi === 'edit') isiFormEdit(id);
  if (b.dataset.aksi === 'hapus') hapusProduk(id);
});