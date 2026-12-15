let metodeBayarAktif = 'Tunai';

function pilihMetodeBayar(metode) {
  metodeBayarAktif = metode;
  document.querySelectorAll('#metode-bayar .m-btn').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.metode === metode);
  });

  const isTunai = metode === 'Tunai';
  $('wrap-tunai').hidden = !isTunai;

  if (!isTunai) {
    $('input-bayar').value = totalBelanja;
  }
  hitungKembalian();
}

function getHargaEfektif(item) {
  if (promoAktif && Array.isArray(promoAktif.produk_ids)) {
    const masukPromo = promoAktif.produk_ids.map(Number).includes(Number(item.id));
    if (masukPromo) {
      return Math.min(Number(item.harga_jual), Number(promoAktif.harga_promo));
    }
  }
  return Number(item.harga_jual);
}

function tambahKeKeranjang(id) {
  const produk = daftarProduk.find(p => p.id === id);
  if (!produk || produk.stok <= 0) return toast('Stok barang habis');
  const ada = keranjang.find(k => k.id === id);
  if (ada) {
    if (ada.qty + 1 > produk.stok) return toast(`Stok ${produk.nama_barang} hanya ${produk.stok}`);
    ada.qty++;
  } else {
    keranjang.push({ ...produk, qty: 1 });
  }
  renderKeranjang();
}

function ubahQty(id, delta) {
  const item = keranjang.find(k => k.id === id);
  const produkAsli = daftarProduk.find(p => p.id === id);
  const stokMaks = produkAsli ? produkAsli.stok : item.stok;
  if (!item) return;
  const baru = item.qty + delta;
  if (baru <= 0) keranjang = keranjang.filter(k => k.id !== id);
  else if (baru > stokMaks) return toast(`Stok ${item.nama_barang} hanya ${stokMaks}`);
  else item.qty = baru;
  renderKeranjang();
}

function renderKeranjang() {
  let subtotalNormal = 0;
  totalBelanja = 0;
  const totalQty = keranjang.reduce((s, k) => s + k.qty, 0);

  $('list-keranjang').innerHTML = keranjang.length
    ? keranjang.map(k => {
        const hargaAsli = Number(k.harga_jual);
        const hargaFinal = getHargaEfektif(k);
        const kenaPromo = hargaFinal < hargaAsli;

        subtotalNormal += hargaAsli * k.qty;
        totalBelanja += hargaFinal * k.qty;

        const infoHarga = kenaPromo
          ? `<s>${rp(hargaAsli)}</s> <strong>${rp(hargaFinal)}</strong> <span class="promo-badge-item">PROMO</span>`
          : `${rp(hargaAsli)} per item`;

        return `<li>
          <span class="n">${esc(k.nama_barang)}</span>
          <span class="sub">${rp(hargaFinal * k.qty)}</span>
          <span class="unit">${infoHarga}</span>
          <span class="qty">
            <button data-aksi="kurang" data-id="${k.id}" aria-label="Kurangi ${esc(k.nama_barang)}">−</button>
            <span>${k.qty}</span>
            <button data-aksi="tambah" data-id="${k.id}" aria-label="Tambah ${esc(k.nama_barang)}">+</button>
          </span></li>`;
      }).join('')
    : '<li class="kosong" style="display:block">Ketuk produk atau scan barcode untuk menambahkannya.</li>';

  const totalDiskon = Math.max(0, subtotalNormal - totalBelanja);
  $('row-diskon').hidden = totalDiskon <= 0;
  $('label-diskon').textContent = '- ' + rp(totalDiskon);

  $('label-total').textContent = rp(totalBelanja);
  $('btn-kosongkan').hidden = !keranjang.length;

  // Update Bar Keranjang Melayang di HP
  const mcb = $('mobile-cart-bar');
  if (mcb) {
    mcb.hidden = keranjang.length === 0;
    $('mcb-qty').textContent = `${totalQty} item dipilih`;
    $('mcb-total').textContent = rp(totalBelanja);
  }

  if (metodeBayarAktif !== 'Tunai') {
    $('input-bayar').value = totalBelanja;
  }

  renderCepat();
  hitungKembalian();
}

function renderCepat() {
  const pecahan = [5000, 10000, 20000, 50000, 100000];
  const opsi = [];
  if (totalBelanja > 0) {
    opsi.push(['Uang pas', totalBelanja]);
    pecahan.filter(p => p >= totalBelanja).slice(0, 3).forEach(p => {
      if (p !== totalBelanja) opsi.push([rp(p), p]);
    });
  }
  $('quick').innerHTML = opsi.map(([l, v]) => `<button type="button" data-nominal="${v}">${l}</button>`).join('');
}

function hitungKembalian() {
  const bayar = metodeBayarAktif === 'Tunai'
    ? (Number($('input-bayar').value) || 0)
    : totalBelanja;

  const selisih = bayar - totalBelanja;
  const kurang = selisih < 0;
  $('box-kembali').classList.toggle('kurang', kurang && bayar > 0);
  $('kembali-judul').textContent = kurang && bayar > 0 ? 'Kurang' : 'Kembalian';
  $('label-kembalian').textContent = kurang ? (bayar > 0 ? rp(-selisih) : rp(0)) : rp(selisih);
  $('btn-bayar').disabled = sedangProses || !keranjang.length || (metodeBayarAktif === 'Tunai' && bayar < totalBelanja);
}

async function prosesBayar() {
  if (sedangProses || !keranjang.length) return;
  const bayar = metodeBayarAktif === 'Tunai'
    ? (Number($('input-bayar').value) || 0)
    : totalBelanja;

  if (bayar < totalBelanja) return toast('Uang yang diterima masih kurang');

  sedangProses = true;
  $('btn-bayar').disabled = true;
  $('btn-bayar').textContent = 'Memproses…';

  const kembalian = bayar - totalBelanja;
  const noInvoice = 'INV-' + Date.now();
  const namaKasir = userAktif ? userAktif.nama_lengkap : 'Kasir';
  const metode = metodeBayarAktif;
  const kodePromoDipakai = promoAktif ? promoAktif.kode_promo : null;
  let subtotalNormal = 0;

  const rincian = keranjang.map(k => {
    const hargaFinal = getHargaEfektif(k);
    subtotalNormal += Number(k.harga_jual) * k.qty;
    return {
      nama: k.nama_barang + (hargaFinal < Number(k.harga_jual) ? ' (Promo)' : ''),
      qty: k.qty,
      harga: hargaFinal,
      sub: hargaFinal * k.qty
    };
  });

  const diskonTotal = Math.max(0, subtotalNormal - totalBelanja);
  const total = totalBelanja;
  const waktuSekarangWIB = formatWaktuWIB(new Date());

  try {
    const { data: trx, error } = await db.from('transaksi')
      .insert([{
        no_invoice: noInvoice,
        total_harga: total,
        bayar,
        kembalian,
        kasir_nama: namaKasir,
        metode_bayar: metode,
        kode_promo: kodePromoDipakai,
        diskon_total: diskonTotal,
        status: 'selesai',
        shift_id: shiftAktif ? shiftAktif.id : null
      }])
      .select().single();
    if (error) throw error;

    for (const item of keranjang) {
      const produkTerkini = daftarProduk.find(p => p.id === item.id);
      const stokAwal = produkTerkini ? produkTerkini.stok : item.stok;
      const stokBaru = Math.max(0, stokAwal - item.qty);
      const hargaSatuanFinal = getHargaEfektif(item);

      const d = await db.from('transaksi_detail').insert([{
        transaksi_id: trx.id,
        produk_id: item.id,
        qty: item.qty,
        harga_satuan: hargaSatuanFinal,
        subtotal: hargaSatuanFinal * item.qty
      }]);
      if (d.error) throw d.error;

      const u = await db.from('produk').update({ stok: stokBaru }).eq('id', item.id);
      if (u.error) throw u.error;

      await catatStokLog(item.id, item.nama_barang, 'penjualan', -item.qty, stokAwal, stokBaru, `Penjualan ${noInvoice}`);
    }
  } catch (e) {
    toast('Transaksi gagal disimpan: ' + e.message);
    sedangProses = false;
    $('btn-bayar').textContent = 'Bayar';
    hitungKembalian();
    return;
  }

  tampilkanDialogStruk({
    judul: 'Pembayaran berhasil',
    noInvoice,
    tanggal: waktuSekarangWIB,
    kasir: namaKasir,
    metode,
    kodePromo: kodePromoDipakai,
    diskonTotal,
    rincian,
    total,
    bayar,
    kembalian
  });

  keranjang = [];
  lepasKodePromo(true);
  $('input-bayar').value = '';
  pilihMetodeBayar('Tunai');
  sedangProses = false;
  $('btn-bayar').textContent = 'Bayar';
  renderKeranjang();
  loadProduk();
}

// Event Listener Barcode Scanner
$('cari').addEventListener('keydown', e => {
  if (e.key !== 'Enter') return;
  e.preventDefault();
  const kodeScan = $('cari').value.trim().toLowerCase();
  if (!kodeScan) return;

  const cocokPersis = daftarProduk.find(p => p.kode_barang.toLowerCase() === kodeScan);
  if (cocokPersis) {
    tambahKeKeranjang(cocokPersis.id);
    $('cari').value = '';
    renderProduk();
    toast(`+1 ${cocokPersis.nama_barang}`);
    return;
  }

  const hasilFilter = daftarProduk.filter(p =>
    p.nama_barang.toLowerCase().includes(kodeScan) ||
    p.kode_barang.toLowerCase().includes(kodeScan)
  );
  if (hasilFilter.length === 1) {
    tambahKeKeranjang(hasilFilter[0].id);
    $('cari').value = '';
    renderProduk();
    toast(`+1 ${hasilFilter[0].nama_barang}`);
  } else {
    toast('Kode barcode tidak ditemukan');
  }
});

// Event Listener Kasir
$('metode-bayar').addEventListener('click', e => {
  const b = e.target.closest('.m-btn');
  if (b) pilihMetodeBayar(b.dataset.metode);
});
$('list-produk').addEventListener('click', e => {
  const b = e.target.closest('.item');
  if (b) tambahKeKeranjang(Number(b.dataset.id));
});
$('list-keranjang').addEventListener('click', e => {
  const b = e.target.closest('button[data-aksi]');
  if (!b) return;
  ubahQty(Number(b.dataset.id), b.dataset.aksi === 'tambah' ? 1 : -1);
});
$('quick').addEventListener('click', e => {
  const b = e.target.closest('button[data-nominal]');
  if (!b) return;
  $('input-bayar').value = b.dataset.nominal;
  hitungKembalian();
});
$('input-bayar').addEventListener('input', hitungKembalian);
$('input-bayar').addEventListener('keydown', e => {
  if (e.key === 'Enter' && !$('btn-bayar').disabled) prosesBayar();
});
$('btn-bayar').addEventListener('click', prosesBayar);
$('btn-kosongkan').addEventListener('click', () => {
  keranjang = [];
  lepasKodePromo(true);
  pilihMetodeBayar('Tunai');
  renderKeranjang();
});
if ($('btn-ke-keranjang')) {
  $('btn-ke-keranjang').addEventListener('click', () => {
    document.querySelector('.cart').scrollIntoView({ behavior: 'smooth' });
  });
}
