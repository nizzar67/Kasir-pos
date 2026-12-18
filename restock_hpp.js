(() => {
  const TEMPLATE_HPP_MENU = {
    TEH: [
      { nama: 'ORIGINAL TEH', cup: 5, bahan: ['Teh', 'Gula', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'TEH RASA', cup: 6, bahan: ['Teh', 'Gula', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Serbuk Rasa'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'MILK TEH', cup: 6, bahan: ['Teh', 'Gula', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'SKM'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'BENG BENG TEA', cup: 6, bahan: ['Teh', 'Gula', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Beng-beng'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'CAPPUCINO TEA', cup: 6, bahan: ['Teh', 'Gula', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Cappucino'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'YAKULT TEA', cup: 6, bahan: ['Teh', 'Gula', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Yakult'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'MILO TEA', cup: 6, bahan: ['Teh', 'Gula', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Milo'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'JELLY TEA', cup: 6, bahan: ['Teh', 'Gula', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Jelly'], tetap: ['Listrik, Gas', 'Tenaga'] }
    ],
    CREAMY: [
      { nama: 'GREENTEA LATTE', cup: 1, bahan: ['Serbuk Greentea', 'Krimer', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'SKM'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'RED VELVET', cup: 1, bahan: ['Serbuk Red Velvet', 'Krimer', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'SKM'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'TARO CREAMY LATTE', cup: 1, bahan: ['Serbuk Taro', 'Krimer', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'SKM'], tetap: ['Listrik, Gas', 'Tenaga'] }
    ],
    SEGER: [
      { nama: 'MELON SELASIH', cup: 1, bahan: ['Marjan Melon', 'Gula', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Selasih + Jeruk Nipis'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'MELON YAKULT', cup: 1, bahan: ['Marjan Melon', 'Gula', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Yakult'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'ES JERUK PERAS', cup: 1, bahan: ['Jeruk Peras', 'Gula', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu'], tetap: ['Listrik, Gas', 'Tenaga'] }
    ],
    MILKY: [
      { nama: 'MILK / CHOCO MILK', cup: 1, bahan: ['Krimer', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'SKM'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'JELLY MILK / CHOCO', cup: 1, bahan: ['Krimer', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'SKM', 'Jelly'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'OREO MILK / CHOCO', cup: 1, bahan: ['Krimer', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'SKM', 'Oreo'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'OREO JELLY MILK / CHOCO', cup: 1, bahan: ['Krimer', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'SKM', 'Jelly', 'Oreo'], tetap: ['Listrik, Gas', 'Tenaga'] }
    ],
    JELLY: [
      { nama: 'MILO JELLY', cup: 1, bahan: ['Gula', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'SKM', 'Milo', 'Jelly'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'MILO TANPA JELLY', cup: 1, bahan: ['Gula', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'SKM', 'Milo'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'MANGGA JELLY', cup: 1, bahan: ['Krimer', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'SKM', 'Serbuk Mangga', 'Jelly'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'MANGGA TANPA JELLY', cup: 1, bahan: ['Krimer', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'SKM', 'Serbuk Mangga'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'STROBERI JELLY', cup: 1, bahan: ['Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'SKM', 'Serbuk Stroberi', 'Jelly', 'Cimory'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'STROBERI TANPA JELLY', cup: 1, bahan: ['Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'SKM', 'Serbuk Stroberi', 'Cimory'], tetap: ['Listrik, Gas', 'Tenaga'] }
    ],
    SASHET: [
      { nama: 'ES COKLAT', cup: 1, bahan: ['Champion', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'SKM'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'BENG BENG', cup: 1, bahan: ['Beng-beng', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Gula'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'CHOCOLATOS', cup: 1, bahan: ['Chocolatos', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Gula'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'HILO', cup: 1, bahan: ['Hilo', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Gula'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'Good Day Capucino', cup: 1, bahan: ['Good Day Capucino', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Gula'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'GOOD DAY', cup: 1, bahan: ['Good Day Moca', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Gula'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'GOOD DAY FREZZ', cup: 1, bahan: ['Good Day Moca', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Gula'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'BONTEH MACHA', cup: 1, bahan: ['Bonteh Macha', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Gula'], tetap: ['Listrik, Gas', 'Tenaga'] },
      { nama: 'BONTEH TEH TARIK', cup: 1, bahan: ['Bonteh Teh Tarik', 'Air', 'Gelas Cup', 'Sedotan', 'Plastik Pres', 'Kresek', 'Es Batu', 'Gula'], tetap: ['Listrik, Gas', 'Tenaga'] }
    ]
  };

  let activePgKat = 'MAKANAN';
  let dataPg = [];
  let dataPm = [];
  let daftarHppMenu = [];
  let currentHppId = null;
  let currentHppRows = [];

  const getUserLabel = () => (typeof currentUser !== 'undefined' && currentUser?.nama_lengkap) ? currentUser.nama_lengkap : 'Admin';
  const todayStr = () => (typeof getTanggalWIB === 'function' ? getTanggalWIB() : new Date().toISOString().slice(0, 10));
  const monthStr = () => (typeof getBulanWIB === 'function' ? getBulanWIB() : new Date().toISOString().slice(0, 7));

  function tutupDrawer() {
    if ($('side-drawer')) $('side-drawer').hidden = true;
    if ($('drawer-backdrop')) $('drawer-backdrop').hidden = true;
  }

  // Otomatis pasang tombol tab navigasi di atas modal-restock
  function pastikanTabNavigasiModal() {
    const modal = $('modal-restock');
    if (!modal || $('rh-main-tabs')) return;
    const head = modal.querySelector('.head');
    if (!head) return;

    const bar = document.createElement('div');
    bar.id = 'rh-main-tabs';
    bar.className = 'rh-kat-tabs';
    bar.style.marginBottom = '12px';
    bar.innerHTML = `
      <button type="button" class="rh-kat-btn" data-rh-tab="pengeluaran">Pengeluaran Harian</button>
      <button type="button" class="rh-kat-btn" data-rh-tab="pemasukan">Pemasukan Harian</button>
      <button type="button" class="rh-kat-btn" data-rh-tab="bulanan">Rekap Bulanan</button>
    `;
    bar.addEventListener('click', e => {
      const btn = e.target.closest('button[data-rh-tab]');
      if (!btn) return;
      showRhTab(btn.dataset.rhTab);
    });
    head.insertAdjacentElement('afterend', bar);
  }

  function showRhTab(tab) {
    pastikanTabNavigasiModal();
    ['pengeluaran', 'pemasukan', 'bulanan', 'laba'].forEach(t => {
      const el = $('tab-stok-' + t);
      if (el) el.hidden = t !== tab;
    });

    const bar = $('rh-main-tabs');
    if (bar) {
      bar.hidden = tab === 'laba';
      bar.querySelectorAll('button[data-rh-tab]').forEach(btn => {
        btn.classList.toggle('active', btn.dataset.rhTab === tab);
      });
    }

    const titles = {
      pengeluaran: 'Pengeluaran Harian',
      pemasukan: 'Pemasukan Harian',
      bulanan: 'Rekap Bulanan & Arus Kas',
      laba: 'Hitung HPP & Laba'
    };
    if ($('judul-modal-stok')) $('judul-modal-stok').textContent = titles[tab] || 'Stok & Restock';

    if (tab === 'pengeluaran') loadPengeluaran();
    if (tab === 'pemasukan') loadPemasukan();
    if (tab === 'bulanan') loadBulanan();
    if (tab === 'laba') loadDaftarHpp();
  }

  window.bukaModalRestockBaru = function (tab = 'pengeluaran') {
    pastikanTabNavigasiModal();
    if (!$('modal-restock').open) $('modal-restock').showModal();
    showRhTab(tab);
  };

  // --- 1. PENGELUARAN HARIAN ---
  function hitungJumlahPg() {
    const qty = Number($('pg-qty')?.value) || 0;
    const harga = Number($('pg-harga')?.value) || 0;
    if ($('pg-jumlah')) $('pg-jumlah').value = rp(qty * harga);
  }

  async function loadPengeluaran() {
    const tgl = $('pg-tanggal').value || todayStr();
    $('pg-tanggal').value = tgl;
    $('pg-label-kat').textContent = activePgKat;

    const { data, error } = await db
      .from('pengeluaran_harian')
      .select('*')
      .eq('tanggal', tgl)
      .order('id', { ascending: true });

    if (error) {
      toast('Gagal memuat pengeluaran: ' + error.message);
      return;
    }
    dataPg = data || [];
    renderPengeluaran();
  }

  function renderPengeluaran() {
    const sums = { MAKANAN: 0, MINUMAN: 0, 'LAIN-LAIN': 0, TITIPAN: 0 };
    dataPg.forEach(r => {
      const amt = Number(r.jumlah ?? (Number(r.qty) * Number(r.harga))) || 0;
      if (sums[r.kategori] !== undefined) sums[r.kategori] += amt;
    });
    const totalAll = sums.MAKANAN + sums.MINUMAN + sums['LAIN-LAIN'] + sums.TITIPAN;

    $('pg-tot-makanan').textContent = rp(sums.MAKANAN);
    $('pg-tot-minuman').textContent = rp(sums.MINUMAN);
    $('pg-tot-lain').textContent = rp(sums['LAIN-LAIN']);
    $('pg-tot-titipan').textContent = rp(sums.TITIPAN);
    $('pg-tot-semua').textContent = rp(totalAll);

    const rows = dataPg.filter(r => r.kategori === activePgKat);
    const tbody = $('tabel-pengeluaran');
    if (!rows.length) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--muted);padding:14px">Belum ada pengeluaran kategori ${esc(activePgKat)} pada tanggal ini.</td></tr>`;
      return;
    }
    tbody.innerHTML = rows.map((r, i) => {
      const amt = Number(r.jumlah ?? (Number(r.qty) * Number(r.harga))) || 0;
      return `
        <tr>
          <td>${i + 1}</td>
          <td><strong>${esc(r.nama_item)}</strong></td>
          <td>${r.qty}</td>
          <td>${rp(r.harga)}</td>
          <td><strong>${rp(amt)}</strong></td>
          <td><button type="button" class="btn-del" data-del-pg="${r.id}">Hapus</button></td>
        </tr>
      `;
    }).join('');
  }

  async function simpanPengeluaran(e) {
    e.preventDefault();
    const tanggal = $('pg-tanggal').value || todayStr();
    const nama_item = $('pg-nama').value.trim();
    const qty = Number($('pg-qty').value) || 0;
    const harga = Number($('pg-harga').value) || 0;
    if (!nama_item || qty <= 0) return toast('Nama item dan qty wajib valid');

    const { error } = await db.from('pengeluaran_harian').insert([{
      tanggal,
      kategori: activePgKat,
      nama_item,
      qty,
      harga,
      oleh: getUserLabel()
    }]);
    if (error) return alert('Gagal menyimpan pengeluaran: ' + error.message);

    $('pg-nama').value = '';
    $('pg-qty').value = 1;
    $('pg-harga').value = '';
    hitungJumlahPg();
    toast('Pengeluaran ditambahkan');
    await loadPengeluaran();
  }

  async function hapusPengeluaran(id) {
    if (!confirm('Hapus item pengeluaran ini?')) return;
    const { error } = await db.from('pengeluaran_harian').delete().eq('id', id);
    if (error) return alert('Gagal menghapus: ' + error.message);
    await loadPengeluaran();
  }

  // --- 2. PEMASUKAN HARIAN ---
  function hitungJumlahPm() {
    const m = Number($('pm-makanan')?.value) || 0;
    const min = Number($('pm-minuman')?.value) || 0;
    const q = Number($('pm-qris')?.value) || 0;
    const l = Number($('pm-lebihan')?.value) || 0;
    if ($('pm-jumlah')) $('pm-jumlah').value = rp(m + min + q + l);
  }

  function rentangBulan(bulan) {
    const [y, m] = bulan.split('-').map(Number);
    const start = `${bulan}-01`;
    const lastDay = new Date(y, m, 0).getDate();
    const end = `${bulan}-${String(lastDay).padStart(2, '0')}`;
    return { start, end };
  }

  async function loadPemasukan() {
    const bulan = $('pm-bulan').value || monthStr();
    $('pm-bulan').value = bulan;
    if (!$('pm-tanggal').value) $('pm-tanggal').value = todayStr();

    const { start, end } = rentangBulan(bulan);
    const { data, error } = await db
      .from('pemasukan_harian')
      .select('*')
      .gte('tanggal', start)
      .lte('tanggal', end)
      .order('tanggal', { ascending: true });

    if (error) {
      toast('Gagal memuat pemasukan: ' + error.message);
      return;
    }
    dataPm = data || [];
    renderPemasukan();
  }

  function renderPemasukan() {
    const tbody = $('tabel-pemasukan');
    if (!dataPm.length) {
      tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:var(--muted);padding:14px">Belum ada data pemasukan pada bulan ini.</td></tr>';
      return;
    }
    tbody.innerHTML = dataPm.map(r => {
      const tot = Number(r.jumlah ?? (Number(r.makanan) + Number(r.minuman) + Number(r.qris) + Number(r.lebihan))) || 0;
      return `
        <tr>
          <td><strong>${esc(r.tanggal)}</strong></td>
          <td>${rp(r.makanan)}</td>
          <td>${rp(r.minuman)}</td>
          <td>${rp(r.qris)}</td>
          <td>${rp(r.lebihan)}</td>
          <td><strong>${rp(tot)}</strong></td>
          <td>
            <div class="act-btns">
              <button type="button" class="btn-edit" data-edit-pm="${esc(r.tanggal)}">Edit</button>
              <button type="button" class="btn-del" data-del-pm="${r.id}">Hapus</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }

  async function simpanPemasukan(e) {
    e.preventDefault();
    const tanggal = $('pm-tanggal').value;
    if (!tanggal) return toast('Pilih tanggal');
    const payload = {
      tanggal,
      makanan: Number($('pm-makanan').value) || 0,
      minuman: Number($('pm-minuman').value) || 0,
      qris: Number($('pm-qris').value) || 0,
      lebihan: Number($('pm-lebihan').value) || 0,
      oleh: getUserLabel(),
      updated_at: new Date().toISOString()
    };

    const { error } = await db.from('pemasukan_harian').upsert([payload], { onConflict: 'tanggal' });
    if (error) return alert('Gagal menyimpan pemasukan: ' + error.message);

    $('pm-bulan').value = tanggal.slice(0, 7);
    toast('Pemasukan tanggal ' + tanggal + ' disimpan');
    await loadPemasukan();
  }

  // --- 3. REKAP BULANAN & ARUS KAS ---
  async function loadBulanan() {
    const bulan = $('kb-bulan').value || monthStr();
    $('kb-bulan').value = bulan;
    const { start, end } = rentangBulan(bulan);

    const [resSet, resPg, resPm] = await Promise.all([
      db.from('kas_bulanan_setting').select('*').eq('bulan', bulan).maybeSingle(),
      db.from('pengeluaran_harian').select('tanggal, jumlah, qty, harga').gte('tanggal', start).lte('tanggal', end),
      db.from('pemasukan_harian').select('tanggal, jumlah, makanan, minuman, qris, lebihan').gte('tanggal', start).lte('tanggal', end)
    ]);

    const saldoAwal = Number(resSet.data?.saldo_awal) || 0;
    $('kb-saldo-awal').value = saldoAwal;

    const mapTgl = {};
    (resPg.data || []).forEach(r => {
      if (!mapTgl[r.tanggal]) mapTgl[r.tanggal] = { keluar: 0, masuk: 0 };
      mapTgl[r.tanggal].keluar += Number(r.jumlah ?? (Number(r.qty) * Number(r.harga))) || 0;
    });
    (resPm.data || []).forEach(r => {
      if (!mapTgl[r.tanggal]) mapTgl[r.tanggal] = { keluar: 0, masuk: 0 };
      mapTgl[r.tanggal].masuk += Number(r.jumlah ?? (Number(r.makanan) + Number(r.minuman) + Number(r.qris) + Number(r.lebihan))) || 0;
    });

    const sortedDates = Object.keys(mapTgl).sort();
    let totKeluar = 0;
    let totMasuk = 0;

    sortedDates.forEach(d => {
      totKeluar += mapTgl[d].keluar;
      totMasuk += mapTgl[d].masuk;
    });

    const labaBersih = totMasuk - totKeluar;
    const saldoAkhir = saldoAwal + labaBersih;

    $('kb-val-awal').textContent = rp(saldoAwal);
    $('kb-val-keluar').textContent = rp(totKeluar);
    $('kb-val-masuk').textContent = rp(totMasuk);
    $('kb-val-laba').textContent = (labaBersih < 0 ? '- ' : '') + rp(Math.abs(labaBersih));
    $('kb-val-akhir').textContent = (saldoAkhir < 0 ? '- ' : '') + rp(Math.abs(saldoAkhir));

    const tbody = $('tabel-bulanan');
    if (!sortedDates.length) {
      tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:14px">Belum ada catatan arus kas pada bulan ini.</td></tr>';
      return;
    }
    tbody.innerHTML = sortedDates.map(d => {
      const k = mapTgl[d].keluar;
      const m = mapTgl[d].masuk;
      const sel = m - k;
      return `
        <tr>
          <td><strong>${esc(d)}</strong></td>
          <td>${rp(k)}</td>
          <td>${rp(m)}</td>
          <td style="font-weight:700">${sel < 0 ? '- ' : ''}${rp(Math.abs(sel))}</td>
        </tr>
      `;
    }).join('');
  }

  async function simpanSaldoAwal() {
    const bulan = $('kb-bulan').value || monthStr();
    const saldo_awal = Number($('kb-saldo-awal').value) || 0;
    const { error } = await db.from('kas_bulanan_setting').upsert([{
      bulan,
      saldo_awal,
      updated_at: new Date().toISOString()
    }], { onConflict: 'bulan' });
    if (error) return alert('Gagal menyimpan saldo awal: ' + error.message);
    toast('Saldo awal disimpan');
    await loadBulanan();
  }

  // --- 4. HITUNG HPP & LABA PER MENU ---
  async function loadDaftarHpp() {
    const { data, error } = await db.from('hpp_menu').select('*').order('kategori').order('nama_menu');
    if (error) {
      toast('Gagal memuat menu HPP: ' + error.message);
      return;
    }
    daftarHppMenu = data || [];
    renderChipsHpp();
    if (!currentHppId && !currentHppRows.length) resetFormHpp();
  }

  function renderChipsHpp() {
    const wrap = $('hpp-menu-chips');
    if (!daftarHppMenu.length) {
      wrap.innerHTML = '<span style="font-size:12px;color:var(--muted)">Belum ada menu HPP tersimpan. Klik "+ Tambah Template" atau "+ Menu Kosong".</span>';
      return;
    }
    wrap.innerHTML = daftarHppMenu.map(m =>
      `<button type="button" class="rh-kat-btn ${currentHppId === m.id ? 'active' : ''}" data-load-hpp="${m.id}">${esc(m.nama_menu)} (${esc(m.kategori)})</button>`
    ).join('');
  }

  function resetFormHpp() {
    currentHppId = null;
    $('hpp-kategori').value = '';
    $('hpp-nama').value = '';
    $('hpp-cup').value = 1;
    $('hpp-jual').value = '';
    currentHppRows = [{ nama_bahan: '', harga_beli: '', isi: '', yang_dipakai: '', is_biaya_tetap: false, estimasi_manual: '' }];
    $('btn-hapus-hpp').hidden = true;
    renderChipsHpp();
    renderHppRows();
  }

  async function bukaMenuHpp(id) {
    const menu = daftarHppMenu.find(x => Number(x.id) === Number(id));
    if (!menu) return;
    const { data, error } = await db
      .from('hpp_bahan')
      .select('*')
      .eq('menu_id', menu.id)
      .order('urutan', { ascending: true });

    if (error) return alert('Gagal memuat bahan: ' + error.message);

    currentHppId = menu.id;
    $('hpp-kategori').value = menu.kategori;
    $('hpp-nama').value = menu.nama_menu;
    $('hpp-cup').value = menu.jumlah_cup;
    $('hpp-jual').value = menu.harga_jual;
    currentHppRows = (data || []).map(b => {
      const hasManual = b.estimasi_manual !== null && b.estimasi_manual !== undefined && (b.is_biaya_tetap || Number(b.estimasi_manual) > 0);
      return {
        nama_bahan: b.nama_bahan || '',
        harga_beli: b.harga_beli ?? '',
        isi: b.isi ?? '',
        yang_dipakai: b.yang_dipakai ?? '',
        is_biaya_tetap: !!b.is_biaya_tetap,
        estimasi_manual: hasManual ? b.estimasi_manual : ''
      };
    });
    $('btn-hapus-hpp').hidden = false;
    renderChipsHpp();
    renderHppRows();
  }

  function estimasiBaris(row) {
    if (row.is_biaya_tetap) return Number(row.estimasi_manual) || 0;
    if (row.estimasi_manual !== '' && row.estimasi_manual !== null && row.estimasi_manual !== undefined) {
      return Number(row.estimasi_manual) || 0;
    }
    const beli = Number(row.harga_beli) || 0;
    const isi = Number(row.isi) || 0;
    const pakai = Number(row.yang_dipakai) || 0;
    if (beli > 0 && isi > 0 && pakai > 0) return (beli / isi) * pakai;
    return 0;
  }

  function hitungRingkasanHpp() {
    const cup = Math.max(0.01, Number($('hpp-cup').value) || 1);
    const hargaJual = Number($('hpp-jual').value) || 0;
    const totalHpp = currentHppRows.reduce((sum, r) => sum + estimasiBaris(r), 0);
    const labaKotor = hargaJual * cup;
    const labaBersihBatch = labaKotor - totalHpp;
    const labaBersihCup = labaBersihBatch / cup;

    $('hpp-res-total').textContent = rp(Math.round(totalHpp));
    $('hpp-res-kotor').textContent = rp(Math.round(labaKotor));
    $('hpp-res-bersih-batch').textContent = (labaBersihBatch < 0 ? '- ' : '') + rp(Math.round(Math.abs(labaBersihBatch)));
    $('hpp-res-bersih-cup').textContent = (labaBersihCup < 0 ? '- ' : '') + rp(Math.round(Math.abs(labaBersihCup)));
  }

  function renderHppRows() {
    const tbody = $('tabel-hpp-bahan');
    tbody.innerHTML = currentHppRows.map((r, i) => {
      const est = estimasiBaris(r);
      const isManual = r.is_biaya_tetap || (r.estimasi_manual !== '' && r.estimasi_manual !== null && r.estimasi_manual !== undefined);
      const estVal = isManual ? r.estimasi_manual : (est > 0 ? Math.round(est) : '');
      return `
        <tr>
          <td><input class="rh-inp-tbl" data-hpp-idx="${i}" data-hpp-field="nama_bahan" value="${esc(r.nama_bahan)}" placeholder="Nama bahan"></td>
          <td>${r.is_biaya_tetap ? '<span style="font-size:12px;color:var(--muted)">Biaya Tetap</span>' : `<input type="number" class="rh-inp-tbl rh-num" data-hpp-idx="${i}" data-hpp-field="harga_beli" value="${esc(r.harga_beli)}" placeholder="0">`}</td>
          <td>${r.is_biaya_tetap ? '—' : `<input type="number" step="any" class="rh-inp-tbl rh-num" data-hpp-idx="${i}" data-hpp-field="isi" value="${esc(r.isi)}" placeholder="0">`}</td>
          <td>${r.is_biaya_tetap ? '—' : `<input type="number" step="any" class="rh-inp-tbl rh-num" data-hpp-idx="${i}" data-hpp-field="yang_dipakai" value="${esc(r.yang_dipakai)}" placeholder="0">`}</td>
          <td><input type="number" class="rh-inp-tbl rh-num" data-hpp-idx="${i}" data-hpp-field="estimasi_manual" data-hpp-est-inp="${i}" value="${esc(estVal)}" placeholder="Otomatis / manual"></td>
          <td><button type="button" class="btn-del" data-del-hpp-row="${i}">Hapus</button></td>
        </tr>
      `;
    }).join('');
    hitungRingkasanHpp();
  }

  async function simpanMenuHpp() {
    const kategori = $('hpp-kategori').value.trim().toUpperCase();
    const nama_menu = $('hpp-nama').value.trim();
    const jumlah_cup = Number($('hpp-cup').value) || 1;
    const harga_jual = Number($('hpp-jual').value) || 0;

    if (!kategori || !nama_menu) return alert('Kategori dan Nama Menu wajib diisi.');

    let menuId = currentHppId;
    if (menuId) {
      const { error } = await db.from('hpp_menu').update({
        kategori, nama_menu, jumlah_cup, harga_jual, updated_at: new Date().toISOString()
      }).eq('id', menuId);
      if (error) return alert('Gagal update menu HPP: ' + error.message);
      await db.from('hpp_bahan').delete().eq('menu_id', menuId);
    } else {
      const { data, error } = await db.from('hpp_menu').insert([{
        kategori, nama_menu, jumlah_cup, harga_jual
      }]).select().single();
      if (error) return alert('Gagal simpan menu HPP: ' + error.message);
      menuId = data.id;
    }

    const bahanPayload = currentHppRows
      .filter(r => String(r.nama_bahan || '').trim() !== '')
      .map((r, idx) => ({
        menu_id: menuId,
        nama_bahan: r.nama_bahan.trim(),
        harga_beli: r.is_biaya_tetap ? null : (r.harga_beli === '' ? null : Number(r.harga_beli)),
        isi: r.is_biaya_tetap ? null : (r.isi === '' ? null : Number(r.isi)),
        yang_dipakai: r.is_biaya_tetap ? null : (r.yang_dipakai === '' ? null : Number(r.yang_dipakai)),
        is_biaya_tetap: !!r.is_biaya_tetap,
        estimasi_manual: r.is_biaya_tetap
          ? (Number(r.estimasi_manual) || 0)
          : (r.estimasi_manual !== '' && r.estimasi_manual !== null && r.estimasi_manual !== undefined ? Number(r.estimasi_manual) : null),
        urutan: idx
      }));

    if (bahanPayload.length) {
      const { error } = await db.from('hpp_bahan').insert(bahanPayload);
      if (error) return alert('Gagal simpan rincian bahan: ' + error.message);
    }

    currentHppId = menuId;
    $('btn-hapus-hpp').hidden = false;
    toast('Menu HPP "' + nama_menu + '" tersimpan');
    await loadDaftarHpp();
  }

  async function hapusMenuHpp() {
    if (!currentHppId) return;
    if (!confirm('Hapus menu HPP ini beserta seluruh bahannya?')) return;
    const { error } = await db.from('hpp_menu').delete().eq('id', currentHppId);
    if (error) return alert('Gagal menghapus menu HPP: ' + error.message);
    toast('Menu HPP dihapus');
    resetFormHpp();
    await loadDaftarHpp();
  }

  // --- TEMPLATE PICKER ---
  function renderTemplateList() {
    const q = ($('cari-template-hpp')?.value || '').trim().toLowerCase();
    const items = [];
    Object.entries(TEMPLATE_HPP_MENU).forEach(([kat, list]) => {
      list.forEach((tpl, idx) => {
        if (q && !tpl.nama.toLowerCase().includes(q) && !kat.toLowerCase().includes(q)) return;
        items.push(`
          <button type="button" class="rh-tpl-item" data-pick-tpl="${kat}||${idx}">
            <strong>${esc(tpl.nama)}</strong>
            <small>${esc(kat)} • ${tpl.bahan.length} bahan + ${tpl.tetap.length} biaya tetap</small>
          </button>
        `);
      });
    });
    $('list-template-hpp').innerHTML = items.join('') || '<div style="color:var(--muted);font-size:13px">Template tidak ditemukan.</div>';
  }

  function terapkanTemplate(kat, idx) {
    const tpl = TEMPLATE_HPP_MENU[kat]?.[idx];
    if (!tpl) return;
    currentHppId = null;
    $('hpp-kategori').value = kat;
    $('hpp-nama').value = tpl.nama;
    $('hpp-cup').value = tpl.cup;
    $('hpp-jual').value = '';
    currentHppRows = [
      ...tpl.bahan.map(n => ({ nama_bahan: n, harga_beli: '', isi: '', yang_dipakai: '', is_biaya_tetap: false, estimasi_manual: '' })),
      ...tpl.tetap.map(n => ({ nama_bahan: n, harga_beli: '', isi: '', yang_dipakai: '', is_biaya_tetap: true, estimasi_manual: '' }))
    ];
    $('btn-hapus-hpp').hidden = true;
    $('modal-template-hpp').close();
    renderChipsHpp();
    renderHppRows();
    toast('Template dimuat — silakan isi harga, isi, dan pemakaian manual.');
  }

  // --- BIND EVENT LISTENERS ---
  document.addEventListener('DOMContentLoaded', () => {
    pastikanTabNavigasiModal();

    // Tombol utama Stok & Restock (langsung buka tab Pengeluaran Harian)
    if ($('btn-buka-restock')) {
      $('btn-buka-restock').addEventListener('click', e => {
        e.preventDefault();
        e.stopImmediatePropagation();
        tutupDrawer();
        bukaModalRestockBaru('pengeluaran');
      }, true);
    }

    // Banner Stok Menipis -> Daftar Belanja
    if ($('btn-lihat-belanja')) {
      $('btn-lihat-belanja').addEventListener('click', e => {
        e.preventDefault();
        e.stopImmediatePropagation();
        bukaModalRestockBaru('pengeluaran');
      }, true);
    }

    // Submenu accordion Stok & Restock
    if ($('submenu-restock')) {
      $('submenu-restock').addEventListener('click', e => {
        const btn = e.target.closest('button[data-open-stok-tab]');
        if (!btn) return;
        e.preventDefault();
        e.stopImmediatePropagation();
        tutupDrawer();
        bukaModalRestockBaru(btn.dataset.openStokTab);
      }, true);
    }

    // Tombol terpisah Hitung HPP & Laba
    if ($('btn-buka-laba')) {
      $('btn-buka-laba').addEventListener('click', e => {
        e.preventDefault();
        e.stopImmediatePropagation();
        tutupDrawer();
        bukaModalRestockBaru('laba');
      }, true);
    }

    if ($('btn-tutup-restock')) $('btn-tutup-restock').addEventListener('click', () => $('modal-restock').close());

    // Pengeluaran
    if ($('pg-tanggal')) $('pg-tanggal').addEventListener('change', loadPengeluaran);
    if ($('pg-kat-tabs')) {
      $('pg-kat-tabs').addEventListener('click', e => {
        const b = e.target.closest('button[data-pg-kat]');
        if (!b) return;
        activePgKat = b.dataset.pgKat;
        document.querySelectorAll('#pg-kat-tabs .rh-kat-btn').forEach(x => x.classList.toggle('active', x === b));
        $('pg-label-kat').textContent = activePgKat;
        renderPengeluaran();
      });
    }
    if ($('pg-qty')) $('pg-qty').addEventListener('input', hitungJumlahPg);
    if ($('pg-harga')) $('pg-harga').addEventListener('input', hitungJumlahPg);
    if ($('form-pengeluaran')) $('form-pengeluaran').addEventListener('submit', simpanPengeluaran);
    if ($('tabel-pengeluaran')) {
      $('tabel-pengeluaran').addEventListener('click', e => {
        const b = e.target.closest('button[data-del-pg]');
        if (b) hapusPengeluaran(b.dataset.delPg);
      });
    }

    // Pemasukan
    ['pm-makanan', 'pm-minuman', 'pm-qris', 'pm-lebihan'].forEach(id => {
      if ($(id)) $(id).addEventListener('input', hitungJumlahPm);
    });
    if ($('pm-bulan')) $('pm-bulan').addEventListener('change', loadPemasukan);
    if ($('form-pemasukan')) $('form-pemasukan').addEventListener('submit', simpanPemasukan);
    if ($('tabel-pemasukan')) {
      $('tabel-pemasukan').addEventListener('click', async e => {
        const bEdit = e.target.closest('button[data-edit-pm]');
        if (bEdit) {
          const row = dataPm.find(x => x.tanggal === bEdit.dataset.editPm);
          if (!row) return;
          $('pm-tanggal').value = row.tanggal;
          $('pm-makanan').value = row.makanan;
          $('pm-minuman').value = row.minuman;
          $('pm-qris').value = row.qris;
          $('pm-lebihan').value = row.lebihan;
          hitungJumlahPm();
          return;
        }
        const bDel = e.target.closest('button[data-del-pm]');
        if (bDel && confirm('Hapus data pemasukan tanggal ini?')) {
          const { error } = await db.from('pemasukan_harian').delete().eq('id', bDel.dataset.delPm);
          if (error) return alert('Gagal menghapus: ' + error.message);
          await loadPemasukan();
        }
      });
    }

    // Bulanan
    if ($('kb-bulan')) $('kb-bulan').addEventListener('change', loadBulanan);
    if ($('btn-simpan-saldo-awal')) $('btn-simpan-saldo-awal').addEventListener('click', simpanSaldoAwal);

    // HPP
    if ($('hpp-cup')) $('hpp-cup').addEventListener('input', hitungRingkasanHpp);
    if ($('hpp-jual')) $('hpp-jual').addEventListener('input', hitungRingkasanHpp);
    if ($('btn-menu-hpp-baru')) $('btn-menu-hpp-baru').addEventListener('click', resetFormHpp);
    if ($('btn-tambah-baris-bahan')) {
      $('btn-tambah-baris-bahan').addEventListener('click', () => {
        currentHppRows.push({ nama_bahan: '', harga_beli: '', isi: '', yang_dipakai: '', is_biaya_tetap: false, estimasi_manual: '' });
        renderHppRows();
      });
    }
    if ($('btn-tambah-biaya-tetap')) {
      $('btn-tambah-biaya-tetap').addEventListener('click', () => {
        currentHppRows.push({ nama_bahan: '', harga_beli: '', isi: '', yang_dipakai: '', is_biaya_tetap: true, estimasi_manual: '' });
        renderHppRows();
      });
    }
    if ($('btn-simpan-hpp')) $('btn-simpan-hpp').addEventListener('click', simpanMenuHpp);
    if ($('btn-hapus-hpp')) $('btn-hapus-hpp').addEventListener('click', hapusMenuHpp);
    if ($('hpp-menu-chips')) {
      $('hpp-menu-chips').addEventListener('click', e => {
        const b = e.target.closest('button[data-load-hpp]');
        if (b) bukaMenuHpp(b.dataset.loadHpp);
      });
    }
    if ($('tabel-hpp-bahan')) {
      $('tabel-hpp-bahan').addEventListener('input', e => {
        const inp = e.target.closest('input[data-hpp-idx]');
        if (!inp) return;
        const idx = Number(inp.dataset.hppIdx);
        const field = inp.dataset.hppField;
        currentHppRows[idx][field] = inp.value;

        if (field === 'harga_beli' || field === 'isi' || field === 'yang_dipakai') {
          currentHppRows[idx].estimasi_manual = '';
          const estInp = document.querySelector(`input[data-hpp-est-inp="${idx}"]`);
          if (estInp) {
            const est = estimasiBaris(currentHppRows[idx]);
            estInp.value = est > 0 ? Math.round(est) : '';
          }
        }
        hitungRingkasanHpp();
      });
      $('tabel-hpp-bahan').addEventListener('click', e => {
        const b = e.target.closest('button[data-del-hpp-row]');
        if (!b) return;
        currentHppRows.splice(Number(b.dataset.delHppRow), 1);
        renderHppRows();
      });
    }

    // Template Modal
    if ($('btn-buka-template-hpp')) {
      $('btn-buka-template-hpp').addEventListener('click', () => {
        $('cari-template-hpp').value = '';
        renderTemplateList();
        $('modal-template-hpp').showModal();
      });
    }
    if ($('btn-tutup-template-hpp')) $('btn-tutup-template-hpp').addEventListener('click', () => $('modal-template-hpp').close());
    if ($('cari-template-hpp')) $('cari-template-hpp').addEventListener('input', renderTemplateList);
    if ($('list-template-hpp')) {
      $('list-template-hpp').addEventListener('click', e => {
        const b = e.target.closest('button[data-pick-tpl]');
        if (!b) return;
        const [kat, idx] = b.dataset.pickTpl.split('||');
        terapkanTemplate(kat, Number(idx));
      });
    }
  });
})();
