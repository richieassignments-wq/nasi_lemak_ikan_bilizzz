const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, cellBlob, person } = G;

function liver(cx, cy, s, fill, stroke) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(-150, -40);
  ctx.bezierCurveTo(-120, -95, 40, -100, 150, -70);
  ctx.bezierCurveTo(178, -62, 172, -32, 140, -10);
  ctx.bezierCurveTo(90, 30, 10, 70, -60, 75);
  ctx.bezierCurveTo(-130, 80, -178, 20, -150, -40);
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  ctx.strokeStyle = stroke || 'rgba(255,255,255,0.25)'; ctx.lineWidth = 3 / s; ctx.stroke();
  ctx.restore();
}
function card(x, y, w, h, title, body, o) {
  o = o || {};
  panel(x, y, w, h, { fill: o.on ? '#2A1A24' : C.panel, stroke: o.on ? (o.col || C.maroon2) : C.border });
  text(title, x + 16, y + 26, { size: o.ts || 15, weight: 700, color: o.col || C.rose });
  if (body) wrap(body, x + 16, y + 36, w - 32, { size: o.bs || 13, lh: (o.bs || 13) + 4, color: o.bc || C.text });
}
function glass(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-30, -45); ctx.lineTo(30, -45); ctx.lineTo(22, 45); ctx.lineTo(-22, 45); ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill(); ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-26, -10); ctx.lineTo(26, -10); ctx.lineTo(22, 45); ctx.lineTo(-22, 45); ctx.closePath(); ctx.fillStyle = 'rgba(251,191,36,0.55)'; ctx.fill();
  ctx.restore();
}
function cross(x, y, r, col) { line(x - r, y - r, x + r, y + r, col, 4); line(x + r, y - r, x - r, y + r, col, 4); }
function bullets(list, x, y, w, o) {
  o = o || {}; const size = o.size || 15, lh = o.lh || size + 5;
  list.forEach(l => { circle(x + 5, y + size * 0.6, 4, o.dot || C.maroon2); y += wrap(l, x + 18, y, w - 18, { size, lh, color: o.color }) + (o.gap || 6); });
  return y;
}

const EXAM = [
  { id: 'umum', lab: 'Penampilan umum', x: 300, y: 190, body: 'Kurus kering (cachexia) dan lesu.' },
  { id: 'napas', lab: 'Bau napas', x: 330, y: 214, body: 'Bau alkohol, atau napas berbau manis-amonia = fetor hepaticus: tanda gagal hati berat.' },
  { id: 'mata', lab: 'Mata dan kulit', x: 360, y: 186, body: 'Ikterus (kuning) karena bilirubin meningkat. Kulit juga dicek: memar, petekie, purpura (bercak perdarahan di kulit).' },
  { id: 'leher', lab: 'Kepala dan leher', x: 300, y: 244, body: 'Limfadenopati (kelenjar getah bening membesar): bisa karena infeksi kronis atau kanker.' },
  { id: 'perut', lab: 'Abdomen', x: 330, y: 360, body: 'Asites (cairan menumpuk di rongga perut) dan splenomegali (limpa membesar).' },
  { id: 'gait', lab: 'Cara berjalan', x: 300, y: 500, body: 'Gait (cara berjalan) tidak stabil: tanda ensefalopati, yaitu fungsi otak terganggu.' },
  { id: 'bb', lab: 'Berat badan', x: 470, y: 470, body: 'Turun signifikan → curiga penyakit hati. Naik karena retensi cairan → asites, edema.' },
  { id: 'ttv', lab: 'Tanda vital', x: 160, y: 300, body: 'Tekanan darah, nadi (cek aritmia), pernapasan, suhu.' }
];

defineModule({
  code: 'SK12-B', sk: 12, skName: 'Hepar dan gastrointestinal',
  title: 'Alkohol, perlemakan hati, dan sirosis',
  scenes: [
    {
      title: 'Alcoholic liver disease: dari gelas ke hati', dur: 18,
      caps: [
        'Alcoholic liver disease (ALD) adalah penyakit hati karena konsumsi alkohol berlebihan. Alkohol berlebihan langsung merusak hepatosit (sel hati).',
        'Alkohol juga membuat endotoksin dari usus lebih banyak masuk ke sirkulasi portal (aliran darah dari usus ke hati). Endotoksin mengaktifkan sel Kupffer (sel imun di hati), yang lalu melepas kemokin perusak hepatosit.',
        'Minum alkohol kronis juga menyebabkan malnutrisi, defisiensi asam folat, anemia, dan fungsi imun turun.',
        'Tiga kerusakan hati akibat alkohol, berurutan: fatty liver (perlemakan hati) → alcoholic hepatitis → sirosis hati.'
      ],
      ask: 'Sel apa di hati yang diaktifkan endotoksin pada ALD?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        if (k <= 1) {
          glass(150, 210, 1.1);
          text('alkohol berlebihan', 150, 290, { size: 13, color: C.warn, align: 'center' });
          liver(520, 250, 0.95, '#8B2E3C');
          text('Hati', 520, 256, { size: 18, weight: 800, align: 'center', color: '#FCE7F3' });
          arrow(210, 210, 360, 230, { color: C.warn, lw: 3, p: seg(p, 0.02, 0.1) });
          if (k === 0) for (let i = 0; i < 10; i++) { const ph = (tt * 0.4 + i / 10) % 1; circle(lerp(220, 420, ph), 212 + Math.sin(i * 3) * 18 + ph * 20, 5, C.warn); }
        }
        if (k === 0) {
          panel(760, 140, 460, 360, { fill: C.panel2 });
          text('Di dalam hati', 990, 172, { size: 15, weight: 700, color: C.sub, align: 'center' });
          for (let i = 0; i < 6; i++) { const x = 830 + (i % 3) * 140, y = 260 + Math.floor(i / 3) * 140; const d = seg(p, 0.1 + i * 0.02, 0.2 + i * 0.02); cellBlob(x, y, 50, mix('#B4536A', '#4A1D28', d * 0.7), '#5B2333', { phase: tt + i, wob: 0.04 + d * 0.08 }); }
          text('hepatosit rusak', 990, 490, { size: 14, color: C.bad, align: 'center' });
        }
        if (k === 1) {
          ctx.beginPath(); ctx.moveTo(110, 470); for (let i = 0; i <= 8; i++) ctx.quadraticCurveTo(130 + i * 40, i % 2 ? 420 : 520, 150 + i * 40, 470); ctx.strokeStyle = '#D08B8B'; ctx.lineWidth = 22; ctx.stroke();
          text('Usus', 120, 420, { size: 15, weight: 700, color: C.rose });
          ctx.beginPath(); ctx.moveTo(470, 470); ctx.quadraticCurveTo(520, 400, 520, 310); ctx.strokeStyle = '#7C3AED'; ctx.lineWidth = 12; ctx.stroke();
          text('sirkulasi portal', 540, 420, { size: 13, color: '#C4B5FD' });
          for (let i = 0; i < 8; i++) { const ph = (tt * 0.35 + i / 8) % 1; const x = lerp(470, 520, ph), y = lerp(470, 310, ph); ctx.save(); ctx.translate(x, y); ctx.rotate(tt + i); ctx.fillStyle = '#A3E635'; ctx.fillRect(-5, -5, 10, 10); ctx.restore(); }
          pill('■ endotoksin', 200, 370, { size: 12, fill: '#1A2E05', stroke: '#A3E635', color: '#D9F99D' });
          panel(700, 140, 520, 360, { fill: C.panel2 });
          text('Di dalam hati', 960, 172, { size: 15, weight: 700, color: C.sub, align: 'center' });
          const act = seg(p, 0.32, 0.42);
          cellBlob(830, 300, 46, mix('#64748B', '#F59E0B', act), '#334155', { phase: tt, wob: 0.12 });
          text('sel Kupffer', 830, 370, { size: 14, weight: 700, color: act > 0.5 ? C.warn : C.sub, align: 'center' });
          for (let i = 0; i < 3; i++) { const y = 210 + i * 110; const d = seg(p, 0.4 + i * 0.03, 0.48 + i * 0.03); cellBlob(1110, y, 42, mix('#B4536A', '#4A1D28', d * 0.75), '#5B2333', { phase: tt + i }); }
          text('hepatosit', 1110, 490, { size: 13, color: C.sub, align: 'center' });
          if (act > 0.3) for (let i = 0; i < 9; i++) { const ph = (tt * 0.6 + i / 9) % 1; const ty = 210 + (i % 3) * 110; circle(lerp(870, 1070, ph), lerp(300, ty, ph), 4, '#FB923C'); }
          alpha(act, () => text('kemokin', 960, 230, { size: 13, color: '#FB923C', align: 'center', weight: 700 }));
        }
        if (k === 2) {
          glass(200, 300, 1.4);
          const E = [['Malnutrisi', ''], ['Defisiensi asam folat', ''], ['Anemia', ''], ['Fungsi imun turun', '']];
          E.forEach((e, i) => alpha(seg(p, 0.5 + i * 0.03, 0.58 + i * 0.03), () => { const X = 420 + (i % 2) * 400, Y = 160 + Math.floor(i / 2) * 170; panel(X, Y, 370, 140, { fill: C.panel, stroke: C.warn }); text(e[0], X + 185, Y + 78, { size: 20, weight: 700, align: 'center' }); }));
          arrow(260, 300, 400, 240, { color: C.warn, lw: 3 }); arrow(260, 300, 400, 400, { color: C.warn, lw: 3 });
          text('minum kronis', 200, 410, { size: 14, color: C.warn, align: 'center' });
        }
        if (k === 3) {
          const st = [['Fatty liver', 'perlemakan hati', '#9A5B3C'], ['Alcoholic hepatitis', 'radang hati', '#B91C3C'], ['Sirosis hati', 'jaringan parut', '#57534E']];
          st.forEach((s, i) => {
            const X = 220 + i * 420;
            alpha(seg(p, 0.76 + i * 0.05, 0.84 + i * 0.05), () => {
              liver(X, 290, 0.72, s[2]);
              if (i === 0) for (let j = 0; j < 12; j++) circle(X - 80 + (j * 41) % 160, 270 + (j * 29) % 50, 8, 'rgba(253,224,71,0.75)');
              if (i === 1) for (let j = 0; j < 10; j++) circle(X - 80 + (j * 43) % 160, 270 + (j * 31) % 50, 5 + Math.sin(tt * 4 + j) * 2, 'rgba(248,113,113,0.9)');
              if (i === 2) for (let j = 0; j < 14; j++) circle(X - 90 + (j * 37) % 180, 265 + (j * 23) % 60, 9, '#78716C', 'rgba(255,255,255,0.4)', 1.5);
              text(s[0], X, 390, { size: 19, weight: 700, align: 'center', color: C.rose });
              text(s[1], X, 414, { size: 14, align: 'center', color: C.sub });
              if (i < 2) arrow(X + 130, 290, X + 285, 290, { color: C.maroon2, lw: 3 });
            });
          });
        }
      }
    },
    {
      title: 'NAFLD: lemak menumpuk tanpa alkohol', dur: 18,
      caps: [
        'Nonalcoholic fatty liver disease (NAFLD) = lemak berlebih menumpuk di hati pada orang yang minum alkohol sedikit atau tidak sama sekali.',
        'NAFLD bagian dari sindrom metabolik: diabetes atau prediabetes (resistensi insulin), overweight atau obesitas, kolesterol dan trigliserida tinggi, serta hipertensi.',
        'Faktor yang berperan saat NAFLD berkembang menjadi NASH (nonalcoholic steatohepatitis): stres oksidatif, sitokin inflamasi, apoptosis (kematian sel hati), radang jaringan lemak, dan bakteri usus (gut microbiota).',
        'Komplikasinya: fibrosis (jaringan parut karena radang berkepanjangan) → sirosis (bisa permanen) → karsinoma hepatoseluler (kanker hati) → penyakit hati tahap akhir yang bisa butuh transplantasi.'
      ],
      ask: 'Sebutkan empat kondisi sindrom metabolik yang berkaitan dengan NAFLD.',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        if (k <= 2) {
          const fat = k === 0 ? seg(p, 0.03, 0.2) : 1;
          liver(300, 310, 1.05, '#8B2E3C');
          for (let j = 0; j < Math.round(fat * 22); j++) circle(300 - 120 + (j * 53) % 240, 270 + (j * 37) % 80, 7 + (j % 3) * 3, 'rgba(253,224,71,0.8)');
          text('lemak berlebih di hati', 300, 430, { size: 15, color: '#FDE047', align: 'center' });
          glass(560, 200, 0.7); cross(560, 200, 34, C.bad);
          text('sedikit / tanpa alkohol', 560, 262, { size: 13, color: C.sub, align: 'center' });
        }
        if (k === 1) {
          const M = ['Diabetes / prediabetes (resistensi insulin)', 'Overweight atau obesitas', 'Kolesterol dan trigliserida tinggi', 'Hipertensi'];
          panel(680, 140, 540, 360, { fill: C.panel, stroke: C.maroon2 });
          text('Sindrom metabolik', 704, 178, { size: 19, weight: 700, color: C.rose });
          M.forEach((m, i) => alpha(seg(p, 0.27 + i * 0.03, 0.33 + i * 0.03), () => { panel(704, 200 + i * 72, 492, 60, { fill: C.panel2 }); text(String(i + 1), 730, 237 + i * 72, { size: 18, weight: 800, color: C.rose, align: 'center' }); text(m, 756, 237 + i * 72, { size: 16 }); }));
        }
        if (k === 2) {
          const F = ['Stres oksidatif', 'Sitokin inflamasi', 'Apoptosis sel hati', 'Radang jaringan lemak', 'Bakteri usus'];
          F.forEach((f, i) => alpha(seg(p, 0.52 + i * 0.03, 0.58 + i * 0.03), () => { const Y = 140 + i * 74; panel(680, Y, 300, 60, { fill: C.panel }); text(f, 700, Y + 36, { size: 15, weight: 600 }); arrow(985, Y + 30, 1060, 320, { color: C.maroon2, lw: 2 }); }));
          alpha(seg(p, 0.62, 0.7), () => { circle(1140, 320, 70, rgba(C.bad, 0.2 + 0.1 * Math.sin(tt * 3)), C.bad, 3); text('NASH', 1140, 328, { size: 22, weight: 800, align: 'center', color: C.bad }); });
        }
        if (k === 3) {
          const S = [['Liver fibrosis', 'Jaringan parut karena radang berkepanjangan', '#9A3412'], ['Sirosis', 'Kerusakan berat, bisa permanen', '#57534E'], ['Karsinoma hepatoseluler', 'Kanker hati', '#7F1D1D'], ['Penyakit hati tahap akhir', 'Bisa memerlukan transplantasi hati', '#0F172A']];
          S.forEach((s, i) => alpha(seg(p, 0.76 + i * 0.04, 0.82 + i * 0.04), () => { const X = 70 + i * 292; panel(X, 200, 266, 200, { fill: s[2], stroke: C.rose }); text(String(i + 1), X + 24, 236, { size: 22, weight: 800, color: C.rose }); wrap(s[0], X + 20, 254, 230, { size: 18, weight: 700, lh: 23 }); wrap(s[1], X + 20, 330, 230, { size: 14, lh: 18, color: '#E2E8F0' }); if (i < 3) arrow(X + 268, 300, X + 290, 300, { color: C.rose, lw: 3 }); }));
          text('Komplikasi NAFLD', 640, 160, { size: 18, weight: 700, color: C.rose, align: 'center' });
        }
      }
    },
    {
      title: 'Sirosis: jaringan parut mengubah hati', dur: 17,
      caps: [
        'Sirosis = fibrosis progresif dan regenerasi struktur hati yang abnormal akibat kerusakan kronis. Penyebab: virus hepatitis B, C, D; alkohol dan obat; autoimun; gangguan saluran empedu dan vaskular; metabolik (NASH, penyakit Wilson).',
        'Kerusakan hati kronis mengaktifkan hepatic stellate cells. Sel ini memproduksi kolagen lebih banyak, sehingga terjadi fibrosis.',
        'Fibrosis mengubah struktur hati dan menaikkan hambatan aliran darah, sehingga tekanan di vena porta naik: hipertensi portal.'
      ],
      ask: 'Sel apa yang memproduksi kolagen pada sirosis?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const fib = k === 0 ? 0 : k === 1 ? seg(p, 0.4, 0.62) : 1;
        liver(380, 310, 1.15, mix('#8B2E3C', '#6B4A3C', fib));
        ctx.save();
        for (let j = 0; j < Math.round(fib * 26); j++) { const x = 240 + (j * 47) % 290, y = 250 + (j * 31) % 110; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 15, y - 12, x + 30, y + 4); ctx.strokeStyle = 'rgba(254,243,199,0.7)'; ctx.lineWidth = 2.5; ctx.stroke(); }
        ctx.restore();
        if (k === 0) {
          const E = ['Virus hepatitis B, C, D', 'Alkohol dan obat-obatan', 'Penyakit autoimun', 'Gangguan saluran empedu dan vaskular', 'Metabolik: NASH, penyakit Wilson'];
          E.forEach((e, i) => alpha(seg(p, 0.03 + i * 0.03, 0.09 + i * 0.03), () => { panel(760, 140 + i * 72, 460, 60, { fill: C.panel }); text(e, 782, 176 + i * 72, { size: 16 }); arrow(756, 170 + i * 72, 560, 300, { color: rgba(C.maroon2, 0.6), lw: 1.5 }); }));
          text('kerusakan kronis', 380, 440, { size: 15, color: C.sub, align: 'center' });
        }
        if (k === 1) {
          const act = seg(p, 0.35, 0.45);
          panel(760, 140, 460, 360, { fill: C.panel2 });
          cellBlob(880, 300, 48, mix('#64748B', '#F59E0B', act), '#334155', { phase: tt, wob: 0.14 });
          for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2 + tt * 0.3; line(880 + Math.cos(a) * 48, 300 + Math.sin(a) * 48, 880 + Math.cos(a) * 80, 300 + Math.sin(a) * 80, mix('#64748B', '#F59E0B', act), 4); }
          text('hepatic stellate cell', 880, 400, { size: 15, weight: 700, color: act > 0.5 ? C.warn : C.sub, align: 'center' });
          for (let i = 0; i < Math.round(fib * 9); i++) { const y = 200 + i * 26; ctx.beginPath(); ctx.moveTo(1010, y); for (let x = 1010; x <= 1190; x += 15) ctx.lineTo(x, y + Math.sin(x / 10 + i) * 5); ctx.strokeStyle = '#FEF3C7'; ctx.lineWidth = 3; ctx.stroke(); }
          text('kolagen ↑ → fibrosis', 1100, 470, { size: 15, weight: 700, color: '#FEF3C7', align: 'center' });
          arrow(940, 300, 1000, 300, { color: C.warn, lw: 3, p: act });
        }
        if (k === 2) {
          panel(760, 140, 460, 360, { fill: C.panel2 });
          text('Vena porta', 990, 172, { size: 15, weight: 700, color: C.sub, align: 'center' });
          rr(790, 230, 400, 50, 25); ctx.fillStyle = '#4C1D95'; ctx.fill();
          rr(1040, 236, 150, 38, 19); ctx.fillStyle = '#78716C'; ctx.fill();
          text('hati fibrotik', 1115, 300, { size: 12, color: C.sub, align: 'center' });
          for (let i = 0; i < 14; i++) { const ph = (tt * 0.25 + i / 14) % 1; let x = lerp(800, 1030, ph); x = Math.min(x, 1020 - (i % 4) * 14); circle(x, 255 + (i % 3 - 1) * 10, 7, '#DC2626'); }
          const pr = seg(p, 0.75, 0.9);
          ctx.beginPath(); ctx.arc(990, 420, 60, Math.PI, 0); ctx.strokeStyle = C.border; ctx.lineWidth = 12; ctx.stroke();
          ctx.beginPath(); ctx.arc(990, 420, 60, Math.PI, Math.PI + Math.PI * (0.3 + 0.6 * pr)); ctx.strokeStyle = mix('#34D399', '#F87171', pr); ctx.lineWidth = 12; ctx.stroke();
          text('tekanan', 990, 410, { size: 13, color: C.sub, align: 'center' });
          alpha(pr, () => text('hipertensi portal', 990, 480, { size: 18, weight: 800, color: C.bad, align: 'center' }));
        }
      }
    },
    {
      title: 'Coba sendiri: tebak jenis sirosis dari nodulnya', dur: 6, interactive: true,
      caps: 'Geser ukuran nodul (benjolan di permukaan hati), atau klik "Campuran". Mikronodular: nodul < 3 mm. Makronodular: nodul > 3 mm dengan bentuk tidak beraturan. Mixed: kombinasi keduanya.',
      init(S) { S.mix = false; ui.set('nod', 1.5); },
      draw(G, p, t, S) {
        const size = ui.slider('nod', 90, 140, 420, 1, 6, 1.5, { step: 0.5, label: 'Ukuran nodul', fmt: v => v.toFixed(1).replace('.', ',') + ' mm' });
        if (ui.button('mix', 540, 146, 150, 38, 'Campuran', { active: S.mix })) S.mix = !S.mix;
        panel(70, 200, 620, 330, { fill: '#3F2A24', stroke: '#78716C' });
        ctx.save(); rr(70, 200, 620, 330, 14); ctx.clip();
        const px = 12;
        let x = 90, y = 216, row = 0, idx = 0;
        while (y < 530) {
          const big = S.mix ? ((idx * 7 + row * 3) % 3 === 0) : size > 3;
          const sz = S.mix ? (big ? 5 : 1.5) : size;
          const d = sz * px;
          const irregular = big;
          cellBlob(x + d / 2, y + d / 2, d / 2, irregular ? '#A8735E' : '#B9846F', null, { wob: irregular ? 0.16 : 0.03, phase: idx * 1.7, stroke: 'rgba(254,243,199,0.6)' });
          x += d + 6; idx++;
          if (x > 680) { x = 90 + (row % 2) * 10; y += (S.mix ? 5 * px * 0.75 : d) + 6; row++; }
        }
        ctx.restore();
        rr(580, 484, 100, 36, 8); ctx.fillStyle = 'rgba(11,17,32,0.85)'; ctx.fill(); line(592, 502, 592 + 3 * px, 502, C.text, 3); text('3 mm', 592 + 3 * px + 8, 507, { size: 13, weight: 700, color: C.text });
        let res = S.mix ? 2 : size < 3 ? 0 : size > 3 ? 1 : -1;
        const R = [['Micronodular', 'Nodul berukuran kurang dari 3 mm.'], ['Macronodular', 'Nodul lebih dari 3 mm dengan bentuk tidak beraturan.'], ['Mixed', 'Kombinasi nodul mikro dan makro.']];
        R.forEach((r, i) => card(730, 140 + i * 112, 490, 100, r[0], r[1], { on: res === i, ts: 19, bs: 15 }));
        if (res === -1) { panel(730, 476, 490, 54, { fill: '#3B2A12', stroke: C.warn }); text('Tepat 3 mm = batas antara mikro dan makro', 975, 509, { size: 14, weight: 700, color: C.warn, align: 'center' }); }
      }
    },
    {
      title: 'Tatalaksana medis ALD, NAFLD, dan sirosis', dur: 22,
      caps: [
        'ALD: berhenti total minum alkohol (abstinensi) adalah terapi utama; perlemakan hati alkoholik membaik dalam 18 bulan setelah berhenti. Evaluasi gagal hati, perdarahan, aritmia, gula dan elektrolit; glukokortikoid untuk alcoholic hepatitis.',
        'Putus alkohol (alcohol withdrawal): benzodiazepin (diazepam/klordiazepoksid) diturunkan bertahap 3–5 hari, ditambah clonidine atau carbamazepine. Rehabilitasi: disulfiram, naltrexone, acamprosate. Edukasi pasien dan keluarga.',
        'NAFLD: turunkan berat badan (mengurangi lemak, radang, fibrosis hati), kurangi ±500 kalori/hari, gizi seimbang, hindari minuman bergula, fast food, dan alkohol, rajin olahraga, kontrol diabetes dan lipid. Belum ada obat yang disetujui untuk NAFLD.',
        'Sirosis: terapi tergantung penyebab, tujuannya mencegah kerusakan lanjut. Hentikan alkohol dan zat toksik, jaga nutrisi, tangani komplikasi, pantau rutin. Transplantasi hati bila penyakit progresif dan ireversibel.'
      ],
      ask: 'Apa terapi utama alcoholic liver disease?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const lp = (p * 4) % 1;
        const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 240);
        const TABS = ['ALD', 'Putus alkohol', 'NAFLD', 'Sirosis'];
        TABS.forEach((tb, i) => {
          panel(70 + i * 150, 132, 140, 40, { fill: i === k ? C.maroon : C.panel, stroke: i === k ? rgba(C.rose, 0.7 + 0.3 * pulse) : C.border, shadow: false });
          text(tb, 140 + i * 150, 158, { size: 14, weight: 700, align: 'center', color: i === k ? C.text : C.sub });
        });
        const B = [
          { L: ['Abstinensi total = terapi utama', 'Perlemakan hati alkoholik membaik dalam 18 bulan setelah berhenti', 'Evaluasi: gagal hati, perdarahan, aritmia, gula & elektrolit'], R: ['Segera tangani perdarahan varises esofagus dan ensefalopati hepatik', 'Asites: kendalikan cairan dan elektrolit', 'Glukokortikoid untuk alcoholic hepatitis; antibiotik untuk infeksi'] },
          { L: ['Benzodiazepin (diazepam / klordiazepoksid), dosis diturunkan bertahap 3–5 hari', 'Tambahan: clonidine, carbamazepine', 'Edukasi pasien dan keluarga tentang alkoholisme; dukungan keluarga'], R: ['Rehabilitasi: disulfiram, naltrexone, acamprosate', 'Tujuannya mengurangi jumlah alkohol atau memperpendek periode minum saat relapse (kambuh)', 'Sirosis tahap akhir: transplantasi hati; pendekatan baru: terapi angiogenik'] },
          { L: ['Turunkan berat badan: mengurangi lemak, radang, fibrosis hati', 'Kurangi ±500 kalori/hari dari kebutuhan', 'Gizi seimbang; olahraga'], R: ['Hindari minuman bergula tambahan dan fast food (tinggi gula, pati, lemak)', 'Hindari alkohol; kontrol diabetes, kolesterol, trigliserida', 'Belum ada obat yang disetujui untuk NAFLD; NASH dengan fibrosis masih diteliti'] },
          { L: ['Tujuan: mencegah kerusakan hati lebih lanjut', 'Hentikan alkohol dan paparan zat toksik', 'Jaga nutrisi dan berat badan; obati penyebab utama'], R: ['Kortikosteroid/imunosupresan (metotreksat) bisa bermanfaat', 'Hemokromatosis: flebotomi (ambil darah) + deferoksamin (pengikat zat besi)', 'Transplantasi hati: progresif-ireversibel atau dekompensata yang tak respons'] }
        ][k];
        const aL = seg(lp, 0, 0.25), aR = seg(lp, 0.15, 0.42);
        alpha(aL, () => {
          panel(70, 186 + (1 - aL) * 14, 560, 344, { fill: C.panel, stroke: C.maroon2 });
          bullets(B.L, 92, 210 + (1 - aL) * 14, 516, { size: 17, lh: 23, gap: 16 });
        });
        alpha(aR, () => {
          panel(660, 186 + (1 - aR) * 14, 560, 344, { fill: C.panel2 });
          bullets(B.R, 682, 210 + (1 - aR) * 14, 516, { size: 17, lh: 23, gap: 16, dot: C.rose });
        });
      }
    },
    {
      title: 'Coba sendiri: periksa pasien kelainan hepar', dur: 6, interactive: true,
      caps: 'Klik titik pada tubuh pasien, atau tombol Anamnesis. Lihat apa yang dicari saat pemeriksaan pasien dengan kelainan hepar dan artinya.',
      init(S) { S.e = 'mata'; },
      draw(G, p, t, S) {
        const tt = performance.now() / 1000;
        // body
        ctx.save();
        circle(330, 200, 46, '#E0B48C');
        ellipse(312, 192, 9, 6, 0, S.e === 'mata' ? '#E9C84A' : '#F8FAFC'); ellipse(348, 192, 9, 6, 0, S.e === 'mata' ? '#E9C84A' : '#F8FAFC');
        circle(312, 192, 3, '#3F2A1E'); circle(348, 192, 3, '#3F2A1E');
        rr(316, 244, 28, 22, 6); ctx.fillStyle = '#D4A27C'; ctx.fill();
        rr(250, 262, 160, 190, 40); ctx.fillStyle = '#475569'; ctx.fill();
        ellipse(330, 372, S.e === 'perut' ? 74 : 60, S.e === 'perut' ? 60 : 46, 0, '#64748B');
        rr(270, 446, 40, 80, 12); ctx.fillStyle = '#334155'; ctx.fill(); rr(350, 446, 40, 80, 12); ctx.fill();
        rr(214, 272, 32, 140, 14); ctx.fillStyle = '#E0B48C'; ctx.fill(); rr(414, 272, 32, 140, 14); ctx.fill();
        if (S.e === 'mata') { circle(225, 330, 5, '#7C2D12'); circle(232, 350, 4, '#7C2D12'); circle(426, 320, 6, '#6B21A8'); }
        ctx.restore();
        rr(440, 488, 70, 30, 6); ctx.fillStyle = '#94A3B8'; ctx.fill(); text('kg', 475, 509, { size: 13, weight: 700, align: 'center', color: '#0B1120' });
        EXAM.forEach(e => {
          const on = S.e === e.id;
          circle(e.x, e.y, on ? 12 : 9 + Math.sin(tt * 3) * 1.5, on ? C.maroon2 : rgba(C.maroon2, 0.5), C.rose, 2);
          if (G.hitC(e.x, e.y, 16)) { if (G.M.pressed) { S.e = e.id; G.M.pressed = false; } }
        });
        if (ui.button('anam', 70, 136, 150, 40, 'Anamnesis', { active: S.e === 'anam' })) S.e = 'anam';
        EXAM.forEach((e, i) => { if (ui.button('b' + e.id, 560 + (i % 4) * 166, 136 + Math.floor(i / 4) * 46, 158, 38, e.lab, { active: S.e === e.id, size: 13 })) S.e = e.id; });
        panel(560, 240, 660, 290, { fill: C.panel, stroke: C.maroon2 });
        if (S.e === 'anam') {
          text('Anamnesis (pemeriksaan subjektif)', 584, 274, { size: 18, weight: 700, color: C.rose });
          let y = 292;
          y += wrap('Keluhan utama: onset, lokasi, durasi, karakter, faktor pemberat dan peringan, pengobatan, keparahan.', 584, y, 612, { size: 15, lh: 20 }) + 10;
          y += wrap('Status sistemik: riwayat obat, perut tidak nyaman, anoreksia, mual, muntah, kelelahan, malaise, demam, ruam, pruritus (gatal), jaundice.', 584, y, 612, { size: 15, lh: 20 }) + 10;
          wrap('Riwayat sosial: keluarga dengan penyakit serupa, alkohol dan rokok, tato, tindikan, transfusi darah.', 584, y, 612, { size: 15, lh: 20 });
        } else {
          const e = EXAM.find(x => x.id === S.e);
          text(e.lab, 584, 284, { size: 22, weight: 800, color: C.rose });
          wrap(e.body, 584, 306, 612, { size: 18, lh: 25 });
        }
      }
    }
  ],
  quiz: [
    { q: 'Pada alcoholic liver disease, endotoksin dari usus mengaktifkan…', o: ['Sel Kupffer', 'Hepatic stellate cells', 'Sel T sitotoksik', 'Sel parietal', 'Sel plasma'], a: 0, ex: ['Endotoksin lewat sirkulasi portal mengaktifkan sel Kupffer, yang melepas kemokin perusak hepatosit.', 'Stellate cells memproduksi kolagen pada sirosis, bukan sasaran endotoksin di materi ALD.', 'Sel T sitotoksik adalah efektor utama cedera pada hepatitis virus, bukan ALD.', 'Sel parietal ada di lambung dan memproduksi asam, tidak terkait ALD.', 'Sel plasma disebut pada infiltrat Crohn, bukan mekanisme ALD.'] },
    { q: 'Urutan tiga kerusakan hati akibat alkohol adalah…', o: ['Sirosis → fatty liver → alcoholic hepatitis', 'Fatty liver → alcoholic hepatitis → sirosis', 'Alcoholic hepatitis → sirosis → fatty liver', 'Fatty liver → sirosis → alcoholic hepatitis', 'Sirosis → alcoholic hepatitis → fatty liver'], a: 1, ex: ['Sirosis adalah tahap paling akhir, bukan awal.', 'Urutannya fatty liver (perlemakan) → alcoholic hepatitis → sirosis hati.', 'Fatty liver justru tahap pertama, bukan terakhir.', 'Alcoholic hepatitis datang sebelum sirosis, bukan sesudah.', 'Urutan ini terbalik total; mulai dari fatty liver dan berakhir di sirosis.'] },
    { q: 'NAFLD merupakan bagian dari…', o: ['Sindrom metabolik', 'Infeksi virus hepatitis', 'Kelainan autoimun usus', 'Efek samping antibiotik', 'Kelainan genetik Gardner'], a: 0, ex: ['NAFLD bagian dari sindrom metabolik: diabetes/prediabetes, obesitas, kolesterol/trigliserida tinggi, hipertensi.', 'NAFLD tidak disebabkan virus; penumpukan lemak pada orang yang sedikit/tidak minum alkohol.', 'Kelainan autoimun usus (IBD) bukan dasar NAFLD.', 'Efek samping antibiotik terkait kolitis pseudomembranosa, bukan NAFLD.', 'Gardner syndrome kelainan genetik dengan osteoma, bukan NAFLD.'] },
    { q: 'Sel yang memproduksi kolagen sehingga terjadi fibrosis pada sirosis adalah…', o: ['Sel Kupffer', 'Hepatic stellate cells', 'Hepatosit', 'Sel natural killer', 'Neutrofil'], a: 1, ex: ['Sel Kupffer melepas kemokin pada ALD, bukan penghasil kolagen.', 'Kerusakan kronis mengaktifkan hepatic stellate cells yang memproduksi kolagen → fibrosis.', 'Hepatosit adalah sel yang rusak, bukan penghasil kolagen.', 'Sel NK ikut berperan pada cedera hepatitis virus, bukan fibrosis.', 'Neutrofil disebut pada kolitis pseudomembranosa, bukan fibrosis hati.'] },
    { q: 'Sirosis mikronodular ditandai nodul berukuran…', o: ['Kurang dari 3 mm', 'Lebih dari 3 mm, tidak beraturan', 'Campuran kecil dan besar', 'Lebih dari 3 cm', 'Tidak ada nodul'], a: 0, ex: ['Mikronodular: nodul kurang dari 3 mm.', 'Nodul >3 mm dan tidak beraturan adalah makronodular.', 'Campuran keduanya disebut mixed.', '3 cm tidak dipakai; batas klasifikasinya 3 mm.', 'Sirosis justru ditandai regenerasi abnormal yang membentuk nodul.'] },
    { q: 'Terapi utama alcoholic liver disease adalah…', o: ['Abstinensi total dari alkohol', 'Antibiotik profilaksis', 'Interferon alfa', 'Diet tinggi gula', 'Transplantasi hati untuk semua pasien'], a: 0, ex: ['Abstinensi total adalah terapi utama; perlemakan membaik dalam 18 bulan setelah berhenti.', 'Antibiotik hanya diberikan untuk infeksi, bukan terapi utama ALD.', 'Interferon alfa dipakai untuk hepatitis virus, bukan ALD.', 'Gula tambahan justru dihindari (anjuran di NAFLD); bukan terapi ALD.', 'Transplantasi hanya untuk sirosis tahap akhir, bukan semua pasien.'] },
    { q: 'Napas berbau manis-amonia pada pasien hati disebut…', o: ['Fetor hepaticus, tanda gagal hati berat', 'Halitosis karena GERD', 'Ikterus', 'Asites', 'Cachexia'], a: 0, ex: ['Fetor hepaticus: napas manis-amonia, tanda gagal hati berat.', 'Halitosis disebut di GERD, tapi bau manis-amonia pada pasien hati adalah fetor hepaticus.', 'Ikterus adalah warna kuning karena bilirubin naik, bukan bau napas.', 'Asites adalah cairan di rongga perut, bukan bau napas.', 'Cachexia artinya kurus kering, bukan bau napas.'] },
    { q: 'NAFLD dianjurkan mengurangi asupan sekitar…', o: ['100 kalori per hari', '200 kalori per hari', '500 kalori per hari', '1.000 kalori per hari', '2.000 kalori per hari'], a: 2, ex: ['Terlalu kecil; materi menyebut sekitar 500 kalori per hari.', 'Masih kurang dari anjuran materi, yaitu sekitar 500 kalori per hari.', 'Kurangi sekitar 500 kalori/hari dari kebutuhan untuk mempertahankan berat badan.', 'Dua kali lipat dari anjuran materi.', 'Jauh berlebihan dibanding anjuran 500 kalori/hari.'] }
  ]
});
