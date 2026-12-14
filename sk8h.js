const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, tooth, person } = G;

const PP = 'obstruksi pulmonary disease (PPOK)';
const PPc = 'Obstruksi pulmonary disease (PPOK)';
const OAT = [
  { k: 'H', n: 'Isoniazid', col: '#38BDF8' },
  { k: 'R', n: 'Rifampisin', col: '#F97316' },
  { k: 'Z', n: 'Pirazinamid', col: '#A78BFA' },
  { k: 'E', n: 'Etambutol', col: '#34D399' }
];

function card(x, y, w, h, title, body, o) {
  o = o || {};
  panel(x, y, w, h, { fill: o.fill || (o.on ? '#2A1A24' : C.panel), stroke: o.stroke || (o.on ? (o.col || C.maroon2) : C.border), lw: o.on ? 2 : 1, shadow: o.shadow });
  let yy = y + 16;
  if (title) { yy += wrap(title, x + 16, yy, w - 32, { size: o.ts || 16, weight: 700, color: o.tcol || C.rose, lh: (o.ts || 16) * 1.3 }) + 4; }
  if (body) wrap(body, x + 16, yy, w - 32, { size: o.size || 14, lh: o.lh || 19, color: o.bcol || C.text });
}
function capsule(x, y, w, h, col, label, sub) {
  rr(x, y, w, h, h / 2); ctx.fillStyle = rgba(col, 0.22); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke();
  rr(x, y, h + 10, h, h / 2); ctx.fillStyle = col; ctx.fill();
  text(label, x + (h + 10) / 2, y + h / 2 + 1, { size: 20, weight: 800, align: 'center', base: 'middle', color: '#0B1120' });
  text(sub, x + h + 24, y + h / 2 + 1, { size: 16, weight: 600, base: 'middle' });
}
function check(x, y, on, col) {
  rr(x, y, 22, 22, 6); ctx.fillStyle = on ? (col || C.ok) : C.panel2; ctx.fill(); ctx.strokeStyle = on ? (col || C.ok) : C.border; ctx.lineWidth = 1.5; ctx.stroke();
  if (on) { ctx.beginPath(); ctx.moveTo(x + 5, y + 11); ctx.lineTo(x + 10, y + 16); ctx.lineTo(x + 17, y + 6); ctx.strokeStyle = '#0B1120'; ctx.lineWidth = 3; ctx.stroke(); }
}
function lock(x, y, open, col) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y - 6 - (open ? 6 : 0), 8, Math.PI, open ? Math.PI * 1.85 : 0); ctx.stroke();
  rr(x - 12, y - 6, 24, 18, 4); ctx.fillStyle = col; ctx.fill(); ctx.restore();
}
function lungs(cx, cy, s, col) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(0, -20); ctx.moveTo(0, -20); ctx.lineTo(-30, 0); ctx.moveTo(0, -20); ctx.lineTo(30, 0); ctx.stroke();
  ctx.fillStyle = col || '#9F1239';
  ctx.beginPath(); ctx.ellipse(-60, 20, 48, 80, 0.12, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(60, 20, 48, 80, -0.12, 0, Math.PI * 2); ctx.fill();
  ctx.lineCap = 'butt'; ctx.restore();
}

defineModule({
  code: 'SK8-H', sk: 8, skName: 'Penyakit pernapasan',
  title: 'Pasien penyakit napas di praktik gigi: OAT, pencegahan, SOP',
  scenes: [
    /* 1 */
    {
      title: 'OAT dan dampaknya buat resep dokter gigi', dur: 18,
      caps: [
        'Pasien yang lagi minum OAT (obat anti-TB) datang ke praktik lu. Sebelum nulis resep, kenali dulu empat obatnya: isoniazid (H), rifampisin (R), pirazinamid (Z), dan etambutol (E).',
        'H, R, dan Z sama-sama hepatotoksik (meracuni hati). H juga bikin neuropati perifer (saraf tepi kesemutan atau baal). Z menaikkan asam urat. E bikin neuritis optik (radang saraf mata).',
        'Rifampisin bikin urin dan cairan tubuh oranye-merah, dan yang penting buat lu: R menurunkan kadar obat lain di darah. Jadi tiap obat yang lu resepkan perlu dicek interaksinya.',
        'Kesimpulan di kursi gigi: hati sudah terbebani, jadi waspada obat yang membebani hati dan batasi parasetamol dosis tinggi. Keluhan penglihatan kabur bisa dari E. Gatal atau ruam: lapor dokter.'
      ],
      ask: 'Analgesik apa yang dosis tingginya perlu dibatasi pada pasien yang minum pirazinamid, dan kenapa?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const cy = [175, 265, 355, 445];
        OAT.forEach((o, i) => alpha(seg(p, i * 0.04, i * 0.04 + 0.12), () => capsule(60, cy[i] - 26, 250, 52, o.col, o.k, o.n)));
        // organ targets
        const T = [
          { n: 'Hati', y: 190, d: x => { ctx.beginPath(); ctx.moveTo(x - 34, 190 - 14); ctx.quadraticCurveTo(x + 10, 190 - 34, x + 40, 190 - 10); ctx.quadraticCurveTo(x + 20, 190 + 26, x - 30, 190 + 16); ctx.closePath(); ctx.fillStyle = '#92400E'; ctx.fill(); } },
          { n: 'Saraf tepi', y: 290, d: x => { ctx.beginPath(); for (let i = 0; i <= 8; i++) { const xx = x - 36 + i * 9, yy = 290 + Math.sin(i * 1.4 + performance.now() / 300) * 8; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 3; ctx.stroke(); } },
          { n: 'Mata', y: 380, d: x => { ellipse(x, 380, 36, 18, 0, '#E2E8F0'); circle(x, 380, 12, '#0F766E'); circle(x, 380, 5, '#0B1120'); } },
          { n: 'Cairan tubuh', y: 470, d: x => { ctx.beginPath(); ctx.moveTo(x, 470 - 26); ctx.quadraticCurveTo(x + 22, 470, x, 470 + 18); ctx.quadraticCurveTo(x - 22, 470, x, 470 - 26); ctx.fillStyle = '#EA580C'; ctx.fill(); } }
        ];
        const ox = 560;
        T.forEach((o, i) => alpha(i < 3 ? seg(p, 0.22, 0.32) : seg(p, 0.5, 0.6), () => { o.d(ox); text(o.n, ox + 56, o.y + 5, { size: 15, weight: 600 }); }));
        const A = [[0, 0, 0.27], [1, 0, 0.3], [2, 0, 0.33], [0, 1, 0.37], [3, 2, 0.41], [1, 3, 0.55]];
        A.forEach(a => { const pr = seg(p, a[2], a[2] + 0.08); if (pr > 0) arrow(312, cy[a[0]], ox - 46, T[a[1]].y, { p: pr, color: rgba(OAT[a[0]].col, 0.85), lw: 2.5 }); });
        alpha(seg(p, 0.42, 0.5), () => pill('asam urat naik', 318, cy[2] + 12, { size: 12, fill: rgba('#A78BFA', 0.35) }));
        // kadar obat lain
        alpha(seg(p, 0.52, 0.62), () => {
          panel(780, 136, 450, 170, { fill: C.panel });
          text('Kadar obat lain di darah', 800, 166, { size: 16, weight: 700, color: C.rose });
          const f = lerp(1, 0.4, seg(p, 0.6, 0.72));
          text('tanpa R', 800, 207, { size: 14, color: C.sub }); rr(880, 192, 320, 22, 6); ctx.fillStyle = rgba(C.ok, 0.7); ctx.fill();
          text('dengan R', 800, 247, { size: 14, color: C.sub }); rr(880, 232, 320 * f, 22, 6); ctx.fillStyle = rgba('#F97316', 0.8); ctx.fill();
          text('→ cek interaksi tiap obat yang diresepkan', 800, 288, { size: 14, color: C.warn });
        });
        alpha(seg(p, 0.76, 0.86), () => {
          const N = [['Hati dibebani H, R, Z', 'waspada obat yang membebani hati'], ['Pirazinamid (Z)', 'batasi parasetamol dosis tinggi'], ['Etambutol (E)', 'bisa ada keluhan penglihatan kabur'], ['Gatal, ruam', 'minta pasien lapor dokternya']];
          N.forEach((n, i) => { panel(780, 320 + i * 54, 450, 46, { fill: '#2A1A24', stroke: C.maroon2, r: 10, shadow: false }); text(n[0], 796, 348 + i * 54, { size: 14, weight: 700, color: C.rose }); text(n[1], 965, 348 + i * 54, { size: 14 }); });
        });
      }
    },
    /* 2 */
    {
      title: 'Coba sendiri: kawal 6 bulan terapi TB', dur: 5, interactive: true,
      caps: 'Geser bulan pengobatan dan lihat apa yang dipantau di tiap tahap. Lalu klik tombol merah buat lihat jalurnya kalau gejala memburuk atau BTA tetap positif (curiga resisten obat).',
      ask: 'Kapan dahak/BTA dicek pertama kali, dan apa artinya bila gejala memburuk atau BTA tetap positif?',
      init(S) { ui.set('bulan', 0); S.res = false; },
      draw(G, p, t, S) {
        const m = ui.slider('bulan', 100, 128, 500, 0, 6, 0, { step: 1, label: 'Bulan pengobatan', fmt: v => 'bulan ' + v });
        const x0 = 100, x1 = 1180, X = v => lerp(x0, x1, v / 6), ty = 200;
        rr(X(0), ty, X(2) - X(0) - 4, 56, 10); ctx.fillStyle = rgba(C.maroon2, m < 2 ? 0.55 : 0.25); ctx.fill();
        rr(X(2) + 4, ty, X(6) - X(2) - 4, 56, 10); ctx.fillStyle = rgba('#38BDF8', m >= 2 ? 0.4 : 0.15); ctx.fill();
        text('Fase intensif · 2 bulan · harian: R + H + Z + E', (X(0) + X(2)) / 2, ty + 33, { size: 14, weight: 700, align: 'center' });
        text('Fase lanjutan · 4 bulan · harian: R + H', (X(2) + X(6)) / 2, ty + 33, { size: 15, weight: 700, align: 'center' });
        for (let i = 0; i <= 6; i++) { line(X(i), ty + 60, X(i), ty + 70, C.sub, 2); text('' + i, X(i), ty + 88, { size: 13, align: 'center', color: C.sub }); }
        // monitoring markers
        const mk = [[2, 'BTA akhir fase intensif'], [6, 'dahak menjelang & di akhir']];
        mk.forEach(q => { circle(X(q[0]), ty - 10, 8, m >= q[0] ? C.warn : C.panel, C.warn, 2); text(q[1], X(q[0]) + (q[0] === 6 ? -14 : 0), ty - 24, { size: 12, color: C.warn, align: q[0] === 6 ? 'right' : 'center', weight: 600 }); });
        const mx = X(m); line(mx, ty - 6, mx, ty + 64, C.text, 3); circle(mx, ty + 64, 7, C.text);
        // now panel
        let now;
        if (m === 0) now = ['Mulai pengobatan', 'R dan H diminum perut kosong (1 jam sebelum atau 2 jam sesudah makan), Z dan E sesudah makan. Pakai obat kombinasi dosis tetap (KDT), jangan putus.'];
        else if (m === 1) now = ['Fase intensif berjalan', 'Kepatuhan dijaga PMO (pengawas minum obat). Berat badan dan fungsi hati dicek bila ada keluhan, karena H, R, Z hepatotoksik.'];
        else if (m === 2) now = ['Akhir fase intensif', 'Cek dahak/BTA. Hasil ini menentukan langkah berikutnya: BTA tetap positif atau gejala memburuk → curigai resisten obat.'];
        else if (m < 5) now = ['Fase lanjutan: R + H', 'Tetap pantau kepatuhan lewat PMO, berat badan, dan fungsi hati bila ada keluhan. Efek umum: mual, nyeri sendi, urin oranye.'];
        else now = ['Menjelang dan di akhir pengobatan', 'Dahak diperiksa ulang menjelang akhir dan di akhir pengobatan untuk memastikan hasil terapi.'];
        panel(60, 318, 580, 212, { fill: C.panel });
        text('Bulan ' + m + ': ' + now[0], 80, 352, { size: 18, weight: 700, color: C.rose });
        wrap(now[1], 80, 368, 540, { size: 16, lh: 23 });
        if (ui.button('res', 670, 318, 560, 44, S.res ? 'Kembali ke jalur sensitif obat' : 'Gejala memburuk / BTA tetap positif', { fill: S.res ? C.panel : '#5B1320', stroke: C.bad, size: 15 })) S.res = !S.res;
        if (S.res) {
          const R = ['Terdeteksi dari TCM (tes cepat molekuler)', 'Rujuk ke fasilitas rujukan TB resisten obat', 'Regimen jangka pendek 6 bulan (BPaLM), atau individual', 'Jangan menambah satu obat pada regimen yang gagal'];
          text('Resisten obat (RR: resisten rifampisin · MDR: kebal banyak obat)', 670, 390, { size: 14, weight: 700, color: C.bad });
          R.forEach((r, i) => { const yy = 402 + i * 32; circle(684, yy + 12, 10, C.maroon); text('' + (i + 1), 684, yy + 17, { size: 12, weight: 700, align: 'center' }); text(r, 704, yy + 17, { size: 14 }); });
        } else {
          card(670, 374, 560, 156, 'Selalu, di tiap bulan', 'PMO (pengawas minum obat) menjaga kepatuhan. Jangan putus obat. Gatal atau ruam: lapor dokter. Kalau ada yang janggal, klik tombol merah di atas.', { size: 15, lh: 21 });
        }
      }
    },
    /* 3 */
    {
      title: 'Pencegahan TB: BCG, terapi pencegahan, TB-HIV', dur: 20,
      caps: [
        'Vaksin BCG diberikan pada bayi. Ia melindungi anak dari TB berat seperti meningitis TB (radang selaput otak) dan TB milier (menyebar ke banyak organ), tapi tidak mencegah reaktivasi pada dewasa.',
        'Terapi pencegahan TB sasarannya kontak serumah, ODHA (orang dengan HIV/AIDS), anak di bawah 5 tahun, dan imunosupresi (imun ditekan). Ada tiga pilihan paduan, tapi pastikan dulu bukan TB aktif.',
        'HIV menaikkan risiko reaktivasi TB dan TB ekstraparu (di luar paru). Skrining gejala TB tiap kunjungan ODHA. OAT dimulai dulu, ART (obat HIV) beberapa minggu kemudian; rifampisin berinteraksi dengan beberapa ARV.',
        'Pengendalian infeksi: etika batuk dan masker pasien, ventilasi dan pencahayaan alami, penemuan dini dan terapi segera, N95 buat petugas. Detail APD di klinik gigi udah dibahas di modul SK8-D.'
      ],
      ask: 'Vaksin BCG melindungi anak dari TB berat apa saja, dan apa yang tidak bisa dicegahnya?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const H = ['Vaksin BCG', 'Terapi pencegahan', 'TB dan HIV', 'Pengendalian infeksi'];
        H.forEach((h, i) => {
          const X = 40 + i * 302, on = i === k;
          alpha(i <= k ? 1 : 0.25, () => { panel(X, 134, 290, 400, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border, lw: on ? 2 : 1 }); text(h, X + 145, 164, { size: 18, weight: 700, color: C.rose, align: 'center' }); });
        });
        const tt = performance.now() / 1000;
        // BCG
        alpha(seg(p, 0, 0.08), () => {
          const X = 40;
          person(X + 90, 260, 0.8, { color: '#FDA4AF' }); text('anak', X + 90, 302, { size: 13, align: 'center', color: C.sub });
          ctx.save(); ctx.beginPath(); ctx.arc(X + 90, 232, 52, Math.PI * 1.1, Math.PI * 1.9); ctx.strokeStyle = C.ok; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
          person(X + 210, 270, 1, { color: C.sub }); text('dewasa', X + 210, 316, { size: 13, align: 'center', color: C.sub });
          alpha(seg(p, 0.12, 0.2), () => { ctx.save(); ctx.beginPath(); ctx.arc(X + 210, 232, 58, Math.PI * 1.1, Math.PI * 1.45); ctx.moveTo(X + 210 + 58 * Math.cos(Math.PI * 1.6), 232 + 58 * Math.sin(Math.PI * 1.6)); ctx.arc(X + 210, 232, 58, Math.PI * 1.6, Math.PI * 1.9); ctx.strokeStyle = C.bad; ctx.lineWidth = 5; ctx.setLineDash([8, 6]); ctx.stroke(); ctx.restore(); });
          wrap('• Diberikan pada bayi\n• Melindungi dari TB berat anak: meningitis, milier\n• Tidak mencegah reaktivasi pada dewasa', X + 16, 330, 258, { size: 14, lh: 20 });
        });
        // TPT
        alpha(seg(p, 0.25, 0.33), () => {
          const X = 342;
          wrap('Sasaran: kontak serumah, ODHA, anak <5 tahun, imunosupresi', X + 16, 186, 258, { size: 14, lh: 19, color: C.text });
          const R = [['Isoniazid', 6, '6 bulan', '#38BDF8'], ['Rifapentin–isoniazid mingguan', 3, '3 bulan', '#F472B6'], ['Rifampisin–isoniazid', 3, '3 bulan', '#F97316']];
          R.forEach((r, i) => { const yy = 258 + i * 58; text(r[0], X + 16, yy, { size: 13, weight: 600 }); const w = 250 * r[1] / 6 * seg(p, 0.3 + i * 0.03, 0.4 + i * 0.03); rr(X + 16, yy + 8, w, 20, 6); ctx.fillStyle = rgba(r[3], 0.75); ctx.fill(); text(r[2], X + 22, yy + 23, { size: 12, weight: 700, color: '#0B1120' }); });
          alpha(seg(p, 0.4, 0.46), () => { panel(X + 14, 440, 262, 76, { fill: '#2A1218', stroke: C.bad, r: 10, shadow: false }); wrap('Pastikan bukan TB aktif dulu sebelum memberi terapi pencegahan', X + 28, 452, 236, { size: 14, lh: 19, color: C.rose }); });
        });
        // TB-HIV
        alpha(seg(p, 0.5, 0.58), () => {
          const X = 644;
          circle(X + 115, 225, 40, rgba('#F87171', 0.35), C.bad, 2); circle(X + 175, 225, 40, rgba('#38BDF8', 0.35), '#38BDF8', 2);
          text('HIV', X + 100, 230, { size: 15, weight: 700, align: 'center' }); text('TB', X + 190, 230, { size: 15, weight: 700, align: 'center' });
          // OAT -> ART timeline
          const yy = 300; text('Urutan mulai obat', X + 16, yy, { size: 13, weight: 700, color: C.sub });
          rr(X + 16, yy + 10, 120, 26, 6); ctx.fillStyle = rgba('#F97316', 0.75); ctx.fill(); text('OAT dulu', X + 76, yy + 28, { size: 13, weight: 700, align: 'center', color: '#0B1120' });
          const a = seg(p, 0.58, 0.68); arrow(X + 140, yy + 23, X + 140 + 30 * a, yy + 23, { color: C.sub, p: 1 });
          alpha(a, () => { rr(X + 176, yy + 10, 98, 26, 6); ctx.fillStyle = rgba('#34D399', 0.75); ctx.fill(); text('ART', X + 225, yy + 28, { size: 13, weight: 700, align: 'center', color: '#0B1120' }); text('ART beberapa minggu kemudian', X + 145, yy + 56, { size: 12, align: 'center', color: C.sub }); });
          wrap('• Risiko reaktivasi dan TB ekstraparu naik\n• Skrining gejala TB tiap kunjungan ODHA\n• Rifampisin berinteraksi dengan beberapa ARV', X + 16, 380, 258, { size: 14, lh: 20 });
        });
        // infection control
        alpha(seg(p, 0.75, 0.83), () => {
          const X = 946;
          rr(X + 40, 190, 90, 80, 6); ctx.fillStyle = rgba('#FDE68A', 0.25); ctx.fill(); ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 2; ctx.stroke(); line(X + 85, 190, X + 85, 270, '#FDE68A', 2); line(X + 40, 230, X + 130, 230, '#FDE68A', 2);
          for (let i = 0; i < 4; i++) { const f = ((tt * 0.4 + i / 4) % 1); circle(X + 140 + f * 120, 215 + i * 12, 3, rgba('#E0F2FE', 1 - f)); }
          text('ventilasi + cahaya alami', X + 145, 292, { size: 12, align: 'center', color: C.sub });
          wrap('• Etika batuk, masker pasien\n• Ventilasi dan pencahayaan alami\n• Penemuan dini dan terapi segera\n• APD N95 bagi petugas', X + 16, 320, 258, { size: 14, lh: 21 });
        });
      }
    },
    /* 4 */
    {
      title: 'Gerbang sebelum tindakan: tiga penyakit', dur: 22,
      caps: [
        PPc + ': tunda sampai fungsi paru baik, auskultasi (dengar pakai stetoskop) kedua sisi dada, kurangi cemas tanpa obat yang menekan napas, oksigen sesuai resep, hindari terlentang, janji siang atau sore.',
        'Asma: tunda sampai terkontrol dan bebas infeksi napas, dengarkan mengi sebelum bedah atau sedasi. Sedasi bisa N₂O (gas tertawa) atau diazepam oral dosis kecil; suasana tenang menekan serangan karena cemas.',
        'Asma + polip hidung: risiko alergi aspirin naik. Steroid jangka panjang: profilaksis adrenal. Sebagian dokter menghindari anestesi berisi epinefrin atau levonordefrin karena bahan pengawet sulfitnya.',
        'TB: gerbang terbuka bila pasien noninfeksius: MDR-TB (kebal banyak obat) sangat kecil kemungkinannya, terapi standar 2–3 minggu dan patuh, klinis membaik, BTA negatif 3×, kontak dekat dievaluasi.'
      ],
      ask: 'Kenapa sebagian dokter gigi menghindari anestesi lokal berisi epinefrin pada pasien asma?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 240);
        const G3 = [
          { h: PPc, a: 0, b: 0.25, it: ['Fungsi paru sudah baik', 'Auskultasi kedua sisi dada', 'Cemas dikurangi tanpa depresan napas', 'Oksigen sesuai resep', 'Cegah insufisiensi adrenal', 'Hindari terlentang; inhaler siap', 'Janji siang atau sore'] },
          { h: 'Asma', a: 0.25, b: 0.75, it: ['Terkontrol, tanpa infeksi napas', 'Auskultasi mengi sebelum bedah/sedasi', 'Sedasi: N₂O atau diazepam oral dosis kecil', 'Hindari NSAID pada yang rentan', 'Polip hidung → risiko alergi aspirin', 'Steroid kronis → profilaksis adrenal', 'Pertimbangkan hindari epinefrin (sulfit)'] },
          { h: 'TB paru', a: 0.75, b: 0.94, it: ['MDR-TB sangat kecil kemungkinannya', 'Terapi standar 2–3 minggu', 'Patuh minum obat', 'Klinis membaik', 'BTA negatif 3× berturut-turut', 'Kontak dekat sudah dievaluasi'] }
        ];
        G3.forEach((g, j) => {
          const X = 40 + j * 404, on = (j === 0 && k === 0) || (j === 1 && (k === 1 || k === 2)) || (j === 2 && k === 3);
          const n = g.it.length; const done = clamp((p - g.a) / (g.b - g.a - 0.04), 0, 1);
          const nOn = Math.floor(done * n + 0.0001); const open = nOn >= n;
          alpha(p >= g.a - 0.02 ? 1 : 0.3, () => {
            panel(X, 134, 392, 400, { fill: on ? '#2A1A24' : C.panel, stroke: open ? C.ok : on ? rgba(C.maroon2, 0.7 + 0.3 * pulse) : C.border, lw: on || open ? 2 : 1 });
            text(g.h, X + 18, 166, { size: j === 0 ? 14 : 18, weight: 700, color: C.rose });
            lock(X + 360, 160, open, open ? C.ok : C.sub);
            g.it.forEach((s, i) => { const yy = 186 + i * 44; check(X + 18, yy, i < nOn, j === 1 && i >= 3 ? C.warn : C.ok); wrap(s, X + 50, yy + 2, 326, { size: 14, lh: 18, color: i < nOn ? C.text : C.dim }); });
            if (open) pill('boleh dirawat', X + 196, 494, { align: 'center', fill: rgba(C.ok, 0.25), stroke: rgba(C.ok, 0.7 + 0.3 * pulse), color: C.ok, size: 13 });
          });
        });
      }
    },
    /* 5 */
    {
      title: 'Kotak panduan dental: P sampai F', dur: 24,
      caps: [
        'Kotak panduan dental untuk ' + PP + ' disusun berurutan P sampai F. P: nilai risiko. Konsul medis bila sering sesak, batuk, atau infeksi napas atas, belum terdiagnosis, atau ragu.',
        'A: antibiotik makrolida dan siprofloksasin dihindari bila pasien minum teofilin. Pasien yang sering dapat antibiotik bisa membawa bakteri resisten. Anestesi lokal tanpa ubah teknik; hindari anestesi umum rawat jalan.',
        'B: ukur tekanan darah (sering ada penyakit kardiovaskular penyerta). C: semi-supine atau tegak. D: hindari rubber dam pada penyakit berat; hindari barbiturat dan narkotik (menekan napas).',
        'D juga: antihistamin dan antikolinergik dihindari karena makin mengeringkan lendir; steroid pagi tetap diminum di hari bedah. E: pantau saturasi O₂. F: tiap kontrol ajak berhenti merokok, cek lesi mulut.'
      ],
      ask: 'Pada ' + PP + ' berat, alat apa yang dihindari, dan alat apa yang dipakai memantau oksigen?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const lp = (p * 4) % 1;
        const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 240);
        const B = [
          ['P', 'Nilai risiko', 'Pastikan diagnosisnya. Konsul bila tidak terkontrol (sesak, batuk, infeksi napas atas sering). Cek penyakit jantung. Ajak berhenti merokok.', [0]],
          ['A', 'Antibiotik, anestesi, cemas', 'Hindari makrolida, siprofloksasin bila teofilin. Anestesi lokal biasa; hindari anestesi umum rawat jalan. Stadium 3+: hindari N₂O–O₂; bisa diazepam oral dosis rendah (mulut kering).', [1]],
          ['B', 'Perdarahan, tekanan darah', 'Perdarahan: tidak ada masalah. Sering ada penyakit kardiovaskular penyerta → ukur tekanan darah.', [2]],
          ['C', 'Posisi kursi', 'Semi-supine atau tegak lebih baik untuk pasien ini.', [2]],
          ['D', 'Alat dan obat', 'Hindari rubber dam pada penyakit berat. Pulse oximeter; spirometri bantu menilai kontrol. Hindari barbiturat, narkotik, antihistamin, antikolinergik. Steroid pagi tetap diminum.', [2, 3]],
          ['E', 'Peralatan, darurat', 'Pantau saturasi O₂ dengan pulse oximeter saat sedasi dan tindakan invasif. SpO₂ < 95%: O₂ aliran rendah 2–3 L/menit; < 91%: makin perlu.', [3]],
          ['F', 'Kontrol berkala', 'Tiap kontrol: dorong berhenti merokok, periksa lesi mulut terkait rokok. Tunda perawatan bila ada infeksi napas atas.', [3]]
        ];
        B.forEach((b, i) => {
          const row = i < 4 ? 0 : 1, col = row ? i - 4 : i;
          const w = row ? 396 : 296, X = row ? 40 + col * 404 : 40 + col * 304, Y = row ? 340 : 134, h = row ? 194 : 196;
          const first = Math.min.apply(null, b[3]); const on = b[3].indexOf(k) >= 0; const seen = k >= first;
          const lift = on ? (1 - seg(lp, 0, 0.22)) * 10 : 0;
          alpha(seen ? 1 : 0.22, () => {
            panel(X, Y + lift, w, h, { fill: on ? '#2A1A24' : C.panel, stroke: on ? rgba(C.maroon2, 0.7 + 0.3 * pulse) : C.border, lw: on ? 2 : 1 });
            circle(X + 30, Y + lift + 30, 18, on ? C.maroon2 : C.maroon); text(b[0], X + 30, Y + lift + 37, { size: 20, weight: 800, align: 'center' });
            wrap(b[1], X + 58, Y + lift + 20, w - 72, { size: 15, weight: 700, color: C.rose, lh: 18 });
            wrap(b[2], X + 16, Y + lift + 60, w - 32, { size: 14, lh: 19, color: seen ? C.text : C.dim });
          });
        });
      }
    },
    /* 6 */
    {
      title: 'Coba sendiri: sedasi dan saturasi O₂', dur: 5, interactive: true,
      caps: 'Pilih stadium ' + PP + ' dan obat penenang, lalu geser angka SpO₂ (saturasi oksigen darah) di pulse oximeter. Lihat obat mana yang aman dan kapan oksigen aliran rendah diberikan.',
      ask: 'Pada SpO₂ di bawah berapa O₂ aliran rendah diberikan, dan berapa liter per menitnya?',
      init(S) { S.st = 1; S.dr = -1; ui.set('spo2', 97); },
      draw(G, p, t, S) {
        text('Stadium', 60, 150, { size: 15, weight: 700, color: C.sub });
        ['I', 'II', 'III', 'IV'].forEach((s, i) => { if (ui.button('st' + i, 150 + i * 76, 128, 66, 36, s, { active: S.st === i + 1, size: 15 })) S.st = i + 1; });
        text('Obat penenang', 60, 198, { size: 15, weight: 700, color: C.sub });
        const D = ['Sedasi inhalasi N₂O–O₂', 'Diazepam oral dosis rendah', 'Barbiturat', 'Narkotik'];
        D.forEach((d, i) => { if (ui.button('dr' + i, 60 + (i % 2) * 272, 212 + Math.floor(i / 2) * 52, 262, 44, d, { active: S.dr === i, size: 14 })) S.dr = i; });
        let v = null;
        if (S.dr === 0) v = S.st >= 3 ? ['bad', 'Hindari', 'Sedasi N₂O–O₂ dihindari pada ' + PP + ' stadium 3 ke atas (stadium III–IV).'] : ['warn', 'Bukan larangan materi', 'Larangan N₂O hanya untuk stadium III–IV. Tetap pantau SpO₂ selama sedasi.'];
        else if (S.dr === 1) v = ['ok', 'Bisa dipertimbangkan', 'Diazepam oral dosis rendah (atau benzodiazepin lain) bisa dipakai, tapi bisa bikin mulut kering.'];
        else if (S.dr >= 2) v = ['bad', 'Hindari', (S.dr === 2 ? 'Barbiturat' : 'Narkotik') + ' bisa menekan pernapasan. Pada ' + PP + ' hindari sedatif, hipnotik, dan narkotik.'];
        panel(60, 330, 534, 200, { fill: v ? (v[0] === 'bad' ? '#2A1218' : v[0] === 'ok' ? '#10251E' : '#2A2412') : C.panel, stroke: v ? C[v[0]] : C.border });
        if (v) { text(v[1], 80, 366, { size: 20, weight: 700, color: C[v[0]] }); wrap(v[2], 80, 384, 494, { size: 16, lh: 23 }); }
        else wrap('Pilih salah satu obat penenang di atas.', 80, 350, 494, { size: 16, color: C.sub });
        // oximeter
        const s = ui.slider('spo2', 660, 128, 560, 85, 100, 97, { step: 1, label: 'SpO₂ pasien', fmt: x => x + '%', bands: [[85, 91, C.bad], [91, 95, C.warn], [95, 100, C.ok]] });
        const col = s < 91 ? C.bad : s < 95 ? C.warn : C.ok;
        panel(660, 190, 300, 170, { fill: '#0F172A', stroke: col, lw: 2 });
        text('SpO₂', 680, 222, { size: 15, color: C.sub, weight: 700 });
        text(s + '%', 680, 292, { size: 58, weight: 800, color: col });
        const now = performance.now() / 1000;
        ctx.save(); ctx.beginPath(); for (let i = 0; i <= 100; i++) { const xx = 680 + i * 2.6, ph = (i / 30 + now * 1.2) % 1; const yy = 336 - (ph < 0.12 ? Math.sin(ph / 0.12 * Math.PI) * 18 : 0); i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
        // patient head + cannula
        circle(1100, 262, 46, '#334155'); circle(1100, 248, 26, '#94A3B8'); rr(1066, 280, 68, 60, 20); ctx.fillStyle = '#94A3B8'; ctx.fill();
        if (s < 95) { ctx.save(); ctx.strokeStyle = '#7DD3FC'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(1092, 256); ctx.quadraticCurveTo(1060, 270, 1020, 330); ctx.moveTo(1108, 256); ctx.quadraticCurveTo(1140, 270, 1180, 330); ctx.stroke(); ctx.restore(); for (let i = 0; i < 5; i++) { const f = (now * 0.8 + i / 5) % 1; circle(lerp(1020, 1092, f), lerp(330, 256, f) - Math.sin(f * Math.PI) * 10, 3, rgba('#7DD3FC', 0.9)); } text('O₂ aliran rendah', 1100, 352, { size: 13, align: 'center', color: '#7DD3FC', weight: 700 }); }
        const msg = s >= 95 ? 'SpO₂ ≥ 95%: lanjut, terus pantau dengan pulse oximeter selama sedasi dan tindakan invasif.' : s >= 91 ? 'SpO₂ di bawah 95%: beri O₂ tambahan aliran rendah, 2–3 L/menit.' : 'SpO₂ di bawah 91%: O₂ tambahan aliran rendah (2–3 L/menit) makin diperlukan.';
        panel(660, 380, 570, 150, { fill: C.panel, stroke: col });
        wrap(msg, 680, 400, 530, { size: 17, lh: 24 });
        text('Ingat: aliran rendah, bukan aliran tinggi.', 680, 506, { size: 14, color: C.sub });
      }
    },
    /* 7 */
    {
      title: 'Coba sendiri: antiseptik dan rujukan', dur: 5, interactive: true,
      caps: 'Klik botol antiseptik buat lihat sifatnya. Nyalakan kondisi pasien: antiseptik yang dihindari akan dicoret. Panel kanan: apa yang diminta saat merujuk pasien curiga TB ke dokter paru.',
      ask: 'Antiseptik mana yang spektrumnya mencakup M. tuberculosis, dan pada siapa ia dihindari?',
      init(S) { S.an = 0; S.cond = [false, false, false]; },
      draw(G, p, t, S) {
        const AN = [
          { n: 'Iodofor', col: '#B45309', pts: ['Spektrum terluas, termasuk M. tuberculosis', 'Cepat bekerja', 'Hindari: alergi yodium, hipotiroid tak diobati, hamil'] },
          { n: 'Klorheksidin', col: '#0EA5E9', pts: ['Dipakai sebagai obat kumur', 'Toksisitas sistemik rendah', 'Lebih efektif pada bakteri gram positif', 'Tidak antijamur'] },
          { n: 'Heksaklorofen', col: '#16A34A', pts: ['Efektif bila dipakai berulang beberapa hari', 'Meninggalkan residu antibakteri di kulit', 'Lemah pada jamur dan sebagian virus'] }
        ];
        const anyCond = S.cond.some(c => c);
        AN.forEach((a, i) => {
          const X = 50 + i * 190;
          if (ui.button('an' + i, X, 128, 176, 130, '', { active: S.an === i })) S.an = i;
          rr(X + 72, 140, 32, 14, 4); ctx.fillStyle = '#E2E8F0'; ctx.fill();
          rr(X + 60, 154, 56, 70, 12); ctx.fillStyle = a.col; ctx.fill();
          text(a.n, X + 88, 246, { size: 15, weight: 700, align: 'center' });
          if (i === 0 && anyCond) { line(X + 20, 140, X + 156, 246, C.bad, 5); line(X + 156, 140, X + 20, 246, C.bad, 5); }
        });
        const CN = ['Alergi yodium', 'Hipotiroid tak diobati', 'Hamil'];
        CN.forEach((c, i) => { if (ui.button('cn' + i, 50 + i * 190, 270, 176, 36, c, { active: S.cond[i], size: 13, fill: S.cond[i] ? '#5B1320' : null, stroke: S.cond[i] ? C.bad : null })) S.cond[i] = !S.cond[i]; });
        const a = AN[S.an]; const bad = S.an === 0 && anyCond;
        panel(50, 320, 556, 210, { fill: bad ? '#2A1218' : C.panel, stroke: bad ? C.bad : a.col, lw: 2 });
        text(a.n + (bad ? ' · dihindari pada pasien ini' : ''), 70, 354, { size: 18, weight: 700, color: bad ? C.bad : C.rose });
        a.pts.forEach((s, i) => { circle(78, 380 + i * 34, 4, a.col); text(s, 92, 385 + i * 34, { size: 15 }); });
        // rujukan
        panel(640, 128, 590, 402, { fill: C.panel });
        text('Rujukan ke pulmonologi (dokter paru)', 660, 160, { size: 18, weight: 700, color: C.rose });
        const RJ = [
          ['Dahak dan foto', 'BTA 3× pagi dan kultur; GeneXpert MTB/RIF (tes cepat molekuler); foto toraks ± CT.'],
          ['Biopsi ulkus', 'Histopatologi, pewarnaan Ziehl–Neelsen, kultur AFB (basil tahan asam), PCR; menyingkirkan SCC (karsinoma sel skuamosa).'],
          ['Darah awal', 'CBC (darah lengkap), fungsi hati, kreatinin, hepatitis B/C, gula darah.'],
          ['Pertanyaan konsul', 'Kapan pasien tidak menular dan sudah boleh dirawat gigi.']
        ];
        RJ.forEach((r, i) => { const yy = 180 + i * 86; circle(672, yy + 16, 14, C.maroon); text('' + (i + 1), 672, yy + 21, { size: 14, weight: 700, align: 'center' }); text(r[0], 698, yy + 20, { size: 15, weight: 700 }); wrap(r[1], 698, yy + 30, 512, { size: 14, lh: 18, color: C.sub }); });
      }
    },
    /* 8 */
    {
      title: 'Pencabutan: komplikasi, obat, dan aspirasi', dur: 22,
      caps: [
        'Pencabutan jadi rumit bila pasien punya ' + PP + ', asma, TB, atau infeksi napas; bila butuh sedatif atau opioid; atau bila akar, tulang, dan posisi giginya sulit.',
        'Komplikasi yang diwaspadai: desaturasi (SpO₂ turun), bronkospasme (saluran napas menyempit) yang dipicu nyeri dan cemas, sesak karena bengkak pasca cabut, sampai infeksi berat yang menjalar ke dada.',
        'Obat: pada asma hindari atau pertimbangkan NSAID dan aspirin, konsul augmentasi steroid. Pada ' + PP + ' hindari sedatif, hipnotik, narkotik; antikolinergik hati-hati (mulut kering).',
        'Aspirasi: proteksi napas normal terganggu → material asing masuk saluran napas, sedikit (mikroaspirasi) atau banyak (makroaspirasi) → jaringan paru rusak. Langkah daruratnya ada di modul SK8-D.'
      ],
      ask: 'Sebutkan dua komplikasi infeksi berat pencabutan yang disebut materi pada pasien penyakit napas.',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999)); const lp = p * 4 - k; const now = performance.now() / 1000;
        if (k === 0) {
          const R = [['Penyakit napas', PPc + ', asma, TB, infeksi napas'], ['Obat', 'Butuh sedatif atau opioid'], ['Lokal', 'Akar, tulang, posisi gigi sulit']];
          R.forEach((r, i) => { const a = seg(lp, i * 0.15, i * 0.15 + 0.3); alpha(a, () => { card(60, 140 + i * 128, 470, 112, r[0], r[1], { size: 16, lh: 22 }); arrow(536, 196 + i * 128, 760, 330, { p: a, color: C.rose }); }); });
          alpha(seg(lp, 0.5, 0.75), () => { panel(780, 220, 400, 220, { fill: '#2A1A24', stroke: C.maroon2 }); tooth(980, 300, 70, 90, {}); text('Pencabutan rumit', 980, 410, { size: 22, weight: 700, align: 'center', color: C.rose }); });
        } else if (k === 1) {
          tooth(140, 260, 80, 100, {}); arrow(140, 330, 140, 380, { color: C.sub }); text('pasca cabut', 140, 404, { size: 14, align: 'center', color: C.sub });
          const K = [['Desaturasi oksigen', 'SpO₂ turun', C.warn], ['Bronkospasme', 'dipicu nyeri dan cemas', C.warn], ['Sesak', 'karena bengkak pasca cabut', '#F97316'], ['Mediastinitis', 'infeksi rongga tengah dada', C.bad], ['Pneumomediastinum', 'udara di rongga tengah dada', C.bad]];
          K.forEach((q, i) => { const a = seg(lp, i * 0.12, i * 0.12 + 0.25); alpha(a, () => { const X = 260 + i * 196; panel(X, 190, 184, 150, { fill: rgba(q[2], 0.12), stroke: q[2] }); wrap(q[0], X + 12, 206, 162, { size: 15, weight: 700, color: q[2], lh: 19 }); wrap(q[1], X + 12, 256, 162, { size: 14, lh: 19 }); }); });
          alpha(seg(lp, 0.55, 0.8), () => { rr(260, 370, 968, 14, 7); const g = ctx.createLinearGradient(260, 0, 1228, 0); g.addColorStop(0, C.warn); g.addColorStop(1, C.bad); ctx.fillStyle = g; ctx.fill(); text('makin berat →', 1228, 410, { size: 14, align: 'right', color: C.sub }); text('Infeksi berat', 1046, 448, { size: 16, weight: 700, align: 'center', color: C.bad }); });
        } else if (k === 2) {
          const AS = [['Hindari/pertimbangkan', 'NSAID dan aspirin', C.bad], ['Hindari bila teofilin', 'Eritromisin, makrolida, siprofloksasin', C.bad], ['Waspadai', 'Sulfit pada vasokonstriktor; opioid pelepas histamin; lateks bila alergi', C.warn], ['Konsul', 'Augmentasi steroid perioperatif', C.warn]];
          const CO = [['Hindari', 'Sedatif, hipnotik, narkotik', C.bad], ['Hindari', 'N₂O pada stadium III–IV', C.bad], ['Hati-hati', 'Antikolinergik (mulut kering)', C.warn], ['Hindari bila teofilin', 'Makrolida', C.bad]];
          [['Asma', AS], [PPc, CO]].forEach((c, j) => { const X = 50 + j * 600; text(c[0], X, 150, { size: 18, weight: 700, color: C.rose }); c[1].forEach((r, i) => { const a = seg(lp, (j * 4 + i) * 0.06, (j * 4 + i) * 0.06 + 0.2); alpha(a, () => { const yy = 166 + i * 90; panel(X, yy, 580, 80, { fill: rgba(r[2], 0.1), stroke: r[2], r: 10, shadow: false }); text(r[0], X + 16, yy + 28, { size: 14, weight: 700, color: r[2] }); wrap(r[1], X + 16, yy + 38, 550, { size: 15, lh: 20 }); }); }); });
        } else {
          const FL = [['Gangguan mekanisme proteksi napas normal', 480, 150], ['Material asing masuk saluran napas', 480, 240], ['Mikroaspirasi', 360, 330], ['Makroaspirasi', 600, 330], ['Kerusakan jaringan paru', 480, 440]];
          FL.forEach((f, i) => { const a = seg(lp, i * 0.12, i * 0.12 + 0.2); alpha(a, () => { const w = i === 2 || i === 3 ? 200 : 420; panel(f[1] - w / 2, f[2] - 28, w, 56, { fill: i === 4 ? '#2A1218' : '#2A1A24', stroke: i === 4 ? C.bad : C.maroon2, r: 10, shadow: false }); text(f[0], f[1], f[2] + 6, { size: 16, weight: 700, align: 'center', color: i === 4 ? C.bad : C.text }); }); });
          const ar = [[480, 178, 480, 210], [480, 268, 380, 300], [480, 268, 580, 300], [360, 358, 450, 410], [600, 358, 510, 410]];
          ar.forEach((q, i) => arrow(q[0], q[1], q[2], q[3], { p: seg(lp, 0.1 + i * 0.1, 0.25 + i * 0.1), color: C.sub }));
          lungs(980, 330, 1.1, mix('#9F1239', '#3F0D18', seg(lp, 0.6, 0.9)));
          for (let i = 0; i < 8; i++) { const f = (now * 0.5 + i / 8) % 1; circle(980 + Math.sin(i * 2.3) * 6, 220 + f * 120, i % 3 === 0 ? 5 : 2.5, rgba('#FDE68A', 1 - f * 0.6)); }
          text('mikroaspirasi = sedikit · makroaspirasi = banyak', 980, 510, { size: 13, align: 'center', color: C.sub });
        }
      }
    }
  ],
  quiz: [
    { q: 'Pasien sedang minum pirazinamid. Analgesik yang dosis tingginya perlu dibatasi adalah…', o: ['Parasetamol', 'Lidokain topikal', 'Klorheksidin kumur', 'Gel asam hialuronat', 'Vitamin B kompleks'], a: 0, ex: ['Pirazinamid hepatotoksik (seperti H dan R), jadi parasetamol dosis tinggi dibatasi agar hati tidak makin terbebani.', 'Lidokain topikal bukan analgesik yang dibatasi di materi OAT; fokusnya parasetamol dosis tinggi.', 'Klorheksidin itu antiseptik obat kumur, bukan analgesik yang dibatasi karena pirazinamid.', 'Gel asam hialuronat bukan obat yang membebani hati menurut materi; yang dibatasi parasetamol dosis tinggi.', 'Vitamin B kompleks tidak disebut sebagai obat yang dibatasi; yang dibatasi parasetamol dosis tinggi.'] },
    { q: 'Pada pengobatan TB sensitif obat, dahak/BTA dicek pertama kali pada…', o: ['Hari pertama minum obat', 'Akhir fase intensif (bulan 2)', 'Bulan 4', 'Hanya bila pasien minta', 'Setahun setelah selesai'], a: 1, ex: ['Pemantauan dahak pertama di materi jatuh pada akhir fase intensif, bukan hari pertama.', 'Dahak/BTA dicek di akhir fase intensif (bulan 2), lalu diulang menjelang dan di akhir pengobatan.', 'Bulan 4 sudah di tengah fase lanjutan; cek pertama di akhir bulan 2.', 'Pemantauan dahak itu terjadwal, bukan menunggu permintaan pasien.', 'Setahun setelah selesai bukan jadwal di materi; dahak dicek bulan 2, menjelang dan di akhir pengobatan.'] },
    { q: 'Gejala TB memburuk dan BTA tetap positif. Yang TIDAK boleh dilakukan adalah…', o: ['Curigai resisten obat', 'Periksa dengan TCM', 'Rujuk ke fasilitas rujukan TB resisten obat', 'Menambah satu obat pada regimen yang gagal', 'Pertimbangkan regimen jangka pendek 6 bulan atau individual'], a: 3, ex: ['Memburuk atau BTA tetap positif memang harus membuat curiga resisten obat.', 'Resistensi dideteksi lewat TCM (tes cepat molekuler), jadi ini langkah yang benar.', 'Pasien resisten memang dirujuk ke fasilitas rujukan TB resisten obat.', 'Materi tegas: jangan menambah satu obat pada regimen yang gagal.', 'Regimen jangka pendek 6 bulan (BPaLM) atau individual memang pilihan untuk TB resisten.'] },
    { q: 'Vaksin BCG pada bayi melindungi dari…', o: ['Semua bentuk TB seumur hidup', 'TB berat anak seperti meningitis dan milier', 'Reaktivasi TB pada dewasa', 'Infeksi HIV', 'TB resisten obat pada dewasa'], a: 1, ex: ['BCG tidak melindungi semua bentuk TB seumur hidup; ia tidak mencegah reaktivasi dewasa.', 'BCG melindungi anak dari TB berat: meningitis TB dan TB milier.', 'Justru ini yang tidak dicegah BCG: reaktivasi TB pada dewasa.', 'BCG vaksin TB, tidak ada hubungannya dengan pencegahan HIV.', 'Materi tidak menyebut BCG mencegah TB resisten dewasa; perlindungannya pada TB berat anak.'] },
    { q: 'Sebelum memberi terapi pencegahan TB pada kontak serumah, yang wajib dipastikan adalah…', o: ['Pasien sudah divaksin BCG ulang', 'Pasien bukan TB aktif', 'Pasien berusia di atas 5 tahun', 'Pasien tidak punya HIV', 'Pasien sudah minum ART'], a: 1, ex: ['Vaksin BCG ulang tidak disebut sebagai syarat terapi pencegahan.', 'Terapi pencegahan hanya diberikan setelah dipastikan bukan TB aktif.', 'Anak di bawah 5 tahun justru termasuk sasaran terapi pencegahan.', 'ODHA justru salah satu sasaran utama terapi pencegahan TB.', 'ART bukan syarat terapi pencegahan; sasarannya kontak serumah, ODHA, anak <5 tahun, imunosupresi.'] },
    { q: 'Sebagian dokter gigi menghindari anestesi berisi epinefrin/levonordefrin pada pasien asma karena…', o: ['Epinefrin memicu kandidiasis', 'Mengandung pengawet sulfit', 'Menyebabkan neuritis optik', 'Berinteraksi dengan rifampisin', 'Bikin mulut kering berat'], a: 1, ex: ['Kandidiasis pada asma dikaitkan dengan inhaler steroid, bukan epinefrin.', 'Larutan berisi epinefrin/levonordefrin memakai pengawet sulfit, yang perlu diwaspadai pada asma.', 'Neuritis optik efek samping etambutol, bukan anestesi lokal.', 'Interaksi rifampisin urusan pasien TB, bukan alasan menghindari epinefrin pada asma.', 'Mulut kering dikaitkan dengan SABA/LABA dan antikolinergik, bukan alasan di sini.'] },
    { q: 'Pada ' + PP + ' berat, alat yang dihindari dan alat pemantau oksigennya adalah…', o: ['Rubber dam dihindari; pulse oximeter dipakai', 'Pulse oximeter dihindari; rubber dam dipakai', 'Suction dihindari; spirometri dipakai', 'Kursi tegak dihindari; rubber dam dipakai', 'Tidak ada alat yang perlu dihindari'], a: 0, ex: ['Kotak panduan: hindari rubber dam pada penyakit berat, pantau saturasi O₂ dengan pulse oximeter.', 'Terbalik: pulse oximeter justru dipakai memantau, rubber dam yang dihindari.', 'Suction tidak disebut dihindari; spirometri menilai kontrol, bukan memantau O₂ saat tindakan.', 'Kursi semi-supine atau tegak justru dianjurkan; rubber dam dihindari pada penyakit berat.', 'Ada: rubber dam dihindari pada ' + PP + ' berat.'] },
    { q: 'SpO₂ pasien ' + PP + ' turun di bawah 95% saat tindakan. Yang diberikan…', o: ['O₂ aliran rendah 2–3 L/menit', 'O₂ aliran tinggi 15 L/menit', 'Sedasi N₂O tambahan', 'Barbiturat supaya tenang', 'Tidak perlu apa-apa sampai di bawah 80%'], a: 0, ex: ['Kotak panduan: SpO₂ < 95% → O₂ tambahan aliran rendah 2–3 L/menit; < 91% makin diperlukan.', 'Yang dianjurkan aliran rendah 2–3 L/menit, bukan aliran tinggi.', 'N₂O bukan terapi desaturasi, dan dihindari pada stadium III–IV.', 'Barbiturat menekan pernapasan, jadi dihindari pada ' + PP + '.', 'Tidak perlu menunggu; batas pemberian O₂ aliran rendah adalah di bawah 95%.'] },
    { q: 'Antiseptik yang spektrumnya mencakup M. tuberculosis tapi dihindari pada alergi yodium, hipotiroid tak diobati, dan hamil adalah…', o: ['Klorheksidin', 'Iodofor', 'Heksaklorofen', 'Alkohol', 'Hidrogen peroksida'], a: 1, ex: ['Klorheksidin lebih efektif pada gram positif dan tidak antijamur; tidak disebut membunuh M. tuberculosis.', 'Iodofor: spektrum terluas termasuk M. tuberculosis, cepat bekerja; hindari pada alergi yodium, hipotiroid tak diobati, hamil.', 'Heksaklorofen efektif bila dipakai berulang beberapa hari dan lemah pada jamur serta sebagian virus.', 'Alkohol tidak dibahas di slide antiseptik ini; yang disebut iodofor.', 'Hidrogen peroksida tidak dibahas di materi ini; jawabannya iodofor.'] },
    { q: 'Komplikasi pencabutan yang digolongkan "infeksi berat" pada materi adalah…', o: ['Desaturasi dan bronkospasme', 'Mediastinitis dan pneumomediastinum', 'Xerostomia dan karies', 'Kandidiasis dan disfonia', 'Neuritis optik'], a: 1, ex: ['Desaturasi dan bronkospasme komplikasi juga, tapi bukan golongan infeksi berat.', 'Infeksi berat pasca pencabutan: mediastinitis dan pneumomediastinum (rongga tengah dada).', 'Xerostomia dan karies efek obat asma (SABA/LABA), bukan komplikasi pencabutan.', 'Kandidiasis dan disfonia efek inhaler steroid, bukan komplikasi pencabutan.', 'Neuritis optik efek etambutol, bukan komplikasi pencabutan.'] }
  ]
});
