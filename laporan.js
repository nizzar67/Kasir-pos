let semuaTransaksi = [];
let rekapProdukTerakhir = [];
let chartPenjualan = null;
let chartProduk = null;

function normalisasiKategoriLaporan(val) {
  const k = String(val || 'minuman').trim().toLowerCase();
  return k === 'makanan' ? 'makanan' : 'minuman';
}

function getKategoriDetailItem(d) {
  if (d && d.produk && d.produk.kategori) {
    return normalisasiKategoriLaporan(d.produk.kategori);
  }
  if (typeof daftarProduk !== 'undefined' && Array.isArray(daftarProduk)) {
    const prodId = d?.produk_id || d?.produk?.id;
    const nama = String(d?.produk?.nama_barang || '').trim().toLowerCase();
    const p = daftarProduk.find(x =>
      (prodId && Number(x.id) === Number(prodId)) ||
      (nama && String(x.nama_barang || '').trim().toLowerCase() === nama)
    );
    if (p && p.kategori) return normalisasiKategoriLaporan(p.kategori);
  }
  return 'minuman';
}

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

  if ($('s-wa-nomor')) $('s-wa-nomor').value = '';
  $('struk').showModal();
}

function kirimStrukWhatsApp() {
  if (!dataStrukAktif) return;
  const d = dataStrukAktif;
  let hp = ($('s-wa-nomor').value || '').replace(/\D/g, '');
  if (!hp) return alert('Masukkan nomor WhatsApp pembeli terlebih dahulu (contoh: 08123456789)');
  if (hp.startsWith('0')) hp = '62' + hp.slice(1);

  const barisItem = d.rincian.map(i => `• ${i.nama} (${i.qty}x ${rp(i.harga)}) = ${rp(i.sub)}`).join('\n');
  const barisPromo = d.kodePromo ? `\nPromo (${d.kodePromo}): -${rp(d.diskonTotal || 0)}` : '';
  const barisBayar = d.metode === 'Tunai'
    ? `\nTunai: ${rp(d.bayar)}\nKembalian: ${rp(d.kembalian)}`
    : `\nMetode: ${d.metode} (LUNAS)`;

  const pesan =
`*${NAMA_TOKO}*
${ALAMAT_TOKO}
--------------------------------
No: ${d.noInvoice}
Tgl: ${d.tanggal}
Kasir: ${d.kasir}
--------------------------------
${barisItem}
--------------------------------${barisPromo}
*TOTAL: ${rp(d.total)}*${barisBayar}
--------------------------------
Terima kasih sudah berbelanja!`;

  window.open(`https://wa.me/${hp}?text=${encodeURIComponent(pesan)}`, '_blank');
}

function cetakStrukThermal() {
  if (!dataStrukAktif) return;
  document.body.classList.remove('printing-report');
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
  if ($('filter-kat-laporan')) $('filter-kat-laporan').value = 'semua';
  $('filter-tgl').hidden = false;
  $('filter-bulan').hidden = true;

  $('tabel-riwayat').innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:16px">Memuat data penjualan (WIB)…</td></tr>';
  $('modal-riwayat').showModal();

  const { data, error } = await db
    .from('transaksi')
    .select(`
      id, no_invoice, total_harga, bayar, kembalian, kasir_nama, metode_bayar, kode_promo, diskon_total, status, void_alasan, void_oleh, created_at,
      transaksi_detail (
        produk_id, qty, harga_satuan, subtotal,
        produk ( id, nama_barang, kategori, harga_modal )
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

function getTransaksiTerfilter() {
  const mode = $('filter-periode').value;
  const tglWIB = $('filter-tgl').value;
  const blnWIB = $('filter-bulan').value;
  const katFilter = $('filter-kat-laporan') ? $('filter-kat-laporan').value : 'semua';

  return semuaTransaksi.filter(t => {
    if (mode === 'harian' && tglWIB && getTanggalWIB(t.created_at) !== tglWIB) return false;
    if (mode === 'bulanan' && blnWIB && getBulanWIB(t.created_at) !== blnWIB) return false;
    if (katFilter !== 'semua') {
      const hasKat = (t.transaksi_detail || []).some(d => getKategoriDetailItem(d) === katFilter);
      if (!hasKat) return false;
    }
    return true;
  });
}

function renderLaporan() {
  const admin = isAdmin();
  const mode = $('filter-periode').value;
  const tglWIB = $('filter-tgl').value;
  const blnWIB = $('filter-bulan').value;
  const katFilter = $('filter-kat-laporan') ? $('filter-kat-laporan').value : 'semua';
  const list = getTransaksiTerfilter();

  const labelKat = katFilter === 'minuman'
    ? ' • Khusus Minuman'
    : katFilter === 'makanan'
      ? ' • Khusus Makanan'
      : '';

  if (mode === 'harian') {
    $('lap-subjudul').textContent = `Laporan Harian WIB (${tglWIB || 'Hari ini'})${labelKat}`;
  } else if (mode === 'bulanan') {
    $('lap-subjudul').textContent = `Laporan Bulanan WIB (${blnWIB || 'Bulan ini'})${labelKat}`;
  } else {
    $('lap-subjudul').textContent = `Semua Riwayat Transaksi (Zona Waktu WIB)${labelKat}`;
  }

  let jumlahSah = 0;
  let jumlahVoid = 0;
  let totalOmzet = 0;
  let totalTunai = 0;
  let totalQris = 0;
  let totalProfit = 0;
  let omzetMinuman = 0;
  let qtyMinuman = 0;
  let omzetMakanan = 0;
  let qtyMakanan = 0;
  const rekapProduk = {};

  list.forEach(t => {
    if (t.status === 'void') {
      jumlahVoid++;
      return;
    }
    jumlahSah++;
    const metode = t.metode_bayar || 'Tunai';

    let omzetTrxUntukFilter = 0;
    let modalTrxUntukFilter = 0;

    (t.transaksi_detail || []).forEach(d => {
      const katItem = getKategoriDetailItem(d);
      const qty = Number(d.qty) || 0;
      const sub = Number(d.subtotal) || 0;
      const modalSatuan = d.produk ? Number(d.produk.harga_modal) || 0 : 0;

      // Akumulasi kartu Minuman & Makanan selalu dihitung terpisah
      if (katItem === 'makanan') {
        omzetMakanan += sub;
        qtyMakanan += qty;
      } else {
        omzetMinuman += sub;
        qtyMinuman += qty;
      }

      if (katFilter !== 'semua' && katItem !== katFilter) return;

      const nama = d.produk ? d.produk.nama_barang : 'Produk Terhapus';
      const profitItem = sub - (modalSatuan * qty);

      omzetTrxUntukFilter += sub;
      modalTrxUntukFilter += modalSatuan * qty;

      if (!rekapProduk[nama]) {
        rekapProduk[nama] = { nama, kategori: katItem, qty: 0, omzet: 0, profit: 0 };
      }
      rekapProduk[nama].qty += qty;
      rekapProduk[nama].omzet += sub;
      rekapProduk[nama].profit += profitItem;
    });

    const omzetTrx = katFilter === 'semua' ? (Number(t.total_harga) || 0) : omzetTrxUntukFilter;
    totalOmzet += omzetTrx;
    if (metode === 'QRIS') totalQris += omzetTrx;
    else totalTunai += omzetTrx;

    totalProfit += (omzetTrx - modalTrxUntukFilter);
  });

  $('stat-trx').textContent = jumlahSah;
  $('stat-void-count').textContent = `${jumlahVoid} dibatalkan (void)`;
  $('stat-omzet').textContent = rp(totalOmzet);
  $('stat-rincian-bayar').textContent = `Tunai ${rp(totalTunai)} • QRIS ${rp(totalQris)}`;

  if ($('stat-omzet-minuman')) $('stat-omzet-minuman').textContent = rp(omzetMinuman);
  if ($('stat-qty-minuman')) $('stat-qty-minuman').textContent = `${qtyMinuman} item terjual`;
  if ($('stat-omzet-makanan')) $('stat-omzet-makanan').textContent = rp(omzetMakanan);
  if ($('stat-qty-makanan')) $('stat-qty-makanan').textContent = `${qtyMakanan} item terjual`;

  const produkUrut = Object.values(rekapProduk).sort((a, b) => b.qty - a.qty);
  rekapProdukTerakhir = produkUrut;

  if (admin) {
    $('stat-profit').textContent = rp(totalProfit);
    if (produkUrut.length > 0) {
      $('stat-terlaris').textContent = produkUrut[0].nama;
      $('stat-terlaris-qty').textContent = `${produkUrut[0].qty} terjual (${rp(produkUrut[0].omzet)})`;
    } else {
      $('stat-terlaris').textContent = '-';
      $('stat-terlaris-qty').textContent = '0 terjual';
    }

    renderGrafikPenjualan(list.filter(t => t.status !== 'void'), mode, katFilter);
    renderGrafikProduk(produkUrut);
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
    const isVoid = t.status === 'void';
    let modalTrx = 0;
    let omzetItemFilter = 0;
    (t.transaksi_detail || []).forEach(d => {
      if (katFilter !== 'semua' && getKategoriDetailItem(d) !== katFilter) return;
      modalTrx += (d.produk ? Number(d.produk.harga_modal) || 0 : 0) * (Number(d.qty) || 0);
      omzetItemFilter += Number(d.subtotal) || 0;
    });
    const tampilTotal = katFilter === 'semua' ? Number(t.total_harga) : omzetItemFilter;
    const profitTrx = isVoid ? 0 : (tampilTotal - modalTrx);
    const tagPromo = t.kode_promo ? ` <span class="pay-tag">${esc(t.kode_promo)}</span>` : '';
    const tagVoid = isVoid ? ` <span class="void-tag">VOID</span>` : '';
    const infoVoid = isVoid && t.void_alasan ? `<br><small style="color:var(--danger)">Alasan: ${esc(t.void_alasan)} (${esc(t.void_oleh || '')})</small>` : '';

    return `
      <tr class="${isVoid ? 'row-void' : ''}">
        <td>
          <strong>${esc(t.no_invoice)}</strong><br>
          <span style="color:var(--muted);font-size:12px">${waktuWIB} • ${esc(t.kasir_nama || 'Kasir')}</span>
          ${infoVoid}
        </td>
        <td><span class="pay-tag">${esc(metode)}</span>${tagPromo}${tagVoid}</td>
        <td><strong>${isVoid ? `<s>${rp(tampilTotal)}</s>` : rp(tampilTotal)}</strong></td>
        ${admin ? `<td style="font-weight:700">${rp(profitTrx)}</td>` : ''}
        <td>
          <div class="act-btns">
            <button type="button" class="btn-edit" data-cetak-id="${esc(t.id)}">Struk</button>
            ${!isVoid ? `<button type="button" class="btn-void" data-void-id="${esc(t.id)}">Void</button>` : ''}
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
      <td><strong>${esc(p.nama)}</strong> <span class="kat-badge">${esc(p.kategori || 'minuman')}</span></td>
      <td><strong>${p.qty}</strong> item</td>
      <td>${rp(p.omzet)}</td>
      <td style="font-weight:700">${rp(p.profit)}</td>
    </tr>
  `).join('');
}

function renderGrafikPenjualan(list, mode, katFilter = 'semua') {
  if (typeof Chart === 'undefined') return;
  const ctx = $('grafik-penjualan');
  if (!ctx) return;

  if (chartPenjualan) chartPenjualan.destroy();

  const hitungNilaiTrx = t => {
    if (katFilter === 'semua') return Number(t.total_harga) || 0;
    return (t.transaksi_detail || []).reduce((acc, d) => {
      if (getKategoriDetailItem(d) !== katFilter) return acc;
      return acc + (Number(d.subtotal) || 0);
    }, 0);
  };

  const mapData = {};
  if (mode === 'harian') {
    $('chart-judul').textContent = 'Grafik Omzet per Jam (WIB)';
    for (let h = 8; h <= 22; h++) {
      const jamSlot = String(h).padStart(2, '0') + ':00';
      mapData[jamSlot] = 0;
    }
    list.forEach(t => {
      const p = getBagianWIB(t.created_at);
      const jam = `${p.hour}:00`;
      mapData[jam] = (mapData[jam] || 0) + hitungNilaiTrx(t);
    });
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
      mapData[tglLabel] = (mapData[tglLabel] || 0) + hitungNilaiTrx(t);
    });
  }

  chartPenjualan = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: Object.keys(mapData),
      datasets: [{
        label: 'Omzet (Rp)',
        data: Object.values(mapData),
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
          ticks: { callback: v => 'Rp ' + Number(v).toLocaleString('id-ID') }
        }
      }
    }
  });
}

// GRAFIK PRODUK TERJUAL (HORIZONTAL BAR CHART AGAR NAMA PRODUK TERBACA JELAS)
function renderGrafikProduk(produkUrut) {
  if (typeof Chart === 'undefined') return;
  const ctx = $('grafik-produk');
  const wrap = $('wrap-grafik-produk');
  if (!ctx || !wrap) return;

  if (chartProduk) chartProduk.destroy();

  const modeProduk = $('mode-grafik-produk') ? $('mode-grafik-produk').value : 'qty';
  const dataSorted = [...produkUrut].sort((a, b) =>
    modeProduk === 'omzet' ? b.omzet - a.omzet : b.qty - a.qty
  );

  // Atur tinggi grafik otomatis mengikuti banyaknya produk yang dibeli
  const tinggiDinamis = Math.max(210, dataSorted.length * 34 + 50);
  wrap.style.height = tinggiDinamis + 'px';

  const labels = dataSorted.length ? dataSorted.map(p => p.nama) : ['Belum ada produk terjual'];
  const values = dataSorted.length
    ? dataSorted.map(p => (modeProduk === 'omzet' ? p.omzet : p.qty))
    : [0];

  chartProduk = new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: modeProduk === 'omzet' ? 'Omzet Produk (Rp)' : 'Jumlah Terjual (Item)',
        data: values,
        backgroundColor: dataSorted.map((_, i) => (i === 0 ? '#111111' : '#4b5563')),
        borderRadius: 6,
        barThickness: 20
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: item => {
              const idx = item.dataIndex;
              const p = dataSorted[idx];
              if (!p) return '0';
              return ` Terjual: ${p.qty} item • Omzet: ${rp(p.omzet)}`;
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            precision: 0,
            callback: v => (modeProduk === 'omzet' ? 'Rp ' + Number(v).toLocaleString('id-ID') : v + ' item')
          }
        },
        y: {
          ticks: {
            font: { weight: '700', size: 12 },
            color: '#111111'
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
    judul: trx.status === 'void' ? 'Struk Transaksi (DIBATALKAN / VOID)' : 'Salinan Struk Transaksi',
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

// 1. FITUR VOID / RETUR TRANSAKSI (KEMBALIKAN STOK OTOMATIS)
async function voidTransaksi(id) {
  const trx = semuaTransaksi.find(t => String(t.id) === String(id));
  if (!trx || trx.status === 'void') return;

  const alasan = prompt(`Batalkan (Void) transaksi ${trx.no_invoice} (${rp(trx.total_harga)})?\nStok barang akan otomatis dikembalikan.\n\nMasukkan alasan pembatalan:`);
  if (alasan === null) return;
  const alasanBersih = alasan.trim() || 'Salah input kasir';

  try {
    for (const d of (trx.transaksi_detail || [])) {
      const prodId = d.produk_id || (d.produk ? d.produk.id : null);
      if (!prodId) continue;

      const { data: prodDb } = await db.from('produk').select('id, nama_barang, stok').eq('id', prodId).single();
      if (prodDb) {
        const stokSebelum = Number(prodDb.stok) || 0;
        const stokSesudah = stokSebelum + Number(d.qty);
        await db.from('produk').update({ stok: stokSesudah }).eq('id', prodDb.id);
        await catatStokLog(prodDb.id, prodDb.nama_barang, 'void', Number(d.qty), stokSebelum, stokSesudah, `Void ${trx.no_invoice}: ${alasanBersih}`);
      }
    }

    const { error } = await db
      .from('transaksi')
      .update({
        status: 'void',
        void_alasan: alasanBersih,
        void_oleh: namaUserAktif(),
        void_at: new Date().toISOString()
      })
      .eq('id', trx.id);

    if (error) throw error;

    await catatAudit('VOID_TRANSAKSI', `Void ${trx.no_invoice} (${rp(trx.total_harga)}) - Alasan: ${alasanBersih}`);

    trx.status = 'void';
    trx.void_alasan = alasanBersih;
    trx.void_oleh = namaUserAktif();
    renderLaporan();
    loadProduk();
    alert(`Transaksi ${trx.no_invoice} berhasil di-Void dan stok barang telah dikembalikan.`);
  } catch (e) {
    alert('Gagal melakukan void transaksi: ' + e.message);
  }
}

// 2. HAPUS SATU TRANSAKSI (KHUSUS ADMIN)
async function hapusSatuTransaksi(id) {
  if (!isAdmin()) return alert('Akses ditolak: Khusus Admin');
  const trx = semuaTransaksi.find(t => String(t.id) === String(id));
  if (!trx) return;

  if (!confirm(`Hapus permanen transaksi ${trx.no_invoice} (${rp(trx.total_harga)})?`)) return;

  try {
    await db.from('transaksi_detail').delete().eq('transaksi_id', trx.id);
    const { error } = await db.from('transaksi').delete().eq('id', trx.id);
    if (error) throw error;

    await catatAudit('HAPUS_TRANSAKSI', `Menghapus permanen invoice ${trx.no_invoice} senilai ${rp(trx.total_harga)}`);
    semuaTransaksi = semuaTransaksi.filter(t => String(t.id) !== String(trx.id));
    renderLaporan();
    alert('Transaksi berhasil dihapus.');
  } catch (e) {
    alert('Gagal menghapus transaksi: ' + e.message);
  }
}

// 3. HAPUS SEMUA RIWAYAT / RESET DARI AWAL (KHUSUS ADMIN)
async function hapusSemuaTransaksi() {
  if (!isAdmin()) return alert('Akses ditolak: Khusus Admin');
  if (!semuaTransaksi.length) return alert('Riwayat transaksi sudah kosong.');

  if (!confirm('PERINGATAN: Semua riwayat transaksi akan dihapus permanen agar perhitungan dimulai dari 0.\n\nLanjutkan?')) return;

  const btn = $('btn-reset-laporan');
  btn.disabled = true;
  btn.textContent = 'Menghapus…';

  try {
    const ids = semuaTransaksi.map(t => t.id);
    const { error: errDetail } = await db.from('transaksi_detail').delete().in('transaksi_id', ids);
    if (errDetail) throw errDetail;

    const { error: errTrx } = await db.from('transaksi').delete().in('id', ids);
    if (errTrx) throw errTrx;

    await catatAudit('RESET_LAPORAN', `Mereset seluruh riwayat transaksi (${ids.length} transaksi dihapus)`);
    semuaTransaksi = [];
    renderLaporan();
    alert('Seluruh riwayat transaksi berhasil dihapus dan direset ke 0.');
  } catch (e) {
    alert('Gagal mereset laporan: ' + e.message);
  } finally {
    btn.disabled = false;
    btn.textContent = 'Reset Semua';
  }
}

// 4. EKSPOR LAPORAN KE EXCEL (.CSV)
function exportLaporanExcel() {
  const list = getTransaksiTerfilter();
  if (!list.length) return alert('Tidak ada data transaksi untuk diekspor.');

  const header = ['No Invoice', 'Waktu (WIB)', 'Kasir', 'Metode', 'Kategori Item', 'Kode Promo', 'Diskon', 'Total', 'Status', 'Alasan Void'];
  const rows = list.map(t => {
    const kats = [...new Set((t.transaksi_detail || []).map(d => getKategoriDetailItem(d).toUpperCase()))].join(' / ') || '-';
    return [
      t.no_invoice,
      formatWaktuWIB(t.created_at),
      t.kasir_nama || 'Kasir',
      t.metode_bayar || 'Tunai',
      kats,
      t.kode_promo || '-',
      Number(t.diskon_total) || 0,
      Number(t.total_harga) || 0,
      (t.status || 'selesai').toUpperCase(),
      t.void_alasan || '-'
    ];
  });

  const csvContent = '\uFEFF' + [header, ...rows]
    .map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Laporan_${NAMA_TOKO.replace(/[^a-zA-Z0-9]/g, '')}_${getTanggalWIB()}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

// 5. CETAK LAPORAN HARIAN / SIMPAN KE PDF
function cetakLaporanPDF() {
  const list = getTransaksiTerfilter();
  const judulPeriode = $('lap-subjudul').textContent;
  const omzetTxt = $('stat-omzet').textContent;
  const rincianTxt = $('stat-rincian-bayar').textContent;
  const minTxt = $('stat-omzet-minuman') ? ` | Minuman: ${$('stat-omzet-minuman').textContent}` : '';
  const makTxt = $('stat-omzet-makanan') ? ` | Makanan: ${$('stat-omzet-makanan').textContent}` : '';
  const profitTxt = isAdmin() ? ` | Profit: ${$('stat-profit').textContent}` : '';

  $('print-report-area').innerHTML = `
    <div style="text-align:center;margin-bottom:12px">
      <div style="font-size:18px;font-weight:800">${esc(NAMA_TOKO)}</div>
      <div style="font-size:12px;color:#555">${esc(ALAMAT_TOKO)}</div>
      <div style="font-size:14px;font-weight:700;margin-top:8px">${esc(judulPeriode)}</div>
      <div style="font-size:11px;color:#666">Dicetak pada: ${formatWaktuWIB(new Date())}</div>
    </div>
    <div style="border:1px solid #333;padding:8px 12px;margin-bottom:10px;font-weight:700">
      Total Omzet: ${esc(omzetTxt)} (${esc(rincianTxt)})${esc(minTxt)}${esc(makTxt)}${esc(profitTxt)}
    </div>
    <table class="rep-tbl">
      <thead>
        <tr>
          <th>Waktu (WIB)</th>
          <th>No Invoice</th>
          <th>Kasir</th>
          <th>Metode</th>
          <th>Status</th>
          <th>Total</th>
        </tr>
      </thead>
      <tbody>
        ${list.map(t => `
          <tr>
            <td>${formatWaktuWIB(t.created_at)}</td>
            <td>${esc(t.no_invoice)}</td>
            <td>${esc(t.kasir_nama || '-')}</td>
            <td>${esc(t.metode_bayar || 'Tunai')}</td>
            <td>${(t.status || 'selesai').toUpperCase()}</td>
            <td>${rp(t.total_harga)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;

  document.body.classList.add('printing-report');
  window.print();
  setTimeout(() => document.body.classList.remove('printing-report'), 500);
}

// Event Listener Laporan, Void, Export & Struk
$('s-tutup').addEventListener('click', () => $('struk').close());
$('s-cetak').addEventListener('click', cetakStrukThermal);
if ($('s-kirim-wa')) $('s-kirim-wa').addEventListener('click', kirimStrukWhatsApp);
$('btn-buka-riwayat').addEventListener('click', bukaModalRiwayat);
$('btn-tutup-riwayat').addEventListener('click', () => $('modal-riwayat').close());
if ($('btn-reset-laporan')) $('btn-reset-laporan').addEventListener('click', hapusSemuaTransaksi);
if ($('btn-export-excel')) $('btn-export-excel').addEventListener('click', exportLaporanExcel);
if ($('btn-cetak-laporan')) $('btn-cetak-laporan').addEventListener('click', cetakLaporanPDF);
if ($('mode-grafik-produk')) {
  $('mode-grafik-produk').addEventListener('change', () => renderGrafikProduk(rekapProdukTerakhir));
}

$('filter-periode').addEventListener('change', () => {
  const mode = $('filter-periode').value;
  $('filter-tgl').hidden = mode !== 'harian';
  $('filter-bulan').hidden = mode !== 'bulanan';
  renderLaporan();
});
$('filter-tgl').addEventListener('change', renderLaporan);
$('filter-bulan').addEventListener('change', renderLaporan);
if ($('filter-kat-laporan')) {
  $('filter-kat-laporan').addEventListener('change', renderLaporan);
}
$('tabel-riwayat').addEventListener('click', e => {
  const btnCetak = e.target.closest('button[data-cetak-id]');
  if (btnCetak) {
    bukaStrukDariRiwayat(btnCetak.dataset.cetakId);
    return;
  }
  const btnVoid = e.target.closest('button[data-void-id]');
  if (btnVoid) {
    voidTransaksi(btnVoid.dataset.voidId);
    return;
  }
  const btnHapus = e.target.closest('button[data-hapus-trx-id]');
  if (btnHapus) {
    hapusSatuTransaksi(btnHapus.dataset.hapusTrxId);
  }
});
