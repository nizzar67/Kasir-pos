async function cekShiftAktif() {
  const { data } = await db
    .from('shift_kasir')
    .select('*')
    .eq('status', 'buka')
    .order('waktu_buka', { ascending: false })
    .limit(1);

  shiftAktif = data && data.length ? data[0] : null;
  updateBadgeShift();
}

function updateBadgeShift() {
  const badge = $('ui-shift-badge');
  if (!badge) return;
  if (shiftAktif) {
    badge.textContent = `Shift Buka (${shiftAktif.kasir_nama})`;
    badge.className = 'shift-pill';
  } else {
    badge.textContent = 'Shift Tutup';
    badge.className = 'shift-pill closed';
  }
}

async function bukaModalShift() {
  await cekShiftAktif();
  $('modal-shift').showModal();

  if (!shiftAktif) {
    $('form-buka-shift').hidden = false;
    $('form-tutup-shift').hidden = true;
    $('sh-kas-awal').value = 0;
  } else {
    $('form-buka-shift').hidden = true;
    $('form-tutup-shift').hidden = false;
    $('sh-info-buka').textContent = `Dibuka oleh ${shiftAktif.kasir_nama} pada ${formatWaktuWIB(shiftAktif.waktu_buka)}`;

    // Hitung pemasukan selama shift ini (transaksi selesai sejak waktu_buka)
    const { data: trxShift } = await db
      .from('transaksi')
      .select('total_harga, metode_bayar, status')
      .gte('created_at', shiftAktif.waktu_buka);

    let tunaiSistem = 0;
    let qrisSistem = 0;
    (trxShift || []).forEach(t => {
      if (t.status === 'void') return;
      if ((t.metode_bayar || 'Tunai') === 'QRIS') qrisSistem += Number(t.total_harga) || 0;
      else tunaiSistem += Number(t.total_harga) || 0;
    });

    const kasAwal = Number(shiftAktif.kas_awal) || 0;
    const seharusnya = kasAwal + tunaiSistem;

    $('form-tutup-shift').dataset.tunai = tunaiSistem;
    $('form-tutup-shift').dataset.qris = qrisSistem;
    $('form-tutup-shift').dataset.seharusnya = seharusnya;

    $('sh-val-awal').textContent = rp(kasAwal);
    $('sh-val-tunai').textContent = rp(tunaiSistem);
    $('sh-val-qris').textContent = rp(qrisSistem);
    $('sh-val-seharusnya').textContent = rp(seharusnya);
    $('sh-uang-fisik').value = '';
    $('sh-catatan').value = '';
    hitungSelisihShift();
  }

  await loadRiwayatShift();
}

function hitungSelisihShift() {
  const seharusnya = Number($('form-tutup-shift').dataset.seharusnya) || 0;
  const fisik = Number($('sh-uang-fisik').value) || 0;
  const selisih = fisik - seharusnya;

  const box = $('sh-box-selisih');
  const lbl = $('sh-val-selisih');
  if (selisih === 0) {
    box.className = 'kembali';
    lbl.textContent = 'Rp 0 (Pas / Sesuai)';
  } else if (selisih < 0) {
    box.className = 'kembali kurang';
    lbl.textContent = `- ${rp(Math.abs(selisih))} (Kurang)`;
  } else {
    box.className = 'kembali';
    lbl.textContent = `+ ${rp(selisih)} (Lebih)`;
  }
}

async function prosesBukaShift(e) {
  e.preventDefault();
  const kas_awal = Number($('sh-kas-awal').value) || 0;
  const btn = $('btn-submit-buka-shift');
  btn.disabled = true;
  btn.textContent = 'Membuka Shift…';

  const { data, error } = await db
    .from('shift_kasir')
    .insert([{
      kasir_nama: userAktif ? userAktif.nama_lengkap : 'Kasir',
      kas_awal,
      status: 'buka'
    }])
    .select()
    .single();

  btn.disabled = false;
  btn.textContent = 'Buka Shift Sekarang';

  if (error) return toast('Gagal membuka shift: ' + error.message);

  shiftAktif = data;
  updateBadgeShift();
  await catatAudit('BUKA_SHIFT', `Membuka shift dengan kas awal ${rp(kas_awal)}`);
  toast('Shift kasir berhasil dibuka!');
  bukaModalShift();
}

async function prosesTutupShift(e) {
  e.preventDefault();
  if (!shiftAktif) return;

  const tunaiSistem = Number($('form-tutup-shift').dataset.tunai) || 0;
  const qrisSistem = Number($('form-tutup-shift').dataset.qris) || 0;
  const seharusnya = Number($('form-tutup-shift').dataset.seharusnya) || 0;
  const fisik = Number($('sh-uang-fisik').value) || 0;
  const selisih = fisik - seharusnya;
  const catatan = $('sh-catatan').value.trim();

  if (!confirm(`Tutup shift sekarang?\nTunai Seharusnya: ${rp(seharusnya)}\nUang Fisik: ${rp(fisik)}\nSelisih: ${rp(selisih)}`)) return;

  const btn = $('btn-submit-tutup-shift');
  btn.disabled = true;
  btn.textContent = 'Menyimpan Rekap…';

  const { error } = await db
    .from('shift_kasir')
    .update({
      waktu_tutup: new Date().toISOString(),
      total_tunai_sistem: tunaiSistem,
      total_qris_sistem: qrisSistem,
      uang_fisik_akhir: fisik,
      selisih,
      catatan: catatan || null,
      status: 'tutup'
    })
    .eq('id', shiftAktif.id);

  btn.disabled = false;
  btn.textContent = 'Tutup Shift & Simpan Rekap';

  if (error) return toast('Gagal menutup shift: ' + error.message);

  await catatAudit(
    'TUTUP_SHIFT',
    `Tutup shift (${shiftAktif.kasir_nama}) | Seharusnya: ${rp(seharusnya)}, Fisik: ${rp(fisik)}, Selisih: ${rp(selisih)}`
  );

  shiftAktif = null;
  updateBadgeShift();
  toast('Shift berhasil ditutup dan direkap');
  bukaModalShift();
}

async function loadRiwayatShift() {
  const tbody = $('tabel-shift');
  const { data, error } = await db
    .from('shift_kasir')
    .select('*')
    .order('waktu_buka', { ascending: false })
    .limit(30);

  if (error || !data || !data.length) {
    tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--muted);padding:14px">Belum ada riwayat shift.</td></tr>';
    return;
  }

  tbody.innerHTML = data.map(s => {
    const selisih = Number(s.selisih) || 0;
    const selisihHtml = s.status === 'buka'
      ? '<span class="shift-pill">Sedang Buka</span>'
      : selisih === 0
        ? '<strong>Rp 0 (Pas)</strong>'
        : `<span style="color:${selisih < 0 ? 'var(--danger)' : '#137333'};font-weight:800">${selisih > 0 ? '+' : ''}${rp(selisih)}</span>`;

    return `
      <tr>
        <td>
          <strong>${esc(s.kasir_nama)}</strong><br>
          <span style="font-size:11px;color:var(--muted)">Buka: ${formatWaktuWIB(s.waktu_buka)}</span>
          ${s.waktu_tutup ? `<br><span style="font-size:11px;color:var(--muted)">Tutup: ${formatWaktuWIB(s.waktu_tutup)}</span>` : ''}
        </td>
        <td>${rp(s.kas_awal)}</td>
        <td>${rp(s.total_tunai_sistem)}</td>
        <td>${s.uang_fisik_akhir !== null ? rp(s.uang_fisik_akhir) : '-'}</td>
        <td>${selisihHtml}${s.catatan ? `<br><small style="color:var(--muted)">${esc(s.catatan)}</small>` : ''}</td>
      </tr>
    `;
  }).join('');
}

// Log Audit Viewer (Khusus Admin)
async function bukaModalAudit() {
  if (!isAdmin()) return toast('Akses ditolak: Khusus Admin');
  const tbody = $('tabel-audit');
  tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:16px">Memuat log audit…</td></tr>';
  $('modal-audit').showModal();

  const { data, error } = await db
    .from('audit_log')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(100);

  if (error || !data || !data.length) {
    tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;color:var(--muted);padding:16px">Belum ada catatan aktivitas audit.</td></tr>';
    return;
  }

  tbody.innerHTML = data.map(a => `
    <tr>
      <td style="white-space:nowrap;font-size:12px">${formatWaktuWIB(a.created_at)}</td>
      <td><span class="pay-tag">${esc(a.aksi)}</span></td>
      <td>${esc(a.detail)}</td>
      <td><strong>${esc(a.oleh)}</strong></td>
    </tr>
  `).join('');
}

// Event Listener Shift & Audit
if ($('btn-buka-shift')) $('btn-buka-shift').addEventListener('click', bukaModalShift);
if ($('btn-tutup-modal-shift')) $('btn-tutup-modal-shift').addEventListener('click', () => $('modal-shift').close());
if ($('form-buka-shift')) $('form-buka-shift').addEventListener('submit', prosesBukaShift);
if ($('form-tutup-shift')) $('form-tutup-shift').addEventListener('submit', prosesTutupShift);
if ($('sh-uang-fisik')) $('sh-uang-fisik').addEventListener('input', hitungSelisihShift);
if ($('btn-buka-audit')) $('btn-buka-audit').addEventListener('click', bukaModalAudit);
if ($('btn-tutup-audit')) $('btn-tutup-audit').addEventListener('click', () => $('modal-audit').close());