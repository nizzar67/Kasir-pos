async function prosesLogin(e) {
  e.preventDefault();
  const username = $('login-user').value.trim().toLowerCase();
  const pin = $('login-pin').value.trim();
  const btn = $('btn-login');

  btn.disabled = true;
  btn.textContent = 'Memeriksa…';

  const { data, error } = await db.rpc('cek_login_kasir', {
    p_username: username,
    p_pin: pin
  });

  btn.disabled = false;
  btn.textContent = 'Masuk';

  if (error) return toast('Gagal terhubung ke server: ' + error.message);
  if (!data || !data.length) return toast('Username atau sandi salah!');

  userAktif = data[0];
  sessionStorage.setItem('pos_user', JSON.stringify(userAktif));
  $('form-login').reset();
  aktifkanSesi();
}

function aktifkanSesi() {
  $('view-login').hidden = true;
  $('view-kasir').hidden = false;

  $('ui-nama-user').textContent = userAktif.nama_lengkap;
  const badge = $('ui-role-badge');
  badge.textContent = isAdmin() ? 'Admin' : 'Pegawai';
  badge.classList.toggle('kasir', !isAdmin());

  $('btn-buka-kelola').hidden = !isAdmin();
  $('btn-buka-akun').hidden = !isAdmin();
  $('box-stat-profit').hidden = !isAdmin();
  $('th-profit').hidden = !isAdmin();

  renderKeranjang();
  loadProduk();
}

function logout() {
  userAktif = null;
  keranjang = [];
  sessionStorage.removeItem('pos_user');
  if ($('modal-kelola').open) $('modal-kelola').close();
  if ($('modal-akun').open) $('modal-akun').close();
  if ($('modal-riwayat').open) $('modal-riwayat').close();
  $('view-kasir').hidden = true;
  $('view-login').hidden = false;
  toast('Anda telah keluar');
}

async function loadAkun() {
  if (!isAdmin()) return;
  const { data, error } = await db.rpc('admin_get_pengguna');
  if (error) return toast('Gagal memuat daftar akun: ' + error.message);
  daftarAkun = data || [];
  renderTabelAkun();
}

function renderTabelAkun() {
  const tbody = $('tabel-akun');
  tbody.innerHTML = daftarAkun.map(u => `
    <tr>
      <td><strong>${esc(u.username)}</strong></td>
      <td>${esc(u.nama_lengkap)}</td>
      <td><span class="role-badge ${u.role === 'kasir' ? 'kasir' : ''}">${u.role === 'admin' ? 'Admin' : 'Pegawai'}</span></td>
      <td><span style="color:var(--muted);letter-spacing:2px">••••••</span></td>
      <td>
        <div class="act-btns">
          <button type="button" class="btn-edit" data-aksi="edit" data-id="${u.id}">Edit / Sandi</button>
          ${u.id !== userAktif.id ? `<button type="button" class="btn-del" data-aksi="hapus" data-id="${u.id}">Hapus</button>` : ''}
        </div>
      </td>
    </tr>
  `).join('');
}

function resetFormAkun() {
  $('u-id').value = '';
  $('form-akun').reset();
  $('u-username').disabled = false;
  $('u-pin').required = true;
  $('u-pin').placeholder = 'Masukkan sandi/PIN baru';
  $('akun-judul').textContent = 'Buat Akun Pegawai / Admin';
  $('label-u-pin').textContent = 'Sandi / PIN Baru *';
  $('btn-simpan-akun').textContent = 'Simpan Akun';
  $('btn-batal-akun').hidden = true;
}

function isiEditAkun(id) {
  if (!isAdmin()) return;
  const u = daftarAkun.find(x => x.id === id);
  if (!u) return;
  $('u-id').value = u.id;
  $('u-username').value = u.username;
  $('u-username').disabled = true;
  $('u-nama').value = u.nama_lengkap;
  $('u-role').value = u.role;
  $('u-pin').value = '';
  $('u-pin').required = false;
  $('u-pin').placeholder = 'Kosongkan jika tidak diubah';
  $('akun-judul').textContent = 'Edit Akun: ' + u.username;
  $('label-u-pin').textContent = 'Sandi / PIN Baru (Opsional)';
  $('btn-simpan-akun').textContent = 'Update Akun';
  $('btn-batal-akun').hidden = false;
  $('modal-akun').scrollTo({ top: 0, behavior: 'smooth' });
}

async function simpanAkun(e) {
  e.preventDefault();
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');

  const id = $('u-id').value ? Number($('u-id').value) : null;
  const username = $('u-username').value.trim().toLowerCase().replace(/\s+/g, '');
  const nama_lengkap = $('u-nama').value.trim();
  const role = $('u-role').value;
  const pin = $('u-pin').value.trim();

  if (!username || !nama_lengkap) return toast('Username dan nama wajib diisi');
  if (!id && !pin) return toast('Sandi/PIN wajib diisi untuk akun baru');

  const btn = $('btn-simpan-akun');
  btn.disabled = true;
  btn.textContent = 'Menyimpan…';

  const { error } = await db.rpc('admin_simpan_pengguna', {
    p_id: id,
    p_username: username,
    p_nama: nama_lengkap,
    p_role: role,
    p_pin: pin
  });

  btn.disabled = false;

  if (error) {
    btn.textContent = id ? 'Update Akun' : 'Simpan Akun';
    if (error.code === '23505') return toast('Username sudah digunakan!');
    return toast('Gagal menyimpan akun: ' + error.message);
  }

  if (id && id === userAktif.id) {
    userAktif.nama_lengkap = nama_lengkap;
    sessionStorage.setItem('pos_user', JSON.stringify(userAktif));
    $('ui-nama-user').textContent = nama_lengkap;
  }

  toast(id ? 'Akun berhasil diperbarui' : 'Akun baru berhasil dibuat');
  resetFormAkun();
  await loadAkun();
}

async function hapusAkun(id) {
  if (!isAdmin()) return;
  if (id === userAktif.id) return toast('Tidak bisa menghapus akun yang sedang aktif');
  const u = daftarAkun.find(x => x.id === id);
  if (!u || !confirm(`Hapus akun "${u.nama_lengkap}" (${u.username})?`)) return;

  const { error } = await db.rpc('admin_hapus_pengguna', { p_id: id });
  if (error) return toast('Gagal menghapus akun: ' + error.message);

  toast('Akun dihapus');
  if ($('u-id').value == id) resetFormAkun();
  await loadAkun();
}

// Event Listener Auth & Akun
$('form-login').addEventListener('submit', prosesLogin);
$('btn-logout').addEventListener('click', logout);
$('btn-buka-akun').addEventListener('click', async () => {
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');
  resetFormAkun();
  $('modal-akun').showModal();
  await loadAkun();
});
$('btn-tutup-akun').addEventListener('click', () => $('modal-akun').close());
$('btn-batal-akun').addEventListener('click', resetFormAkun);
$('form-akun').addEventListener('submit', simpanAkun);
$('tabel-akun').addEventListener('click', e => {
  const b = e.target.closest('button[data-aksi]');
  if (!b) return;
  const id = Number(b.dataset.id);
  if (b.dataset.aksi === 'edit') isiEditAkun(id);
  if (b.dataset.aksi === 'hapus') hapusAkun(id);
});

// Pulihkan sesi saat halaman dibuka/refresh
const sesiTersimpan = sessionStorage.getItem('pos_user');
if (sesiTersimpan) {
  try {
    userAktif = JSON.parse(sesiTersimpan);
    aktifkanSesi();
  } catch {
    sessionStorage.removeItem('pos_user');
  }
}