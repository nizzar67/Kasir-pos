async function loadPromo() {
  const { data, error } = await db.from('promo').select('*').order('created_at', { ascending: false });
  if (!error) {
    daftarPromo = data || [];
    if ($('modal-promo') && $('modal-promo').open) renderTabelPromo();
  }
}

function renderChecklistProdukPromo(selectedIds = []) {
  const wrap = $('p-daftar-produk');
  if (!daftarProduk.length) {
    wrap.innerHTML = '<div style="color:var(--muted);font-size:13px">Belum ada produk tersedia.</div>';
    return;
  }
  const setIds = new Set((selectedIds || []).map(Number));
  wrap.innerHTML = daftarProduk.map(p => `
    <label class="promo-chk-item">
      <input type="checkbox" name="promo-produk" value="${p.id}" ${setIds.has(Number(p.id)) ? 'checked' : ''}>
      <span>${esc(p.nama_barang)} <small style="color:var(--muted)">(${rp(p.harga_jual)})</small></span>
    </label>
  `).join('');
}

function renderTabelPromo() {
  const tbody = $('tabel-promo');
  if (!daftarPromo.length) {
    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:16px">Belum ada kode promo dibuat.</td></tr>';
    return;
  }
  tbody.innerHTML = daftarPromo.map(pr => {
    const ids = (pr.produk_ids || []).map(Number);
    const namaProdukList = ids.map(id => {
      const f = daftarProduk.find(p => Number(p.id) === id);
      return f ? f.nama_barang : null;
    }).filter(Boolean);

    const statusBadge = pr.aktif
      ? '<span class="role-badge">Aktif</span>'
      : '<span class="role-badge kasir">Nonaktif</span>';

    return `
      <tr>
        <td><strong>${esc(pr.kode_promo)}</strong></td>
        <td>${esc(pr.nama_promo)}</td>
        <td><strong>${rp(pr.harga_promo)}</strong></td>
        <td style="font-size:12px">${namaProdukList.length ? esc(namaProdukList.join(', ')) : '-'}</td>
        <td>${statusBadge}</td>
        <td>
          <div class="act-btns">
            <button type="button" class="btn-edit" data-aksi="edit" data-id="${pr.id}">Edit</button>
            <button type="button" class="btn-del" data-aksi="hapus" data-id="${pr.id}">Hapus</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function resetFormPromo() {
  $('p-id').value = '';
  $('form-promo').reset();
  $('p-aktif').value = 'true';
  renderChecklistProdukPromo([]);
  $('promo-judul').textContent = 'Buat Kode Promo Baru';
  $('btn-simpan-promo').textContent = 'Simpan Promo';
  $('btn-batal-promo').hidden = true;
}

function isiFormEditPromo(id) {
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');
  const pr = daftarPromo.find(x => x.id === id);
  if (!pr) return;
  $('p-id').value = pr.id;
  $('p-kode').value = pr.kode_promo;
  $('p-nama').value = pr.nama_promo;
  $('p-harga').value = pr.harga_promo;
  $('p-aktif').value = pr.aktif ? 'true' : 'false';
  renderChecklistProdukPromo(pr.produk_ids || []);
  $('promo-judul').textContent = 'Edit Promo: ' + pr.kode_promo;
  $('btn-simpan-promo').textContent = 'Update Promo';
  $('btn-batal-promo').hidden = false;
  $('modal-promo').scrollTo({ top: 0, behavior: 'smooth' });
}

async function simpanPromo(e) {
  e.preventDefault();
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');

  const id = $('p-id').value;
  const kode_promo = $('p-kode').value.trim().toUpperCase();
  const nama_promo = $('p-nama').value.trim();
  const harga_promo = Number($('p-harga').value) || 0;
  const aktif = $('p-aktif').value === 'true';
  const produk_ids = Array.from(document.querySelectorAll('input[name="promo-produk"]:checked'))
    .map(el => Number(el.value));

  if (!kode_promo || !nama_promo) return toast('Kode promo dan nama promo wajib diisi');
  if (harga_promo < 0) return toast('Harga promo tidak boleh minus');
  if (!produk_ids.length) return toast('Pilih minimal 1 barang untuk promo ini');

  const btn = $('btn-simpan-promo');
  btn.disabled = true;
  btn.textContent = 'Menyimpan…';

  const payload = { kode_promo, nama_promo, harga_promo, produk_ids, aktif };
  const { error } = id
    ? await db.from('promo').update(payload).eq('id', id)
    : await db.from('promo').insert([payload]);

  btn.disabled = false;
  btn.textContent = id ? 'Update Promo' : 'Simpan Promo';

  if (error) {
    if (error.code === '23505') return toast('Kode promo sudah dipakai!');
    return toast('Gagal menyimpan promo: ' + error.message);
  }

  toast(id ? 'Promo berhasil diperbarui' : 'Kode promo baru berhasil dibuat');
  resetFormPromo();
  await loadPromo();
}

async function hapusPromo(id) {
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');
  const pr = daftarPromo.find(x => x.id === id);
  if (!pr || !confirm(`Hapus kode promo "${pr.kode_promo}"?`)) return;

  const { error } = await db.from('promo').delete().eq('id', id);
  if (error) return toast('Gagal menghapus promo: ' + error.message);

  toast('Promo dihapus');
  if ($('p-id').value == id) resetFormPromo();
  await loadPromo();
}

// Terapkan Kode Promo di Kasir
async function terapkanKodePromo() {
  const kodeInput = $('input-promo').value.trim().toUpperCase();
  if (!kodeInput) return toast('Masukkan kode promo terlebih dahulu');

  if (!daftarPromo.length) await loadPromo();

  const pr = daftarPromo.find(x => x.kode_promo.toUpperCase() === kodeInput && x.aktif);
  if (!pr) {
    return toast('Kode promo tidak ditemukan atau sudah tidak aktif');
  }

  promoAktif = pr;
  $('input-promo').value = pr.kode_promo;
  $('input-promo').disabled = true;
  $('btn-pakai-promo').hidden = true;
  $('btn-hapus-promo').hidden = false;

  const statusEl = $('promo-status');
  statusEl.textContent = `Promo aktif: ${pr.nama_promo} (${rp(pr.harga_promo)} / item terpilih)`;
  statusEl.hidden = false;

  renderKeranjang();
  toast(`Kode promo ${pr.kode_promo} diterapkan!`);
}

function lepasKodePromo(silent = false) {
  promoAktif = null;
  if ($('input-promo')) {
    $('input-promo').value = '';
    $('input-promo').disabled = false;
  }
  if ($('btn-pakai-promo')) $('btn-pakai-promo').hidden = false;
  if ($('btn-hapus-promo')) $('btn-hapus-promo').hidden = true;
  if ($('promo-status')) $('promo-status').hidden = true;
  if (!silent) {
    renderKeranjang();
    toast('Kode promo dilepas');
  }
}

// Event Listener Kelola Promo & Input Kasir
if ($('btn-buka-promo')) {
  $('btn-buka-promo').addEventListener('click', async () => {
    if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');
    await loadPromo();
    resetFormPromo();
    renderTabelPromo();
    $('modal-promo').showModal();
  });
}
if ($('btn-tutup-promo')) $('btn-tutup-promo').addEventListener('click', () => $('modal-promo').close());
if ($('btn-batal-promo')) $('btn-batal-promo').addEventListener('click', resetFormPromo);
if ($('form-promo')) $('form-promo').addEventListener('submit', simpanPromo);
if ($('tabel-promo')) {
  $('tabel-promo').addEventListener('click', e => {
    const b = e.target.closest('button[data-aksi]');
    if (!b) return;
    const id = Number(b.dataset.id);
    if (b.dataset.aksi === 'edit') isiFormEditPromo(id);
    if (b.dataset.aksi === 'hapus') hapusPromo(id);
  });
}
if ($('btn-pakai-promo')) $('btn-pakai-promo').addEventListener('click', terapkanKodePromo);
if ($('btn-hapus-promo')) $('btn-hapus-promo').addEventListener('click', () => lepasKodePromo(false));
if ($('input-promo')) {
  $('input-promo').addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      e.preventDefault();
      terapkanKodePromo();
    }
  });
}