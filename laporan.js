let semuaTransaksi = [];
let chartPenjualan = null;

function tampilkanDialogStruk(data) {
  dataStrukAktif = data;
  $('s-judul').textContent = data.judul;
  $('s-inv').textContent = `${data.noInvoice} • ${data.tanggal}`;

  const infoPromoHtml = data.kodePromo
    ? `<div class="row"><span>Promo (${esc(data.kodePromo)})</span><span>- ${rp(data.diskonTotal || 0)}</span></div>`
    : '';

  const infoBayarHtml = data.metode === 'Tunai'
    ? `<div class="row"><span>Tunai</span><span>${rp(data.bayar)}</span></div>
       <div class="row"><span>Kembalian</span><span>${rp(data.kembalian)}</span></div>`
    : `<div class="row"><span>Metode</span><span><strong>${esc(data.metode)}</strong> (Lunas)</span></div>`;

  $('s-detail').innerHTML =
    `<div class="row" style="color:var(--muted);font-size:12px"><span>Kasir: ${esc(data.kasir || '-')}</span><span>${esc(data.metode || 'Tunai')}</span></div>` +
    data.rincian.map(i => `<div class="row"><span>${esc(i.nama)} × ${i.qty}</span><span>${rp(i.sub)}</span></div>`).join('') +
    infoPromoHtml +
    `<div class="row" style="margin-top:8px;padding-top:8px;border-top:1px dashed var(--line);font-weight:800"><span>Total</span><span>${rp(data.total)}</span></div>` +
    infoBayarHtml;

  $('struk').showModal();
}

function cetakStrukThermal() {
  if (!dataStrukAktif) return;
  const d = dataStrukAktif;

  const promoStruk = d.kodePromo
    ? `<div class="p-row"><span>Promo (${esc(d.kodePromo)})</span><span>-${rp(d.diskonTotal || 0)}</span></div>`
    : '';

  const bayarStruk = d.metode === 'Tunai'
    ? `<div class="p-row"><span>Tunai</span><span>${rp(d.bayar)}</span></div>
       <div class="p-row"><span>Kembalian</span><span>${rp(d.kembalian)}</span></div>`
    : `<div class="p-row"><span>Metode</span><span>${esc(d.metode)} (LUNAS)</span></div>`;

  $('print-area').innerHTML = `
    <div class="p-center p-bold" style="font-size:13px">${esc(NAMA_TOKO)}</div>
    <div class="p-center">${esc(ALAMAT_TOKO)}</div>
    <div class="p-line"></div>
    <div>No : ${esc(d.noInvoice)}</div>
    <div>Tgl: ${esc(d.tanggal)}</div>
    <div>Ksr: ${esc(d.kasir || '-')}</div>
    <div class="p-line"></div>
    ${d.rincian.map(i => `
      <div>${esc(i.nama)}</div>
      <div class="p-row"><span>${i.qty} x ${rp(i.harga)}</span><span>${rp(i.sub)}</span></div>
    `).join('')}
    <div class="p-line"></div>
    ${promoStruk}
    <div class="p-row p-bold"><span>TOTAL</span><span>${rp(d.total)}</span></div>
    ${bayarStruk}
    <div class="p-line"></div>
    <div class="p-center">Terima kasih atas kunjungan Anda</div>
  `;
  window.print();
}

async function bukaModalRiwayat() {
  const admin = isAdmin();
  $('opt-bulanan').hidden = !admin;
  $('box-stat-profit').hidden = !admin;
  $('box-stat-terlaris').hidden = !admin;
  $('admin-analytics').hidden = !admin;
  $('th-profit').hidden = !admin;
  if ($('btn-reset-laporan')) $('btn-reset-laporan').hidden = !admin;

  $('filter-periode').value = 'harian';
  $('filter-tgl').value = getTanggalWIB();
  $('filter-bulan').value = getBulanWIB();
  $('filter-tgl').hidden = false;
  $('filter-bulan').hidden = true;

  $('tabel-riwayat').innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:16px">Memuat data penjualan (WIB)…</td></tr>';
  $('modal-riwayat').showModal();

  const { data, error } = await db
    .from('transaksi')
    .select(`
      id, no_invoice, total_harga, bayar, kembalian, kasir_nama, metode_bayar, kode_promo, diskon_total, created_at,
      transaksi_detail (
        qty, harga_satuan, subtotal,
        produk ( id, nama_barang, harga_modal )
      )
    `)
    .order('created_at', { ascending: false })
    .limit(500);

  if (error) {
    $('tabel-riwayat').innerHTML = `<tr><td colspan="5" style="color:var(--danger);padding:12px">Gagal memuat riwayat: ${esc(error.message)}</td></tr>`;
    return;
  }

  semuaTransaksi = data || [];
  renderLaporan();
}

function renderLaporan() {
  const admin = isAdmin();
  const mode = $('filter-periode').value;
  const tglWIB = $('filter-tgl').value;
  const blnWIB = $('filter-bulan').value;

  const list = semuaTransaksi.filter(t => {
    if (mode === 'harian' && tglWIB) {
      return getTanggalWIB(t.created_at) === tglWIB;
    }
    if (mode === 'bulanan' && blnWIB) {
      return getBulanWIB(t.created_at) === blnWIB;
    }
    return true;
  });

  if (mode === 'harian') {
    $('lap-subjudul').textContent = `Laporan Harian WIB (${tglWIB || 'Hari ini'})`;
  } else if (mode === 'bulanan') {
    $('lap-subjudul').textContent = `Laporan Bulanan WIB (${blnWIB || 'Bulan ini'})`;
  } else {
    $('lap-subjudul').textContent = 'Semua Riwayat Transaksi (Zona Waktu WIB)';
  }

  let totalOmzet = 0;
  let totalTunai = 0;
  let totalQris = 0;
  let totalProfit = 0;
  const rekapProduk = {};

  list.forEach(t => {
    const omzetTrx = Number(t.total_harga) || 0;
    totalOmzet += omzetTrx;
    if ((t.metode_bayar || 'Tunai') === 'QRIS') totalQris += omzetTrx;
    else totalTunai += omzetTrx;

    let modalTrx = 0;
    (t.transaksi_detail || []).forEach(d => {
      const nama = d.produk ? d.produk.nama_barang : 'Produk Terhapus';
      const modalSatuan = d.produk ? Number(d.produk.harga_modal) || 0 : 0;
      const qty = Number(d.qty) || 0;
      const sub = Number(d.subtotal) || 0;
      const profitItem = sub - (modalSatuan * qty);

      modalTrx += modalSatuan * qty;

      if (!rekapProduk[nama]) {
        rekapProduk[nama] = { nama, qty: 0, omzet: 0, profit: 0 };
      }
      rekapProduk[nama].qty += qty;
      rekapProduk[nama].omzet += sub;
      rekapProduk[nama].profit += profitItem;
    });

    totalProfit += (omzetTrx - modalTrx);
  });

  $('stat-trx').textContent = list.length;
  $('stat-omzet').textContent = rp(totalOmzet);
  $('stat-rincian-bayar').textContent = `Tunai ${rp(totalTunai)} • QRIS ${rp(totalQris)}`;

  const produkUrut = Object.values(rekapProduk).sort((a, b) => b.qty - a.qty);

  if (admin) {
    $('stat-profit').textContent = rp(totalProfit);
    if (produkUrut.length > 0) {
      $('stat-terlaris').textContent = produkUrut[0].nama;
      $('stat-terlaris-qty').textContent = `${produkUrut[0].qty} terjual (${rp(produkUrut[0].omzet)})`;
    } else {
      $('stat-terlaris').textContent = '-';
      $('stat-terlaris-qty').textContent = '0 terjual';
    }

    renderGrafikPenjualan(list, mode);
    renderTabelProdukTerjual(produkUrut);
  }

  const tbody = $('tabel-riwayat');
  if (!list.length) {
    tbody.innerHTML = `<tr><td colspan="${admin ? 5 : 4}" style="text-align:center;color:var(--muted);padding:16px">Tidak ada transaksi pada periode WIB ini.</td></tr>`;
    return;
  }

  tbody.innerHTML = list.map(t => {
    const waktuWIB = formatWaktuWIB(t.created_at);
    const metode = t.metode_bayar || 'Tunai';
    let modalTrx = 0;
    (t.transaksi_detail || []).forEach(d => {
      modalTrx += (d.produk ? Number(d.produk.harga_modal) || 0 : 0) * (Number(d.qty) || 0);
    });
    const profitTrx = Number(t.total_harga) - modalTrx;
    const tagPromo = t.kode_promo ? ` <span class="pay-tag">${esc(t.kode_promo)}</span>` : '';

    return `
      <tr>
        <td>
          <strong>${esc(t.no_invoice)}</strong><br>
          <span style="color:var(--muted);font-size:12px">${waktuWIB} • ${esc(t.kasir_nama || 'Kasir')}</span>
        </td>
        <td><span class="pay-tag">${esc(metode)}</span>${tagPromo}</td>
        <td><strong>${rp(t.total_harga)}</strong></td>
        ${admin ? `<td style="font-weight:700">${rp(profitTrx)}</td>` : ''}
        <td>
          <div class="act-btns">
            <button type="button" class="btn-edit" data-cetak-id="${esc(t.id)}">Struk</button>
            ${admin ? `<button type="button" class="btn-del" data-hapus-trx-id="${esc(t.id)}">Hapus</button>` : ''}
          </div>
        </td>
      </tr>
    `;
  }).join('');
}

function renderTabelProdukTerjual(produkUrut) {
  const tbody = $('tabel-produk-terjual');
  if (!produkUrut.length) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:14px">Belum ada produk terjual pada periode ini.</td></tr>';
    return;
  }
  tbody.innerHTML = produkUrut.map((p, idx) => `
    <tr>
      <td><span class="rank-badge ${idx === 0 ? 'top1' : ''}">#${idx + 1}</span></td>
      <td><strong>${esc(p.nama)}</strong></td>
      <td><strong>${p.qty}</strong> item</td>
      <td>${rp(p.omzet)}</td>
      <td style="font-weight:700">${rp(p.profit)}</td>
    </tr>
  `).join('');
}

function renderGrafikPenjualan(list, mode) {
  if (typeof Chart === 'undefined') return;
  const ctx = $('grafik-penjualan');
  if (!ctx) return;

  if (chartPenjualan) {
    chartPenjualan.destroy();
  }

  const mapData = {};
  if (mode === 'harian') {
    $('chart-judul').textContent = 'Grafik Omzet per Jam (WIB)';
    // Siapkan slot jam operasional 08:00 s/d 22:00 WIB agar grafik proporsional
    for (let h = 8; h <= 22; h++) {
      const jamSlot = String(h).padStart(2, '0') + ':00';
      mapData[jamSlot] = 0;
    }
    list.forEach(t => {
      const p = getBagianWIB(t.created_at);
      const jam = `${p.hour}:00`;
      mapData[jam] = (mapData[jam] || 0) + Number(t.total_harga);
    });
    // Urutkan jam dari pagi ke malam
    const sortedKeys = Object.keys(mapData).sort();
    const sortedMap = {};
    sortedKeys.forEach(k => { sortedMap[k + ' WIB'] = mapData[k]; });
    Object.keys(mapData).forEach(k => delete mapData[k]);
    Object.assign(mapData, sortedMap);
  } else {
    $('chart-judul').textContent = 'Grafik Omzet per Tanggal (WIB)';
    list.slice().reverse().forEach(t => {
      const p = getBagianWIB(t.created_at);
      const tglLabel = `${p.day}/${p.month}`;
      mapData[tglLabel] = (mapData[tglLabel] || 0) + Number(t.total_harga);
    });
  }

  const labels = Object.keys(mapData);
  const values = Object.values(mapData);

  chartPenjualan = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels.length ? labels : ['Belum ada data'],
      datasets: [{
        label: 'Omzet (Rp)',
        data: values.length ? values : [0],
        backgroundColor: '#111111',
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: v => 'Rp ' + Number(v).toLocaleString('id-ID')
          }
        }
      }
    }
  });
}

function bukaStrukDariRiwayat(id) {
  const trx = semuaTransaksi.find(t => String(t.id) === String(id));
  if (!trx) return;
  const rincian = (trx.transaksi_detail || []).map(d => ({
    nama: d.produk ? d.produk.nama_barang : 'Produk',
    qty: d.qty,
    harga: d.harga_satuan,
    sub: d.subtotal
  }));
  tampilkanDialogStruk({
    judul: 'Salinan Struk Transaksi',
    noInvoice: trx.no_invoice,
    tanggal: formatWaktuWIB(trx.created_at),
    kasir: trx.kasir_nama || 'Kasir',
    metode: trx.metode_bayar || 'Tunai',
    kodePromo: trx.kode_promo || null,
    diskonTotal: trx.diskon_total || 0,
    rincian,
    total: trx.total_harga,
    bayar: trx.bayar,
    kembalian: trx.kembalian
  });
}

// Hapus Satu Transaksi (Khusus Admin)
async function hapusSatuTransaksi(id) {
  if (!isAdmin()) {
    alert('Akses ditolak: Khusus Admin');
    return;
  }
  const trx = semuaTransaksi.find(t => String(t.id) === String(id));
  if (!trx) return;

  const setuju = confirm(`Hapus transaksi ${trx.no_invoice} (${rp(trx.total_harga)})?\nPerhitungan omzet & profit akan langsung diperbarui.`);
  if (!setuju) return;

  try {
    await db.from('transaksi_detail').delete().eq('transaksi_id', trx.id);
    const { error } = await db.from('transaksi').delete().eq('id', trx.id);
    if (error) throw error;

    semuaTransaksi = semuaTransaksi.filter(t => String(t.id) !== String(trx.id));
    renderLaporan();
    alert('Transaksi berhasil dihapus.');
  } catch (e) {
    alert('Gagal menghapus transaksi: ' + e.message);
  }
}

// Hapus Semua Riwayat Transaksi / Reset dari Awal (Khusus Admin)
async function hapusSemuaTransaksi() {
  if (!isAdmin()) {
    alert('Akses ditolak: Khusus Admin');
    return;
  }
  if (!semuaTransaksi.length) {
    alert('Riwayat transaksi sudah kosong.');
    return;
  }

  const konfirmasi1 = confirm('PERINGATAN: Semua data riwayat transaksi, omzet, profit, dan grafik penjualan akan dihapus permanen agar perhitungan dimulai dari 0.\n\nLanjutkan?');
  if (!konfirmasi1) return;

  const btn = $('btn-reset-laporan');
  btn.disabled = true;
  btn.textContent = 'Menghapus…';

  try {
    const ids = semuaTransaksi.map(t => t.id);
    const { error: errDetail } = await db.from('transaksi_detail').delete().in('transaksi_id', ids);
    if (errDetail) throw errDetail;

    const { error: errTrx } = await db.from('transaksi').delete().in('id', ids);
    if (errTrx) throw errTrx;

    semuaTransaksi = [];
    renderLaporan();
    alert('Seluruh riwayat transaksi berhasil dihapus dan direset ke 0.');
  } catch (e) {
    alert('Gagal mereset laporan: ' + e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Hapus Semua Riwayat';
  }
}

// Event Listener Laporan & Struk
$('s-tutup').addEventListener('click', () => $('struk').close());
$('s-cetak').addEventListener('click', cetakStrukThermal);
$('btn-buka-riwayat').addEventListener('click', bukaModalRiwayat);
$('btn-tutup-riwayat').addEventListener('click', () => $('modal-riwayat').close());
if ($('btn-reset-laporan')) {
  $('btn-reset-laporan').addEventListener('click', hapusSemuaTransaksi);
}
$('filter-periode').addEventListener('change', () => {
  const mode = $('filter-periode').value;
  $('filter-tgl').hidden = mode !== 'harian';
  $('filter-bulan').hidden = mode !== 'bulanan';
  renderLaporan();
});
$('filter-tgl').addEventListener('change', renderLaporan);
$('filter-bulan').addEventListener('change', renderLaporan);
$('tabel-riwayat').addEventListener('click', e => {
  const btnCetak = e.target.closest('button[data-cetak-id]');
  if (btnCetak) {
    bukaStrukDariRiwayat(btnCetak.dataset.cetakId);
    return;
  }
  const btnHapus = e.target.closest('button[data-hapus-trx-id]');
  if (btnHapus) {
    hapusSatuTransaksi(btnHapus.dataset.hapusTrxId);
  }
});
