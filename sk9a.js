const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix } = G;

// nephron path points
const PATH = [[250, 200], [300, 200], [330, 170], [370, 190], [360, 230], [390, 260], [370, 300], [370, 470], [395, 495], [420, 470], [420, 330], [450, 300], [480, 320], [510, 290], [545, 265], [585, 245], [620, 230], [640, 300], [640, 400], [640, 500]];
const SEGS = [
  { name: 'Glomerulus + kapsula Bowman', i: [0, 1], col: '#F87171', fn: 'Filtrasi: darah disaring. Kapsula Bowman menampung filtrat.' },
  { name: 'Tubulus proksimal', i: [1, 6], col: '#FBBF24', fn: 'Reabsorpsi ±70% air, Na⁺, glukosa, asam amino kembali ke darah.' },
  { name: 'Lengkung Henle', i: [6, 11], col: '#38BDF8', fn: 'Bagian turun menyerap air, bagian naik menyerap ion. Membantu memekatkan urin.' },
  { name: 'Tubulus distal', i: [11, 16], col: '#A78BFA', fn: 'Mengatur pH, Na⁺, Ca²⁺, dan menyekresi K⁺.' },
  { name: 'Duktus kolektivus', i: [16, 19], col: '#34D399', fn: 'Mengalirkan urin ke pelvis renalis.' }
];
function ptAt(t) { const n = PATH.length - 1; const f = clamp(t, 0, 1) * n; const i = Math.min(n - 1, Math.floor(f)); const u = f - i; return [lerp(PATH[i][0], PATH[i + 1][0], u), lerp(PATH[i][1], PATH[i + 1][1], u)]; }
function drawNephron(ox, oy, s, hl, prog) {
  ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s);
  SEGS.forEach((sg, k) => { ctx.beginPath(); for (let j = sg.i[0]; j <= sg.i[1]; j++) { const P = PATH[j]; j === sg.i[0] ? ctx.moveTo(P[0], P[1]) : ctx.lineTo(P[0], P[1]); } ctx.lineWidth = 16; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = hl == null || hl === k ? rgba(sg.col, 0.85) : rgba(sg.col, 0.2); ctx.stroke(); });
  circle(240, 200, 34, rgba('#F87171', 0.15), '#F87171', 3);
  for (let i = 0; i < 6; i++) circle(240 + Math.cos(i) * 14, 200 + Math.sin(i * 1.3) * 14, 7, null, '#DC2626', 2.5);
  ctx.restore();
  if (prog != null) { const now = performance.now() / 1000; for (let i = 0; i < 12; i++) { const t = (prog + i / 12) % 1; const P = ptAt(t); circle(ox + P[0] * s, oy + P[1] * s, 4, rgba('#FDE68A', 0.9)); } }
}

defineModule({
  code: 'SK9-A', sk: 9, skName: 'Ginjal',
  title: 'Ginjal dan nefron: pabrik penyaring darah',
  scenes: [
    {
      title: 'Struktur ginjal', dur: 11,
      caps: [
        'Kapsul ginjal melindungi secara mekanis. Korteks (lapisan luar) berisi sebagian besar nefron; filtrasi terjadi di glomerulus.',
        'Medula mengatur konsentrasi urin dan keseimbangan asam-basa. Piramida adalah jalur urin menuju pelvis.',
        'Nefron adalah unit fungsionalnya: satu ginjal berisi sangat banyak nefron yang bekerja paralel.'
      ],
      ask: 'Di lapisan ginjal mana sebagian besar nefron dan glomerulus berada?',
      draw(G, p) {
        const cx = 360, cy = 330;
        ctx.save(); ctx.translate(cx, cy);
        ctx.beginPath(); ctx.ellipse(0, 0, 150, 200, 0, 0, Math.PI * 2); ctx.fillStyle = '#7F1D3A'; ctx.fill(); ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 4; ctx.stroke();
        ctx.beginPath(); ctx.ellipse(10, 0, 115, 165, 0, 0, Math.PI * 2); ctx.fillStyle = '#9F1239'; ctx.fill();
        for (let i = 0; i < 6; i++) { const a = -1.1 + i * 0.45; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(-100, -26); ctx.lineTo(-30, 0); ctx.lineTo(-100, 26); ctx.closePath(); ctx.fillStyle = '#5B1325'; ctx.fill(); ctx.restore(); }
        ctx.beginPath(); ctx.ellipse(60, 0, 40, 70, 0, 0, Math.PI * 2); ctx.fillStyle = '#FDE68A'; ctx.fill();
        ctx.restore();
        const L = [['Kapsul', 'pelindung mekanis', [cx - 150, cy - 40], 0.05], ['Korteks', 'sebagian besar nefron; filtrasi', [cx - 120, cy - 120], 0.1], ['Medula', 'konsentrasi urin, asam-basa', [cx - 40, cy + 40], 0.38], ['Piramida', 'jalur urin', [cx - 70, cy - 30], 0.45], ['Pelvis', 'menampung urin → ureter', [cx + 60, cy], 0.5]];
        L.forEach((l, i) => alpha(seg(p, l[3], l[3] + 0.1), () => { const tx = 680, ty = 160 + i * 70; line(l[2][0], l[2][1], tx - 10, ty - 6, C.dim, 1.5); circle(l[2][0], l[2][1], 5, C.rose); text(l[0], tx, ty, { size: 17, weight: 700, color: C.rose }); text(l[1], tx + 110, ty, { size: 15 }); }));
        alpha(seg(p, 0.7, 0.85), () => { panel(680, 470, 540, 40, { fill: '#2A1A24', stroke: C.maroon2, r: 8 }); text('Nefron = unit fungsional ginjal', 700, 496, { size: 16, weight: 700 }); });
      }
    },
    {
      title: 'Perjalanan setetes filtrat di nefron', dur: 16,
      caps: [
        'Glomerulus menyaring darah; kapsula Bowman menampung filtrat.',
        'Tubulus proksimal menyerap kembali ±70% air, Na⁺, glukosa, dan asam amino.',
        'Lengkung Henle: bagian turun menyerap air, bagian naik menyerap ion.',
        'Tubulus distal mengatur pH, Na⁺, Ca²⁺, dan menyekresi K⁺. Duktus kolektivus mengalirkan urin ke pelvis renalis.'
      ],
      ask: 'Berapa persen air yang diserap kembali di tubulus proksimal, dan apa lagi yang diserap?',
      draw(G, p) {
        const hl = Math.min(4, Math.floor(p * 5 * 0.999));
        drawNephron(40, 60, 0.95, hl, (performance.now() / 6000) % 1);
        const s = SEGS[hl];
        panel(720, 170, 500, 220, { fill: C.panel, stroke: s.col });
        text(s.name, 744, 212, { size: 21, weight: 700, color: s.col }); wrap(s.fn, 744, 232, 450, { size: 18, lh: 26 });
        SEGS.forEach((x, i) => { circle(740 + i * 100, 430, 10, i === hl ? x.col : rgba(x.col, 0.25)); });
      }
    },
    {
      title: 'Coba sendiri: klik bagian nefron', dur: 4, interactive: true,
      caps: 'Klik nama segmen untuk menyorotinya. Lalu nyalakan "Rusak" untuk melihat apa yang terjadi bila segmen itu gagal.',
      init(S) { S.h = 0; S.bad = false; },
      draw(G, p, t, S) {
        SEGS.forEach((x, i) => { if (ui.button('s' + i, 720, 140 + i * 56, 260, 46, x.name, { active: S.h === i, size: 13 })) { S.h = i; } });
        if (ui.button('bad', 1000, 140, 220, 46, S.bad ? 'Normal kembali' : 'Rusak', { active: S.bad, size: 13 })) S.bad = !S.bad;
        drawNephron(40, 60, 0.95, S.h, S.bad ? null : (performance.now() / 6000) % 1);
        const fail = ['Filtrasi turun → GFR turun, sisa metabolisme (urea, kreatinin) menumpuk. Bila bocor: protein dan darah lolos ke urin.', 'Air, glukosa, asam amino terbuang ke urin.', 'Urin tidak bisa dipekatkan (pada CKD: isostenuria).', 'pH, natrium, kalsium kacau; kalium tidak terbuang → hiperkalemia.', 'Urin tidak tersalur; bila tersumbat di hilir → AKI postrenal.'];
        panel(720, 430, 500, 80, { fill: S.bad ? '#2A1218' : C.panel, stroke: S.bad ? C.bad : C.border });
        wrap(S.bad ? fail[S.h] : SEGS[S.h].fn, 740, 446, 460, { size: 15, lh: 20, color: S.bad ? C.rose : C.text });
      }
    },
    {
      title: 'Membaca fungsi ginjal dari lab', dur: 14,
      caps: [
        'Kimia serum: Na, Cl, K, Ca, fosfat, bikarbonat, BUN, kreatinin, glukosa. BUN dan kreatinin naik bila ginjal gagal membuang sisa.',
        'GFR normal 90–120 mL/menit/1,73 m². Gagal ginjal sedang 10–60, berat < 15. eGFR dihitung dengan rumus Cockcroft-Gault atau MDRD.',
        'Proteinuria normal ≤ 150 mg/hari; > 3 g/hari menandakan patologi glomerulus / nefrotik. Silinder eritrosit di urin → sumber glomerulus. Hematuria usia > 40 tahun perlu evaluasi.'
      ],
      ask: 'Berapa GFR normal, dan berapa batas GFR untuk gagal ginjal berat?',
      draw(G, p) {
        const g = lerp(110, 12, seg(p, 0.3, 0.6));
        const x = 70, w = 700; text('GFR', x, 160, { size: 18, weight: 700 });
        [[0, 15, C.bad, 'berat <15'], [15, 60, '#F97316', 'sedang 10–60'], [60, 90, C.warn, ''], [90, 120, C.ok, 'normal 90–120']].forEach(b => { const a = x + b[0] / 120 * w, c = x + b[1] / 120 * w; rr(a, 176, c - a, 26, 4); ctx.fillStyle = rgba(b[2], 0.55); ctx.fill(); text(b[3], (a + c) / 2, 224, { size: 12, align: 'center', color: C.sub }); });
        circle(x + g / 120 * w, 189, 13, C.text); text(Math.round(g) + ' mL/mnt', x + w, 160, { size: 18, weight: 700, align: 'right', color: C.rose });
        const lvl = 1 - g / 120;
        [['BUN', '#F59E0B'], ['Kreatinin', '#F87171'], ['Kalium', '#A78BFA'], ['Fosfat', '#38BDF8']].forEach((b, i) => { const h = 40 + 150 * lvl * (i < 2 ? 1 : 0.7); rr(100 + i * 160, 470 - h, 90, h, 8); ctx.fillStyle = rgba(b[1], 0.7); ctx.fill(); text(b[0], 145 + i * 160, 495, { size: 14, align: 'center', weight: 700 }); });
        text('ikut naik saat GFR turun', 400, 260, { size: 14, color: C.sub, align: 'center', alpha: seg(p, 0.35, 0.5) });
        alpha(seg(p, 0.66, 0.8), () => { panel(820, 150, 400, 340, { fill: C.panel }); text('Urin', 840, 184, { size: 17, weight: 700, color: C.rose }); [['Proteinuria normal', '≤ 150 mg/hari'], ['Glomerulus / nefrotik', '> 3 g/hari'], ['Silinder eritrosit', 'sumber glomerulus'], ['Hematuria > 40 th', 'perlu evaluasi'], ['CKD', 'isostenuria']].forEach((r, i) => { text(r[0], 840, 228 + i * 50, { size: 14, weight: 700 }); text(r[1], 840, 250 + i * 50, { size: 14, color: C.sub }); }); });
      }
    },
    {
      title: 'Pencitraan dan biopsi', dur: 9,
      caps: [
        'USG ginjal: pilihan pertama evaluasi awal. CT: evaluasi menyeluruh traktus genitourinarius dan retroperitoneum.',
        'IVP memakai kontras IV dan tidak disarankan bila BUN > 70 mg/dL. MRI bukan lini pertama. Sintigrafi menilai fungsi ginjal kualitatif dan kuantitatif.',
        'Biopsi dengan jarum dipandu USG untuk histopatologi.'
      ],
      ask: 'Pemeriksaan pencitraan pilihan pertama untuk ginjal adalah?',
      draw(G, p) {
        const M = [['USG', 'Pilihan pertama'], ['CT', 'Menyeluruh: traktus GU, retroperitoneum'], ['IVP', 'Kontras IV; hindari bila BUN > 70 mg/dL'], ['MRI', 'Bukan lini pertama; detail jaringan'], ['Sintigrafi', 'Fungsi kualitatif + kuantitatif'], ['Biopsi', 'Jarum dipandu USG; histopatologi']];
        M.forEach((m, i) => { const a = seg(p, i * 0.1, i * 0.1 + 0.15); const X = 70 + (i % 3) * 385, Y = 150 + Math.floor(i / 3) * 175; alpha(a, () => { panel(X, Y, 365, 155, { fill: i === 0 ? '#2A1A24' : C.panel, stroke: i === 0 ? C.maroon2 : C.border }); text(m[0], X + 22, Y + 50, { size: 26, weight: 800, color: C.rose }); wrap(m[1], X + 22, Y + 70, 320, { size: 16, lh: 22 }); }); });
      }
    }
  ],
  quiz: [
    { q: 'Unit fungsional ginjal adalah…', o: ['Kapsul', 'Nefron', 'Pelvis', 'Ureter', 'Piramida'], a: 1, ex: ['Kapsul cuma pelindung mekanis ginjal, bukan unit fungsional.', 'Nefron unit fungsional ginjal: glomerulus, kapsula Bowman, tubulus, lengkung Henle, duktus kolektivus.', 'Pelvis renalis menampung urin dari duktus kolektivus, bukan unit fungsional.', 'Ureter saluran keluar urin, di luar nefron.', 'Piramida itu jalur urin di medula, bukan unit fungsional.'] },
    { q: 'Tubulus proksimal menyerap kembali sekitar … air.', o: ['5%', '20%', '±70%', '100%', 'Tidak menyerap air'], a: 2, ex: ['5% terlalu kecil; tubulus proksimal menyerap kembali ±70% air.', '20% terlalu kecil; angka di materi ±70%.', 'Tubulus proksimal menyerap kembali ±70% air, Na⁺, glukosa, dan asam amino.', 'Tidak 100%; segmen lain (Henle, tubulus distal) masih ikut mengatur air dan ion.', 'Tubulus proksimal justru menyerap sebagian besar air (±70%).'] },
    { q: 'Segmen nefron yang menyekresi K⁺ dan mengatur pH adalah…', o: ['Glomerulus', 'Tubulus proksimal', 'Lengkung Henle turun', 'Tubulus distal', 'Kapsula Bowman'], a: 3, ex: ['Glomerulus tempat filtrasi, bukan sekresi K⁺.', 'Tubulus proksimal tugasnya reabsorpsi besar-besaran (±70% air, Na⁺, glukosa, asam amino).', 'Lengkung Henle turun menyerap air, bukan menyekresi K⁺.', 'Tubulus distal mengatur pH, Na⁺, Ca²⁺, dan menyekresi K⁺.', 'Kapsula Bowman menampung filtrat dari glomerulus.'] },
    { q: 'GFR normal adalah…', o: ['10–15', '30–60', '90–120 mL/mnt/1,73 m²', '200–300', '>500'], a: 2, ex: ['GFR 10–15 sudah gagal ginjal berat (<15 = ESRD).', 'GFR 30–60 masuk gagal ginjal sedang (10–60).', 'GFR normal 90–120 mL/mnt/1,73 m².', '200–300 di atas kisaran normal materi (90–120).', '>500 jauh di atas kisaran normal materi (90–120).'] },
    { q: 'Proteinuria yang menandakan patologi glomerulus/nefrotik adalah…', o: ['≤ 150 mg/hari', '> 3 g/hari', '10 mg/hari', '500 mg/minggu', 'Tidak ada protein'], a: 1, ex: ['≤150 mg/hari itu proteinuria normal.', 'Proteinuria >3 g/hari menandakan patologi glomerulus/nefrotik.', '10 mg/hari masih di bawah batas normal (≤150 mg/hari).', '500 mg/minggu bukan satuan atau batas di materi; patokannya per hari (>3 g/hari).', 'Normal pun boleh ada sedikit protein di urin (≤150 mg/hari).'] },
    { q: 'IVP tidak disarankan bila…', o: ['BUN > 70 mg/dL', 'Pasien muda', 'GFR normal', 'Pasien berpuasa', 'Ada batu kecil'], a: 0, ex: ['IVP pakai kontras IV, tidak disarankan bila BUN >70 mg/dL karena ginjal sudah gagal.', 'Usia muda tidak disebut sebagai kontraindikasi IVP; patokannya BUN >70 mg/dL.', 'GFR normal justru tidak masalah; yang dihindari IVP pada BUN >70 mg/dL.', 'Puasa bukan alasan menolak IVP di materi; patokannya BUN >70 mg/dL.', 'Batu kecil tidak disebut sebagai kontraindikasi IVP; batasnya BUN >70 mg/dL.'] }
  ]
});
