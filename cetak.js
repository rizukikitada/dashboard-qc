// Format cetak pusat semua dokumen QC (ISO): kop, kolom ttd, dan nomor halaman sama dengan form Material dan Dandori.
// Dipakai index.html, outgoing.html, checksheet.html. Ubah di sini = berubah di semua cetakan.
(function () {
  const css = `
#cetak{display:none}
#cetak.ukur{display:block;position:absolute;left:-9999px;top:0;visibility:hidden}
#cetak{color:#000;font:11px/1.25 Arial,Helvetica,sans-serif;text-align:left;-webkit-print-color-adjust:exact;print-color-adjust:exact}
#cetak *{box-sizing:border-box}
#cetak.portrait .hal{width:192mm}#cetak.landscape .hal{width:277mm}
#cetak .hal{background:#fff;color:#000;overflow:hidden}
#cetak table{width:100%;border-collapse:collapse;table-layout:fixed;margin:0;color:#000}
#cetak td,#cetak th{border:1px solid #000;padding:3px 5px;overflow-wrap:anywhere;color:#000;font-size:inherit}
#cetak th{font-weight:700;text-align:center;background:#c6e0b4}
#cetak .kop{margin-bottom:6px;font-family:Calibri,Carlito,Arial,sans-serif}
#cetak .kop td{padding:2px 5px;height:24px;font-size:11px}
#cetak .kop .lg{padding:3px 5px}#cetak .kop .lg>div{display:flex;align-items:center;gap:6px}
#cetak .kop img{width:44px;height:44px;flex:none}
#cetak .kop .pt{font-weight:700;font-size:10px;line-height:1.25}#cetak .kop .dp{font-weight:400;font-size:10px;margin-top:3px}
#cetak .kop .fm{text-align:center;font-weight:700;font-size:16px}
#cetak .kop .jd{text-align:center;font:700 20px/1.1 Arial,Helvetica,sans-serif}
#cetak.landscape .kop .jd{font-size:28px}#cetak.landscape .kop .fm{font-size:19px}#cetak.landscape .kop td{height:27px;font-size:12px}
#cetak.landscape .kop img{width:56px;height:56px}#cetak.landscape .kop .pt,#cetak.landscape .kop .dp{font-size:11.5px}
#cetak .ttd{width:82mm;margin:8px 0 0 auto}#cetak .ttd td{text-align:center;height:19px;padding:1px 4px;font-size:12px}#cetak .ttd .tk td{height:62px}
#cetak .info{display:flex;flex-wrap:wrap;gap:4px 28px;margin:0 0 6px;font-size:12px}
#cetak h2{font:700 13px Arial,sans-serif;margin:10px 0 4px;color:#000}#cetak p{margin:6px 0;font-size:11px;color:#000}
#cetak .n{text-align:right;font-variant-numeric:tabular-nums}#cetak .jml td{font-weight:700}#cetak th.n{text-align:center}
#cetak .panjang th:nth-child(1){width:4.5%}#cetak .panjang th:nth-child(2){width:11%}#cetak .panjang th:nth-child(3){width:25%}#cetak .panjang td:first-child{text-align:center}
@media print{
 html,body{background:#fff!important;margin:0!important;padding:0!important}
 body>*:not(#cetak){display:none!important}
 #cetak,#cetak.ukur{display:block;position:static;visibility:visible}
 #cetak .hal{break-after:page}#cetak .hal:last-child{break-after:auto}
}`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  const MM = 96 / 25.4, el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const box = () => document.getElementById('cetak');

  function kop(o) {
    const land = o.arah === 'landscape', t = el('table', 'kop'), cg = el('colgroup');
    (land ? ['19%', '58%', '11.5%', '11.5%'] : ['27%', '43%', '14.5%', '15.5%']).forEach((w) => { const c = el('col'); c.style.width = w; cg.append(c); }); t.append(cg);
    const td = (tr, x, c, rs) => { const d = tr.insertCell(); if (c) d.className = c; if (rs) d.rowSpan = rs; if (x && x.nodeType) d.append(x); else d.textContent = x; return d; };
    const lg = el('div'), im = el('img'), nm = el('div'); im.src = 'logo.png'; im.alt = ''; nm.append(el('div', 'pt', 'PT. KITADA MANUFACTURING INDONESIA'), el('div', 'dp', 'QUALITY CONTROL DEPARTEMENT')); lg.append(im, nm);
    let r = t.insertRow(); td(r, lg, 'lg', 3); td(r, 'Form', 'fm'); td(r, 'Revisi / Tanggal Rev'); td(r, ': ' + (o.rev || '0/0'));
    r = t.insertRow(); td(r, o.judul, 'jd', 2); td(r, 'No Dokumen'); td(r, ': ' + (o.doc || '-'));
    r = t.insertRow(); td(r, 'Halaman'); td(r, ': 1-1', 'nh'); return t;
  }
  function ttd(o) {
    const t = el('table', 'ttd'), baris = (a, c) => { const r = t.insertRow(); if (c) r.className = c; a.forEach((x) => { r.insertCell().textContent = x || ''; }); };
    baris(['Disetujui', 'Diperiksa', 'Dibuat']); baris(['', '', ''], 'tk'); baris([o.disetujui, o.diperiksa, o.dibuat]); return t;
  }
  // o: { arah, judul, doc, rev, nama (judul file), kelas, isi: [elemen], baru: [elemen yang mulai halaman baru], ttd: {disetujui, diperiksa, dibuat} }
  async function cetak(o) {
    const land = o.arah === 'landscape', b = box(), maks = Math.floor(((land ? 210 : 297) - 18) * MM) - 2; let hal;
    b.replaceChildren(); b.className = 'ukur ' + (land ? 'landscape' : 'portrait');
    const baru = () => { hal = el('div', 'hal' + (o.kelas ? ' ' + o.kelas : '')); hal.append(kop(o)); b.append(hal); return hal; }, penuh = () => hal.getBoundingClientRect().height > maks;
    const muat = (e) => Promise.all([...e.querySelectorAll('img')].map((i) => i.decode().catch(() => {})));
    const pasang = async (e, sama) => {
      hal.append(e); await muat(hal); if (!penuh()) return;
      const rows = e.matches('table.panjang') ? [...e.tBodies[0].rows] : null;
      if (!rows) { if (hal.children.length > 2 && !sama) { baru().append(e); await muat(hal); } return; }
      let t = e; rows.forEach((r) => r.remove());
      if (penuh()) { baru().append(t); }
      for (const r of rows) { t.tBodies[0].append(r); if (penuh() && t.tBodies[0].rows.length > 1) { r.remove(); const l = el('table', e.className); [...e.children].filter((c) => /^(COLGROUP|THEAD)$/.test(c.tagName)).forEach((c) => l.append(c.cloneNode(true))); l.append(el('tbody')); l.tBodies[0].append(r); baru().append(l); t = l; } }
    };
    baru(); for (const e of o.isi) await pasang(e);
    if (o.ttd) await pasang(ttd(o.ttd));
    for (const e of o.baru || []) { baru(); await pasang(e, true); }
    const H = [...b.querySelectorAll('.nh')]; H.forEach((x, i) => { x.textContent = ': ' + (i + 1) + '-' + H.length; });
    b.classList.remove('ukur');
    let pg = document.getElementById('pg-css'); if (!pg) { pg = el('style'); pg.id = 'pg-css'; document.head.append(pg); }
    pg.textContent = '@page{size:A4 ' + (land ? 'landscape' : 'portrait') + ';margin:9mm ' + (land ? '10mm' : '9mm') + '}';
    const j = document.title; document.title = o.nama || o.doc || o.judul; window.print(); document.title = j;
  }
  window.KMI = { cetak, el };
})();
