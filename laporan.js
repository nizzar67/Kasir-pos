let chartInstance = null;

function tampilkanDialogStruk(data) {
  dataStrukAktif = data;
  const metode = data.metode || 'Tunai';
  $('s-judul').textContent = data.judul || 'Detail Struk';
  $('s-inv').textContent = `${data.noInvoice} • ${data.tanggal}${data.kasir ? ' • Kasir: ' + data.kasir : ''}`;
  $('s-detail').innerHTML =
    data.rincian.map(r => `<div class="row"><span>${esc(r.nama)} × ${r.qty}</span><span>${rp(r.sub)}</span></div>`).join('') +
    `<div class="row" style="margin-top:8px;font-weight:800"><span>Total</span><span>${rp(data.total)}</span></div>
     <div class="row"><span>Metode</span><span>${esc(metode)}</span></div>
     <div class="row"><span>Bayar</span><span>${rp(data.bayar)}</span></div>
     <div class="row" style="font-weight:800;color:var(--accent)"><span>Kembalian</span><span>${rp(data.kembalian)}</span></div>`;
  $('struk').showModal();
}

function cetakStrukThermal() {
  if (!dataStrukAktif) return;
  const d = dataStrukAktif;
  const metode = d.metode || 'Tunai';
  $('print-area').innerHTML = `
    <div class="p-center p-bold" style="font-size:13px">${esc(NAMA_TOKO)}</div>
    <div class="p-center">${esc(ALAMAT_TOKO)}</div>
    <div class="p-line"></div>
    <div>No : ${esc(d.noInvoice)}</div>
    <div>Tgl: ${esc(d.tanggal)}</div>
    ${d.kasir ? `<div>Ksr: ${esc(d.kasir)}</div>` : ''}
    <div>Byr: ${esc(metode)}</div>
    <div class="p-line"></div>
    ${d.rincian.map(r => `
      <div>${esc(r.nama)}</div>
      <div class="p-row">
        <span>${r.qty} x ${Number(r.harga).toLocaleString('id-ID')}</span>
        <span>${Number(r.sub).toLocaleString('id-ID')}</span>
      </div>
    `).join('')}
    <div class="p-line"></div>
    <div class="p-row p-bold"><span>TOTAL</span><span>${rp(d.total)}</span></div>
    <div class="p-row"><span>BAYAR (${esc(metode)})</span><span>${rp(d.bayar)}</span></div>
    <div class="p-row p-bold"><span>KEMBALI</span><span>${rp(d.kembalian)}</span></div>
    <div class="p-line"></div>
    <div class="p-center">Terima kasih atas kunjungan Anda</div>
  `;
  window.print();
}

async function loadRiwayat() {
  const tbody = $('tabel-riwayat');
  const tbodyProduk = $('tabel-produk-terjual');
  tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:16px">Memuat data laporan…</td></tr>';
  if (tbodyProduk) tbodyProduk.innerHTML = '';

  const mode = $('filter-periode').value;
  let query = db
    .from('transaksi')
    .select(`
      id, no_invoice, total_harga, bayar, kembalian, tanggal, kasir_nama, metode_bayar,
      transaksi_detail (
        produk_id, qty, harga_satuan, subtotal,
        produk ( nama_barang, harga_modal )
      )
    `)
    .order('tanggal', { ascending: false })
    .limit(500);

  if (mode === 'harian') {
    const tglPilih = $('filter-tgl').value || new Date().toISOString().slice(0, 10);
    const start = new Date(`${tglPilih}T00:00:00`);
    const end = new Date(`${tglPilih}T23:59:59.999`);
    query = query.gte('tanggal', start.toISOString()).lte('tanggal', end.toISOString());
    $('lap-subjudul').textContent = 'Laporan Harian • ' + new Date(tglPilih).toLocaleDateString('id-ID', { dateStyle: 'full' });
  } else if (mode === 'bulanan') {
    const blnPilih = $('filter-bulan').value || new Date().toISOString().slice(0, 7);
    const [thn, bln] = blnPilih.split('-').map(Number);
    const start = new Date(thn, bln - 1, 1, 0, 0, 0);
    const end = new Date(thn, bln, 0, 23, 59, 59, 999);
    query = query.gte('tanggal', start.toISOString()).lte('tanggal', end.toISOString());
    $('lap-subjudul').textContent = 'Laporan Bulanan • ' + start.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  } else {
    $('lap-subjudul').textContent = 'Seluruh riwayat transaksi tersimpan';
  }

  const { data, error } = await query;
  if (error) {
    tbody.innerHTML = `<tr><td colspan="5" style="color:var(--danger);padding:14px">Gagal memuat laporan: ${esc(error.message)}</td></tr>`;
    return;
  }

  $('admin-analytics').hidden = !isAdmin();
  $('box-stat-terlaris').hidden = !isAdmin();

  if (!data.length) {
    $('stat-trx').textContent = '0';
    $('stat-omzet').textContent = 'Rp 0';
    $('stat-rincian-bayar').textContent = 'Tunai Rp 0 • QRIS Rp 0';
    $('stat-profit').textContent = 'Rp 0';
    $('stat-terlaris').textContent = '-';
    $('stat-terlaris-qty').textContent = 'Belum ada penjualan';
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:20px">Belum ada transaksi pada periode ini.</td></tr>';
    if (tbodyProduk) tbodyProduk.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:16px">Belum ada produk terjual.</td></tr>';
    if (chartInstance) { chartInstance.destroy(); chartInstance = null; }
    return;
  }

  window._cacheRiwayat = data;

  let totalOmzet = 0;
  let totalTunai = 0;
  let totalNonTunai = 0;
  let totalProfit = 0;
  const rekapProduk = {};
  const omzetPerTanggal = {};

  tbody.innerHTML = data.map((trx, idx) => {
    const omzetTrx = Number(trx.total_harga) || 0;
    const metode = trx.metode_bayar || 'Tunai';
    totalOmzet += omzetTrx;
    if (metode === 'Tunai') totalTunai += omzetTrx;
    else totalNonTunai += omzetTrx;

    const tglKey = new Date(trx.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
    omzetPerTanggal[tglKey] = (omzetPerTanggal[tglKey] || 0) + omzetTrx;

    const profitTrx = (trx.transaksi_detail || []).reduce((acc, item) => {
      const namaBrg = item.produk ? item.produk.nama_barang : 'Produk Terhapus';
      const modal = item.produk ? Number(item.produk.harga_modal) || 0 : 0;
      const qtyItem = Number(item.qty) || 0;
      const subItem = Number(item.subtotal) || 0;
      const profitItem = (Number(item.harga_satuan) - modal) * qtyItem;

      if (!rekapProduk[namaBrg]) {
        rekapProduk[namaBrg] = { nama: namaBrg, qty: 0, omzet: 0, profit: 0 };
      }
      rekapProduk[namaBrg].qty += qtyItem;
      rekapProduk[namaBrg].omzet += subItem;
      rekapProduk[namaBrg].profit += profitItem;

      return acc + profitItem;
    }, 0);

    totalProfit += profitTrx;
    const waktu = new Date(trx.tanggal).toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'short' });
    const kasirLabel = trx.kasir_nama ? ` • Kasir: ${esc(trx.kasir_nama)}` : '';

    return `
      <tr>
        <td>
          <strong>${esc(trx.no_invoice)}</strong><br>
          <span style="color:var(--muted);font-size:12px">${waktu}${kasirLabel}</span>
        </td>
        <td><span class="pay-tag">${esc(metode)}</span></td>
        <td><strong>${rp(omzetTrx)}</strong></td>
        ${isAdmin() ? `<td style="color:var(--accent);font-weight:700">${rp(profitTrx)}</td>` : ''}
        <td>
          <button type="button" class="btn-edit" data-idx="${idx}">Struk / Detail</button>
        </td>
      </tr>
    `;
  }).join('');

  $('stat-trx').textContent = data.length;
  $('stat-omzet').textContent = rp(totalOmzet);
  $('stat-rincian-bayar').textContent = `Tunai ${rp(totalTunai)} • QRIS ${rp(totalNonTunai)}`;
  $('stat-profit').textContent = rp(totalProfit);

  if (isAdmin()) {
    const daftarTerlaris = Object.values(rekapProduk).sort((a, b) => b.qty - a.qty);

    if (daftarTerlaris.length > 0) {
      const juara = daftarTerlaris[0];
      $('stat-terlaris').textContent = juara.nama;
      $('stat-terlaris-qty').textContent = `${juara.qty} unit terjual`;
    }

    tbodyProduk.innerHTML = daftarTerlaris.map((p, i) => `
      <tr>
        <td><span class="rank-badge ${i === 0 ? 'top1' : ''}">#${i + 1}</span></td>
        <td><strong>${esc(p.nama)}</strong></td>
        <td><strong>${p.qty}</strong> unit</td>
        <td>${rp(p.omzet)}</td>
        <td style="color:var(--accent);font-weight:700">${rp(p.profit)}</td>
      </tr>
    `).join('');

    renderGrafikAdmin(mode, daftarTerlaris, omzetPerTanggal);
  }
}

function renderGrafikAdmin(mode, daftarTerlaris, omzetPerTanggal) {
  const ctx = $('grafik-penjualan');
  if (!ctx) return;
  if (chartInstance) chartInstance.destroy();

  const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const warnaUtama = isDark ? '#2dd4bf' : '#0f766e';
  const warnaTeks = isDark ? '#93a8a1' : '#5b6b66';
  const warnaGrid = isDark ? '#2a3d37' : '#d5dfdb';

  let labels = [];
  let values = [];
  let labelDataset = '';

  if (mode === 'bulanan') {
    $('chart-judul').textContent = 'Grafik Omzet Harian (Bulan Terpilih)';
    const entriTanggal = Object.entries(omzetPerTanggal).reverse();
    labels = entriTanggal.map(([tgl]) => tgl);
    values = entriTanggal.map(([, val]) => val);
    labelDataset = 'Omzet (Rp)';
  } else {
    $('chart-judul').textContent = 'Grafik Produk Terlaris (Top 7 Produk)';
    const top7 = daftarTerlaris.slice(0, 7);
    labels = top7.map(p => p.nama);
    values = top7.map(p => p.qty);
    labelDataset = 'Jumlah Terjual (Unit)';
  }

  chartInstance = new Chart(ctx, {
    type: mode === 'bulanan' ? 'line' : 'bar',
    data: {
      labels,
      datasets: [{
        label: labelDataset,
        data: values,
        backgroundColor: mode === 'bulanan' ? 'rgba(15, 118, 110, 0.18)' : warnaUtama,
        borderColor: warnaUtama,
        borderWidth: 2,
        borderRadius: 6,
        fill: mode === 'bulanan',
        tension: 0.3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: { ticks: { color: warnaTeks, font: { size: 11 } }, grid: { display: false } },
        y: {
          beginAtZero: true,
          ticks: { color: warnaTeks, font: { size: 11 }, precision: 0 },
          grid: { color: warnaGrid }
        }
      }
    }
  });
}

function bukaStrukDariRiwayat(idx) {
  const trx = (window._cacheRiwayat || [])[idx];
  if (!trx) return;
  const rincian = (trx.transaksi_detail || []).map(d => ({
    nama: d.produk ? d.produk.nama_barang : 'Produk terhapus',
    qty: d.qty,
    harga: d.harga_satuan,
    sub: d.subtotal
  }));
  const waktu = new Date(trx.tanggal).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' });

  tampilkanDialogStruk({
    judul: 'Salinan Struk Transaksi',
    noInvoice: trx.no_invoice,
    tanggal: waktu,
    kasir: trx.kasir_nama || '',
    metode: trx.metode_bayar || 'Tunai',
    rincian,
    total: trx.total_harga,
    bayar: trx.bayar,
    kembalian: trx.kembalian
  });
}

// Event Listener Laporan & Struk
$('s-tutup').addEventListener('click', () => $('struk').close());
$('s-cetak').addEventListener('click', cetakStrukThermal);

$('btn-buka-riwayat').addEventListener('click', async () => {
  const hariIni = new Date().toISOString().slice(0, 10);
  const bulanIni = new Date().toISOString().slice(0, 7);

  $('filter-periode').value = 'harian';
  $('filter-tgl').value = hariIni;
  $('filter-bulan').value = bulanIni;
  $('filter-tgl').hidden = false;
  $('filter-bulan').hidden = true;
  $('opt-bulanan').hidden = !isAdmin();

  $('modal-riwayat').showModal();
  await loadRiwayat();
});

$('btn-tutup-riwayat').addEventListener('click', () => $('modal-riwayat').close());

$('filter-periode').addEventListener('change', async () => {
  const mode = $('filter-periode').value;
  $('filter-tgl').hidden = mode !== 'harian';
  $('filter-bulan').hidden = mode !== 'bulanan';
  await loadRiwayat();
});

$('filter-tgl').addEventListener('change', loadRiwayat);
$('filter-bulan').addEventListener('change', loadRiwayat);

$('tabel-riwayat').addEventListener('click', e => {
  const b = e.target.closest('button[data-idx]');
  if (b) bukaStrukDariRiwayat(Number(b.dataset.idx));
});