const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, cellBlob } = G;

function virion(x, y, r, t, o) {
  o = o || {};
  ctx.save(); ctx.translate(x, y);
  // spikes gp120
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2 + (t || 0) * 0.2; const x1 = Math.cos(a) * r, y1 = Math.sin(a) * r; line(x1, y1, Math.cos(a) * (r + r * 0.28), Math.sin(a) * (r + r * 0.28), '#FDA4AF', Math.max(1.5, r * 0.06)); circle(Math.cos(a) * (r + r * 0.32), Math.sin(a) * (r + r * 0.32), r * 0.09, '#F43F5E'); }
  circle(0, 0, r, '#7F1D1D', '#FDA4AF', 2);
  // capsid cone
  ctx.beginPath(); ctx.moveTo(-r * 0.25, -r * 0.55); ctx.lineTo(r * 0.25, -r * 0.55); ctx.lineTo(r * 0.45, r * 0.5); ctx.lineTo(-r * 0.45, r * 0.5); ctx.closePath(); ctx.fillStyle = o.immature ? '#475569' : '#F59E0B'; ctx.fill();
  // RNA
  ctx.strokeStyle = '#FDE047'; ctx.lineWidth = Math.max(1, r * 0.05);
  for (let k = 0; k < 2; k++) { ctx.beginPath(); for (let j = 0; j <= 20; j++) { const yy = -r * 0.4 + j / 20 * r * 0.8; const xx = (k ? 1 : -1) * r * 0.1 + Math.sin(j * 1.3) * r * 0.06; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke(); }
  ctx.restore();
}

function cd4cell(x, y, r, health) {
  cellBlob(x, y, r, mix('#334155', '#1E3A8A', health), mix('#64748B', '#60A5FA', health), { nr: 0.35 });
  // receptors on surface top
  for (let i = -3; i <= 3; i++) { const a = -Math.PI / 2 + i * 0.22; const bx = x + Math.cos(a) * r, by = y + Math.sin(a) * r; line(bx, by, bx + Math.cos(a) * 14, by + Math.sin(a) * 14, i % 2 ? '#22D3EE' : '#A78BFA', 3); }
}

const STEPS = [
  ['Pelekatan', 'gp120 menempel ke CD4 dan koreseptor (CCR5/CXCR4)', 'Inhibitor masuk'],
  ['Fusi', 'Selubung virus menyatu dengan membran sel', 'Inhibitor fusi'],
  ['Reverse transcription', 'RNA virus → DNA oleh reverse transcriptase', 'NRTI dan NNRTI'],
  ['Integrasi', 'DNA virus masuk ke DNA inang (integrase)', 'INSTI (dolutegravir)'],
  ['Perakitan', 'Protein virus dibuat dan dirakit di sel', '—'],
  ['Pelepasan & pematangan', 'Virus keluar; protease memotong protein', 'Protease inhibitor (PI)']
];

function lifecycle(p, t, blocked) {
  // cell
  const cx = 470, cy = 360, R = 150;
  cellBlob(cx, cy, R, '#1E293B', '#60A5FA', { nr: 0.2 });
  ellipse(cx, cy + 20, 70, 50, 0, '#312E81'); text('inti (DNA sel)', cx, cy + 90, { size: 12, color: '#A5B4FC', align: 'center' });
  // host DNA lines
  ctx.strokeStyle = '#A5B4FC'; ctx.lineWidth = 2; ctx.beginPath(); for (let i = 0; i <= 40; i++) { const xx = cx - 50 + i * 2.5; const yy = cy + 20 + Math.sin(i * 0.8) * 8; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
  const st = Math.min(5, Math.floor(p * 6 * 0.999)); const lp = (p * 6) % 1;
  const stop = blocked != null && blocked <= st ? blocked : null;
  const s = stop != null ? stop : st; const q = stop != null ? 0.55 : lp;
  // virus path positions
  if (s === 0) { virion(lerp(cx - 330, cx - 170, q), lerp(cy - 160, cy - 80, q), 30, t); }
  if (s === 1) { virion(cx - 160 + q * 20, cy - 70 + q * 10, 30 * (1 - q * 0.6), t); }
  if (s >= 2 && s <= 3) {
    const rx = s === 2 ? lerp(cx - 120, cx - 60, q) : lerp(cx - 60, cx - 20, q), ry = s === 2 ? lerp(cy - 60, cy - 20, q) : lerp(cy - 20, cy + 20, q);
    ctx.strokeStyle = s === 2 && q < 0.5 ? '#FDE047' : '#F472B6'; ctx.lineWidth = 3; ctx.beginPath(); for (let j = 0; j <= 16; j++) { const xx = rx - 30 + j * 4; const yy = ry + Math.sin(j * 1.2 + t * 3) * 5; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.stroke();
    text(s === 2 ? (q < 0.5 ? 'RNA' : 'DNA virus') : 'DNA virus menyisip', rx, ry - 18, { size: 12, align: 'center', color: '#F9A8D4' });
  }
  if (s >= 4) { ctx.strokeStyle = '#F472B6'; ctx.lineWidth = 3; line(cx - 10, cy + 20, cx + 20, cy + 20, '#F472B6', 4); }
  if (s === 4) { for (let i = 0; i < 6; i++) { const a = i + t; circle(cx + 70 + Math.cos(a) * 30 * q, cy - 60 + Math.sin(a) * 20 * q, 6, '#F59E0B'); } text('protein virus', cx + 70, cy - 100, { size: 12, align: 'center', color: '#FCD34D' }); }
  if (s === 5) { const n = stop != null ? 1 : 3; for (let i = 0; i < n; i++) virion(cx + 120 + q * 110 + i * 40, cy - 130 - q * 40 + i * 30, 18, t, { immature: stop != null || q < 0.5 }); text(stop != null ? 'virus keluar tapi tidak matang' : 'virus baru matang', cx + 230, cy - 210, { size: 13, color: stop != null ? C.ok : C.warn, align: 'center' }); }
  if (stop != null) { panel(cx - 120, 470, 240, 34, { fill: '#052E1A', stroke: C.ok }); text('Siklus berhenti di tahap ' + (stop + 1), cx, 492, { size: 14, weight: 700, color: C.ok, align: 'center' }); }
  return s;
}

defineModule({
  code: 'SK11-A', sk: 11, skName: 'Imunodefisiensi (HIV)',
  title: 'HIV: virus, siklus hidup, dan titik kerja ARV',
  scenes: [
    {
      title: 'HIV dan AIDS: beda apa?', dur: 13,
      caps: [
        'HIV (human immunodeficiency virus) menyerang sel T helper CD4+, yaitu sel "komandan" sistem imun.',
        'HIV termasuk famili Retroviridae, genus Lentivirus. Ada HIV-1 (dominan di dunia) dan HIV-2. Genomnya 2 salinan RNA, ditambah enzim reverse transcriptase dan integrase.',
        'AIDS adalah stadium lanjut: CD4+ < 200 sel/µL atau muncul infeksi oportunistik dan kanker khas. Tanpa terapi HIV berkembang menjadi AIDS; dengan ARV teratur pasien bisa hidup lama dan sehat.'
      ],
      ask: 'Apa kriteria AIDS menurut CD4+?',
      draw(G, p) {
        const t = performance.now() / 1000;
        virion(300, 330, 110, t);
        const L = [['gp120', 360, 190, 420, 170], ['2 salinan RNA', 300, 320, 120, 230], ['kapsid', 330, 370, 120, 430], ['reverse transcriptase, integrase', 300, 350, 470, 470]];
        L.forEach((l, i) => alpha(seg(p, 0.3 + i * 0.05, 0.4 + i * 0.05), () => { line(l[1], l[2], l[3], l[4], C.sub, 1); text(l[0], l[3], l[4] + (l[4] > l[2] ? 14 : -6), { size: 13, color: C.sub, align: l[3] < 300 ? 'right' : 'left' }); }));
        alpha(seg(p, 0, 0.1), () => { panel(640, 150, 580, 110, { fill: C.panel }); text('HIV', 664, 186, { size: 22, weight: 800, color: C.rose }); wrap('Virus yang menyerang sel T helper CD4+. Retroviridae, Lentivirus; HIV-1 dan HIV-2.', 664, 200, 530, { size: 16, lh: 21 }); });
        alpha(seg(p, 0.62, 0.72), () => { panel(640, 280, 580, 130, { fill: '#2A1A24', stroke: C.maroon2 }); text('AIDS', 664, 316, { size: 22, weight: 800, color: C.rose }); wrap('Stadium lanjut: CD4+ < 200 sel/µL, atau infeksi oportunistik dan kanker khas.', 664, 330, 530, { size: 16, lh: 21 }); });
        alpha(seg(p, 0.8, 0.9), () => { text('Tanpa terapi → AIDS.  ARV teratur → hidup lama dan sehat.', 930, 450, { size: 16, weight: 700, color: C.ok, align: 'center' }); });
      }
    },
    {
      title: 'Siklus hidup HIV di sel CD4', dur: 20,
      caps: [
        '1. Pelekatan: gp120 menempel ke reseptor CD4 dan koreseptor (CCR5 atau CXCR4).',
        '2. Fusi: selubung virus menyatu dengan membran sel, isi virus masuk.',
        '3. Reverse transcription: RNA virus disalin menjadi DNA oleh enzim reverse transcriptase.',
        '4. Integrasi: DNA virus disisipkan ke DNA sel oleh enzim integrase. Sel kini membawa "resep" virus.',
        '5. Perakitan: sel dipaksa membuat protein virus dan merakitnya.',
        '6. Pelepasan dan pematangan: virus baru keluar, lalu enzim protease memotong protein agar virus matang dan bisa menular.'
      ],
      ask: 'Enzim apa yang mengubah RNA HIV menjadi DNA?',
      draw(G, p) {
        const t = performance.now() / 1000;
        const s = lifecycle(p, t, null);
        STEPS.forEach((st, i) => { const on = i === s; panel(800, 140 + i * 60, 420, 52, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border }); circle(826, 166 + i * 60, 14, on ? C.maroon2 : '#334155'); text(String(i + 1), 826, 171 + i * 60, { size: 13, weight: 700, align: 'center' }); text(st[0], 850, 162 + i * 60, { size: 15, weight: 700, color: on ? C.rose : C.sub }); text(st[1], 850, 182 + i * 60, { size: 12, color: on ? C.text : C.dim }); });
      }
    },
    {
      title: 'Coba sendiri: pasang obat ARV', dur: 6, interactive: true,
      caps: 'Pilih golongan ARV. Lihat di tahap mana siklus berhenti. Perhatikan: tahap perakitan tidak punya obat, dan ARV tidak membunuh virus yang "tidur" (dorman) di DNA sel, jadi pasien minum seumur hidup dan teratur.',
      init(S) { S.b = null; S.t0 = performance.now(); },
      draw(G, p, t, S) {
        const tt = performance.now() / 1000;
        const opts = [[null, 'Tanpa obat'], [0, 'Inhibitor masuk'], [1, 'Inhibitor fusi'], [2, 'NRTI / NNRTI'], [3, 'INSTI (dolutegravir)'], [5, 'Protease inhibitor (PI)']];
        opts.forEach((o, i) => { if (ui.button('b' + i, 800, 140 + i * 50, 420, 42, o[1], { active: S.b === o[0], size: 14 })) { S.b = o[0]; S.t0 = performance.now(); } });
        const lp = ((performance.now() - S.t0) / 9000) % 1;
        const s = lifecycle(lp, tt, S.b);
        text('Tahap: ' + STEPS[s][0], 470, 160, { size: 16, weight: 700, align: 'center', color: C.rose });
        panel(800, 446, 420, 58, { fill: '#2A1A24', stroke: C.maroon2 });
        wrap(S.b == null ? 'Tanpa obat: virus baru terus dibuat, CD4 terus rusak.' : 'Obat menghentikan tahap ' + (S.b + 1) + ' (' + STEPS[S.b][0] + ').', 818, 458, 390, { size: 14, lh: 19 });
      }
    },
    {
      title: 'Apa akibatnya bagi sel CD4?', dur: 12,
      caps: [
        'Sel CD4 yang terinfeksi mati lewat pyroptosis, yaitu kematian sel yang disertai peradangan.',
        'Peradangan itu menarik sel imun lain mendekat, lalu ikut terinfeksi. Lingkaran berulang.',
        'Akibatnya CD4+ turun bertahap, terjadi imunodefisiensi progresif, dan infeksi oportunistik (infeksi yang biasanya tidak berbahaya bagi orang sehat) mulai muncul.'
      ],
      ask: 'Apa nama kematian sel CD4 terinfeksi yang disertai peradangan?',
      draw(G, p) {
        const t = performance.now() / 1000;
        const n = 12; const dead = Math.floor(seg(p, 0.05, 0.85) * 10);
        for (let i = 0; i < n; i++) { const x = 140 + (i % 6) * 110, y = 240 + Math.floor(i / 6) * 150; const isDead = i < dead; if (isDead) { for (let k = 0; k < 6; k++) circle(x + Math.cos(k + i) * 30, y + Math.sin(k * 2 + i) * 30, 6, rgba('#64748B', 0.6)); circle(x, y, 44, null, rgba('#F97316', 0.5 + 0.3 * Math.sin(t * 4 + i)), 3); } else cd4cell(x, y, 36, 1); }
        if (p > 0.35) for (let i = 0; i < 3; i++) { const q = (t * 0.4 + i / 3) % 1; arrow(60, 160 + i * 120, lerp(60, 180, q), 200 + i * 100, { color: rgba('#F97316', 0.7), lw: 2 }); }
        text('pyroptosis: sel mati + radang', 400, 470, { size: 15, color: '#FB923C', align: 'center' });
        // CD4 bar
        panel(860, 150, 360, 350, { fill: C.panel });
        text('Jumlah CD4+', 1040, 186, { size: 16, weight: 700, align: 'center', color: C.rose });
        const v = 1 - dead / 12; const bh = 240 * v; rr(980, 450 - bh, 120, bh, 8); ctx.fillStyle = mix('#DC2626', '#60A5FA', v); ctx.fill();
        text(Math.round(1000 * v) + ' sel/mm³', 1040, 480, { size: 15, align: 'center' });
        if (v < 0.25) text('infeksi oportunistik', 1040, 230, { size: 14, weight: 700, color: C.bad, align: 'center' });
      }
    },
    {
      title: 'Perjalanan infeksi: CD4 vs viral load', dur: 18,
      caps: [
        'Infeksi akut: demam, ruam, sakit tenggorok, limfadenopati. Viral load (jumlah RNA virus di darah) sangat tinggi, CD4 turun tajam.',
        'Latensi klinis: bertahun-tahun tanpa gejala berat. Viral load agak turun, tapi CD4+ terus turun perlahan.',
        'AIDS: CD4+ < 200, viral load naik lagi, muncul infeksi oportunistik dan keganasan.',
        'Dengan ARV teratur: viral load tidak terdeteksi, CD4+ pulih, dan risiko penularan sangat turun.'
      ],
      ask: 'Apa yang terjadi pada viral load dan CD4+ bila pasien minum ARV teratur?',
      draw(G, p) {
        const X0 = 110, X1 = 1180, Y0 = 470, Y1 = 160;
        line(X0, Y0, X1, Y0, C.border, 2); line(X0, Y0, X0, Y1, C.border, 2);
        text('waktu', X1, Y0 + 24, { size: 13, color: C.sub, align: 'right' });
        const arv = p > 0.75;
        const cd4 = x => { if (x < 0.1) return 1 - x * 4; if (x < 0.15) return 0.6 + (x - 0.1) * 4; if (arv && x > 0.45) return Math.min(0.75, 0.6 - (0.45 - 0.15) * 0.9 * 0 + (x - 0.45) * 1.2 - 0.08); return Math.max(0.05, 0.8 - (x - 0.15) * 1.0); };
        const vl = x => { if (x < 0.08) return x / 0.08 * 0.95; if (x < 0.18) return 0.95 - (x - 0.08) * 5; if (arv && x > 0.45) return Math.max(0.02, 0.5 - (x - 0.45) * 6); if (x > 0.7) return 0.45 + (x - 0.7) * 1.6; return 0.45; };
        const prog = arv ? 1 : seg(p, 0.02, 0.72);
        const plot = (f, col) => { ctx.beginPath(); for (let i = 0; i <= 200 * prog; i++) { const x = i / 200; const px = X0 + x * (X1 - X0), py = Y0 - f(x) * (Y0 - Y1); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke(); };
        // AIDS line
        const y200 = Y0 - 0.2 * (Y0 - Y1); line(X0, y200, X1, y200, rgba('#DC2626', 0.6), 1.5, [6, 6]); text('CD4 200', X0 + 6, y200 - 6, { size: 12, color: C.bad });
        plot(cd4, '#60A5FA'); plot(vl, '#F43F5E');
        text('CD4+', 1000, 150, { size: 14, weight: 700, color: '#60A5FA' }); text('viral load', 1080, 150, { size: 14, weight: 700, color: '#F43F5E' });
        const ph = [['Akut', 0, 0.15], ['Latensi klinis', 0.15, 0.7], ['AIDS', 0.7, 1]];
        if (!arv) ph.forEach((h, i) => { const on = p > [0, 0.25, 0.5][i]; alpha(on ? 1 : 0.3, () => { text(h[0], X0 + (h[1] + h[2]) / 2 * (X1 - X0), 500, { size: 15, weight: 700, align: 'center', color: i === 2 ? C.bad : C.rose }); }); });
        if (arv) { const xa = X0 + 0.45 * (X1 - X0); line(xa, Y1, xa, Y0, C.ok, 2, [4, 4]); pill('mulai ARV', xa, Y1 - 6, { size: 12, fill: '#052E1A', stroke: C.ok }); text('viral load tidak terdeteksi, CD4 pulih', xa + 280, 500, { size: 15, weight: 700, color: C.ok, align: 'center' }); }
      }
    },
    {
      title: 'Faktor risiko dan cara penularan', dur: 13,
      caps: [
        'Faktor risiko: seks anal/vaginal tanpa pengaman, IMS lain (sifilis, herpes, klamidia, gonore), alkohol dan narkoba, jarum suntik bersama, suntikan/transfusi/transplantasi tidak aman, alat tidak steril, dan tusukan jarum pada petugas kesehatan.',
        'Penularan terbanyak: jarum bersama, seks tanpa pengaman, dan ibu ke anak. Lewat air liur, transfusi, dan layanan kesehatan sangat jarang.',
        'Risiko tertular setelah tusukan jarum dengan darah HIV positif rata-rata ±0,3% per paparan. Air liur yang bercampur darah meningkatkan risiko.'
      ],
      ask: 'Berapa risiko penularan HIV setelah tusukan jarum berdarah HIV positif?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const R = ['Seks tanpa pengaman', 'IMS lain', 'Alkohol, narkoba', 'Jarum suntik bersama', 'Suntikan/transfusi tidak aman', 'Alat tidak steril', 'Tusukan jarum (petugas)'];
        R.forEach((r, i) => alpha(seg(p, i * 0.04, i * 0.04 + 0.08), () => { panel(70, 140 + i * 52, 380, 44, { fill: C.panel, stroke: k === 0 ? C.maroon2 : C.border }); text(r, 90, 168 + i * 52, { size: 15 }); }));
        alpha(seg(p, 0.33, 0.43), () => { panel(480, 140, 340, 360, { fill: k === 1 ? '#2A1A24' : C.panel, stroke: k === 1 ? C.maroon2 : C.border }); text('Terbanyak', 500, 176, { size: 17, weight: 700, color: C.rose }); ['Jarum bersama', 'Seks tanpa pengaman', 'Ibu ke anak'].forEach((l, i) => { circle(510, 214 + i * 40, 6, C.bad); text(l, 526, 220 + i * 40, { size: 16 }); }); text('Sangat jarang', 500, 362, { size: 17, weight: 700, color: C.sub }); ['Air liur', 'Transfusi', 'Layanan kesehatan'].forEach((l, i) => { circle(510, 398 + i * 34, 6, C.ok); text(l, 526, 404 + i * 34, { size: 15, color: C.sub }); }); });
        alpha(seg(p, 0.66, 0.76), () => { panel(850, 140, 370, 360, { fill: '#2A1A24', stroke: C.maroon2 }); text('Tusukan jarum', 1035, 180, { size: 17, weight: 700, color: C.rose, align: 'center' }); for (let i = 0; i < 1000; i += 1) { const x = 880 + (i % 40) * 7.8, y = 210 + Math.floor(i / 40) * 9; ctx.fillStyle = i < 3 ? C.bad : rgba('#64748B', 0.5); ctx.fillRect(x, y, 5, 5); } text('±0,3% = 3 dari 1000 paparan', 1035, 460, { size: 16, weight: 700, align: 'center' }); text('darah di air liur → risiko naik', 1035, 486, { size: 13, color: C.sub, align: 'center' }); });
      }
    }
  ],
  quiz: [
    { q: 'Sel yang diserang HIV adalah…', o: ['Sel B', 'Sel T helper CD4+', 'Eritrosit', 'Trombosit', 'Neutrofil'], a: 1, ex: ['Sel B bukan target HIV; yang diserang adalah sel T helper CD4+.', 'HIV menyerang sel T helper CD4+, jadi CD4+ turun bertahap dan imun makin lemah.', 'Eritrosit bukan target HIV; HIV menempel lewat gp120 ke CD4 di sel T helper.', 'Trombosit bukan target HIV; sasarannya sel T helper CD4+.', 'Neutrofil bukan target HIV; sasaran utamanya sel T helper CD4+.'] },
    { q: 'Kriteria AIDS menurut jumlah CD4+ adalah…', o: ['< 500 sel/µL', '< 200 sel/µL', '< 1000 sel/µL', '< 350 sel/µL', '< 50 sel/µL'], a: 1, ex: ['CD4+ ≥500 justru stadium 1 CDC 2014 (imun relatif terjaga), belum AIDS.', 'AIDS: CD4+ <200 sel/µL atau ada infeksi oportunistik dan kanker khas.', 'Batas 1000 tidak ada di materi; AIDS baru bila CD4+ <200.', 'Angka 350 tidak dipakai di materi; 200–499 masih stadium 2 CDC.', 'Di bawah 50 memang sudah AIDS, tapi batas kriterianya <200, bukan <50.'] },
    { q: 'Enzim yang mengubah RNA HIV menjadi DNA adalah…', o: ['Integrase', 'Protease', 'Reverse transcriptase', 'Helikase', 'Lipase'], a: 2, ex: ['Integrase bekerja di tahap 4: memasukkan DNA virus ke DNA inang, bukan mengubah RNA jadi DNA.', 'Protease bekerja di tahap 6: memotong protein saat pelepasan dan pematangan virus.', 'Reverse transcriptase mengubah RNA virus jadi DNA di tahap 3; tahap ini dihambat NRTI dan NNRTI.', 'Helikase tidak ada di siklus hidup HIV materi; enzim yang disebut cuma reverse transcriptase, integrase, protease.', 'Lipase bukan enzim HIV; genom HIV membawa reverse transcriptase dan integrase.'] },
    { q: 'Dolutegravir bekerja menghambat tahap…', o: ['Pelekatan', 'Fusi', 'Reverse transcription', 'Integrasi', 'Pematangan'], a: 3, ex: ['Tahap pelekatan (gp120 ke CD4) dihambat inhibitor masuk, bukan dolutegravir.', 'Tahap fusi dihambat inhibitor fusi, bukan dolutegravir.', 'Reverse transcription dihambat NRTI dan NNRTI, bukan dolutegravir.', 'Dolutegravir termasuk INSTI: menghambat integrase, jadi DNA virus tidak bisa masuk ke DNA inang.', 'Pematangan (protease memotong protein) dihambat protease inhibitor (PI), bukan dolutegravir.'] },
    { q: 'Mengapa pasien HIV harus minum ARV seumur hidup?', o: ['ARV membunuh semua virus dalam seminggu', 'ARV mengendalikan virus tetapi tidak membunuh virus dorman', 'ARV hanya untuk gejala', 'Supaya CD4 turun', 'Agar virus resisten'], a: 1, ex: ['ARV tidak membunuh semua virus; virus dorman tetap ada, makanya ARV diminum seumur hidup.', 'ARV mengendalikan virus tapi tidak membunuh virus dorman, jadi harus diminum seumur hidup dan teratur.', 'ARV bukan sekadar obat gejala; ARV menekan virus sampai viral load tidak terdeteksi dan CD4+ pulih.', 'Tujuan ARV justru bikin CD4+ pulih, bukan turun.', 'Kebalikannya: ARV diminum teratur supaya virus terkendali; minum tidak teratur justru memicu resistensi.'] },
    { q: 'Pada fase latensi klinis tanpa terapi…', o: ['CD4 naik', 'CD4+ turun perlahan tanpa gejala berat', 'Viral load tidak terdeteksi', 'Pasien sembuh', 'Langsung AIDS'], a: 1, ex: ['Tanpa terapi CD4+ tidak naik; di fase latensi CD4+ turun perlahan.', 'Latensi klinis: tanpa gejala berat, tapi CD4+ terus turun perlahan.', 'Viral load tidak terdeteksi itu hasil ARV teratur, bukan fase latensi tanpa terapi.', 'Pasien tidak sembuh; tanpa terapi HIV berlanjut sampai AIDS.', 'Tidak langsung AIDS; ada fase latensi dulu dengan CD4+ turun perlahan sebelum CD4+ <200.'] },
    { q: 'Risiko penularan setelah tusukan jarum berdarah HIV positif rata-rata…', o: ['±30%', '±3%', '±0,3%', '±0,003%', '100%'], a: 2, ex: ['30% jauh terlalu tinggi; risiko rata-rata di materi ±0,3% per paparan.', '3% masih sepuluh kali lebih tinggi dari angka materi, yaitu ±0,3%.', 'Risiko rata-rata setelah tusukan jarum berdarah HIV positif ±0,3% per paparan; air liur bercampur darah menaikkan risiko.', '0,003% terlalu rendah; angka di materi ±0,3% per paparan.', 'Tidak 100%; risikonya kecil (±0,3%), tapi tetap wajib lapor, nilai, dan pertimbangkan PEP.'] }
  ]
});
