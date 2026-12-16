const SESSION_KEY = 'kasir_pos_user_session';

function bukaDrawerMenu() {
  if ($('drawer-backdrop')) $('drawer-backdrop').hidden = false;
  if ($('side-drawer')) $('side-drawer').hidden = false;
}

function tutupDrawerMenu() {
  if ($('drawer-backdrop')) $('drawer-backdrop').hidden = true;
  if ($('side-drawer')) $('side-drawer').hidden = true;
}

function terapkanHakAkses() {
  const admin = isAdmin();
  $('ui-nama-user').textContent = userAktif.nama_lengkap;
  $('ui-role-badge').textContent = admin ? 'Admin' : 'Pegawai';
  $('ui-role-badge').className = 'role-badge ' + (admin ? 'admin' : 'kasir');

  $('btn-buka-kelola').hidden = !admin;
  if ($('label-menu-admin')) $('label-menu-admin').hidden = !admin;
  if ($('btn-buka-promo')) $('btn-buka-promo').hidden = !admin;
  if ($('btn-buka-audit')) $('btn-buka-audit').hidden = !admin;
  $('btn-buka-akun').hidden = !admin;
}

function masukKeAplikasi(user) {
  userAktif = user;
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
  $('view-login').hidden = true;
  $('view-kasir').hidden = false;
  tutupDrawerMenu();
  terapkanHakAkses();
  renderKeranjang();
  loadProduk();
  loadPromo();
  if (typeof cekShiftAktif === 'function') cekShiftAktif();
}

function keluarAplikasi() {
  tutupDrawerMenu();
  userAktif = null;
  keranjang = [];
  lepasKodePromo(true);
  localStorage.removeItem(SESSION_KEY);
  $('view-kasir').hidden = true;
  $('view-login').hidden = false;
  $('form-login').reset();
}

async function prosesLogin(e) {
  e.preventDefault();
  const username = $('login-user').value.trim().toLowerCase();
  const pin = $('login-pin').value.trim();
  if (!username || !pin) return;

  const btn = $('btn-login');
  btn.disabled = true;
  btn.textContent = 'Memeriksa…';

  const { data, error } = await db.rpc('login_pengguna', {
    p_username: username,
    p_pin: pin
  });

  btn.disabled = false;
  btn.textContent = 'Masuk';

  if (error) {
    toast('Gagal menghubungi server: ' + error.message);
    return;
  }
  if (!data || !data.length) {
    toast('Username atau sandi salah!');
    return;
  }

  masukKeAplikasi(data[0]);
  toast(`Selamat datang, ${data[0].nama_lengkap}`);
}

// --- KELOLA AKUN & SANDI (KHUSUS ADMIN) ---
async function loadDaftarAkun() {
  const tbody = $('tabel-akun');
  tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:14px">Memuat daftar pengguna…</td></tr>';

  const { data, error } = await db.from('pengguna').select('*').order('id');
  if (error) {
    tbody.innerHTML = `<tr><td colspan="5" style="color:var(--danger);padding:12px">Gagal memuat akun: ${esc(error.message)}</td></tr>`;
    return;
  }
  daftarAkun = data || [];
  renderTabelAkun();
}

function renderTabelAkun() {
  const tbody = $('tabel-akun');
  if (!daftarAkun.length) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:14px">Belum ada data akun terbaca.</td></tr>';
    return;
  }

  tbody.innerHTML = daftarAkun.map(u => `
    <tr>
      <td><strong>${esc(u.username)}</strong></td>
      <td>${esc(u.nama_lengkap)}</td>
      <td><span class="role-badge ${u.role === 'admin' ? 'admin' : 'kasir'}">${u.role === 'admin' ? 'Admin' : 'Pegawai'}</span></td>
      <td><code>${esc(u.pin)}</code></td>
      <td>
        <div class="act-btns">
          <button type="button" class="btn-edit" data-aksi="edit" data-id="${esc(u.id)}">Edit / Ubah Sandi</button>
          ${String(u.id) !== String(userAktif.id) ? `<button type="button" class="btn-del" data-aksi="hapus" data-id="${esc(u.id)}">Hapus</button>` : ''}
        </div>
      </td>
    </tr>
  `).join('');
}

function resetFormAkun() {
  $('u-id').value = '';
  $('form-akun').reset();
  $('u-username').disabled = false;
  $('akun-judul').textContent = 'Buat Akun Pegawai / Admin';
  $('label-u-pin').textContent = 'Sandi / PIN Baru *';
  $('btn-simpan-akun').textContent = 'Simpan Akun';
  $('btn-batal-akun').hidden = true;
}

function isiFormEditAkun(id) {
  const u = daftarAkun.find(x => String(x.id) === String(id));
  if (!u) return;
  $('u-id').value = u.id;
  $('u-username').value = u.username;
  $('u-username').disabled = false;
  $('u-nama').value = u.nama_lengkap;
  $('u-role').value = u.role;
  $('u-pin').value = u.pin;
  $('akun-judul').textContent = 'Edit Akun & Ganti Sandi: ' + u.username;
  $('label-u-pin').textContent = 'Sandi / PIN Baru *';
  $('btn-simpan-akun').textContent = 'Update Akun & Sandi';
  $('btn-batal-akun').hidden = false;
  $('modal-akun').scrollTo({ top: 0, behavior: 'smooth' });
}

async function simpanAkun(e) {
  e.preventDefault();
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');

  const id = $('u-id').value;
  const username = $('u-username').value.trim().toLowerCase();
  const nama_lengkap = $('u-nama').value.trim();
  const role = $('u-role').value;
  const pin = $('u-pin').value.trim();

  if (!nama_lengkap || !pin || !username) return toast('Lengkapi semua data akun');

  const btn = $('btn-simpan-akun');
  btn.disabled = true;
  btn.textContent = 'Menyimpan…';

  const { error } = id
    ? await db.from('pengguna').update({ username, nama_lengkap, role, pin }).eq('id', id)
    : await db.from('pengguna').insert([{ username, nama_lengkap, role, pin }]);

  btn.disabled = false;
  btn.textContent = id ? 'Update Akun & Sandi' : 'Simpan Akun';

  if (error) {
    if (error.code === '23505') toast('Username sudah dipakai!');
    else toast('Gagal menyimpan akun: ' + error.message);
    return;
  }

  await catatAudit(id ? 'EDIT_AKUN' : 'BUAT_AKUN', `${id ? 'Memperbarui' : 'Membuat'} akun ${username} (${role})`);
  toast(id ? 'Akun & sandi berhasil diperbarui' : 'Akun baru berhasil dibuat');

  if (id && String(id) === String(userAktif.id)) {
    userAktif.username = username;
    userAktif.nama_lengkap = nama_lengkap;
    userAktif.role = role;
    localStorage.setItem(SESSION_KEY, JSON.stringify(userAktif));
    terapkanHakAkses();
  }
  resetFormAkun();
  await loadDaftarAkun();
}

async function hapusAkun(id) {
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');
  if (String(id) === String(userAktif.id)) return toast('Tidak bisa menghapus akun sendiri');
  const u = daftarAkun.find(x => String(x.id) === String(id));
  if (!u || !confirm(`Hapus akun "${u.nama_lengkap}" (${u.username})?`)) return;

  const { error } = await db.from('pengguna').delete().eq('id', id);
  if (error) return toast('Gagal menghapus akun: ' + error.message);
  await catatAudit('HAPUS_AKUN', `Menghapus akun ${u.nama_lengkap} (${u.username})`);
  toast('Akun dihapus');
  await loadDaftarAkun();
}

// Event Listener Drawer Menu Samping
if ($('btn-toggle-menu')) $('btn-toggle-menu').addEventListener('click', bukaDrawerMenu);
if ($('btn-close-drawer')) $('btn-close-drawer').addEventListener('click', tutupDrawerMenu);
if ($('drawer-backdrop')) $('drawer-backdrop').addEventListener('click', tutupDrawerMenu);
if ($('side-drawer')) {
  $('side-drawer').addEventListener('click', e => {
    if (e.target.closest('.drawer-item')) tutupDrawerMenu();
  });
}

// Event Listener Auth & Akun
$('form-login').addEventListener('submit', prosesLogin);
$('btn-logout').addEventListener('click', keluarAplikasi);
$('btn-buka-akun').addEventListener('click', async () => {
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');
  resetFormAkun();
  $('modal-akun').showModal();
  await loadDaftarAkun();
});
$('btn-tutup-akun').addEventListener('click', () => $('modal-akun').close());
$('btn-batal-akun').addEventListener('click', resetFormAkun);
$('form-akun').addEventListener('submit', simpanAkun);
$('tabel-akun').addEventListener('click', e => {
  const b = e.target.closest('button[data-aksi]');
  if (!b) return;
  const id = b.dataset.id;
  if (b.dataset.aksi === 'edit') isiFormEditAkun(id);
  if (b.dataset.aksi === 'hapus') hapusAkun(id);
});

// Cek Sesi Tersimpan saat Halaman Dibuka
(function initSession() {
  try {
    const saved = localStorage.getItem(SESSION_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.id && parsed.role) {
        masukKeAplikasi(parsed);
        return;
      }
    }
  } catch (e) {}
  $('view-login').hidden = false;
  $('view-kasir').hidden = true;
})();
