const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, person } = G;
const PP = 'obstruksi pulmonary disease (PPOK)', PPc = 'Obstruksi pulmonary disease (PPOK)';

/* ---------- helper gambar ---------- */
function card(x, y, w, h, title, body, o) {
  o = o || {};
  panel(x, y, w, h, { fill: o.fill || (o.on ? '#2A1A24' : C.panel), stroke: o.stroke || (o.on ? (o.col || C.maroon2) : C.border), alpha: o.alpha });
  alpha(o.alpha == null ? 1 : o.alpha, () => {
    text(title, x + 16, y + 26, { size: o.ts || 15, weight: 700, color: o.col || C.rose });
    if (body) wrap(body, x + 16, y + 38, w - 32, { size: o.bs || 13, lh: (o.bs || 13) + 5, color: o.bc || C.text });
  });
}
function bullets(list, x, y, w, o) {
  o = o || {}; const size = o.size || 15, lh = o.lh || size + 5;
  list.forEach(l => { circle(x + 5, y + size * 0.6, 4, o.dot || C.maroon2); y += wrap(l, x + 18, y, w - 18, { size, lh, color: o.color }) + (o.gap || 6); });
  return y;
}
/* kelompok alveolus; d = 0 normal → 1 dinding rusak, menyatu */
function alv(cx, cy, d, o) {
  o = o || {}; const col = o.col || '#F9A8D4';
  const R = 22, ring = 40;
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2;
    const r = lerp(R, 6, d);
    if (r > 7) circle(cx + Math.cos(a) * ring, cy + Math.sin(a) * ring, r, rgba(col, 0.22), col, 2);
  }
  circle(cx, cy, lerp(R, 0, d), rgba(col, 0.22), d < 0.9 ? col : null, 2);
  if (d > 0.05) {
    ctx.save(); ctx.globalAlpha *= d;
    ctx.beginPath(); ctx.ellipse(cx, cy, 64, 58, 0, 0, Math.PI * 2); ctx.fillStyle = rgba(col, 0.14); ctx.fill();
    ctx.setLineDash([10, 7]); ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
  }
}
function cigarette(x, y, s, tt) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-50, -7, 74, 14, 3); ctx.fillStyle = '#F1F5F9'; ctx.fill();
  rr(-50, -7, 22, 14, 3); ctx.fillStyle = '#D97706'; ctx.fill();
  rr(22, -7, 8, 14, 2); ctx.fillStyle = '#EF4444'; ctx.fill();
  ctx.restore();
  for (let i = 0; i < 5; i++) { const ph = ((tt || 0) * 0.5 + i / 5) % 1; circle(x + 32 * s + ph * 30, y - 10 - ph * 50, 4 + ph * 9, rgba('#94A3B8', 0.45 * (1 - ph))); }
}
function inhaler(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-16, -50, 32, 70, 8); ctx.fillStyle = '#60A5FA'; ctx.fill();
  rr(-20, 14, 46, 22, 6); ctx.fillStyle = '#E2E8F0'; ctx.fill();
  rr(-10, -62, 20, 16, 4); ctx.fillStyle = '#93C5FD'; ctx.fill();
  ctx.restore();
}
function lungs(cx, cy, s, tint) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  const col = mix('#F472B6', '#DC2626', clamp(tint || 0, 0, 1));
  ctx.lineCap = 'round';
  line(0, -110, 0, -40, '#CBD5E1', 14); line(0, -40, -40, -10, '#CBD5E1', 10); line(0, -40, 40, -10, '#CBD5E1', 10);
  ctx.beginPath(); ctx.moveTo(-14, -60); ctx.bezierCurveTo(-90, -70, -110, 60, -90, 90); ctx.bezierCurveTo(-60, 110, -20, 90, -16, 60); ctx.closePath();
  ctx.fillStyle = rgba('#F472B6', 0.0); ctx.fill();
  ctx.restore();
  ellipse(cx - 58 * s, cy + 10 * s, 52 * s, 82 * s, 0.12, rgba(col, 0.35), col, 2);
  ellipse(cx + 58 * s, cy + 10 * s, 52 * s, 82 * s, -0.12, rgba(col, 0.35), col, 2);
  line(cx, cy - 110 * s, cx, cy - 40 * s, '#CBD5E1', 12 * s); line(cx, cy - 40 * s, cx - 36 * s, cy - 10 * s, '#CBD5E1', 8 * s); line(cx, cy - 40 * s, cx + 36 * s, cy - 10 * s, '#CBD5E1', 8 * s);
}
function bact(x, y, a, col, len) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); rr(-len / 2, -4, len, 8, 4); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }
function virus(x, y, r, tt) {
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + (tt || 0) * 0.2; const x1 = x + Math.cos(a) * r, y1 = y + Math.sin(a) * r, x2 = x + Math.cos(a) * (r + 12), y2 = y + Math.sin(a) * (r + 12); line(x1, y1, x2, y2, '#FCA5A5', 3); circle(x2, y2, 4.5, '#EF4444'); }
  circle(x, y, r, '#7F1D1D', '#FCA5A5', 2.5);
}
function xMark(x, y, r, col) { line(x - r, y - r, x + r, y + r, col || C.bad, 5); line(x - r, y + r, x + r, y - r, col || C.bad, 5); }
function checkMark(x, y, r, col) { ctx.save(); ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x - r * 0.3, y + r * 0.7); ctx.lineTo(x + r, y - r * 0.7); ctx.strokeStyle = col || C.ok; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore(); }

defineModule({
  code: 'SK8-F', sk: 8, skName: 'Penyakit pernapasan',
  title: PPc + ' lebih dalam, COVID-19, pneumonia, aspirasi, kanker paru',
  scenes: [
    /* 1 ---------------------------------------------------------- */
    {
      title: PPc + ': kenapa napasnya makin berat', dur: 18,
      caps: [
        PPc + ' = hambatan aliran udara yang kronis (menahun) dan progresif (makin lama makin berat). Isinya gabungan dua kelainan: emfisema dan bronkitis kronis.',
        'Penyebab utama: merokok. Penyebab lain: polusi di tempat kerja dan defisiensi α1-antitripsin (kadar protein α1-antitripsin di tubuh kurang).',
        'Kerusakannya menetap: alveolus (kantong udara) rusak, aliran udara terhambat. Beda dengan asma yang sering pulih, di sini fungsi napas turun pelan-pelan dan tidak kembali.',
        'Di tengah perjalanan bisa terjadi eksaserbasi (kambuh, memburuk mendadak). Pemicunya infeksi. Emfisema, blue bloater vs pink puffer, dan spirometri sudah dibahas di SK8-B.'
      ],
      ask: 'Apa penyebab utama ' + PP + ', dan apa pemicu eksaserbasinya?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        // definisi (atas tengah)
        alpha(seg(p, 0.0, 0.08), () => {
          pill('hambatan aliran udara', 360, 132, { size: 13, fill: C.maroon });
          pill('kronis', 540, 132, { size: 13, fill: '#334155' });
          pill('progresif', 616, 132, { size: 13, fill: '#334155' });
        });
        // penyebab (kiri)
        const causes = [['Merokok', 'penyebab utama'], ['Polusi kerja', 'polusi di tempat kerja'], ['Defisiensi α1-antitripsin', 'protein α1-antitripsin kurang']];
        causes.forEach((c, i) => {
          const a = seg(p, 0.25 + i * 0.04, 0.32 + i * 0.04);
          const y = 180 + i * 110;
          alpha(a, () => {
            panel(46, y, 260, 92, { fill: i === 0 ? '#2A1A24' : C.panel, stroke: i === 0 ? C.maroon2 : C.border });
            text(c[0], 62, y + 30, { size: i === 2 ? 14 : 17, weight: 800, color: i === 0 ? C.rose : C.text });
            text(c[1], 62, y + 54, { size: 13, color: C.sub });
            if (i === 0) cigarette(230, y + 70, 0.7, tt);
            arrow(310, y + 46, 380, 250, { color: rgba(C.rose, 0.6), lw: 2, head: 8 });
          });
        });
        // saluran napas + alveolus (tengah)
        const d = seg(p, 0.5, 0.72);
        const tx = 540;
        ctx.lineCap = 'round';
        line(tx, 170, tx, 240, '#CBD5E1', 26);
        line(tx, 240, 440, 312, '#CBD5E1', 18);
        const wall = lerp(18, 30, d);
        line(tx, 240, 640, 312, mix('#CBD5E1', '#F59E0B', d), wall);
        line(tx, 240, 640, 312, '#0B1120', lerp(10, 3, d));
        line(tx, 170, tx, 240, '#0B1120', 14); line(tx, 240, 440, 312, '#0B1120', 9);
        alv(430, 380, d);
        alv(650, 380, 0);
        text('emfisema', 430, 480, { size: 15, weight: 700, align: 'center', color: '#F9A8D4' });
        text('bronkitis kronis', 650, 480, { size: 15, weight: 700, align: 'center', color: '#FBBF24' });
        alpha(d, () => {
          text('dinding alveolus rusak', 430, 502, { size: 12, align: 'center', color: C.sub });
          text('aliran udara terhambat', 650, 502, { size: 12, align: 'center', color: C.sub });
        });
        // partikel udara keluar: melambat dan tertahan bila rusak
        for (let i = 0; i < 10; i++) {
          const sp = lerp(0.45, 0.14, d);
          const ph = (tt * sp + i / 10) % 1;
          const side = i % 2 ? 650 : 430;
          let x, y;
          if (ph < 0.5) { const u = ph / 0.5; x = lerp(side, tx, u); y = lerp(380, 240, u); } else { const u = (ph - 0.5) / 0.5; x = tx; y = lerp(240, 150, u); }
          circle(x + Math.sin(i * 3) * 6, y, 4, rgba('#BAE6FD', 0.85));
        }
        if (d > 0.2) for (let i = 0; i < 9; i++) circle(430 + Math.cos(i * 2.1 + tt * 0.6) * 36, 380 + Math.sin(i * 1.7 + tt * 0.6) * 30, 4, rgba('#BAE6FD', 0.6 * d));
        alpha(d, () => text('udara susah keluar', 540, 545 - 8, { size: 13, align: 'center', color: C.warn }));
        // grafik fungsi napas (kanan)
        const gx = 790, gy = 160, gw = 410, gh = 260;
        alpha(seg(p, 0.48, 0.56), () => {
          panel(760, 136, 470, 396, { fill: C.panel });
          line(gx, gy + gh, gx + gw, gy + gh, C.sub, 1.5); line(gx, gy, gx, gy + gh, C.sub, 1.5);
          text('fungsi napas', gx + 8, gy + 4, { size: 12, color: C.sub });
          text('waktu (tahun) →', gx + gw, gy + gh + 22, { size: 12, color: C.sub, align: 'right' });
          const rev = seg(p, 0.52, 0.72);
          const ex = k >= 3 ? seg(p, 0.78, 0.9) : 0;
          const f = u => { let v = 0.92 - 0.5 * u; [0.45, 0.72].forEach((c, j) => { v -= ex * 0.16 * Math.exp(-Math.pow((u - c) / 0.03, 2)); if (u > c) v -= ex * 0.05; }); return v; };
          ctx.beginPath();
          for (let i = 0; i <= 120 * rev; i++) { const u = i / 120; const px = gx + u * gw, py = gy + gh - f(u) * gh; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
          ctx.strokeStyle = C.rose; ctx.lineWidth = 3.5; ctx.stroke();
          alpha(rev, () => { wrap('turun pelan-pelan, tidak pulih', gx + 160, gy + 34, 240, { size: 13, color: C.rose }); });
          if (ex > 0) {
            [0.45, 0.72].forEach(c => {
              const px = gx + c * gw, py = gy + gh - f(c) * gh;
              alpha(ex, () => { circle(px, py, 9, null, C.warn, 2.5); text('infeksi', px, py + 30, { size: 12, weight: 700, align: 'center', color: C.warn }); });
            });
            alpha(ex, () => text('eksaserbasi = penurunan mendadak', gx + gw / 2, gy + gh + 50, { size: 14, weight: 700, align: 'center', color: C.warn }));
          }
        });
        ui.tip(306, 400, 'Defisiensi α1-antitripsin: kadar protein α1-antitripsin di tubuh kurang. Di materi disebut sebagai salah satu penyebab di samping merokok dan polusi kerja.');
      }
    },
    /* 2 ---------------------------------------------------------- */
    {
      title: 'Gejala dan jejaknya di mulut', dur: 17,
      caps: [
        'Klinis: batuk kronis, sesak yang makin berat, dan mengi (bunyi "ngik" saat bernapas). Dada bisa membulat seperti tong (barrel chest).',
        'Di mulut: periodontitis dan attachment loss (lepasnya perlekatan jaringan ke gigi) lebih berat. Bakteri mulut juga bisa teraspirasi (terhirup) masuk ke paru.',
        'Jejak obat: antikolinergik → xerostomia (mulut kering). Steroid inhalasi → kandidiasis (infeksi jamur Candida). Antihistamin dan antikolinergik juga makin mengeringkan sekret mukosa.',
        'Tiap kontrol: ajak pasien berhenti merokok, dan periksa rongga mulut untuk lesi yang berhubungan dengan rokok.'
      ],
      ask: 'Apa efek antikolinergik dan steroid inhalasi di mulut pasien ' + PP + '?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        // pasien (kiri) dengan barrel chest
        panel(40, 130, 330, 400, { fill: C.panel });
        const px = 205, py = 300;
        circle(px, py - 96, 30, '#94A3B8');
        ellipse(px, py + 10, lerp(52, 72, seg(p, 0.05, 0.2)), 76, 0, '#94A3B8');
        rr(px - 40, py + 70, 80, 60, 10); ctx.fillStyle = '#94A3B8'; ctx.fill();
        for (let i = 0; i < 3; i++) { const ph = (tt * 0.8 + i / 3) % 1; circle(px + 36 + ph * 60, py - 96 + Math.sin(ph * 6) * 4, 4 + ph * 6, rgba('#E2E8F0', 0.5 * (1 - ph))); }
        const sy = ['batuk kronis', 'sesak progresif', 'mengi', 'barrel chest'];
        sy.forEach((s, i) => pill(s, 60 + (i % 2) * 150, 450 + Math.floor(i / 2) * 36, { size: 13, alpha: seg(p, 0.02 + i * 0.03, 0.08 + i * 0.03), fill: '#334155' }));
        if (k === 0) {
          alpha(seg(p, 0.08, 0.16), () => {
            card(420, 160, 800, 160, 'Dua tipe klasik (lihat SK8-B)', 'Blue bloater: gemuk, sianosis (kebiruan). Pink puffer: kurus, napas pursed-lip (meniup lewat bibir mengerucut).', { bs: 16 });
            card(420, 340, 800, 150, 'Kenapa dokter gigi peduli?', 'Kondisi paru, mulut, dan obat saling terkait. Tiga langkah berikutnya menunjukkan jejaknya di rongga mulut.', { bs: 16 });
          });
        }
        if (k === 1 || k === 2) {
          const dry = k === 2 ? 1 : 0;
          const anc = G.mouth(650, 330, 0.85, { tongue: mix('#C9636E', '#B8A1A4', dry * 0.6), mucosa: mix('#7A2E3A', '#8B6A70', dry * 0.5) });
          if (k === 1) {
            // gusi meradang + plak bakteri
            for (let i = -4; i <= 4; i++) circle(650 + i * 20.4, 270, 5, rgba('#EF4444', 0.6 + 0.3 * Math.sin(tt * 3 + i)));
            for (let i = 0; i < 10; i++) bact(560 + i * 18, 262 + (i % 2) * 6, i, '#FDE047', 10);
            pill('periodontitis + attachment loss lebih berat', 650, 160, { size: 13, align: 'center', fill: C.maroon });
            lungs(1060, 360, 0.95, seg(p, 0.35, 0.5) * 0.5);
            ctx.save(); ctx.setLineDash([6, 6]);
            ctx.beginPath(); ctx.moveTo(820, 330); ctx.quadraticCurveTo(930, 180, 1060, 260); ctx.strokeStyle = rgba('#FDE047', 0.5); ctx.lineWidth = 2; ctx.stroke(); ctx.restore();
            for (let i = 0; i < 6; i++) {
              const u = (tt * 0.35 + i / 6) % 1; const a = 1 - u, b = u;
              const x = a * a * 820 + 2 * a * b * 930 + b * b * 1060, y = a * a * 330 + 2 * a * b * 180 + b * b * 260;
              bact(x, y, u * 6, '#FDE047', 12);
            }
            pill('bakteri mulut teraspirasi', 940, 190, { size: 13, align: 'center', fill: '#334155' });
          } else {
            // kandidiasis + mulut kering
            [[600, 340], [640, 360], [700, 345], [660, 300], [610, 300]].forEach((c, i) => ellipse(c[0], c[1], 14 - i, 8, i, rgba('#F8FAFC', 0.85)));
            inhaler(990, 280, 1.1);
            arrow(950, 260, 820, 300, { color: C.warn, lw: 2.5 });
            card(900, 360, 320, 80, 'Antikolinergik', 'xerostomia (mulut kering)', { bs: 15, col: C.warn });
            card(900, 450, 320, 80, 'Steroid inhalasi', 'kandidiasis (bercak putih jamur)', { bs: 15 });
            card(900, 150, 320, 80, 'Juga hindari', 'antihistamin: sekret makin kering', { bs: 15, col: C.sub });
          }
        }
        if (k === 3) {
          cigarette(560, 260, 2.0, tt); xMark(560, 260, 50);
          text('ajak berhenti merokok', 560, 360, { size: 18, weight: 700, align: 'center', color: C.rose });
          G.mouth(960, 280, 0.6, {});
          circle(1000, 300, 60, null, C.warn, 5); line(1042, 342, 1090, 390, C.warn, 9);
          text('periksa lesi mulut terkait rokok', 960, 440, { size: 18, weight: 700, align: 'center', color: C.warn });
        }
      }
    },
    /* 3 ---------------------------------------------------------- */
    {
      title: 'Alur kunjungan pasien ' + PP, dur: 20,
      caps: [
        'Sebelum janji: pastikan diagnosis. Konsul dokter bila belum terkontrol (sesak, batuk, sering infeksi saluran napas atas) atau diagnosis belum jelas. Tunda sampai fungsi paru baik.',
        'Saat datang: janji siang atau sore. Auskultasi (dengar pakai stetoskop) kedua sisi dada. Cek tekanan darah karena sering ada komorbid (penyakit penyerta) jantung dan pembuluh darah.',
        'Di kursi: semi-supine (setengah rebah) atau tegak, hindari terlentang. Kurangi cemas tanpa obat depresan napas. Pantau SpO₂ pakai pulse oximeter. Penyakit berat: hindari rubber dam.',
        'Steroid: cegah insufisiensi adrenal; steroid tambahan umumnya tidak perlu untuk perawatan rutin, dosis pagi tetap diminum di hari bedah. Ada infeksi saluran napas atas? Tunda.'
      ],
      ask: 'Alat apa yang dihindari pada pasien berat, dan alat apa untuk memantau oksigennya?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const st = [
          ['Sebelum janji', ['Pastikan diagnosis', 'Konsul dokter bila belum terkontrol: sesak, batuk, sering infeksi saluran napas atas', 'Tunda sampai fungsi paru baik']],
          ['Saat datang', ['Janji siang atau sore', 'Auskultasi kedua sisi dada', 'Cek tekanan darah (komorbid kardiovaskular)', 'Inhaler dibawa, siap pakai', 'Spirometri membantu menilai kontrol']],
          ['Di kursi', ['Semi-supine atau tegak, hindari terlentang', 'Kurangi cemas tanpa depresan napas', 'Pulse oximeter memantau SpO₂', 'Penyakit berat: hindari rubber dam', 'Oksigen sesuai resep']],
          ['Steroid & kontrol', ['Cegah insufisiensi adrenal', 'Steroid tambahan umumnya tidak perlu untuk perawatan rutin', 'Dosis kortikosteroid pagi tetap diminum di hari bedah', 'Ada infeksi saluran napas atas: tunda']]
        ];
        const x0 = 50, cw = 285, gap = académicoGap();
        function académicoGap() { return 12; }
        line(x0 + 20, 150, x0 + 4 * (cw + gap) - 30, 150, C.border, 3);
        const pos = lerp(x0 + cw / 2, x0 + 3 * (cw + gap) + cw / 2, clamp(p * 4 * 0.999 - 0.5, 0, 3) / 3);
        st.forEach((s, i) => {
          const X = x0 + i * (cw + gap); const on = i === k;
          circle(X + cw / 2, 150, 9, i <= k ? C.maroon2 : C.panel, C.rose, 2);
          panel(X, 176, cw, 352, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border, alpha: i <= k ? 1 : 0.35 });
          alpha(i <= k ? 1 : 0.35, () => {
            text(s[0], X + 18, 208, { size: 18, weight: 800, color: on ? C.rose : C.text });
            bullets(s[1], X + 18, 226, cw - 34, { size: 14, lh: 19, gap: 9, color: on ? C.text : C.sub });
          });
        });
        person(pos, 136, 0.42, { color: C.rose });
        ui.tip(x0 + 2 * (cw + gap) + cw - 20, 208, 'Rubber dam: lembar karet isolasi gigi. Panduan menyebut hindari pada pasien penyakit berat. Pulse oximeter: alat jepit jari pengukur SpO₂ (saturasi oksigen).');
      }
    },
    /* 4 ---------------------------------------------------------- */
    {
      title: 'Coba sendiri: aman atau hindari?', dur: 6, interactive: true,
      caps: 'Untuk tiap obat atau alat, klik "Aman" atau "Hindari" untuk pasien ' + PP + '. Penjelasannya muncul setelah lu menjawab. Skor ada di kanan atas.',
      ask: 'Kenapa barbiturat, narkotik, antihistamin, dan antikolinergik dihindari?',
      init(S) { S.ans = {}; },
      draw(G, p, t, S) {
        const items = [
          ['Anestesi lokal', 1, 'Boleh, tanpa mengubah teknik.'],
          ['Anestesi umum rawat jalan', 0, 'Dihindari pada pasien ini.'],
          ['Analgesik', 1, 'Tidak ada masalah khusus.'],
          ['N₂O–O₂ (sedasi hirup), stadium 3 ke atas', 0, 'Dihindari pada ' + PP + ' berat.'],
          ['Diazepam oral dosis rendah', 1, 'Boleh dipertimbangkan, tapi bisa bikin mulut kering.'],
          ['Barbiturat dan narkotik', 0, 'Bisa menekan pernapasan (depresan napas).'],
          ['Antihistamin dan antikolinergik', 0, 'Makin mengeringkan sekret mukosa.'],
          ['Eritromisin, makrolida, siprofloksasin (pasien minum teofilin)', 0, 'Dihindari bila pasien minum teofilin.'],
          ['Rubber dam pada penyakit berat', 0, 'Dihindari pada penyakit berat.'],
          ['Oksigen aliran tinggi', 0, 'Dihindari; bila perlu pakai aliran rendah.']
        ];
        let score = 0, done = 0;
        items.forEach((it, i) => {
          const X = 46 + (i % 2) * 600, Y = 128 + Math.floor(i / 2) * 82, w = 586, h = 72;
          const a = S.ans[i];
          const ok = a != null && a === it[1];
          if (a != null) { done++; if (ok) score++; }
          panel(X, Y, w, h, { fill: a == null ? C.panel : rgba(ok ? C.ok : C.bad, 0.12), stroke: a == null ? C.border : ok ? C.ok : C.bad, r: 10, shadow: false });
          const lines = wrapLines(it[0], a == null ? 360 : 400, 15, 700);
          if (a == null) {
            wrap(it[0], X + 16, Y + h / 2 - lines.length * 10, 360, { size: 15, lh: 20, weight: 700 });
            if (ui.button('a' + i, X + w - 200, Y + 18, 88, 36, 'Aman', { size: 13 })) S.ans[i] = 1;
            if (ui.button('h' + i, X + w - 104, Y + 18, 88, 36, 'Hindari', { size: 13 })) S.ans[i] = 0;
          } else {
            text(it[0].length > 46 ? it[0].slice(0, 44) + '…' : it[0], X + 16, Y + 26, { size: 15, weight: 700 });
            text((it[1] ? 'AMAN' : 'HINDARI'), X + w - 16, Y + 26, { size: 13, weight: 800, align: 'right', color: it[1] ? C.ok : C.bad });
            text((ok ? '✓ ' : '✗ ') + it[2], X + 16, Y + 54, { size: 14, color: ok ? C.ok : C.warn });
          }
        });
        text('Benar ' + score + ' / ' + items.length, 1236, 106, { size: 17, weight: 800, align: 'right', color: done === items.length ? (score >= 8 ? C.ok : C.warn) : C.sub });
        if (done > 0 && ui.button('rst', 980, 84, 120, 30, 'Ulangi', { size: 12 })) S.ans = {};
      }
    },
    /* 5 ---------------------------------------------------------- */
    {
      title: 'Coba sendiri: baca oksimeter', dur: 6, interactive: true,
      caps: 'Geser SpO₂ (saturasi oksigen darah yang dibaca pulse oximeter). Pantau saat sedasi dan tindakan invasif. Lihat kapan oksigen aliran rendah dipakai dan kapan pasien dirujuk.',
      ask: 'Di SpO₂ berapa O₂ aliran rendah dipakai, berapa L/menit, dan kapan pasien dirujuk?',
      init(S) { ui.set('spo', 97); },
      draw(G, p, t, S) {
        const tt = performance.now() / 1000;
        const v = ui.slider('spo', 560, 128, 640, 85, 100, 97, { step: 1, label: 'SpO₂ pasien ' + PP, fmt: x => Math.round(x) + '%', bands: [[85, 91, C.bad], [91, 95, C.warn], [95, 100, C.ok]] });
        [[91, '91%'], [95, '95%']].forEach(m => text(m[1], 560 + (m[0] - 85) / 15 * 640, 186, { size: 12, color: C.sub, align: 'center' }));
        const zone = v < 91 ? 2 : v < 95 ? 1 : 0;
        const col = [C.ok, C.warn, C.bad][zone];
        // oksimeter jari
        panel(40, 130, 480, 400, { fill: C.panel });
        rr(90, 300, 200, 70, 34); ctx.fillStyle = '#D6A28A'; ctx.fill();
        rr(150, 250, 220, 170, 26); ctx.fillStyle = '#1F2937'; ctx.fill(); ctx.strokeStyle = '#475569'; ctx.lineWidth = 2; ctx.stroke();
        rr(176, 272, 168, 92, 10); ctx.fillStyle = '#020617'; ctx.fill();
        text(Math.round(v) + '', 250, 334, { size: 50, weight: 800, align: 'center', color: col });
        text('%', 310, 334, { size: 18, color: col });
        text('SpO₂', 196, 292, { size: 12, color: C.sub });
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) { const x = 180 + i * 2.6; const ph = (i / 60 * 2 + tt * 1.2) % 1; const y = 396 - (ph < 0.15 ? Math.sin(ph / 0.15 * Math.PI) * 18 : 0); i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
        ctx.strokeStyle = col; ctx.lineWidth = 2.5; ctx.stroke();
        wrap('Pulse oximeter dipasang di jari selama sedasi dan tindakan invasif.', 64, 460, 430, { size: 14, lh: 19, color: C.sub });
        // flowmeter
        panel(560, 214, 260, 316, { fill: C.panel });
        text('Oksigen', 690, 244, { size: 15, weight: 700, align: 'center', color: C.rose });
        rr(660, 262, 60, 200, 12); ctx.fillStyle = 'rgba(186,230,253,0.12)'; ctx.fill(); ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 2; ctx.stroke();
        const lev = zone === 0 ? 0 : zone === 1 ? 0.25 : 0.25;
        for (let i = 0; i <= 5; i++) { line(720, 452 - i * 36, 734, 452 - i * 36, C.dim, 1.5); }
        circle(690, 452 - lev * 180 + Math.sin(tt * 5) * (lev ? 2 : 0), 12, zone ? '#38BDF8' : '#475569');
        text(zone === 0 ? 'belum perlu' : '2–3 L/menit', 690, 496, { size: 16, weight: 800, align: 'center', color: zone ? '#38BDF8' : C.sub });
        text('aliran RENDAH', 690, 516, { size: 12, align: 'center', color: C.sub });
        // rekomendasi
        panel(844, 214, 380, 316, { fill: '#2A1A24', stroke: col });
        const R = [
          ['SpO₂ ≥ 95%', 'Lanjut tindakan sambil terus memantau SpO₂.'],
          ['SpO₂ di bawah 95%', 'Beri O₂ tambahan aliran rendah 2–3 L/menit.'],
          ['SpO₂ di bawah 91%', 'O₂ menjadi perlu, dan pasien dirujuk.']
        ][zone];
        text(R[0], 866, 254, { size: 22, weight: 800, color: col });
        wrap(R[1], 866, 274, 336, { size: 17, lh: 23 });
        line(866, 378, 1200, 378, C.border, 1);
        text('Tetap ingat', 866, 404, { size: 13, weight: 700, color: C.sub });
        wrap('Hindari oksigen aliran tinggi. Bila pasien apnea (henti napas): hentikan O₂, lakukan BLS (bantuan hidup dasar).', 866, 414, 336, { size: 14, lh: 19 });
      }
    },
    /* 6 ---------------------------------------------------------- */
    {
      title: 'COVID-19 dan pneumonia', dur: 22,
      caps: [
        'COVID-19 menular lewat droplet (percikan), aerosol (partikel sangat halus di udara), dan fomites (benda yang tercemar). Masa inkubasi (terinfeksi sampai bergejala) rata-rata 5 hari.',
        'Mekanisme masuk: protein spike bagian S1 menempel ke reseptor ACE2 di permukaan sel. Enzim TMPRSS2 melakukan priming (menyiapkan spike) sehingga virus bisa masuk ke sel.',
        'Gejala: demam, batuk, lelah; yang berat: sesak dan nyeri dada. Di mulut: disgeusia (pengecapan terganggu), xerostomia, ulser non-spesifik. Terapi: isolasi, oksigen, steroid bila berat, vaksin.',
        'Pneumonia = infeksi yang meradang pada parenkim paru (jaringan paru). Bakteri: S. pneumoniae, H. influenzae, S. aureus; atipikal: Mycoplasma, Legionella.',
        'Gejala pneumonia: batuk purulen (berdahak nanah), demam, sesak, nyeri dada pleuritik (nyeri saat menarik napas), ronki. Terapi: antibiotik empiris (β-laktam, makrolida), oksigen, hidrasi, vaksin.'
      ],
      ask: 'Reseptor apa yang ditempeli spike S1, dan enzim apa yang melakukan priming?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(4, Math.floor(p * 5 * 0.999));
        if (k === 0) {
          person(160, 360, 1.5, { color: '#94A3B8' }); person(560, 360, 1.5, { color: '#64748B' });
          for (let i = 0; i < 14; i++) { const ph = (tt * 0.5 + i / 14) % 1; circle(200 + ph * 300, 270 + Math.sin(i * 3) * 18 + ph * ph * 90, 5, rgba('#38BDF8', 1 - ph)); }
          for (let i = 0; i < 30; i++) { const ph = (tt * 0.2 + i / 30) % 1; circle(220 + ph * 320 + Math.sin(i) * 20, 220 + Math.cos(i * 1.7) * 40, 2, rgba('#E2E8F0', 0.6 * (1 - ph))); }
          pill('droplet', 260, 410, { size: 13, fill: '#0C4A6E' }); pill('aerosol', 360, 170, { size: 13, fill: '#334155' });
          rr(300, 430, 90, 40, 8); ctx.fillStyle = '#475569'; ctx.fill(); circle(320, 450, 6, '#EF4444'); circle(350, 446, 5, '#EF4444');
          pill('fomites: benda tercemar', 400, 438, { size: 13, fill: '#334155' });
          panel(700, 150, 520, 300, { fill: C.panel });
          text('Inkubasi rata-rata', 724, 186, { size: 16, weight: 700, color: C.sub });
          for (let d = 0; d < 5; d++) { const on = seg(p, 0.04 + d * 0.025, 0.06 + d * 0.025); rr(724 + d * 96, 214, 84, 84, 10); ctx.fillStyle = on > 0.5 ? C.maroon : '#0F172A'; ctx.fill(); text('hari ' + (d + 1), 766 + d * 96, 262, { size: 15, weight: 700, align: 'center' }); }
          text('5 hari', 960, 360, { size: 46, weight: 800, align: 'center', color: C.rose });
          text('lalu gejala muncul', 960, 400, { size: 15, align: 'center', color: C.sub });
        }
        if (k === 1) {
          const u = clamp((p * 5 - 1) / 1, 0, 1);
          // membran sel
          ctx.fillStyle = '#3B1A24'; ctx.fillRect(40, 400, 1180, 140);
          for (let x = 50; x < 1220; x += 22) { circle(x, 404, 8, '#9F4A5A'); }
          text('sel inang (permukaan)', 70, 470, { size: 15, color: C.sub });
          const rx = 640;
          // reseptor ACE2
          [380, rx, 900].forEach((x, i) => { line(x, 404, x, 350, '#60A5FA', 6); ellipse(x, 340, 18, 12, 0, '#60A5FA'); if (i === 1) text('ACE2', x + 28, 350, { size: 16, weight: 800, color: '#60A5FA' }); });
          // TMPRSS2
          const act = seg(u, 0.45, 0.65);
          ellipse(rx + 90, 388, 26, 18, 0, mix('#475569', '#FBBF24', act));
          text('TMPRSS2', rx + 124, 392, { size: 15, weight: 800, color: '#FBBF24' });
          alpha(act, () => { for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + tt * 2; circle(rx + 90 + Math.cos(a) * 34, 388 + Math.sin(a) * 26, 3, '#FBBF24'); } text('priming', rx + 124, 412, { size: 13, color: C.warn }); });
          // virus turun
          const vy = u < 0.4 ? lerp(150, 290, seg(u, 0, 0.4)) : u < 0.75 ? 290 : lerp(290, 470, seg(u, 0.75, 1));
          ctx.save(); ctx.beginPath(); ctx.rect(20, 68, 1240, u > 0.75 ? 400 + 140 : 478); ctx.clip();
          virus(rx, vy - 40, 34, tt);
          ctx.restore();
          alpha(seg(u, 0.3, 0.45), () => { arrow(rx - 120, 230, rx - 24, 300, { color: '#FCA5A5' }); text('spike S1 menempel', rx - 130, 222, { size: 15, weight: 700, color: '#FCA5A5', align: 'right' }); });
          alpha(seg(u, 0.8, 1), () => text('virus masuk ke sel', rx, 520, { size: 16, weight: 800, align: 'center', color: C.rose }));
          pill('SARS-CoV-2', 120, 140, { size: 14 });
        }
        if (k === 2) {
          card(50, 140, 370, 390, 'Gejala', '', { ts: 18 });
          bullets(['Demam', 'Batuk', 'Lelah', 'Berat: sesak, nyeri dada'], 70, 190, 330, { size: 17, lh: 23, gap: 12 });
          card(445, 140, 370, 390, 'Di mulut', '', { ts: 18 });
          bullets(['Disgeusia (pengecapan terganggu)', 'Xerostomia (mulut kering)', 'Ulser non-spesifik (sariawan tanpa ciri khas)'], 465, 190, 330, { size: 17, lh: 23, gap: 12 });
          G.mouth(630, 440, 0.38, {});
          card(840, 140, 380, 390, 'Terapi', '', { ts: 18 });
          bullets(['Isolasi', 'Oksigen', 'Steroid pada kasus berat', 'Vaksin'], 860, 190, 340, { size: 17, lh: 23, gap: 12 });
        }
        if (k >= 3) {
          // alveoli meradang + bakteri
          const inf = k === 3 ? seg(p, 0.62, 0.75) : 1;
          const centers = [[200, 260], [330, 230], [260, 360], [400, 350], [150, 400], [350, 460]];
          centers.forEach((c, i) => {
            circle(c[0], c[1], 58, mix('#1E293B', '#7F1D1D', inf * (i % 2 ? 0.9 : 0.6)), mix('#F9A8D4', '#EF4444', inf), 3);
          });
          for (let i = 0; i < 16; i++) { const c = centers[i % 6]; const a = i * 1.3 + tt * 0.6; const x = c[0] + Math.cos(a) * 30, y = c[1] + Math.sin(a * 1.2) * 30; if (i % 2) bact(x, y, a, '#FDE047', 14); else circle(x, y, 6, '#A3E635'); }
          text('parenkim paru meradang', 275, 540 - 6, { size: 14, weight: 700, align: 'center', color: C.rose });
          if (k === 3) {
            card(520, 140, 700, 140, 'Pneumonia', 'Infeksi yang meradang pada parenkim paru (jaringan paru tempat pertukaran udara).', { bs: 17, ts: 20 });
            card(520, 300, 340, 220, 'Bakteri tipikal', '', { ts: 17 });
            bullets(['S. pneumoniae', 'H. influenzae', 'S. aureus'], 540, 344, 300, { size: 17, lh: 22, gap: 10 });
            card(880, 300, 340, 220, 'Atipikal', '', { ts: 17, col: C.warn });
            bullets(['Mycoplasma', 'Legionella'], 900, 344, 300, { size: 17, lh: 22, gap: 10, dot: C.warn });
          } else {
            card(520, 140, 330, 390, 'Gejala', '', { ts: 18 });
            bullets(['Batuk purulen', 'Demam', 'Sesak', 'Nyeri dada pleuritik', 'Ronki (bunyi napas kasar)'], 540, 186, 290, { size: 16, lh: 21, gap: 10 });
            card(870, 140, 350, 186, 'Risiko', '', { ts: 18, col: C.warn });
            bullets(['Usia ≤ 2 atau ≥ 65 tahun', 'Tempat padat', 'Gangguan menelan', 'Imunosupresi'], 890, 180, 310, { size: 15, lh: 19, gap: 5, dot: C.warn });
            card(870, 340, 350, 190, 'Terapi', '', { ts: 18, col: C.ok });
            bullets(['Antibiotik empiris: β-laktam, makrolida', 'Oksigen, hidrasi', 'Vaksin'], 890, 380, 310, { size: 15, lh: 19, gap: 6, dot: C.ok });
          }
          ui.tip(520, 140, 'Antibiotik empiris: antibiotik diberikan berdasarkan kuman yang paling mungkin, sebelum hasil kultur keluar.');
        }
      }
    },
    /* 7 ---------------------------------------------------------- */
    {
      title: 'Coba sendiri: cegah sindrom aspirasi', dur: 6, interactive: true,
      caps: 'Sindrom aspirasi = material asing (saliva, isi lambung, benda) masuk saluran napas. Nyalakan langkah pencegahan dan lihat berapa yang lolos. Lolos → sumbatan, pneumonitis, pneumonia, abses.',
      ask: 'Sebutkan lima langkah mencegah aspirasi di klinik gigi.',
      init(S) { S.on = { an: false, rd: false, su: false, al: false, po: false }; S.berat = false; S.parts = []; S.last = performance.now(); S.spawn = 0; S.inA = 0; S.blk = 0; S.hist = []; },
      draw(G, p, t, S) {
        const now = performance.now(); const dt = Math.min(0.05, (now - S.last) / 1000); S.last = now;
        const tt = now / 1000;
        const O = S.on;
        if (S.berat) O.rd = false;
        // tombol
        const B = [['an', 'Anamnesis'], ['rd', 'Rubber dam'], ['su', 'Suction'], ['al', 'Amankan alat kecil'], ['po', 'Atur posisi']];
        B.forEach((b, i) => {
          const dis = b[0] === 'rd' && S.berat;
          if (ui.button('b' + b[0], 470, 132 + i * 54, 190, 44, b[1] + (O[b[0]] ? ': ON' : ''), { active: O[b[0]], disabled: dis, size: 14 })) O[b[0]] = !O[b[0]];
        });
        if (ui.button('berat', 470, 412, 190, 54, 'Pasien ' + PP + ' berat', { active: S.berat, size: 12 })) S.berat = !S.berat;
        if (S.berat) wrap('Rubber dam dihindari → andalkan suction dan langkah lain.', 470, 476, 190, { size: 12, lh: 16, color: C.warn });
        // anatomi sederhana
        const MX = 300, MY = 150, JX = 300, JY = 290;
        ctx.lineCap = 'round';
        // rongga mulut
        ellipse(MX, MY, 90, 34, 0, '#3B0F17', '#B4535E', 4);
        for (let i = -3; i <= 3; i++) rr(MX + i * 22 - 8, MY - 30, 16, 14, 4), ctx.fillStyle = '#EEE8DC', ctx.fill();
        text('mulut', MX - 140, MY + 6, { size: 13, color: C.sub });
        line(MX, MY + 30, JX, JY, '#7A2E3A', 34);
        // trakea (depan, kiri) & esofagus (belakang, kanan)
        line(JX, JY, 240, 370, '#CBD5E1', 26); line(240, 370, 240, 400, '#CBD5E1', 26);
        line(JX, JY, 380, 380, '#7A2E3A', 26); line(380, 380, 380, 546, '#7A2E3A', 26);
        const dmg = clamp(S.hist.filter(h => now - h < 8000).length / 8, 0, 1);
        lungs(240, 470, 0.72, dmg);
        text('trakea', 150, 352, { size: 13, color: C.sub }); text('esofagus', 400, 470, { size: 13, color: C.sub });
        // rubber dam & suction
        if (O.rd) { line(MX - 96, MY - 4, MX + 96, MY - 4, '#22C55E', 6); text('rubber dam', MX + 100, MY - 14, { size: 12, color: '#22C55E' }); }
        if (O.su) { line(JX + 120, 200, JX + 18, JY - 20, '#94A3B8', 8); circle(JX + 18, JY - 20, 7, '#CBD5E1'); text('suction', JX + 120, 192, { size: 12, color: C.sub }); }
        if (O.po) { pill('posisi diatur', 40, 210, { size: 12, fill: '#14532D' }); }
        if (O.an) { pill('pasien berisiko dikenali', 40, 244, { size: 12, fill: '#14532D' }); }
        if (O.al) { pill('alat kecil aman', 40, 278, { size: 12, fill: '#14532D' }); }
        // spawn
        S.spawn -= dt;
        if (S.spawn <= 0 && S.parts.length < 14) {
          S.spawn = 0.55;
          const r = Math.random(); const ty = r < 0.45 ? 's' : r < 0.75 ? 'g' : 'b';
          if (ty === 'g') S.parts.push({ ty, x: 380, y: 540, st: 'up', u: 0 });
          else S.parts.push({ ty, x: MX + (Math.random() - 0.5) * 60, y: MY - 40, st: 'fall', u: 0 });
        }
        // update
        const pAir = 0.6 * (O.po ? 0.5 : 1) * (O.an ? 0.7 : 1);
        S.parts.forEach(q => {
          if (q.st === 'fall') {
            if (q.ty === 'b' && O.al) { q.st = 'gone'; S.blk++; return; }
            if (O.rd && q.ty !== 'g' && q.y > MY - 12) { q.st = 'blocked'; q.u = 0; S.blk++; return; }
            q.y += 120 * dt; q.x = lerp(q.x, MX, 0.05);
            if (q.y > MY + 30) { q.st = 'down'; q.u = 0; }
          } else if (q.st === 'down') {
            q.u += dt * 1.1; q.x = MX; q.y = lerp(MY + 30, JY, clamp(q.u, 0, 1));
            if (q.u >= 1) {
              if (O.su && q.ty !== 'b' && Math.random() < 0.8) { q.st = 'suck'; q.u = 0; S.blk++; }
              else if (Math.random() < pAir) { q.st = 'air'; q.u = 0; }
              else { q.st = 'eso'; q.u = 0; }
            }
          } else if (q.st === 'up') {
            q.u += dt * 0.7; q.x = 380; q.y = lerp(540, 380, clamp(q.u, 0, 1));
            if (q.u >= 1) { q.st = 'up2'; q.u = 0; }
          } else if (q.st === 'up2') {
            q.u += dt * 1.4; q.x = lerp(380, JX, clamp(q.u, 0, 1)); q.y = lerp(380, JY, clamp(q.u, 0, 1));
            if (q.u >= 1) {
              if (O.su && Math.random() < 0.8) { q.st = 'suck'; q.u = 0; S.blk++; }
              else if (Math.random() < pAir) { q.st = 'air'; q.u = 0; }
              else { q.st = 'eso'; q.u = 0; }
            }
          } else if (q.st === 'air') {
            q.u += dt * 0.9; const u = clamp(q.u, 0, 1);
            q.x = u < 0.5 ? lerp(JX, 240, u * 2) : 240 + Math.sin(q.ty.charCodeAt(0)) * 30 * (u - 0.5) * 2; q.y = u < 0.5 ? lerp(JY, 380, u * 2) : lerp(380, 470, (u - 0.5) * 2);
            if (q.u >= 1) { q.st = 'gone'; S.inA++; S.hist.push(now); }
          } else if (q.st === 'eso') {
            q.u += dt * 0.9; const u = clamp(q.u, 0, 1);
            q.x = u < 0.4 ? lerp(JX, 380, u / 0.4) : 380; q.y = u < 0.4 ? lerp(JY, 380, u / 0.4) : lerp(380, 560, (u - 0.4) / 0.6);
            if (q.u >= 1) q.st = 'gone';
          } else if (q.st === 'suck') {
            q.u += dt * 1.5; q.x = lerp(JX, JX + 120, q.u); q.y = lerp(JY, 200, q.u);
            if (q.u >= 1) q.st = 'gone';
          } else if (q.st === 'blocked') {
            q.u += dt * 1.2; q.y = MY - 12 - q.u * 20; if (q.u >= 1) q.st = 'gone';
          }
        });
        S.parts = S.parts.filter(q => q.st !== 'gone');
        if (S.hist.length > 40) S.hist = S.hist.slice(-40);
        S.parts.forEach(q => {
          const a = q.st === 'blocked' ? 1 - q.u : 1;
          alpha(a, () => {
            if (q.ty === 's') circle(q.x, q.y, 6, '#7DD3FC');
            else if (q.ty === 'g') circle(q.x, q.y, 7, '#A3E635');
            else { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(tt * 3); rr(-10, -3, 20, 6, 2); ctx.fillStyle = '#E2E8F0'; ctx.fill(); ctx.restore(); }
          });
        });
        // legenda
        [['#7DD3FC', 'saliva'], ['#A3E635', 'isi lambung'], ['#E2E8F0', 'benda/alat kecil']].forEach((l, i) => { circle(56, 140 + i * 22 - 5 + 0, 6, l[0]); text(l[1], 70, 140 + i * 22, { size: 12, color: C.sub }); });
        // diagram mekanisme (kanan)
        panel(690, 128, 540, 292, { fill: C.panel });
        text('Mekanisme', 712, 156, { size: 15, weight: 700, color: C.rose });
        const F = [['Gangguan mekanisme proteksi napas normal', 712, 170, 496], ['Material asing masuk saluran napas', 712, 238, 496]];
        F.forEach(f => { rr(f[1], f[2], f[3], 46, 10); ctx.fillStyle = '#0F172A'; ctx.fill(); text(f[0], f[1] + f[3] / 2, f[2] + 29, { size: 15, weight: 600, align: 'center' }); });
        arrow(960, 216, 960, 236, { color: C.sub }); arrow(900, 284, 830, 304, { color: C.sub }); arrow(1020, 284, 1090, 304, { color: C.sub });
        pill('mikroaspirasi', 830, 306, { size: 13, align: 'center', fill: '#334155' }); pill('makroaspirasi', 1090, 306, { size: 13, align: 'center', fill: '#334155' });
        arrow(830, 334, 930, 356, { color: C.sub }); arrow(1090, 334, 990, 356, { color: C.sub });
        rr(800, 358, 320, 46, 10); ctx.fillStyle = mix('#0F172A', '#7F1D1D', dmg); ctx.fill();
        text('Kerusakan jaringan paru', 960, 388, { size: 16, weight: 800, align: 'center', color: C.rose });
        // hasil
        panel(690, 432, 540, 100, { fill: '#2A1A24', stroke: dmg > 0.4 ? C.bad : C.border });
        text('Masuk saluran napas: ' + S.inA, 712, 464, { size: 17, weight: 800, color: C.bad });
        text('Tertahan/tercegah: ' + S.blk, 980, 464, { size: 17, weight: 800, color: C.ok });
        ['sumbatan', 'pneumonitis', 'pneumonia', 'abses'].forEach((s, i) => pill(s, 712 + i * 128, 482, { size: 13, fill: dmg > 0.2 ? '#7F1D1D' : '#334155', alpha: 0.4 + 0.6 * dmg }));
        if (ui.button('rs', 1110, 136, 110, 28, 'Reset hitungan', { size: 11 })) { S.inA = 0; S.blk = 0; S.hist = []; }
        ui.tip(660, 440, 'Pneumonitis: radang paru. Abses: kantong nanah. Mikroaspirasi/makroaspirasi: material yang masuk sedikit atau banyak.');
      }
    },
    /* 8 ---------------------------------------------------------- */
    {
      title: 'Kanker paru dan bronkiektasis', dur: 20,
      caps: [
        'Kanker paru: faktor risiko dominan merokok, juga asbes dan radon (gas radioaktif). Gejala: batuk kronis, hemoptisis (batuk darah), berat badan turun.',
        'Di mulut bisa muncul metastasis (sebaran kanker), epulis (benjolan di gusi), dan parestesia bibir (bibir kesemutan/baal). Hindari anestesi umum. 5-year survival (bertahan hidup 5 tahun) ±15%.',
        'Bronkiektasis = pelebaran bronkus yang permanen dengan silia (rambut halus penyapu dahak) rusak. Dahak purulen (bernanah) menumpuk, bronkitis kambuh berulang. Tanda lain: jari tabuh.',
        'Diagnosis pakai HRCT (CT scan resolusi tinggi). Terapi: antibiotik dan drainase postural (posisi badan diatur supaya dahak mengalir keluar). Sama seperti kanker paru: hindari anestesi umum.'
      ],
      ask: 'Apa ciri khas bronkiektasis, dan pemeriksaan pencitraan apa untuk diagnosisnya?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        if (k <= 1) {
          lungs(250, 330, 1.35, 0);
          const g = seg(p, 0.05, 0.2);
          G.cellBlob(195, 330, 12 + 26 * g, '#3F1D1D', null, { wob: 0.18, phase: tt, stroke: '#F87171' });
          text('massa tumor', 195, 410 + 26, { size: 13, align: 'center', color: C.bad });
          cigarette(120, 160, 0.9, tt);
          pill('merokok (dominan)', 200, 140, { size: 13, fill: C.maroon });
          pill('asbes', 420, 200, { size: 13, fill: '#334155' }); pill('radon', 420, 240, { size: 13, fill: '#334155' });
          if (k === 0) {
            card(560, 150, 660, 370, 'Gejala', '', { ts: 20 });
            bullets(['Batuk kronis', 'Hemoptisis (batuk darah)', 'Berat badan turun'], 584, 200, 600, { size: 20, lh: 26, gap: 18 });
            for (let i = 0; i < 4; i++) { const ph = (tt * 0.6 + i / 4) % 1; circle(1000 + ph * 60, 280 + Math.sin(i) * 20, 4 + ph * 4, rgba('#DC2626', 1 - ph)); }
          } else {
            const m = G.mouth(800, 300, 0.72, {});
            circle(m.gingU[0] + 20, m.gingU[1] + 8, 15, '#BE185D', '#FDA4AF', 2);
            arrow(700, 175, m.gingU[0] + 10, m.gingU[1] - 4, { color: C.rose });
            text('epulis / metastasis', 700, 168, { size: 14, weight: 700, color: C.rose, align: 'right' });
            for (let i = 0; i < 6; i++) { const x = 740 + i * 22; ctx.beginPath(); ctx.moveTo(x, 410); ctx.lineTo(x + 8, 420 + Math.sin(tt * 8 + i) * 4); ctx.lineTo(x + 16, 410); ctx.strokeStyle = C.warn; ctx.lineWidth = 2; ctx.stroke(); }
            text('parestesia bibir', 800, 448, { size: 14, weight: 700, color: C.warn, align: 'center' });
            panel(1010, 150, 220, 170, { fill: '#2A1A24', stroke: C.maroon2 });
            text('5-year survival', 1120, 186, { size: 14, color: C.sub, align: 'center' });
            text('±15%', 1120, 250, { size: 46, weight: 800, align: 'center', color: C.rose });
            panel(1010, 340, 220, 110, { fill: C.panel, stroke: C.bad });
            wrap('Hindari anestesi umum', 1030, 366, 180, { size: 18, weight: 800, lh: 24, color: C.bad });
          }
        } else {
          // dua bronkus memanjang: normal vs bronkiektasis
          const tube = (y, r, broken, lbl) => {
            rr(70, y - r - 12, 640, 2 * r + 24, r + 12); ctx.fillStyle = '#9F4A5A'; ctx.fill();
            rr(70, y - r, 640, 2 * r, r); ctx.fillStyle = '#1A0F14'; ctx.fill();
            for (let x = 84; x < 700; x += 14) {
              [-1, 1].forEach(sd => {
                const base = y + sd * r; const ang = broken ? 0.15 : Math.sin(tt * 8 - x * 0.08) * 0.6;
                const L = broken ? (x % 42 === 0 ? 0 : 5) : 12;
                line(x, base, x - Math.sin(ang) * L * 0.8 - 3, base - sd * Math.cos(ang) * L, broken ? '#64748B' : '#FDE68A', 2);
              });
            }
            text(lbl, 70, y - r - 22, { size: 15, weight: 700, color: broken ? C.bad : C.ok });
          };
          tube(190, 28, false, 'Bronkus normal: silia menyapu dahak keluar');
          for (let i = 0; i < 7; i++) { const x = 700 - ((tt * 70 + i * 90) % 620); circle(x, 190 + Math.sin(i) * 8, 6, rgba('#FDE68A', 0.9)); }
          arrow(90, 240, 40, 240, { color: C.ok });
          const wid = lerp(28, 70, seg(p, 0.5, 0.6));
          tube(400, wid, true, 'Bronkiektasis: melebar permanen, silia rusak');
          const pool = seg(p, 0.52, 0.72);
          for (let i = 0; i < 26; i++) { const x = 110 + (i * 97) % 570; const y = 400 + wid - 10 - (i % 4) * 9 * pool; circle(x + Math.sin(tt + i) * 3, y, 7 + 5 * pool, rgba('#A3B84A', 0.25 + 0.6 * pool)); }
          alpha(pool, () => text('dahak purulen menumpuk → bronkitis berulang', 390, 500, { size: 14, weight: 700, align: 'center', color: '#BEF264' }));
          if (k === 2) {
            panel(760, 140, 460, 390, { fill: C.panel });
            text('Jari tabuh', 990, 176, { size: 18, weight: 800, align: 'center', color: C.rose });
            const finger = (x, club, lbl) => { rr(x - 22, 230, 44, 200, 22); ctx.fillStyle = '#D6A28A'; ctx.fill(); ellipse(x, 240, 22 + club * 14, 30 + club * 10, 0, '#D6A28A'); ellipse(x, 234, 14 + club * 8, 18 + club * 6, 0, '#F1D5C8'); text(lbl, x, 470, { size: 15, align: 'center', color: C.sub }); };
            finger(880, 0, 'normal'); finger(1100, seg(p, 0.55, 0.7), 'jari tabuh');
          } else {
            card(760, 140, 460, 110, 'HRCT', 'CT scan resolusi tinggi untuk melihat pelebaran bronkus.', { bs: 15 });
            card(760, 262, 460, 80, 'Antibiotik', '', { col: C.ok });
            panel(760, 354, 460, 176, { fill: C.panel });
            text('Drainase postural', 780, 382, { size: 15, weight: 700, color: C.rose });
            ctx.save(); ctx.translate(990, 460); ctx.rotate(-0.28);
            rr(-150, -6, 300, 12, 6); ctx.fillStyle = '#475569'; ctx.fill();
            rr(-120, -40, 200, 34, 16); ctx.fillStyle = '#94A3B8'; ctx.fill(); circle(110, -24, 18, '#94A3B8');
            for (let i = 0; i < 4; i++) { const ph = (tt * 0.5 + i / 4) % 1; circle(lerp(-60, 110, ph), -24, 5, '#BEF264'); }
            ctx.restore();
            text('dahak mengalir ke arah mulut', 990, 520, { size: 13, align: 'center', color: C.sub });
            text('hindari anestesi umum', 390, 528, { size: 16, weight: 800, align: 'center', color: C.bad });
          }
        }
      }
    }
  ],
  quiz: [
    {
      q: 'Penyebab utama ' + PP + ' dan pemicu eksaserbasinya adalah…',
      o: ['Merokok; infeksi', 'Alergen; olahraga', 'Defisiensi α1-antitripsin; udara dingin', 'Polusi kerja; aspirin', 'Virus influenza; stres'],
      a: 0,
      ex: ['Merokok penyebab utama; eksaserbasi (memburuk mendadak) dipicu infeksi.', 'Alergen dan olahraga adalah pemicu serangan asma, bukan ' + PP + '.', 'Defisiensi α1-antitripsin memang penyebab, tapi bukan yang utama; udara dingin pemicu asma.', 'Polusi kerja penyebab tambahan; aspirin pemicu asma pada yang sensitif.', 'Materi menyebut infeksi sebagai pemicu eksaserbasi, tapi penyebab utamanya merokok, bukan virus atau stres.']
    },
    {
      q: 'Efek obat ' + PP + ' di mulut: antikolinergik dan steroid inhalasi masing-masing menyebabkan…',
      o: ['Xerostomia dan kandidiasis', 'Gingiva hiperplasia dan karies', 'Kandidiasis dan xerostomia', 'Ulser dan perdarahan gusi', 'Disgeusia dan epulis'],
      a: 0,
      ex: ['Antikolinergik → mulut kering (xerostomia); steroid inhalasi → infeksi jamur (kandidiasis).', 'Gingiva hiperplasia tidak disebut sebagai efek obat ' + PP + ' di materi.', 'Urutannya terbalik: kandidiasis dari steroid inhalasi, xerostomia dari antikolinergik.', 'Ulser dan perdarahan gusi tidak termasuk efek kedua obat ini di materi.', 'Disgeusia muncul di COVID-19; epulis di kanker paru.']
    },
    {
      q: 'Pada pasien ' + PP + ' berat, alat yang dihindari dan alat untuk memantau oksigen adalah…',
      o: ['Rubber dam dihindari; pulse oximeter untuk memantau', 'Suction dihindari; spirometer untuk memantau', 'Pulse oximeter dihindari; stetoskop untuk memantau', 'Masker dihindari; termometer untuk memantau', 'Bur dihindari; tensimeter untuk memantau'],
      a: 0,
      ex: ['Panduan: hindari rubber dam pada penyakit berat; SpO₂ dipantau dengan pulse oximeter.', 'Suction justru membantu mencegah aspirasi; spirometri menilai kontrol penyakit, bukan memantau saat tindakan.', 'Pulse oximeter malah alat utama memantau SpO₂.', 'Termometer tidak mengukur oksigen; masker tidak disebut dihindari.', 'Bur tidak disebut dihindari; tensimeter dipakai cek tekanan darah, bukan oksigen.']
    },
    {
      q: 'Barbiturat, narkotik, antihistamin, dan antikolinergik dihindari pada pasien ' + PP + ' karena…',
      o: ['Menekan pernapasan dan makin mengeringkan sekret mukosa', 'Memicu perdarahan', 'Merusak ginjal', 'Berinteraksi dengan anestesi lokal', 'Menyebabkan hiperplasia gingiva'],
      a: 0,
      ex: ['Barbiturat dan narkotik menekan pernapasan; antihistamin dan antikolinergik makin mengeringkan sekret mukosa.', 'Perdarahan tidak jadi masalah (bleeding: no issues) pada panduan ini.', 'Efek ginjal tidak disebut di materi ' + PP + '.', 'Anestesi lokal justru boleh dipakai tanpa mengubah teknik.', 'Hiperplasia gingiva tidak dikaitkan dengan obat-obat ini di materi.']
    },
    {
      q: 'Pasien ' + PP + ' menjalani sedasi. Kapan O₂ aliran rendah diberikan, berapa alirannya, dan kapan pasien dirujuk?',
      o: ['SpO₂ < 95%: 2–3 L/menit; rujuk bila < 91%', 'SpO₂ < 99%: 10 L/menit; rujuk bila < 95%', 'SpO₂ < 91%: 15 L/menit; tidak perlu rujuk', 'Selalu O₂ aliran tinggi sejak awal', 'Oksigen tidak pernah diberikan'],
      a: 0,
      ex: ['Di bawah 95% beri O₂ aliran rendah 2–3 L/menit; di bawah 91% O₂ menjadi perlu dan pasien dirujuk.', 'Ambang 99% dan 10 L/menit tidak sesuai panduan; alirannya harus rendah.', '15 L/menit termasuk aliran tinggi yang justru dihindari.', 'Oksigen aliran tinggi dihindari pada ' + PP + '.', 'Oksigen tetap dipakai: aliran rendah, sesuai resep dan SpO₂.']
    },
    {
      q: 'Pada COVID-19, spike S1 menempel ke reseptor … dan priming dilakukan oleh …',
      o: ['ACE2; TMPRSS2', 'TMPRSS2; ACE2', 'ACE2; spike S1', 'TMPRSS2; spike S1', 'Spike S1; ACE2'],
      a: 0,
      ex: ['Spike S1 berikatan dengan ACE2, lalu TMPRSS2 melakukan priming agar virus bisa masuk.', 'Urutannya terbalik: ACE2 reseptornya, TMPRSS2 enzim priming.', 'Spike S1 adalah bagian virus yang menempel, bukan enzim priming; enzim priming-nya TMPRSS2.', 'Spike S1 itu bagian virus, bukan reseptor; reseptornya ACE2 di permukaan sel.', 'Spike S1 itu milik virus yang menempel ke reseptor, bukan reseptor; dan ACE2 bukan enzim priming.']
    },
    {
      q: 'Mana yang termasuk faktor risiko pneumonia menurut materi?',
      o: ['Gangguan menelan dan usia ≥ 65 tahun', 'Usia 20–30 tahun', 'Tinggal di rumah luas dan sepi', 'Sistem imun sangat kuat', 'Rajin berolahraga'],
      a: 0,
      ex: ['Risiko: usia ≤ 2 atau ≥ 65 tahun, tempat padat, gangguan menelan, imunosupresi.', 'Usia 20–30 tahun tidak termasuk; yang berisiko ≤ 2 atau ≥ 65 tahun.', 'Justru tempat padat yang meningkatkan risiko.', 'Yang berisiko adalah imunosupresi (imun ditekan), bukan imun kuat.', 'Olahraga tidak disebut sebagai faktor risiko pneumonia.']
    },
    {
      q: 'Langkah mencegah aspirasi di klinik gigi menurut materi adalah…',
      o: ['Anamnesis, rubber dam, suction, amankan alat kecil, atur posisi', 'Beri sedatif dosis tinggi agar pasien tenang', 'Terlentangkan pasien penuh selama tindakan', 'Matikan suction agar pasien bisa menelan', 'Pakai bur lebih cepat'],
      a: 0,
      ex: ['Lima langkah pencegahan: anamnesis, rubber dam, suction, amankan alat kecil, atur posisi.', 'Sedatif tidak disebut sebagai pencegah; pada ' + PP + ' depresan napas justru dihindari.', 'Terlentang penuh tidak dianjurkan; posisi pasien harus diatur.', 'Suction justru salah satu langkah pencegahan.', 'Kecepatan bur tidak termasuk langkah pencegahan aspirasi.']
    },
    {
      q: 'Ciri bronkiektasis dan pemeriksaan pencitraan untuk diagnosisnya adalah…',
      o: ['Pelebaran bronkus permanen, silia rusak; HRCT', 'Penyempitan bronkus reversibel; spirometri saja', 'Tumor di bronkus; biopsi kulit', 'Alveolus menyatu karena merokok; tes alergi', 'Infeksi virus akut; tes antigen'],
      a: 0,
      ex: ['Bronkiektasis: bronkus melebar permanen, silia rusak, dahak purulen; didiagnosis dengan HRCT.', 'Penyempitan yang reversibel khas asma, bukan bronkiektasis.', 'Tumor di paru itu kanker paru; biopsi kulit tidak relevan.', 'Kerusakan alveolus karena merokok adalah emfisema pada ' + PP + '.', 'Infeksi virus akut dan tes antigen lebih ke influenza/COVID-19.']
    },
    {
      q: 'Manifestasi oral kanker paru menurut materi adalah…',
      o: ['Metastasis, epulis, parestesia bibir', 'Kandidiasis dan disfonia', 'Disgeusia dan ulser non-spesifik', 'Gingiva berdarah spontan', 'Ulserasi alveolar ridge dengan granulasi'],
      a: 0,
      ex: ['Kanker paru di mulut: metastasis, epulis (benjolan gusi), parestesia bibir (baal/kesemutan).', 'Kandidiasis dan disfonia efek steroid inhalasi, bukan kanker paru.', 'Disgeusia dan ulser non-spesifik manifestasi oral COVID-19.', 'Gusi berdarah spontan tidak disebut pada kanker paru di materi.', 'Lesi alveolar ridge dengan granulasi dan ulserasi dikaitkan dengan TB paru, bukan kanker paru.']
    }
  ]
});
