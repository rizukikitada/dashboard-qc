// Menu kotak + tombol HOME, dipakai bersama oleh tv-gabungan.html (internal) dan tv-tamu.html (tamu).
// Halaman asli dibuka apa adanya di bawah bar atas, jadi PIN dan datanya tetap milik halaman masing-masing.
// Alamat #nama-kotak menentukan halaman yang terbuka; tanpa # = HOME (TV berputar). Tombol kembali browser ikut jalan.
(function () {
  const QC = 'https://rizukikitada.github.io/dashboard-qc/';
  const LAYOUT = 'https://rizukikitada.github.io/layout-pabrik-kmi/';
  const GUDANG = 'https://script.google.com/macros/s/AKfycbwurbcMGGrbOAYa05NFbi-Z-6r5fOFiHVncZXTvFMvvYgGlkY2QpdKOR-lB9j63gOI-_Q/exec';
  // internal: true = tidak ada di TV tamu (data karyawan)
  const MENU = [
    ['✏️ Tempat input', [
      { id: 'input-ipqc', nama: 'Input IPQC', ket: 'Data NG In Proses QC', url: QC + 'index.html#input', w: '#3b82f6' },
      { id: 'input-oqc', nama: 'Input OQC', ket: 'Data Outgoing QC', url: QC + 'outgoing.html#input', w: '#14b8a6' },
      { id: 'checksheet-ipqc', nama: 'Checksheet IPQC', ket: 'Dari mesin yang berjalan', url: QC + 'checksheet-ipqc.html', w: '#3b82f6' },
      { id: 'checksheet-oqc', nama: 'Checksheet OQC', ket: 'Pemeriksaan sebelum kirim', url: QC + 'checksheet.html', w: '#14b8a6' },
      { id: 'checksheet-iqc', nama: 'Checksheet IQC', ket: 'Pemeriksaan barang masuk', url: QC + 'checksheet.html?jenis=iqc', w: '#14b8a6' },
      { id: 'produksi', nama: 'Produksi', ket: 'Dandori, material, hasil QC, label', url: LAYOUT + 'dashboard.html?view=map', w: '#22c55e' },
      { id: 'gudang', nama: 'Gudang material', ket: 'Material masuk / keluar', url: GUDANG, w: '#a855f7' },
      { id: 'input-hadir', nama: 'Input kehadiran', ket: 'Khusus HRD, pakai PIN', url: QC + 'kehadiran/#input', w: '#f6c344', internal: true },
    ]],
    ['📊 Lihat data', [
      { id: 'dash-ipqc', nama: 'Dashboard IPQC', ket: 'NG In Proses QC lengkap', url: QC + 'index.html', w: '#3b82f6' },
      { id: 'dash-outgoing', nama: 'Dashboard Outgoing', ket: 'Hasil Outgoing QC lengkap', url: QC + 'outgoing.html', w: '#14b8a6' },
      { id: 'dash-customer', nama: 'NG Customer', ket: 'Kasus NG dari customer', url: QC + 'ng-customer.html', w: '#f59e0b' },
      { id: 'dash-hadir', nama: 'Kehadiran', ket: 'Ringkasan, laporan, ranking', url: QC + 'kehadiran/#ringkasan', w: '#f6c344', internal: true },
      { id: 'layout', nama: 'Layout & QR mesin', ket: 'Daftar mesin dan label QR', url: LAYOUT + 'index.html', w: '#22c55e' },
      // pindah: berganti ke TV yang satunya, bukan dibuka di dalam TV ini
      { id: 'tv-tamu', nama: 'TV Tamu', ket: 'Company profile, isi nama tamu', pindah: 'tv-tamu.html', w: '#ef4444' },
      { id: 'tv-internal', nama: 'TV Internal', ket: 'QC, produksi, gudang, kehadiran', pindah: 'tv-gabungan.html', w: '#ef4444' },
    ]],
  ];
  const CSS = `
#mHome,#mJudul,.buka .ctl>:not(#mHome):not(#mMenu),.buka .now>:not(#mJudul),.buka .prog{display:none}
.buka .now{display:flex}
.buka #mJudul{display:block;font-size:22px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.buka #mHome{display:block;background:#22c55e;border-color:#22c55e;color:#06210f}
.buka #mHome:hover{background:#4ade80}
#mHal,#mPilih{position:absolute;top:64px;left:0;right:0;bottom:0;background:var(--bg);color:var(--fg)}
#mHal{z-index:60}#mPilih{z-index:61;overflow:auto;padding:24px max(20px,4vw)}
#mHal[hidden],#mPilih[hidden],#mHal iframe[hidden]{display:none}
#mHal p{position:absolute;inset:0;display:grid;place-items:center;margin:0;font-size:20px;color:#b4bccb}
#mHal iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
#mPilih h2{margin:0 0 12px;font-size:22px}
#mPilih .kotak+h2{margin-top:26px}
.kotak{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:14px}
.kotak button{display:flex;flex-direction:column;gap:4px;min-height:92px;padding:16px;border-radius:12px;border:1px solid var(--line);border-left:6px solid var(--w);background:var(--card);color:var(--fg);font:inherit;text-align:left;cursor:pointer}
.kotak button:hover{background:#232833}
.kotak button:focus-visible{outline:3px solid #60a5fa;outline-offset:2px}
.kotak b{font-size:19px}.kotak small{font-size:14px;color:#b4bccb}
@media (max-width:760px){.buka .top{padding:0 8px}.buka .ctl{flex:none}.buka #mJudul{font-size:16px}
.kotak{grid-template-columns:1fr 1fr;gap:10px}.kotak button{padding:12px}.kotak b{font-size:16px}#mPilih{padding:16px}}`;

  // pulang(): dipanggil saat kembali ke HOME. Hasil: sibuk() = menu/halaman sedang terbuka; adaIsi() = ada halaman yang masih disimpan.
  window.pasangMenuTv = function (pulang) {
    const buat = (jenis, isi) => Object.assign(document.createElement(jenis), isi || {});
    document.head.appendChild(buat('style', { textContent: CSS }));
    const ctl = document.querySelector('.ctl');
    const home = buat('button', { type: 'button', id: 'mHome', textContent: '🏠 HOME' });
    const tombol = buat('button', { type: 'button', id: 'mMenu', textContent: '☰ Menu' });
    const judul = buat('span', { id: 'mJudul' }), hal = buat('div', { id: 'mHal', hidden: true }), pilih = buat('div', { id: 'mPilih', hidden: true });
    ctl.prepend(home, tombol); document.querySelector('.now').appendChild(judul);
    hal.appendChild(buat('p', { textContent: 'Memuat…' })); document.body.append(hal, pilih);
    tombol.setAttribute('aria-controls', 'mPilih'); tombol.setAttribute('aria-expanded', 'false');

    const terbuka = {}; // tetap disimpan, supaya isian yang belum disimpan tidak hilang saat ke HOME
    let buka = null;
    const sini = location.pathname.split('/').pop();
    const boleh = (m) => m.pindah !== sini && !(m.internal && sini === 'tv-tamu.html');
    MENU.forEach(([nama, isi]) => {
      const kotak = buat('div', { className: 'kotak' });
      isi.filter(boleh).forEach((m) => {
        const b = buat('button', { type: 'button' }); b.style.setProperty('--w', m.w);
        b.append(buat('b', { textContent: m.nama }), buat('small', { textContent: m.ket }));
        b.addEventListener('click', () => {
          if (m.pindah) location.href = m.pindah;
          else if (location.hash === '#' + m.id) tampilMenu(false);
          else location.hash = m.id;
        });
        kotak.appendChild(b);
      });
      pilih.append(buat('h2', { textContent: nama }), kotak);
    });
    function tampilMenu(v) {
      pilih.hidden = !v; tombol.setAttribute('aria-expanded', String(v)); tombol.textContent = v ? '✕ Tutup' : '☰ Menu';
      if (v) { pilih.scrollTop = 0; pilih.querySelector('button').focus(); }
    }
    function ikutiAlamat() {
      const m = MENU.flatMap((x) => x[1]).find((x) => x.url && boleh(x) && '#' + x.id === location.hash) || null;
      const dari = buka; buka = m; tampilMenu(false);
      document.body.classList.toggle('buka', !!m); hal.hidden = !m;
      if (!m) { if (dari) pulang(); return; }
      if (!terbuka[m.id]) {
        const f = terbuka[m.id] = buat('iframe', { title: m.nama, allow: 'camera; clipboard-write; fullscreen' });
        f.src = m.url; hal.appendChild(f);
      }
      Object.keys(terbuka).forEach((id) => { terbuka[id].hidden = id !== m.id; });
      judul.textContent = m.nama;
    }
    tombol.addEventListener('click', () => tampilMenu(pilih.hidden));
    home.addEventListener('click', () => { location.hash = ''; });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !pilih.hidden) tampilMenu(false); });
    window.addEventListener('hashchange', ikutiAlamat);
    ikutiAlamat();
    return { sibuk: () => !!buka || !pilih.hidden, adaIsi: () => Object.keys(terbuka).length > 0 };
  };
})();
