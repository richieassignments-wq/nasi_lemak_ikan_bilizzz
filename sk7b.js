const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rbc, rgba, mix, rr } = G;

const N = {
  XII: { x: 130, y: 170, l: 'XII', s: 'Hageman', path: 'in' },
  XI: { x: 130, y: 240, l: 'XI', s: 'PTA', path: 'in' },
  IX: { x: 130, y: 310, l: 'IX', s: 'Christmas', path: 'in' },
  VIII: { x: 270, y: 310, l: 'VIII', s: 'kofaktor IXa', path: 'in' },
  TF: { x: 560, y: 170, l: 'III (TF)', s: 'tissue factor', path: 'ex' },
  VII: { x: 560, y: 240, l: 'VII', s: 'prokonvertin', path: 'ex' },
  X: { x: 160, y: 430, l: 'X → Xa', s: '+ V, Ca²⁺', path: 'co' },
  II: { x: 350, y: 430, l: 'II → trombin', s: 'protrombin', path: 'co' },
  I: { x: 540, y: 430, l: 'I → fibrin', s: 'fibrinogen', path: 'co' },
  XIII: { x: 700, y: 430, l: 'XIII', s: 'penstabil', path: 'co' }
};
const EDGES = [['XII', 'XI'], ['XI', 'IX'], ['IX', 'X'], ['VIII', 'IX'], ['TF', 'VII'], ['VII', 'X'], ['X', 'II'], ['II', 'I'], ['I', 'XIII']];
function status(off) {
  const o = k => off.has(k);
  const intr = !(o('XII') || o('XI') || o('IX') || o('VIII'));
  const extr = !(o('VII') || o('TF'));
  const common = !(o('X') || o('II') || o('I') || o('V'));
  const live = {};
  live.XII = !o('XII'); live.XI = live.XII && !o('XI'); live.IX = live.XI && !o('IX'); live.VIII = !o('VIII');
  live.TF = !o('TF'); live.VII = live.TF && !o('VII');
  const xin = (intr ? 1 : 0) + (extr ? 1 : 0);
  live.X = xin > 0 && !o('X') && !o('V'); live.II = live.X && !o('II'); live.I = live.II && !o('I'); live.XIII = live.I && !o('XIII');
  let fibrin = !common || xin === 0 ? 0 : xin === 2 ? 1 : 0.35;
  if (o('XIII') && fibrin) fibrin = Math.min(fibrin, 0.5);
  return { intr, extr, common, live, fibrin };
}
function drawCascade(p, off, opts) {
  opts = opts || {}; const st = status(off);
  // path boxes
  const box = (x, y, w, h, lab, col, a) => alpha(a, () => { ctx.save(); rr(x, y, w, h, 16); ctx.fillStyle = rgba(col, 0.08); ctx.fill(); ctx.setLineDash([5, 5]); ctx.strokeStyle = rgba(col, 0.6); ctx.stroke(); ctx.restore(); text(lab, x + 12, y + 20, { size: 13, weight: 700, color: col }); });
  box(60, 120, 300, 230, 'Jalur intrinsik  (dinilai aPTT)', C.rose, seg(p, 0, 0.1));
  box(470, 120, 220, 160, 'Jalur ekstrinsik  (dinilai PT/INR)', C.warn, seg(p, 0, 0.1));
  box(60, 380, 740, 100, 'Jalur bersama  (memengaruhi PT dan aPTT)', C.sub, seg(p, 0, 0.1));
  EDGES.forEach(([a, b], i) => {
    const A = N[a], B = N[b]; const ap = opts.anim ? seg(p, 0.1 + i * 0.07, 0.2 + i * 0.07) : 1;
    const ok = st.live[a] && (a === 'VIII' ? st.live.IX || true : true) && !(off.has(a));
    const ax = a === 'VIII' ? A.x - 55 : A.x, ay = a === 'VIII' ? A.y : A.y + 20;
    let bx = B.x, by = B.y - 20; if (a === 'VIII') { bx = B.x + 55; by = B.y; } if (a === 'I') { bx = B.x - 55; by = B.y; } if (a === 'X' || a === 'II') { bx = B.x - 55; by = B.y; }
    let sx = ax, sy = ay; if (a === 'X' || a === 'II' || a === 'I') { sx = A.x + 55; sy = A.y; }
    arrow(sx, sy, bx, by, { p: ap, color: ok ? C.maroon2 : rgba(C.dim, 0.5), lw: 2.5, dash: a === 'VIII' ? [4, 4] : null });
  });
  Object.entries(N).forEach(([k, n], i) => {
    const a = opts.anim ? seg(p, 0.05 + i * 0.06, 0.15 + i * 0.06) : 1;
    const dead = off.has(k) || (k === 'X' && off.has('V'));
    const live = st.live[k];
    alpha(a, () => {
      panel(n.x - 55, n.y - 20, 110, 40, { fill: dead ? '#3A1218' : live ? '#2A1A24' : '#1A2233', stroke: dead ? C.bad : live ? C.maroon2 : C.border, r: 10, shadow: false });
      text(n.l, n.x, n.y - 1, { size: 14, weight: 700, align: 'center', color: dead ? C.bad : live ? C.text : C.dim });
      text(n.s, n.x, n.y + 14, { size: 10, align: 'center', color: C.sub });
      if (dead) { line(n.x - 50, n.y - 16, n.x + 50, n.y + 16, C.bad, 2); }
    });
  });
  return st;
}
function fibrinNet(x, y, w, h, amt, plt) {
  panel(x, y, w, h, { fill: '#2B1218', stroke: '#5B2333', shadow: false });
  // wound gap
  ctx.fillStyle = '#0B1120'; rr(x + w / 2 - 40, y, 80, h, 6); ctx.fill();
  for (let i = 0; i < (plt == null ? 10 : plt); i++) circle(x + w / 2 - 28 + (i % 4) * 18, y + 30 + Math.floor(i / 4) * 30, 7, '#C4B5FD');
  ctx.save(); ctx.strokeStyle = rgba('#F5E6C8', 0.85); ctx.lineWidth = 1.6;
  const n = Math.round(26 * amt);
  for (let i = 0; i < n; i++) { const a = (i * 2.399) % 1, b = (i * 1.618) % 1; ctx.beginPath(); ctx.moveTo(x + w / 2 - 44 + a * 88, y + 6 + b * (h - 12)); ctx.lineTo(x + w / 2 - 44 + ((a + 0.37) % 1) * 88, y + 6 + ((b + 0.53) % 1) * (h - 12)); ctx.stroke(); }
  ctx.restore();
  for (let i = 0; i < 3; i++) rbc(x + 30 + i * 22, y + h / 2 + (i % 2) * 20, 9);
}

const OFFSETS = { off: new Set() };

defineModule({
  code: 'SK7-B', sk: 7, skName: 'Kelainan darah',
  title: 'Hemostasis: tiga tahap menghentikan perdarahan',
  scenes: [
    {
      title: 'Pembuluh robek: langkah pertama menyempit', dur: 9,
      caps: [
        'Hemostasis = semua proses yang menghentikan perdarahan. Ada tiga tahap: primer, sekunder, tersier.',
        'Begitu pembuluh robek (misalnya soket setelah cabut gigi), darah keluar dari celah.',
        'Respons paling cepat: pembuluh menyempit (vasokonstriksi) supaya aliran yang keluar berkurang.'
      ],
      ask: 'Sebutkan tiga tahap hemostasis secara berurutan.',
      draw(G, p) {
        const k = seg(p, 0.55, 0.85); const now = performance.now() / 1000;
        const top = 230 + 30 * k, bot = 430 - 30 * k;
        ctx.fillStyle = '#5B2333'; ctx.fillRect(80, top - 26, 1120, 26); ctx.fillRect(80, bot, 1120, 26);
        ctx.fillStyle = '#2B1218'; ctx.fillRect(80, top, 1120, bot - top);
        const gap = seg(p, 0.25, 0.4);
        ctx.fillStyle = '#0B1120'; ctx.fillRect(620 - 30 * gap, top - 30, 60 * gap, 32);
        for (let i = 0; i < 16; i++) { const x = 90 + ((i * 73 + now * 120) % 1100); rbc(x, top + 30 + (i * 37) % (bot - top - 60), 14); }
        if (gap > 0) for (let i = 0; i < 6; i++) { const ph = (now * 0.8 + i / 6) % 1; rbc(620 + Math.sin(i) * 14, top - 10 - ph * 110 * (1 - k * 0.7), 10, { alpha: (1 - ph) * gap }); }
        text('robekan', 540, top - 40, { size: 15, align: 'center', color: C.rose, alpha: gap });
        alpha(k, () => { arrow(640, 170, 640, top - 30, { color: C.warn }); arrow(640, 500, 640, bot + 30, { color: C.warn }); text('vasokonstriksi', 660, 190, { size: 16, weight: 700, color: C.warn }); });
        const steps = ['Primer: sumbat trombosit', 'Sekunder: koagulasi → fibrin', 'Tersier: fibrinolisis'];
        steps.forEach((s, i) => pill((i + 1) + '. ' + s, 90 + i * 300, 496, { fill: C.panel, stroke: C.border, size: 13, alpha: seg(p, 0, 0.2) }));
      }
    },
    {
      title: 'Hemostasis primer: sumbat trombosit', dur: 12,
      caps: [
        'Kolagen di dinding yang robek terbuka. Faktor von Willebrand (vWF) menempel ke kolagen dan menjadi "lem".',
        'Trombosit menempel ke vWF lewat reseptor GPIb (adhesi).',
        'Trombosit yang menempel teraktivasi: berubah bentuk berduri dan memanggil trombosit lain (agregasi lewat GPIIb/IIIa).',
        'Hasilnya sumbat trombosit: penutup sementara yang masih rapuh. Gangguan di tahap ini: trombositopenia, vWD, Glanzmann, Bernard-Soulier.'
      ],
      ask: 'Lewat reseptor apa trombosit menempel ke vWF?',
      draw(G, p) {
        ctx.fillStyle = '#5B2333'; ctx.fillRect(80, 420, 1120, 40);
        ctx.fillStyle = '#0B1120'; ctx.fillRect(560, 420, 160, 40);
        // collagen
        ctx.strokeStyle = '#E7C9A9'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(570 + i * 26, 460); ctx.quadraticCurveTo(580 + i * 26, 440, 570 + i * 26, 424); ctx.stroke(); }
        text('kolagen terbuka', 640, 490, { size: 13, align: 'center', color: C.sub });
        const v = seg(p, 0.05, 0.25);
        for (let i = 0; i < 6; i++) alpha(v, () => { line(575 + i * 26, 424, 580 + i * 26, 424 - 26 * v, '#FBBF24', 3); circle(580 + i * 26, 424 - 26 * v, 4, '#FBBF24'); });
        alpha(v, () => text('vWF', 760, 400, { size: 15, weight: 700, color: C.warn }));
        const adh = seg(p, 0.28, 0.48), act = seg(p, 0.5, 0.7), agg = seg(p, 0.72, 0.95);
        const spots = [];
        for (let i = 0; i < 6; i++) spots.push([580 + i * 26, 388]);
        for (let i = 0; i < 12; i++) spots.push([570 + (i % 6) * 28, 360 - Math.floor(i / 6) * 28]);
        spots.forEach((s, i) => {
          const a = i < 6 ? adh : agg; const sx = lerp(s[0] + (i % 2 ? 200 : -200), s[0], a), sy = lerp(s[1] - 160, s[1], a);
          if (a <= 0) return;
          const spiky = i < 6 ? act : agg;
          ctx.save(); ctx.translate(sx, sy); ctx.beginPath();
          for (let j = 0; j <= 16; j++) { const an = j / 16 * Math.PI * 2; const r = 11 * (1 + (j % 2 ? 0.45 * spiky : 0)); j ? ctx.lineTo(Math.cos(an) * r, Math.sin(an) * r) : ctx.moveTo(Math.cos(an) * r, Math.sin(an) * r); }
          ctx.closePath(); ctx.fillStyle = '#C4B5FD'; ctx.fill(); ctx.restore();
        });
        const lab = (s, x, y, a, c) => alpha(a, () => panel(x, y, 260, 64, { fill: C.panel }) || 0) || alpha(a, () => { wrap(s, x + 14, y + 12, 236, { size: 14, lh: 19, color: c || C.text }); });
        lab('1. Adhesi: trombosit menempel ke vWF lewat GPIb', 90, 150, adh);
        lab('2. Aktivasi: trombosit berubah bentuk berduri', 90, 230, act);
        lab('3. Agregasi: trombosit saling menempel (GPIIb/IIIa)', 920, 150, agg);
        alpha(agg, () => text('Sumbat trombosit (masih rapuh)', 640, 300, { size: 17, weight: 700, align: 'center', color: C.rose }));
        ui.tip(760, 380, 'vWF (faktor von Willebrand): protein "lem" yang menjembatani kolagen dan trombosit. Kekurangannya = von Willebrand disease (vWD).');
      }
    },
    {
      title: 'Hemostasis sekunder: kaskade koagulasi', dur: 18,
      caps: [
        'Sumbat trombosit perlu diperkuat jaring fibrin. Jaring ini dibuat lewat kaskade: faktor pembekuan saling mengaktifkan seperti domino.',
        'Jalur ekstrinsik dipicu tissue factor (TF, faktor III) dari jaringan rusak bersama faktor VII. Jalur ini cepat.',
        'Jalur intrinsik dipicu kontak: XII → XI → IX, dibantu VIII sebagai kofaktor.',
        'Kedua jalur bertemu di faktor X. Xa (bersama V dan kalsium) mengubah protrombin (II) menjadi trombin.',
        'Trombin mengubah fibrinogen (I) menjadi fibrin. Faktor XIII menyambung-silang fibrin sehingga bekuan stabil.'
      ],
      ask: 'Di faktor apa jalur ekstrinsik dan intrinsik bertemu?',
      draw(G, p) {
        drawCascade(p, new Set(), { anim: true });
        const a = seg(p, 0.7, 1);
        text('Bekuan di luka', 1015, 160, { size: 14, weight: 700, align: 'center', color: C.sub });
        fibrinNet(840, 180, 350, 280, a);
        ui.tip(560, 140, 'Tissue factor (faktor III): dilepas jaringan yang rusak, pemicu jalur ekstrinsik.');
        ui.tip(270, 285, 'Faktor VIII bukan enzim, tapi kofaktor yang mempercepat kerja IXa. Kekurangannya = hemofilia A.');
        ui.tip(700, 405, 'Faktor XIII menyambung-silang (cross-link) fibrin supaya jaring kuat dan tidak mudah lepas.');
      }
    },
    {
      title: 'Hemostasis tersier: fibrinolisis', dur: 10,
      caps: [
        'Setelah luka sembuh, bekuan harus dibersihkan supaya pembuluh tidak tersumbat.',
        'Plasminogen diaktifkan oleh t-PA dan urokinase menjadi plasmin.',
        'Plasmin memotong fibrin menjadi potongan kecil: FDP (fibrin degradation products). Asam traneksamat bekerja dengan menghambat proses ini, makanya dipakai untuk kontrol perdarahan.'
      ],
      ask: 'Enzim apa yang memecah fibrin, dan apa hasil pecahannya?',
      draw(G, p) {
        const cut = seg(p, 0.6, 0.95);
        panel(120, 160, 520, 330, { fill: '#2B1218', stroke: '#5B2333', shadow: false });
        ctx.save(); ctx.strokeStyle = '#F5E6C8'; ctx.lineWidth = 2.2;
        for (let i = 0; i < 24; i++) { const a = (i * 2.399) % 1, b = (i * 1.618) % 1; const x1 = 150 + a * 460, y1 = 190 + b * 270, x2 = 150 + ((a + 0.31) % 1) * 460, y2 = 190 + ((b + 0.47) % 1) * 270; const mx = (x1 + x2) / 2, my = (y1 + y2) / 2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(lerp(x2, mx, cut * 0.6), lerp(y2, my, cut * 0.6)); ctx.stroke(); }
        ctx.restore();
        alpha(cut, () => { for (let i = 0; i < 14; i++) line(700 + (i % 5) * 40, 300 + Math.floor(i / 5) * 40, 716 + (i % 5) * 40, 290 + Math.floor(i / 5) * 40, '#F5E6C8', 2); text('FDP', 790, 440, { size: 22, weight: 700, align: 'center', color: C.rose }); });
        const a1 = seg(p, 0.25, 0.45), a2 = seg(p, 0.4, 0.6);
        alpha(a1, () => { pill('Plasminogen', 760, 170, { fill: C.panel, stroke: C.border }); arrow(880, 184, 960, 184, { color: C.warn }); text('t-PA, urokinase', 920, 168, { size: 12, color: C.warn, align: 'center' }); });
        alpha(a2, () => { pill('Plasmin', 970, 170, { fill: C.maroon }); arrow(1000, 205, 640, 300, { color: C.maroon2, dash: [6, 5] }); });
        ui.tip(1010, 160, 'Plasmin: enzim pemotong fibrin. Asam traneksamat menghambat pembentukannya, sehingga bekuan bertahan lebih lama.');
      }
    },
    {
      title: 'Tiga belas faktor pembekuan', dur: 6,
      caps: 'Arahkan kursor ke tiap kartu untuk melihat perannya. Yang paling sering keluar di soal: faktor yang butuh vitamin K (II, VII, IX, X), VIII dan IX (hemofilia), serta XIII (penstabil fibrin).',
      ask: 'Faktor pembekuan mana saja yang butuh vitamin K?',
      draw(G, p) {
        const F = [['I', 'Fibrinogen', 'Bahan baku, diubah jadi fibrin'], ['II', 'Protrombin', 'Diubah jadi trombin; butuh vitamin K'], ['III', 'Tissue factor', 'Pemicu jalur ekstrinsik'], ['IV', 'Kalsium', 'Ion kofaktor banyak reaksi'], ['V', 'Proakselerin', 'Kofaktor protrombinase'], ['VI', 'Tidak dipakai', 'Identik dengan Va'], ['VII', 'Prokonvertin', 'Bersama TF mengaktifkan X; butuh vitamin K'], ['VIII', 'Antihemofilik', 'Kofaktor IXa; kurang = hemofilia A'], ['IX', 'Christmas', 'Mengaktifkan X; kurang = hemofilia B; butuh vitamin K'], ['X', 'Stuart-Prower', 'Titik temu dua jalur; Xa → trombin; butuh vitamin K'], ['XI', 'PTA', 'Mengaktifkan IX (jalur intrinsik)'], ['XII', 'Hageman', 'Pemicu jalur intrinsik saat kontak'], ['XIII', 'Penstabil fibrin', 'Menyambung silang fibrin']];
        const vk = ['II', 'VII', 'IX', 'X'];
        F.forEach((f, i) => {
          const x = 70 + (i % 5) * 230, y = 140 + Math.floor(i / 5) * 128; const a = seg(p, i * 0.05, i * 0.05 + 0.3);
          const hov = G.hit(x, y, 210, 110);
          alpha(a, () => {
            panel(x, y, 210, 110, { fill: hov ? '#2A1A24' : C.panel, stroke: hov ? C.maroon2 : vk.includes(f[0]) ? C.warn : C.border });
            text(f[0], x + 16, y + 40, { size: 28, weight: 800, color: C.rose });
            text(f[1], x + 16, y + 66, { size: 15, weight: 700 });
            if (hov) wrap(f[2], x + 16, y + 74, 180, { size: 12, lh: 15, color: C.sub }); else if (vk.includes(f[0])) text('vitamin K', x + 194, y + 30, { size: 11, color: C.warn, align: 'right', weight: 700 });
          });
        });
        alpha(seg(p, 0.6, 0.8), () => { panel(990, 396, 230, 110, { fill: C.panel2 }); text('Bingkai kuning =', 1006, 430, { size: 13, color: C.warn, weight: 700 }); wrap('faktor yang butuh vitamin K: II, VII, IX, X', 1006, 440, 200, { size: 13, lh: 17 }); });
      }
    },
    {
      title: 'Tes lab: mana menilai jalur mana?', dur: 11,
      caps: [
        'PT (prothrombin time) dan INR menilai jalur ekstrinsik + jalur bersama. Normal PT 11–13 detik, INR 1,0. Dipakai memantau warfarin.',
        'aPTT menilai jalur intrinsik + jalur bersama. Normal 15–35 detik. Memanjang pada hemofilia A dan B.',
        'Hitung trombosit (normal 150.000–450.000/mm³), bleeding time dan PFA-100 menilai hemostasis primer (trombosit).'
      ],
      ask: 'Tes apa yang menilai jalur intrinsik, dan berapa nilai normalnya?',
      draw(G, p) {
        drawCascade(1, new Set());
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const lp = (p * 3) % 1;
        const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 220);
        ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = rgba(C.rose, pulse);
        if (k === 0) { rr(462, 112, 236, 176, 18); ctx.stroke(); rr(52, 372, 756, 116, 18); ctx.stroke(); }
        if (k === 1) { rr(52, 112, 316, 246, 18); ctx.stroke(); rr(52, 372, 756, 116, 18); ctx.stroke(); }
        ctx.restore();
        const rows = [['PT / INR', 'Ekstrinsik + bersama', 'PT 11–13 dtk · INR 1,0'], ['aPTT', 'Intrinsik + bersama', '15–35 dtk'], ['Trombosit, bleeding time, PFA-100', 'Hemostasis primer', '150.000–450.000/mm³ · Ivy 1–6 mnt']];
        rows.forEach((r, i) => {
          const on = i === k;
          const pop = on ? seg(lp, 0, 0.22) : 1;
          const ox = on ? (1 - pop) * 18 : 0;
          alpha(on ? 1 : 0.48, () => {
            panel(840 + ox, 140 + i * 120, 380, 104, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border });
            if (on) circle(826 + ox, 192 + i * 120, 5 + 2 * pulse, C.rose);
            text(r[0], 860 + ox, 172 + i * 120, { size: 17, weight: 700, color: on ? C.rose : C.text });
            text(r[1], 860 + ox, 198 + i * 120, { size: 14, color: C.sub });
            text(r[2], 860 + ox, 224 + i * 120, { size: 14 });
          });
        });
      }
    },
    {
      title: 'Coba sendiri: matikan satu faktor', dur: 4, interactive: true,
      caps: 'Klik satu faktor (atau tombol kondisi) untuk "mematikannya". Lihat bagian kaskade yang ikut padam, seberapa jaring fibrin terbentuk, dan tes lab mana yang memanjang. Klik lagi untuk menyalakan.',
      init(S) { OFFSETS.off = new Set(); OFFSETS.plt = false; },
      draw(G, p) {
        const off = OFFSETS.off;
        const st = drawCascade(1, off);
        Object.entries(N).forEach(([k, n]) => { if (ui.button('f' + k, n.x - 55, n.y - 20, 110, 40, '', { fill: 'rgba(0,0,0,0)', stroke: 'rgba(0,0,0,0)' })) { off.has(k) ? off.delete(k) : off.add(k); } });
        if (ui.button('vk', 840, 130, 180, 40, 'Defisiensi vit K / penyakit hati', { size: 12, active: ['II', 'VII', 'IX', 'X'].every(k => off.has(k)) })) { const ks = ['II', 'VII', 'IX', 'X', 'V']; const on = ks.every(k => off.has(k)); ks.forEach(k => on ? off.delete(k) : off.add(k)); }
        if (ui.button('plt', 1030, 130, 190, 40, 'Trombosit rendah', { size: 12, active: OFFSETS.plt })) OFFSETS.plt = !OFFSETS.plt;
        if (ui.button('rst', 1130, 470, 90, 34, 'Reset', { size: 12 })) { off.clear(); OFFSETS.plt = false; }
        fibrinNet(840, 186, 380, 130, OFFSETS.plt ? st.fibrin * 0.7 : st.fibrin, OFFSETS.plt ? 2 : 10);
        const ptLong = !st.extr || !st.common || off.has('V');
        const apttLong = !st.intr || !st.common || off.has('V');
        const pltBad = OFFSETS.plt;
        const row = (lab, bad, y) => { panel(840, y, 380, 34, { fill: C.panel, r: 8, shadow: false }); text(lab, 856, y + 22, { size: 14, weight: 600 }); text(bad ? 'MEMANJANG' : 'normal', 1206, y + 22, { size: 13, weight: 700, align: 'right', color: bad ? C.bad : C.ok }); };
        row('PT / INR', ptLong, 326); row('aPTT', apttLong, 366); row('Bleeding time / hitung trombosit', pltBad, 406);
        let dx = '';
        if (off.size === 1 && off.has('VIII')) dx = 'Kekurangan faktor VIII = hemofilia A (X-linked resesif, ±79% kasus hemofilia).';
        else if (off.size === 1 && off.has('IX')) dx = 'Kekurangan faktor IX = hemofilia B.';
        else if (['II', 'VII', 'IX', 'X', 'V'].every(k => off.has(k))) dx = 'Penyakit hati / defisiensi vitamin K: faktor II, V, VII, IX, X turun → PT dan aPTT naik. Terapi: FFP, kriopresipitat, vitamin K.';
        else if (off.size === 1 && off.has('XIII')) dx = 'Tanpa XIII, fibrin terbentuk tapi tidak stabil (tidak tersambung silang).';
        else if (pltBad && off.size === 0) dx = 'Masalah di hemostasis primer: PT/aPTT bisa normal, tapi sumbat trombosit tidak efektif.';
        else if (off.size) dx = 'Perhatikan: jalur yang padam menentukan tes mana yang memanjang.';
        else dx = 'Semua faktor aktif: jaring fibrin terbentuk penuh.';
        wrap(dx, 840, 450, 280, { size: 13, lh: 17, color: C.rose });
      }
    },
    {
      title: 'Kelainan perdarahan herediter dan didapat', dur: 13,
      caps: [
        'von Willebrand disease (vWD): kelainan perdarahan herediter tersering (0,8–1%), autosomal dominan. Tipe 1 (±85%) parsial, tipe 2 kualitatif, tipe 3 total.',
        'Hemofilia: X-linked resesif. A = kurang faktor VIII (±79%), B = kurang faktor IX. Berat < 1%, sedang 1–5%, ringan 6–30% aktivitas faktor.',
        'Defek trombosit bawaan: Glanzmann (GPIIb/IIIa), Bernard-Soulier (GPIb-IX-V, trombosit raksasa). Dinding pembuluh: HHT, Ehlers-Danlos.',
        'Didapat: penyakit hati dan defisiensi vitamin K (faktor II, V, VII, IX, X turun), serta DIC (perdarahan dan trombosis sekaligus).'
      ],
      ask: 'Apa pola pewarisan hemofilia, dan apa kelainan perdarahan herediter tersering?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const cards = [['vWD', 'Herediter tersering, autosomal dominan. Tipe 1 parsial (±85%), tipe 2 kualitatif, tipe 3 total.'], ['Hemofilia A & B', 'X-linked resesif. A = faktor VIII (±79%), B = faktor IX. Berat <1%, sedang 1–5%, ringan 6–30%.'], ['Defek trombosit & pembuluh', 'Glanzmann (GPIIb/IIIa), Bernard-Soulier (GPIb-IX-V, trombosit raksasa), Wiskott-Aldrich; HHT, Ehlers-Danlos.'], ['Didapat', 'Penyakit hati, defisiensi vitamin K (II, V, VII, IX, X turun; PT/aPTT naik), DIC: perdarahan + trombosis.']];
        cards.forEach((c, i) => { const on = i <= k; alpha(on ? 1 : 0.25, () => { panel(70 + i * 290, 140, 270, 200, { fill: i === k ? '#2A1A24' : C.panel, stroke: i === k ? C.maroon2 : C.border }); text(c[0], 90 + i * 290, 176, { size: 16, weight: 700, color: C.rose }); wrap(c[1], 90 + i * 290, 192, 236, { size: 14, lh: 19 }); }); });
        if (k === 1) {
          // X-linked pedigree mini
          const y = 400; const t = seg((p * 4) % 1, 0, 0.6);
          alpha(t, () => {
            ctx.fillStyle = '#475569'; ctx.fillRect(330, y, 40, 40); circle(470, y + 20, 20, '#475569', C.rose, 3);
            text('ayah normal', 350, y + 64, { size: 12, align: 'center', color: C.sub }); text('ibu karier (XᴴX)', 470, y + 64, { size: 12, align: 'center', color: C.sub });
            line(370, y + 20, 450, y + 20, C.sub, 2); line(410, y + 20, 410, y + 80, C.sub, 2);
            text('anak laki-laki: 50% hemofilia', 640, y + 18, { size: 15, weight: 600, color: C.rose });
            text('anak perempuan: 50% karier', 640, y + 44, { size: 15, color: C.sub });
          });
        }
        if (k === 3) alpha(seg((p * 4) % 1, 0, 0.5), () => { text('DIC: bekuan kecil di mana-mana menghabiskan faktor dan trombosit → akhirnya berdarah', 640, 420, { size: 16, align: 'center', color: C.rose }); for (let i = 0; i < 12; i++) circle(250 + i * 70, 460, 8, '#5B2333', C.maroon2); });
      }
    },
    {
      title: 'Hubungannya ke praktik dokter gigi', dur: 14,
      caps: [
        'Pasien warfarin: cek INR maksimal 24 jam sebelum tindakan. INR < 3,5–4 masih boleh cabut sederhana tanpa menghentikan obat. INR lebih tinggi: tunda atau rujuk.',
        'Aspirin dan clopidogrel umumnya dilanjutkan; DOAC diatur waktu dosisnya bersama dokter. Jangan pernah menghentikan antikoagulan sendiri.',
        'Kontrol lokal: kasa tekan, jahit, oxidized cellulose atau fibrin glue, asam traneksamat topikal. Analgesik: parasetamol, hindari NSAID.',
        'Hemofilia: rencanakan bersama unit hemofilia. Infiltrasi bukal aman; blok mandibula dan infiltrasi lingual berisiko hematoma yang bisa menyumbat jalan napas.'
      ],
      ask: 'Berapa batas INR untuk cabut sederhana tanpa menghentikan warfarin, dan kapan INR harus dicek?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        // INR gauge
        const cx = 330, cy = 400, R = 170;
        ctx.lineWidth = 26;
        [[1, 3.5, C.ok], [3.5, 4, C.warn], [4, 6, C.bad]].forEach(b => { ctx.beginPath(); ctx.arc(cx, cy, R, Math.PI + (b[0] - 1) / 5 * Math.PI, Math.PI + (b[1] - 1) / 5 * Math.PI); ctx.strokeStyle = rgba(b[2], 0.6); ctx.stroke(); });
        const val = 1 + 4.2 * seg(p, 0, 0.25); const an = Math.PI + (val - 1) / 5 * Math.PI;
        line(cx, cy, cx + Math.cos(an) * (R - 30), cy + Math.sin(an) * (R - 30), C.text, 4); circle(cx, cy, 10, C.text);
        [1, 2, 3, 4, 5, 6].forEach(v => { const a = Math.PI + (v - 1) / 5 * Math.PI; text(String(v), cx + Math.cos(a) * (R + 30), cy + Math.sin(a) * (R + 30) + 5, { size: 14, align: 'center', color: C.sub }); });
        text('INR', cx, cy - 40, { size: 20, weight: 700, align: 'center' });
        text('< 3,5–4: cabut sederhana boleh', cx, cy + 50, { size: 14, align: 'center', color: C.ok });
        const lst = [['Cek INR ≤ 24 jam sebelum tindakan', 0], ['Aspirin, clopidogrel: umumnya lanjut; DOAC: atur dengan dokter', 1], ['Jangan hentikan antikoagulan sendiri', 1], ['Kasa tekan, jahit, oxidized cellulose, fibrin glue, asam traneksamat', 2], ['Parasetamol; hindari NSAID', 2], ['Hemofilia: infiltrasi bukal aman; blok mandibula/lingual berisiko hematoma jalan napas', 3]];
        lst.forEach((l, i) => { const on = l[1] <= k; alpha(on ? 1 : 0.2, () => { panel(640, 140 + i * 66, 580, 56, { fill: l[1] === k ? '#2A1A24' : C.panel, stroke: l[1] === k ? C.maroon2 : C.border }); wrap(l[0], 660, 152 + i * 66, 540, { size: 15, lh: 19 }); }); });
      }
    }
  ],
  quiz: [
    { q: 'Urutan tahap hemostasis yang benar adalah…', o: ['Fibrinolisis → sumbat trombosit → koagulasi', 'Sumbat trombosit (primer) → koagulasi/fibrin (sekunder) → fibrinolisis (tersier)', 'Koagulasi → vasodilatasi → fibrinolisis', 'Agregasi → fibrinolisis → adhesi', 'Koagulasi → sumbat trombosit → fibrinolisis'], a: 1, ex: ['Fibrinolisis justru tahap terakhir.', 'Primer = sumbat trombosit, sekunder = kaskade koagulasi membentuk fibrin, tersier = fibrinolisis.', 'Pembuluh menyempit (vasokonstriksi), bukan melebar.', 'Adhesi terjadi sebelum agregasi; fibrinolisis paling akhir.', 'Sumbat trombosit terbentuk sebelum jaring fibrin.'] },
    { q: 'Trombosit menempel ke vWF lewat reseptor…', o: ['GPIIb/IIIa', 'GPIb', 'CD4', 'ACE2', 'Reseptor insulin'], a: 1, ex: ['GPIIb/IIIa untuk agregasi antar trombosit (defek = Glanzmann).', 'Adhesi trombosit ke vWF lewat GPIb (defek kompleks GPIb-IX-V = Bernard-Soulier).', 'CD4 reseptor HIV di sel T.', 'ACE2 reseptor SARS-CoV-2.', 'Tidak terkait hemostasis.'] },
    { q: 'Jalur ekstrinsik dan intrinsik bertemu di faktor…', o: ['VII', 'XII', 'X', 'VIII', 'XIII'], a: 2, ex: ['VII ada di jalur ekstrinsik.', 'XII pemicu jalur intrinsik.', 'Faktor X adalah titik temu; Xa mengubah protrombin jadi trombin.', 'VIII kofaktor di jalur intrinsik.', 'XIII bekerja paling akhir, menstabilkan fibrin.'] },
    { q: 'Pasien dengan aPTT memanjang tetapi PT normal paling mungkin kekurangan faktor…', o: ['VII', 'VIII', 'II', 'X', 'Fibrinogen'], a: 1, ex: ['Kekurangan VII memanjangkan PT.', 'VIII di jalur intrinsik → aPTT memanjang, PT normal (hemofilia A).', 'II di jalur bersama → keduanya memanjang.', 'X di jalur bersama → keduanya memanjang.', 'Fibrinogen di jalur bersama → keduanya terpengaruh.'] },
    { q: 'Faktor pembekuan yang butuh vitamin K adalah…', o: ['I, V, VIII, XIII', 'II, VII, IX, X', 'III, IV, VI', 'XI, XII saja', 'Semua faktor'], a: 1, ex: ['Bukan faktor yang bergantung vitamin K.', 'II, VII, IX, X butuh vitamin K; turun pada defisiensi vitamin K dan penyakit hati.', 'III tissue factor, IV kalsium, VI tidak dipakai.', 'Tidak bergantung vitamin K.', 'Hanya sebagian faktor.'] },
    { q: 'Hemofilia B disebabkan kekurangan faktor…', o: ['VIII', 'IX', 'XI', 'vWF', 'XIII'], a: 1, ex: ['VIII = hemofilia A.', 'IX (Christmas factor) = hemofilia B.', 'Bukan hemofilia B.', 'vWF = von Willebrand disease.', 'XIII penstabil fibrin.'] },
    { q: 'Pasien warfarin dengan INR 2,8 (dicek pagi ini) butuh cabut sederhana. Sikap yang tepat?', o: ['Hentikan warfarin 5 hari dulu tanpa konsultasi', 'Cabut tanpa menghentikan warfarin, dengan kontrol perdarahan lokal', 'Tolak dan rujuk karena semua pasien warfarin tidak boleh dicabut', 'Beri NSAID dosis tinggi pasca cabut', 'Tunda sampai INR 4,5'], a: 1, ex: ['Jangan hentikan antikoagulan sendiri.', 'INR < 3,5–4 dan dicek ≤ 24 jam: cabut sederhana bisa tanpa hentikan obat, plus hemostasis lokal.', 'Tidak benar; INR menentukan.', 'NSAID dihindari.', 'INR lebih tinggi justru lebih berisiko.'] }
  ]
});
