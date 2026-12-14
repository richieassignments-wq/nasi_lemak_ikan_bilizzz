const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, seg, lerp, clamp, rgba, rr, mix, mouth, person, measure } = G;
const alpha = (a, fn) => { if (a > 0.004) G.alpha(a, fn); };

function card(x, y, w, h, title, body, o) {
  o = o || {};
  panel(x, y, w, h, { fill: o.fill || (o.on ? '#2A1A24' : C.panel), stroke: o.stroke || (o.on ? (o.col || C.maroon2) : C.border) });
  text(title, x + 16, y + 26, { size: o.ts || 15, weight: 700, color: o.col || C.rose });
  if (body) wrap(body, x + 16, y + 38, w - 32, { size: o.bs || 13, lh: (o.bs || 13) + 5, color: o.bc || C.text });
}
function bullets(list, x, y, w, o) {
  o = o || {}; const size = o.size || 15, lh = o.lh || size + 5;
  list.forEach((l, i) => {
    const a = o.show ? o.show(i) : 1;
    alpha(a, () => { circle(x + 5, y + size * 0.6, 4, o.dot || C.maroon2); wrap(l, x + 18, y, w - 18, { size, lh, color: o.color }); });
    y += wrapLines(l, w - 18, size).length * lh + (o.gap || 6);
  });
  return y;
}

/* otak tampak samping; neuron menyala sesuai fungsi act(x,y,i) 0..1 */
const NEU = [];
for (let i = 0; i < 64; i++) {
  const gx = (i % 9) - 4, gy = Math.floor(i / 9) - 3;
  const x = gx * 30 + ((i * 7) % 11) - 5, y = gy * 26 + ((i * 13) % 9) - 4;
  if ((x * x) / (150 * 150) + (y * y) / (98 * 98) < 0.82) NEU.push([x, y]);
}
function brain(cx, cy, s, act, o) {
  o = o || {}; const t = performance.now() / 1000;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, -6, 160, 108, 0, 0, Math.PI * 2); ctx.fillStyle = '#3B2A3A'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(10, 62, 92, 40, -0.08, 0, Math.PI * 2); ctx.fillStyle = '#43303F'; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -6, 160, 108, 0, 0, Math.PI * 2); ctx.strokeStyle = '#F9A8D4'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = rgba('#F9A8D4', 0.3); ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.moveTo(-120 + i * 55, -90); ctx.quadraticCurveTo(-100 + i * 55, -20, -125 + i * 55, 40); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-100, 30); ctx.quadraticCurveTo(0, 10, 100, 36); ctx.strokeStyle = rgba('#F9A8D4', 0.55); ctx.lineWidth = 2.5; ctx.stroke();
  if (o.labels) { text('frontal', -110, -40, { size: 12, color: C.sub, align: 'center' }); text('temporal', 10, 76, { size: 12, color: C.sub, align: 'center' }); }
  NEU.forEach((n, i) => {
    const a = clamp(act(n[0], n[1], i, t), 0, 1);
    const fl = a * (0.55 + 0.45 * Math.sin(t * 18 + i * 1.7));
    if (fl > 0.05) circle(n[0], n[1], 10 + fl * 6, rgba('#FDE047', 0.18 * fl));
    circle(n[0], n[1], 4.5 + fl * 3, mix('#475569', '#FDE047', fl));
  });
  ctx.restore();
}
const idle = (x, y, i, t) => 0.12 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.3));
function meter(x, y, w, v, label) {
  text(label || 'Kesadaran', x, y, { size: 13, color: C.sub, weight: 600 });
  rr(x, y + 8, w, 12, 6); ctx.fillStyle = C.border; ctx.fill();
  const col = v > 0.66 ? C.ok : v > 0.3 ? C.warn : C.bad;
  rr(x, y + 8, Math.max(12, w * v), 12, 6); ctx.fillStyle = col; ctx.fill();
}

/* data pasangan untuk scene cocokkan */
const PAIRS = [
  ['Fenitoin', 'Pembesaran gingiva, hirsutisme'],
  ['Karbamazepin', 'Xerostomia; interaksi eritromisin'],
  ['Asam valproat', 'Petekie, agregasi trombosit turun; interaksi aspirin/NSAID'],
  ['Lamotrigin', 'Ataksia: bantu naik-turun kursi dental'],
  ['Fenobarbital', 'Sedasi, induksi enzim hati'],
  ['Topiramat', 'Gangguan kognitif']
];
const HINT = [
  'Fenitoin paling khas bikin gusi membesar (pembesaran gingiva) dan rambut berlebih (hirsutisme).',
  'Karbamazepin bikin mulut kering (xerostomia) dan berinteraksi dengan eritromisin dan propoksifen.',
  'Asam valproat menurunkan agregasi trombosit, jadi gampang perdarahan; interaksi dengan aspirin dan NSAID.',
  'Lamotrigin bisa bikin ataksia (gerak tidak terkoordinasi), jadi pasien perlu dibantu di kursi dental.',
  'Fenobarbital bikin sedasi (mengantuk) dan induksi enzim hati (hati lebih aktif memecah obat).',
  'Topiramat efek pentingnya gangguan kognitif (fungsi berpikir terganggu).'
];
const TORDER = [3, 0, 5, 1, 4, 2];

defineModule({
  code: 'SK10-E', sk: 10, skName: 'DM, epilepsi, endokrin',
  title: 'Epilepsi lebih dalam: tipe kejang, pemeriksaan, dan obat antiepilepsi',
  scenes: [
    /* 1 */
    {
      title: 'Fokal vs umum: listrik yang menyebar', dur: 20,
      caps: [
        'Kejang = lonjakan listrik neuron. Kiri: kejang fokal, mulai dari satu area otak. Kanan: kejang umum, seluruh otak ikut menyala. Perhatikan meter kesadaran di bawah tiap otak.',
        'Fokal sederhana: lonjakan tetap di satu area dan pasien tetap SADAR. Gejalanya bisa sentakan, sensasi, atau gejala visual, auditorik (pendengaran), olfaktori (penciuman).',
        'Fokal kompleks: kesadaran terganggu, ada aura (tanda peringatan sebelum kejang), lalu automatisme (gerak otomatis) seperti mengunyah, menjilat bibir. Tersering pada dewasa, dari lobus temporal/frontal.',
        'Fokal dapat menjalar (Jacksonian march). Umum tonik-klonik: hilang sadar mendadak, kaku lalu menyentak. Absence: hilang sadar beberapa detik, seperti melamun.'
      ],
      ask: 'Apa beda fokal sederhana dan fokal kompleks dari sisi kesadaran?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999)); const lp = (p * 4) % 1; const t = performance.now() / 1000;
        // kiri: fokal
        panel(40, 130, 590, 406, { fill: C.panel, stroke: k >= 1 ? C.maroon2 : C.border });
        text('FOKAL', 335, 160, { size: 18, weight: 800, align: 'center', color: C.rose });
        let fAct, fSad = 1, fLab = '';
        if (k === 0) { const r = 30 + 30 * lp; fAct = (x, y) => Math.hypot(x + 70, y + 30) < r ? 1 : idle(x, y, 0, t); fLab = 'mulai dari satu area'; fSad = 1; }
        if (k === 1) { fAct = (x, y, i) => Math.hypot(x + 90, y + 40) < 45 ? 1 : idle(x, y, i, t); fLab = 'tetap di satu area'; fSad = 1; }
        if (k === 2) { fAct = (x, y, i) => Math.hypot(x - 10, y - 50) < 60 ? 1 : idle(x, y, i, t); fLab = 'lobus temporal/frontal'; fSad = 0.4; }
        if (k === 3) { const r = 40 + 110 * seg(lp, 0.05, 0.85); fAct = (x, y, i) => Math.hypot(x + 90, y + 40) < r ? 1 : idle(x, y, i, t); fLab = 'menjalar: Jacksonian march'; fSad = 1; }
        brain(335, 300, 1.05, fAct, { labels: k === 2 });
        text(fLab, 335, 444, { size: 15, weight: 700, align: 'center', color: C.warn });
        meter(80, 470, 240, fSad);
        const fTag = k === 2 ? 'Fokal kompleks' : k === 1 ? 'Fokal sederhana' : k === 3 ? 'Menjalar' : 'Fokal';
        pill(fTag, 600, 476, { align: 'right', size: 13 });
        if (k === 1) { ['sentakan', 'sensasi', 'visual', 'auditorik', 'olfaktori'].forEach((s, i) => alpha(seg(lp, 0.1 + i * 0.1, 0.2 + i * 0.1), () => pill(s, 60, 180 + i * 36, { size: 12, fill: '#1F2937', stroke: C.warn, color: C.warn }))); }
        if (k === 2) {
          alpha(seg(lp, 0.05, 0.2), () => pill('1. aura', 60, 184, { size: 12, fill: '#1F2937', stroke: C.warn, color: C.warn }));
          alpha(seg(lp, 0.3, 0.45), () => pill('2. automatisme', 60, 220, { size: 12, fill: '#1F2937', stroke: C.warn, color: C.warn }));
          alpha(seg(lp, 0.35, 0.5), () => { const o = Math.abs(Math.sin(t * 5)) * 10; ellipse(540, 220, 30, 6 + o, 0, '#B4535E'); ellipse(540, 220, 20, 1 + o * 0.7, 0, '#3B0F17'); text('mengunyah', 540, 262, { size: 12, align: 'center', color: C.sub }); });
        }
        // kanan: umum
        panel(650, 130, 590, 406, { fill: C.panel, stroke: k === 0 || k === 3 ? C.maroon2 : C.border });
        text('UMUM', 945, 160, { size: 18, weight: 800, align: 'center', color: C.rose });
        const absence = k === 3 && Math.floor(t / 3) % 2 === 1;
        let gAct = idle, gSad = 1, gLab = 'menunggu…';
        if (k === 0) { gAct = () => seg(lp, 0.1, 0.3); gSad = lerp(1, 0.05, seg(lp, 0.1, 0.4)); gLab = 'seluruh otak terlibat'; }
        if (k === 3) {
          if (absence) { const on = (t % 3) < 1.2; gAct = (x, y, i) => on ? 0.9 : idle(x, y, i, t); gSad = on ? 0.05 : 1; gLab = 'Absence: hilang sadar beberapa detik'; }
          else { gAct = () => 1; gSad = 0.03; gLab = (t % 3) < 1.4 ? 'Tonik: kaku' : 'Klonik: menyentak'; }
        }
        const shake = k === 3 && !absence && (t % 3) >= 1.4 ? Math.sin(t * 40) * 4 : 0;
        alpha(k === 1 || k === 2 ? 0.35 : 1, () => brain(945 + shake, 300, 1.05, gAct));
        text(gLab, 945, 444, { size: 15, weight: 700, align: 'center', color: k === 1 || k === 2 ? C.dim : C.warn });
        meter(690, 470, 240, gSad);
        if (k === 3) pill(absence ? 'Absence' : 'Tonik-klonik', 1210, 476, { align: 'right', size: 13 });
      }
    },
    /* 2 */
    {
      title: 'Coba sendiri: lima tipe kejang', dur: 6, interactive: true,
      caps: 'Klik tiap tipe kejang. Lihat pola listrik di otak, meter kesadaran, ciri, dan catatannya. Bandingkan absence dengan fokal kompleks: dua-duanya bisa tampak "bengong", tapi polanya beda.',
      ask: 'Tipe kejang apa yang membaik sebelum dewasa, dan tipe apa yang dipicu cahaya strobo?',
      init(S) { S.ty = 0; },
      draw(G, p, tt, S) {
        const t = performance.now() / 1000;
        const T = [
          ['Fokal sederhana', 'Sadar; sentakan, sensasi, gejala visual/auditorik/olfaktori', 'Dapat menjalar (Jacksonian march)'],
          ['Fokal kompleks', 'Kesadaran terganggu; aura; automatisme (mengunyah, menjilat bibir)', 'Tersering pada dewasa; lobus temporal/frontal'],
          ['Absence', 'Hilang kesadaran beberapa detik, melamun, tanpa bingung pasca-kejang', 'Membaik sebelum dewasa'],
          ['Tonik-klonik', 'Hilang sadar mendadak, kaku (tonik), lalu menyentak (klonik)', 'Gigit lidah, inkontinensia (tidak bisa menahan BAK/BAB); berlanjut = status epileptikus'],
          ['Fotosensitif', 'Dipicu cahaya strobo atau pola kontras tinggi', 'Bisa muncul sebagai berbagai jenis kejang']
        ];
        T.forEach((d, i) => { if (ui.button('ty' + i, 50, 140 + i * 62, 220, 50, d[0], { active: S.ty === i, size: 15 })) S.ty = i; });
        const ty = S.ty; let act = idle, sad = 1, shake = 0, lab = '';
        const cyc = t % 4;
        if (ty === 0) { act = (x, y, i) => Math.hypot(x + 90, y + 40) < 45 ? 1 : idle(x, y, i, t); sad = 1; lab = 'satu area, sadar'; }
        if (ty === 1) { act = (x, y, i) => Math.hypot(x - 10, y - 50) < 60 ? 1 : idle(x, y, i, t); sad = 0.4; lab = 'temporal/frontal, kesadaran terganggu'; }
        if (ty === 2) { const on = cyc < 1.5; act = (x, y, i) => on ? 0.9 : idle(x, y, i, t); sad = on ? 0.05 : 1; lab = on ? 'beberapa detik hilang sadar…' : '…lalu langsung normal lagi'; }
        if (ty === 3) { act = () => 1; sad = 0.03; const ton = cyc < 1.6; lab = ton ? 'tonik: kaku' : 'klonik: menyentak'; shake = ton ? 0 : Math.sin(t * 40) * 4; }
        if (ty === 4) {
          const fl = Math.floor(t * 8) % 2 === 0; const on = cyc > 1.2;
          for (let r = 0; r < 4; r++) circle(330, 170, 14 + r * 8, rgba('#FDE047', fl ? 0.35 - r * 0.07 : 0.04));
          circle(330, 170, 10, fl ? '#FEF9C3' : '#57534E');
          text('cahaya strobo', 330, 210, { size: 12, align: 'center', color: C.sub });
          act = (x, y, i) => on ? 1 : idle(x, y, i, t); sad = on ? 0.2 : 1; lab = on ? 'kejang dipicu cahaya' : 'kena cahaya berkedip…';
        }
        brain(480 + shake, 300, 0.95, act, { labels: ty === 1 });
        text(lab, 480, 430, { size: 15, weight: 700, align: 'center', color: C.warn });
        meter(340, 460, 280, sad);
        const d = T[ty];
        panel(720, 140, 500, 380, { fill: '#2A1A24', stroke: C.maroon2 });
        text(d[0], 744, 180, { size: 24, weight: 800, color: C.rose });
        text('Ciri', 744, 222, { size: 13, weight: 700, color: C.sub });
        let y = 232 + wrap(d[1], 744, 232, 452, { size: 17, lh: 24 });
        text('Catatan', 744, y + 22, { size: 13, weight: 700, color: C.sub });
        y += 32 + wrap(d[2], 744, y + 32, 452, { size: 17, lh: 24 });
        if (ty === 3) wrap('Lidah tergigit inilah yang jadi kasus di modul SK10-B.', 744, y + 12, 452, { size: 14, lh: 19, color: C.warn });
      }
    },
    /* 3 */
    {
      title: 'Dari tipe kejang ke sindrom epilepsi', dur: 16,
      caps: [
        'Diagnosis epilepsi bertingkat. Level 1: tentukan dulu tipe kejangnya: fokal, umum, atau tidak diketahui. Dua scene tadi semuanya ada di level ini.',
        'Level 2: tipe epilepsi pasien: umum, fokal, kombinasi, atau tidak diketahui. Contoh tipe kombinasi di materi: sindrom Dravet dan Lennox–Gastaut.',
        'Level 3: sindrom epilepsi. Contohnya: absence anak, absence remaja, juvenile myoclonic epilepsy (JME, terkait mutasi genetik), dan epilepsi tonik-klonik saja.'
      ],
      ask: 'Sebutkan dua contoh tipe epilepsi kombinasi.',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999)); const t = performance.now() / 1000;
        const cols = [
          ['Level 1', 'Tipe kejang', ['Fokal', 'Umum', 'Tidak diketahui']],
          ['Level 2', 'Tipe epilepsi', ['Umum', 'Fokal', 'Kombinasi', 'Tidak diketahui']],
          ['Level 3', 'Sindrom epilepsi', ['Absence anak', 'Absence remaja', 'Juvenile myoclonic (JME)', 'Tonik-klonik saja']]
        ];
        cols.forEach((c, i) => {
          const X = 60 + i * 400, a = seg(p, i / 3, i / 3 + 0.1); const on = k === i;
          alpha(a, () => {
            panel(X, 140, 360, 74, { fill: on ? C.maroon : C.panel, stroke: on ? C.rose : C.border });
            text(c[0], X + 180, 168, { size: 13, align: 'center', color: C.rose });
            text(c[1], X + 180, 196, { size: 20, weight: 800, align: 'center' });
            c[2].forEach((s, j) => alpha(seg(p, i / 3 + 0.04 + j * 0.03, i / 3 + 0.1 + j * 0.03), () => {
              const yy = 236 + j * 62; const hot = (i === 1 && j === 2) || (i === 2 && j === 2);
              panel(X + 20, yy, 320, 50, { fill: hot && on ? '#2A1A24' : C.panel2, stroke: hot && on ? C.maroon2 : C.border, shadow: false });
              text(s, X + 180, yy + 30, { size: 16, weight: 600, align: 'center' });
            }));
            if (i < 2) { arrow(X + 362, 177, X + 398, 177, { color: C.maroon2, p: seg(p, i / 3 + 0.25, i / 3 + 0.33) }); }
          });
        });
        if (k === 1) alpha(seg(p, 0.5, 0.6), () => { panel(460, 486, 360, 44, { fill: '#2A1A24', stroke: C.warn, r: 10 }); text('Kombinasi: Dravet, Lennox–Gastaut', 640, 514, { size: 15, weight: 700, align: 'center', color: C.warn }); });
        if (k === 2) alpha(seg(p, 0.8, 0.9), () => { panel(860, 486, 360, 44, { fill: '#2A1A24', stroke: C.warn, r: 10 }); text('JME: penyebab genetik', 1040, 514, { size: 15, weight: 700, align: 'center', color: C.warn }); });
        // pulsa mengalir antar level
        for (let i = 0; i < 2; i++) { if (k > i) { const ph = (t * 0.8 + i * 0.3) % 1; circle(lerp(60 + i * 400 + 362, 60 + i * 400 + 398, ph), 177, 4, C.rose); } }
      }
    },
    /* 4 */
    {
      title: 'Pemeriksaan epilepsi: subjektif, objektif, penunjang', dur: 21,
      caps: [
        'Subjektif: benarkah itu kejang, pernah kejang sebelumnya? Obat, alkohol/obat terlarang, imunosupresi (imun ditekan). Kejadian sebelum kejang dan keterangan saksi. Patuh minum obat?',
        'Objektif: tanda vital, cari cedera akibat jatuh, lalu pemeriksaan neurologis: saraf kranial, status mental, motorik, refleks, sensorik, dan koordinasi.',
        'Penunjang: EEG (rekam listrik otak) mencari discharge epileptiform. Lab: Na, Ca, Mg, K, glukosa, ginjal/hati, toksikologi. Pungsi lumbal bila curiga infeksi SSP. MRI pilihan; CT untuk kalsifikasi, fraktur.'
      ],
      ask: 'Kapan pungsi lumbal dilakukan, dan pencitraan apa yang jadi pilihan?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999)); const lp = (p * 3) % 1; const t = performance.now() / 1000;
        const COL = [
          ['Subjektif', ['Benar kejang? Riwayat kejang sebelumnya', 'Obat, alkohol/obat terlarang, imunosupresi', 'Kejadian sebelum kejang; keterangan saksi', 'Kepatuhan minum obat']],
          ['Objektif', ['Tanda vital', 'Cedera akibat jatuh', 'Neurologis: saraf kranial, status mental, motorik, refleks, sensorik, koordinasi']],
          ['Penunjang', ['EEG: discharge epileptiform', 'Lab: Na, Ca, Mg, K, glukosa; ginjal/hati; toksikologi', 'Pungsi lumbal bila curiga infeksi SSP (sistem saraf pusat)', 'MRI (pilihan), CT (kalsifikasi, fraktur)']]
        ];
        COL.forEach((c, i) => {
          const X = 40 + i * 405, on = i === k;
          panel(X, 130, 390, 406, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border });
          alpha(on ? 1 : (i < k ? 0.6 : 0.3), () => {
            text(c[0], X + 20, 162, { size: 20, weight: 800, color: C.rose });
            // ilustrasi
            const iy = 220;
            if (i === 0) {
              person(X + 90, iy + 28, 0.8, { color: '#94A3B8' }); person(X + 200, iy + 28, 0.8, { color: '#64748B' });
              text('saksi', X + 200, iy + 50, { size: 11, align: 'center', color: C.sub });
              text('dokter', X + 90, iy + 50, { size: 11, align: 'center', color: C.sub });
              if (on) { const b = Math.floor(t * 1.2) % 2; const bx = b ? X + 220 : X + 120; panel(bx, iy - 46, 150, 30, { fill: '#0F172A', stroke: C.border, r: 10, shadow: false }); text(b ? '"dia tiba-tiba kaku…"' : '"apa yang terjadi?"', bx + 75, iy - 26, { size: 12, align: 'center' }); }
            }
            if (i === 1) {
              ctx.beginPath(); for (let j = 0; j <= 160; j++) { const ph = (j / 40 + t) % 1; const v = ph < 0.1 ? Math.sin(ph / 0.1 * Math.PI) * 26 : 0; ctx[j ? 'lineTo' : 'moveTo'](X + 30 + j, iy + 10 - v); } ctx.strokeStyle = C.ok; ctx.lineWidth = 2; ctx.stroke();
              text('tanda vital', X + 110, iy + 40, { size: 11, align: 'center', color: C.sub });
              ctx.save(); ctx.translate(X + 300, iy + 6); ctx.rotate(on ? Math.sin(t * 4) * 0.4 - 0.3 : -0.3); rr(-4, -2, 8, 50, 3); ctx.fillStyle = '#CBD5E1'; ctx.fill(); rr(-18, -10, 36, 14, 6); ctx.fillStyle = '#F87171'; ctx.fill(); ctx.restore();
              text('refleks', X + 300, iy + 66, { size: 11, align: 'center', color: C.sub });
            }
            if (i === 2) {
              ctx.beginPath(); for (let j = 0; j <= 330; j++) { const x = X + 30 + j; let v = Math.sin(j * 0.18 + t * 6) * 6; if (j > 150 && j < 250) v += Math.sin(j * 0.9 + t * 25) * 22; ctx[j ? 'lineTo' : 'moveTo'](x, iy + 10 + v); } ctx.strokeStyle = C.warn; ctx.lineWidth = 2; ctx.stroke();
              text('EEG: discharge epileptiform', X + 195, iy + 50, { size: 11, align: 'center', color: C.warn });
            }
            bullets(c[1], X + 22, 296, 350, { size: 15, lh: 20, gap: 10, show: j => on ? seg(lp, 0.08 + j * 0.15, 0.2 + j * 0.15) : 1 });
          });
        });
      }
    },
    /* 5 */
    {
      title: 'Cara kerja obat antiepilepsi (AED)', dur: 20,
      caps: [
        'AED punya beberapa cara kerja. Yang paling banyak: memblok kanal natrium. Contoh: fenitoin, karbamazepin, okskarbazepin; topiramat juga, plus memperkuat GABA.',
        'Jalur lain: memperkuat sistem GABA yang menghambat (klonazepam, vigabatrin), blok kanal kalsium + GABA (fenobarbital, primidon), kurangi glutamat (lamotrigin, felbamat). Valproat: augmentasi GABA, reseptor NMDA.',
        'Pilihan utama tonik-klonik: fenitoin, karbamazepin, asam valproat, lamotrigin. Absence: etosuksimid, valproat, lamotrigin, klonazepam. Status epileptikus: lorazepam 4–8 mg atau diazepam 10 mg IV.'
      ],
      ask: 'Apa mekanisme kerja fenitoin dan karbamazepin?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999)); const lp = (p * 3) % 1; const t = performance.now() / 1000;
        if (k < 2) {
          // membran neuron
          const Y0 = 300;
          ctx.fillStyle = '#3B2A3A'; ctx.fillRect(60, Y0 - 18, 1160, 36);
          text('luar sel', 70, 150, { size: 13, color: C.sub }); text('dalam neuron', 70, 520, { size: 13, color: C.sub });
          const CH = [['Kanal natrium', 220, '#60A5FA', 'Na⁺'], ['Kanal kalsium', 520, '#FBBF24', 'Ca²⁺'], ['Reseptor GABA', 820, '#34D399', 'GABA'], ['Glutamat / NMDA', 1080, '#F472B6', 'Glu']];
          CH.forEach((c, i) => {
            const x = c[1];
            rr(x - 30, Y0 - 26, 22, 52, 6); ctx.fillStyle = c[2]; ctx.fill(); rr(x + 8, Y0 - 26, 22, 52, 6); ctx.fill();
            text(c[0], x, 184, { size: 15, weight: 700, align: 'center', color: c[2] });
            let blocked = false, boost = false;
            if (k === 0 && i === 0) blocked = seg(lp, 0.2, 0.4) > 0.5;
            if (k === 1 && i === 1) blocked = seg(lp, 0.15, 0.3) > 0.5;
            if (k === 1 && i === 2) boost = seg(lp, 0.15, 0.3) > 0.5;
            if (k === 1 && i === 3) blocked = seg(lp, 0.15, 0.3) > 0.5;
            const dimc = k === 0 && i > 0;
            alpha(dimc ? 0.3 : 1, () => {
              if (i < 2) {
                for (let j = 0; j < 5; j++) { const ph = (t * 0.6 + j / 5) % 1; const y = blocked ? lerp(210, Y0 - 34, Math.min(ph, 0.9)) : lerp(210, 470, ph); circle(x + Math.sin(j * 2) * 6, y, 6, c[2]); }
                text(c[3], x + 50, 240, { size: 13, weight: 700, color: c[2] });
              } else if (i === 2) {
                const n = boost ? 7 : 3; for (let j = 0; j < n; j++) { const ph = (t * 0.5 + j / n) % 1; circle(x + Math.sin(j * 3) * 26, lerp(220, Y0 - 30, ph), 5, c[2]); }
                if (boost) { circle(x, Y0, 46 + Math.sin(t * 4) * 4, null, rgba('#34D399', 0.7), 3); text('efek menghambat ↑', x, 420, { size: 14, weight: 700, align: 'center', color: C.ok }); }
              } else {
                const n = blocked ? 2 : 6; for (let j = 0; j < n; j++) { const ph = (t * 0.6 + j / n) % 1; circle(x + Math.sin(j * 3) * 26, lerp(220, Y0 - 30, ph), 5, c[2]); }
                if (blocked) text('glutamat ↓', x, 420, { size: 14, weight: 700, align: 'center', color: C.ok });
              }
              if (blocked && i < 2) { rr(x - 22, Y0 - 50, 44, 26, 8); ctx.fillStyle = '#F1F5F9'; ctx.fill(); text('AED', x, Y0 - 32, { size: 12, weight: 800, align: 'center', color: '#0B1120' }); text('DIBLOK', x, 420, { size: 14, weight: 700, align: 'center', color: C.ok }); }
            });
          });
          const drugs = k === 0 ? [['Fenitoin, karbamazepin, okskarbazepin', 220, 448], ['Topiramat: natrium + GABA', 220, 484]] : [['Fenobarbital, primidon (+GABA)', 520, 448], ['Gabapentin: modulasi kalsium (+GABA)', 520, 484], ['Klonazepam, vigabatrin', 820, 448], ['Lamotrigin, felbamat', 1100, 448], ['Asam valproat: GABA + NMDA', 980, 500]];
          drugs.forEach((d, i) => alpha(seg(lp, 0.4 + i * 0.08, 0.5 + i * 0.08), () => pill(d[0], clamp(d[1], 190, 1120), d[2], { align: 'center', size: 12, fill: '#1F2937', stroke: C.border })));
          if (k === 0) alpha(seg(lp, 0.6, 0.75), () => text('Lamotrigin, etosuksimid: blok natrium + kalsium', 640, 520, { size: 13, align: 'center', color: C.sub }));
        } else {
          const B = [['Kejang tonik-klonik', ['Fenitoin', 'Karbamazepin', 'Asam valproat', 'Lamotrigin'], 'Pilihan utama'], ['Kejang absence', ['Etosuksimid', 'Asam valproat', 'Lamotrigin', 'Klonazepam'], 'Pilihan utama'], ['Status epileptikus', ['Lorazepam 4–8 mg IV', 'Diazepam 10 mg IV'], 'Pilihan utama']];
          B.forEach((b, i) => alpha(seg(lp, i * 0.15, i * 0.15 + 0.15), () => {
            const X = 50 + i * 400; panel(X, 140, 380, 300, { fill: i === 2 ? '#2A1A24' : C.panel, stroke: i === 2 ? C.bad : C.maroon2 });
            text(b[2], X + 20, 168, { size: 12, weight: 700, color: C.sub }); text(b[0], X + 20, 196, { size: 20, weight: 800, color: i === 2 ? C.bad : C.rose });
            b[1].forEach((d, j) => { circle(X + 28, 236 + j * 48, 6, C.maroon2); text(d, X + 46, 242 + j * 48, { size: 18 }); });
          }));
          alpha(seg(lp, 0.55, 0.7), () => { panel(50, 460, 1180, 60, { fill: '#2A1A24', stroke: C.warn }); text('Penyakit hati yang sudah ada bisa memperberat efek samping obat antiepilepsi.', 640, 497, { size: 17, weight: 700, align: 'center', color: C.warn }); });
        }
      }
    },
    /* 6 */
    {
      title: 'Obat lini utama satu per satu', dur: 30,
      caps: [
        'Fenitoin: pembesaran gingiva (gusi tumbuh menutupi gigi), hirsutisme (rambut berlebih), ataksia. Leukopenia (leukosit rendah) → infeksi naik, penyembuhan lambat, gusi berdarah. Juga osteoporosis, SJS.',
        'Karbamazepin: xerostomia (mulut kering), infeksi, penyembuhan lambat, gusi berdarah (leukopenia + trombositopenia), ataksia, anemia aplastik (sumsum gagal bikin sel darah). Interaksi: eritromisin, propoksifen.',
        'Asam valproat: agregasi trombosit turun → perdarahan berlebih, petekie (bintik darah kecil). Juga mengantuk, infeksi, hepatotoksik (merusak hati). Interaksi: aspirin, NSAID lain. Hindari bila sumsum/hati bermasalah.',
        'Lamotrigin: ataksia (gerak tidak terkoordinasi), jadi pasien mungkin perlu dibantu naik dan turun kursi dental. Ada risiko ruam sampai sindrom Stevens–Johnson (SJS, reaksi berat kulit dan mukosa).',
        'Alternatif: fenobarbital (sedasi, induksi enzim hati), primidon (ataksia, vertigo → risiko jatuh), topiramat (gangguan kognitif), gabapentin (pusing), felbamat (anemia aplastik, SJS), etosuksimid (SJS, diskrasia darah).'
      ],
      ask: 'Obat apa yang berinteraksi dengan aspirin dan NSAID? Apa risikonya?',
      draw(G, p) {
        const k = Math.min(4, Math.floor(p * 5 * 0.999)); const lp = (p * 5) % 1; const t = performance.now() / 1000;
        if (k < 4) {
          const names = ['Fenitoin', 'Karbamazepin', 'Asam valproat', 'Lamotrigin'];
          names.forEach((n, i) => pill(n, 60 + i * 150, 140, { size: 13, fill: i === k ? C.maroon : '#1F2937', stroke: i === k ? C.rose : C.border }));
          const gw = seg(lp, 0.1, 0.5);
          const P = k === 3 ? null : mouth(300, 340, 0.95, { gingivaU: k === 0 ? mix('#D07C84', '#E06C7A', gw) : undefined, gingivaL: k === 0 ? mix('#D07C84', '#E06C7A', gw) : undefined, mucosa: k === 1 ? mix('#7A2E3A', '#C9A3A8', seg(lp, 0.1, 0.5)) : undefined, tongue: k === 1 ? mix('#C9636E', '#B8868B', seg(lp, 0.1, 0.5)) : undefined });
          if (k === 0) { ellipse(300, P.gingU[1] + 6, 120, 6 + 12 * gw, 0, rgba('#F472B6', 0.85)); ellipse(300, P.gingL[1] - 6, 120, 6 + 12 * gw, 0, rgba('#F472B6', 0.85)); text('gingiva makin menutupi gigi', 300, 480, { size: 14, weight: 700, align: 'center', color: '#F472B6' }); }
          if (k === 1) { for (let i = 0; i < 7; i++) line(200 + i * 30, 300 + (i % 2) * 70, 212 + i * 30, 312 + (i % 2) * 70, '#E7E5E4', 2); text('mulut kering (xerostomia)', 300, 480, { size: 14, weight: 700, align: 'center', color: C.warn }); }
          if (k === 2) { const n = Math.floor(seg(lp, 0.1, 0.6) * 22); for (let i = 0; i < n; i++) circle(190 + (i * 53) % 220, 250 + (i * 29) % 140, 3.2, '#7F1D1D'); for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; circle(250 + i * 50, P.gingL[1] + 8 + ph * 30, 4, rgba('#B91C1C', 1 - ph)); } text('petekie + gusi berdarah', 300, 480, { size: 14, weight: 700, align: 'center', color: C.bad }); }
          if (k === 3) {
            // kursi dental + pasien goyah
            // kursi dental
            rr(130, 390, 320, 24, 10); ctx.fillStyle = '#475569'; ctx.fill(); rr(270, 414, 40, 50, 6); ctx.fill(); rr(200, 460, 180, 14, 7); ctx.fill();
            ctx.save(); ctx.translate(140, 392); ctx.rotate(-1.1); rr(0, -12, 150, 24, 10); ctx.fillStyle = '#475569'; ctx.fill(); ctx.restore();
            text('kursi dental', 290, 505, { size: 12, align: 'center', color: C.sub });
            const wob = Math.sin(t * 3) * 0.14; ctx.save(); ctx.translate(430, 380); ctx.rotate(wob); person(0, 0, 1.2, { color: '#94A3B8' }); ctx.restore();
            text('pasien goyah (ataksia)', 430, 230, { size: 13, weight: 700, align: 'center', color: C.warn });
            person(530, 380, 1.1, { color: '#F9A8D4' }); arrow(505, 330, 462, 330, { color: C.rose });
            text('dibantu', 530, 440, { size: 12, align: 'center', color: C.rose });
            text('bantu naik-turun kursi', 300, 535, { size: 14, weight: 700, align: 'center', color: C.rose });
          }
          const D = [
            [['Mulut', 'Pembesaran gingiva, gusi berdarah'], ['Darah', 'Leukopenia → infeksi naik, sembuh lambat'], ['Lain', 'Hirsutisme, ataksia, osteoporosis, SJS'], ['Mekanisme', 'Blok kanal natrium']],
            [['Mulut', 'Xerostomia, gusi berdarah'], ['Darah', 'Leukopenia, trombositopenia, anemia aplastik'], ['Interaksi', 'Eritromisin, propoksifen'], ['Lain', 'Ataksia, osteoporosis, SJS']],
            [['Mulut', 'Perdarahan berlebih, petekie, gusi berdarah'], ['Darah', 'Agregasi trombosit turun; leukopenia, trombositopenia'], ['Interaksi', 'Aspirin dan NSAID lain → perdarahan makin berat'], ['Lain', 'Mengantuk, hepatotoksik; hindari bila sumsum/hati bermasalah']],
            [['Di klinik', 'Ataksia → bantu naik-turun kursi dental'], ['Kulit/mukosa', 'Ruam, risiko sindrom Stevens–Johnson'], ['Mekanisme', 'Blok kanal natrium + kalsium, kurangi glutamat'], ['Posisi', 'Pilihan utama tonik-klonik dan absence']]
          ];
          D[k].forEach((r, i) => alpha(seg(lp, 0.1 + i * 0.12, 0.22 + i * 0.12), () => {
            const Y = 140 + i * 98; const hot = (k === 2 && i === 2) || (k === 1 && i === 2) || (k === 3 && i === 0) || (k === 0 && i === 0);
            card(640, Y, 580, 86, r[0], r[1], { on: hot, col: hot ? C.warn : C.rose, bs: 16 });
          }));
        } else {
          const A = [['Fenobarbital', 'Sedasi, induksi enzim hati; interaksi depresan SSP'], ['Primidon', 'Ataksia, vertigo → risiko jatuh'], ['Topiramat', 'Gangguan kognitif'], ['Gabapentin', 'Pusing'], ['Okskarbazepin', 'Induksi enzim hati, lebih ringan dari karbamazepin'], ['Felbamat', 'Risiko anemia aplastik, SJS'], ['Etosuksimid', 'Risiko SJS, diskrasia darah (kelainan sel darah)'], ['Klonazepam', 'Interaksi: depresan SSP (penekan saraf pusat)'], ['Vigabatrin', 'Interaksi: depresan SSP']];
          A.forEach((a, i) => alpha(seg(lp, 0.03 + i * 0.05, 0.1 + i * 0.05), () => card(50 + (i % 3) * 400, 136 + Math.floor(i / 3) * 132, 380, 120, a[0], a[1], { bs: 15 })));
        }
      }
    },
    /* 7 */
    {
      title: 'Coba sendiri: cocokkan obat dengan efek dentalnya', dur: 6, interactive: true,
      caps: 'Seret tiap obat (kiri) ke efek dental yang paling khas (kanan). Benar = terkunci hijau. Salah = obat kembali ke tempatnya dan muncul petunjuk. Tombol Ulang untuk mulai lagi.',
      ask: 'Obat mana yang membuat pasien perlu dibantu naik-turun kursi dental?',
      init(S) {
        S.items = PAIRS.map((pr, i) => ({ id: i, x: 50, y: 138 + i * 58, w: 200, h: 48, hx: 50, hy: 138 + i * 58, locked: false }));
        S.msg = 'Seret obat ke kotak efek.'; S.mcol = C.sub;
      },
      draw(G, p, tt, S) {
        const TX = 640, TW = 580;
        TORDER.forEach((pi, j) => {
          const y = 136 + j * 58; const done = S.items[pi].locked;
          panel(TX, y, TW, 52, { fill: done ? rgba(C.ok, 0.15) : C.panel, stroke: done ? C.ok : C.border, shadow: false, r: 10 });
          wrap(PAIRS[pi][1], TX + 16, y + (wrapLines(PAIRS[pi][1], TW - 32, 15).length > 1 ? 7 : 16), TW - 32, { size: 15, lh: 19 });
        });
        // garis target
        S.items.forEach(it => { if (it.locked) { const j = TORDER.indexOf(it.id); line(it.x + it.w, it.y + 24, TX, 136 + j * 58 + 26, C.ok, 2); } });
        const rel = ui.drag(S.items);
        if (rel) {
          const cx = rel.x + rel.w / 2, cy = rel.y + rel.h / 2; let hitJ = -1;
          TORDER.forEach((pi, j) => { const y = 136 + j * 58; if (cx > TX - 140 && cx < TX + TW && cy > y - 3 && cy < y + 55) hitJ = j; });
          if (hitJ >= 0 && TORDER[hitJ] === rel.id) { rel.locked = true; rel.x = TX - 250; rel.y = 136 + hitJ * 58 + 2; S.msg = 'Benar! ' + HINT[rel.id]; S.mcol = C.ok; }
          else { rel.x = rel.hx; rel.y = rel.hy; if (hitJ >= 0) { S.msg = 'Belum tepat. ' + HINT[rel.id]; S.mcol = C.bad; } }
        }
        S.items.forEach(it => {
          panel(it.x, it.y, it.w, it.h, { fill: it.locked ? '#064E3B' : it.dragging ? C.maroon2 : C.maroon, stroke: it.locked ? C.ok : C.rose, r: 12 });
          text(PAIRS[it.id][0], it.x + it.w / 2, it.y + it.h / 2 + 6, { size: 17, weight: 700, align: 'center' });
        });
        const n = S.items.filter(i => i.locked).length;
        panel(40, 488, 1000, 50, { fill: '#0F172A', stroke: n === 6 ? C.ok : S.mcol, r: 10, shadow: false });
        wrap(n === 6 ? 'Semua cocok! Ingat: gingiva = fenitoin, mulut kering = karbamazepin, perdarahan = valproat, kursi dental = lamotrigin.' : S.msg, 56, 496, 970, { size: 14, lh: 18, color: n === 6 ? C.ok : C.text });
        text(n + ' / 6', 1080, 520, { size: 18, weight: 800, align: 'center', color: n === 6 ? C.ok : C.sub });
        if (ui.button('reset', 1130, 494, 100, 38, 'Ulang', { size: 13 })) this.init(S);
      }
    },
    /* 8 */
    {
      title: 'Penghentian obat, refrakter, dan terapi non-farmakologis', dur: 21,
      caps: [
        'Penghentian obat dipertimbangkan bila: kejang terkontrol penuh 1–5 tahun, kejangnya tunggal, pemeriksaan neurologis dan EEG normal. Umumnya setelah 2–4 tahun bebas kejang.',
        'Epilepsi refrakter (sulit dikontrol obat): sering butuh 3 AED atau lebih sekaligus, dan hingga 30% pasien resisten terhadap semua obat.',
        'Non-farmakologis: bedah (hipokampus/amigdala, lobektomi temporal = angkat sebagian lobus temporal), stimulasi: VNS (alatnya di dada kiri), DBS, RNS. Terapi gen masih diteliti.'
      ],
      ask: 'Berapa persen pasien yang resisten terhadap semua obat antiepilepsi?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999)); const lp = (p * 3) % 1; const t = performance.now() / 1000;
        if (k === 0) {
          const X0 = 100, X1 = 1180, Y = 250; const yr = v => lerp(X0, X1, v / 5);
          rr(yr(2), Y - 15, yr(4) - yr(2), 30, 10); ctx.fillStyle = rgba(C.ok, 0.2); ctx.fill(); ctx.strokeStyle = C.ok; ctx.lineWidth = 2; ctx.stroke();
          text('umumnya 2–4 tahun bebas kejang', (yr(2) + yr(4)) / 2, Y - 26, { size: 15, weight: 700, align: 'center', color: C.ok });
          rr(yr(1), Y + 44, yr(5) - yr(1), 14, 7); ctx.fillStyle = rgba(C.warn, 0.35); ctx.fill();
          text('kejang terkontrol penuh 1–5 tahun', (yr(1) + yr(5)) / 2, Y + 80, { size: 14, align: 'center', color: C.warn });
          line(X0, Y, X1, Y, C.sub, 3);
          for (let v = 0; v <= 5; v++) { line(yr(v), Y - 8, yr(v), Y + 8, C.sub, 2); text(v + ' th', yr(v), Y + 34, { size: 13, align: 'center', color: C.sub }); }
          const px = yr(5 * seg(lp, 0.05, 0.7)); circle(px, Y, 10, C.rose, '#fff', 2);
          const L = ['Kejang terkontrol penuh 1–5 tahun', 'Kejang tunggal', 'Neurologis dan EEG normal'];
          L.forEach((l, i) => alpha(seg(lp, 0.2 + i * 0.15, 0.3 + i * 0.15), () => { const X = 100 + i * 370; panel(X, 360, 340, 70, { fill: '#2A1A24', stroke: C.ok }); text('✓', X + 24, 404, { size: 24, weight: 800, color: C.ok }); text(l, X + 50, 401, { size: 16, weight: 600 }); }));
          alpha(seg(lp, 0.75, 0.9), () => text('Ketiganya harus terpenuhi, lalu umumnya setelah 2–4 tahun bebas kejang.', 640, 480, { size: 16, align: 'center', color: C.warn, weight: 700 }));
        }
        if (k === 1) {
          text('Ilustrasi 10 pasien: hingga 3 dari 10 (30%) resisten terhadap semua obat', 640, 160, { size: 18, weight: 700, align: 'center', color: C.rose });
          for (let i = 0; i < 10; i++) { const res = i >= 7; const a = seg(lp, 0.05 + i * 0.03, 0.12 + i * 0.03); alpha(a, () => person(170 + i * 105, 310, 1.1, { color: res && lp > 0.45 ? C.bad : '#94A3B8' })); }
          alpha(seg(lp, 0.45, 0.6), () => { text('hingga 30%', 1065, 370, { size: 20, weight: 800, align: 'center', color: C.bad }); });
          alpha(seg(lp, 0.6, 0.75), () => {
            panel(280, 410, 720, 100, { fill: '#2A1A24', stroke: C.maroon2 });
            ['AED 1', 'AED 2', 'AED 3'].forEach((s, i) => { rr(320 + i * 110, 438, 90, 40, 20); ctx.fillStyle = [C.maroon2, '#7C3AED', '#0EA5E9'][i]; ctx.fill(); text(s, 365 + i * 110, 464, { size: 14, weight: 700, align: 'center' }); });
            wrap('Sering butuh ≥3 AED sekaligus', 670, 446, 310, { size: 17, weight: 700, lh: 22 });
          });
        }
        if (k === 2) {
          // tubuh + otak
          ctx.save(); ctx.translate(330, 0);
          circle(0, 210, 62, '#475569'); rr(-90, 272, 180, 250, 40); ctx.fillStyle = '#475569'; ctx.fill(); rr(-20, 262, 40, 20, 6); ctx.fill();
          ctx.restore();
          // otak di kepala
          ctx.save(); ctx.translate(330, 205); ctx.scale(0.34, 0.34); ctx.beginPath(); ctx.ellipse(0, -6, 160, 108, 0, 0, Math.PI * 2); ctx.fillStyle = '#3B2A3A'; ctx.fill(); ctx.strokeStyle = '#F9A8D4'; ctx.lineWidth = 6; ctx.stroke();
          ctx.beginPath(); ctx.ellipse(10, 62, 92, 40, -0.08, 0, Math.PI * 2); ctx.fillStyle = seg(lp, 0.05, 0.2) > 0.5 ? rgba('#F87171', 0.5 + 0.3 * Math.sin(t * 4)) : '#43303F'; ctx.fill(); ctx.restore();
          // VNS: dada kiri pasien = kanan layar (pasien menghadap kita)
          alpha(seg(lp, 0.35, 0.5), () => {
            rr(372, 312, 34, 26, 6); ctx.fillStyle = '#CBD5E1'; ctx.fill();
            ctx.beginPath(); ctx.moveTo(389, 312); ctx.quadraticCurveTo(360, 280, 345, 262); ctx.strokeStyle = '#FDE047'; ctx.lineWidth = 2; ctx.stroke();
            const ph = (t % 1); circle(lerp(389, 345, ph), lerp(312, 262, ph), 3, '#FDE047');
            text('VNS', 430, 330, { size: 13, weight: 700, color: '#FDE047' });
          });
          alpha(seg(lp, 0.5, 0.65), () => { line(330, 150, 330, 200, '#FDE047', 2); circle(330, 200, 4, '#FDE047'); text('DBS / RNS', 350, 160, { size: 13, weight: 700, color: '#FDE047' }); });
          const R = [['Bedah', 'Hipokampus/amigdala; lobektomi temporal (angkat sebagian lobus temporal)', 0.05], ['VNS', 'Alat stimulasi saraf di dada kiri', 0.35], ['DBS, RNS', 'Teknik stimulasi saraf lain', 0.5], ['Terapi gen', 'Masih diteliti', 0.7]];
          R.forEach((r, i) => alpha(seg(lp, r[2], r[2] + 0.12), () => card(620, 140 + i * 98, 600, 86, r[0], r[1], { on: true, bs: 16 })));
        }
      }
    }
  ],
  quiz: [
    { q: 'Beda fokal sederhana dan fokal kompleks adalah…', o: ['Fokal sederhana pasien tetap sadar; fokal kompleks kesadarannya terganggu', 'Fokal sederhana hilang sadar; fokal kompleks tetap sadar', 'Keduanya selalu hilang sadar mendadak', 'Fokal kompleks hanya terjadi pada anak', 'Fokal sederhana selalu dipicu cahaya strobo'], a: 0, ex: ['Fokal sederhana: sadar dengan sentakan/sensasi. Fokal kompleks: kesadaran terganggu, aura, automatisme.', 'Terbalik: yang tetap sadar justru fokal sederhana.', 'Hilang sadar mendadak itu ciri tonik-klonik, bukan kedua tipe fokal.', 'Fokal kompleks justru tersering pada dewasa (lobus temporal/frontal).', 'Yang dipicu cahaya strobo itu tipe fotosensitif.'] },
    { q: 'Tipe kejang yang membaik sebelum dewasa adalah…', o: ['Absence', 'Tonik-klonik', 'Fokal kompleks', 'Fotosensitif', 'Fokal sederhana'], a: 0, ex: ['Absence: hilang sadar beberapa detik, melamun, tanpa bingung pasca-kejang, membaik sebelum dewasa.', 'Tonik-klonik catatannya gigit lidah, inkontinensia, dan bisa jadi status epileptikus.', 'Fokal kompleks justru tersering pada dewasa.', 'Fotosensitif dipicu cahaya strobo/pola kontras tinggi, bisa berbagai jenis kejang.', 'Fokal sederhana catatannya bisa menjalar (Jacksonian march).'] },
    { q: 'Contoh tipe epilepsi kombinasi menurut materi adalah…', o: ['Absence anak dan absence remaja', 'Sindrom Dravet dan Lennox–Gastaut', 'Juvenile myoclonic epilepsy', 'Fokal sederhana dan fokal kompleks', 'Meningitis dan ensefalitis'], a: 1, ex: ['Absence anak dan remaja adalah contoh sindrom epilepsi (level 3).', 'Tipe epilepsi kombinasi (level 2) dicontohkan dengan Dravet dan Lennox–Gastaut.', 'JME adalah sindrom epilepsi (level 3) dengan penyebab genetik.', 'Itu tipe kejang (level 1), bukan tipe epilepsi.', 'Meningitis dan ensefalitis adalah penyebab infeksi, bukan tipe epilepsi.'] },
    { q: 'Pungsi lumbal pada pemeriksaan pasien kejang dilakukan bila…', o: ['Curiga infeksi sistem saraf pusat', 'Selalu pada semua pasien', 'Mencari fraktur tulang kepala', 'Mengukur kadar natrium', 'Pasien tidak patuh minum obat'], a: 0, ex: ['Pungsi lumbal dilakukan bila curiga infeksi SSP.', 'Materi tidak menyebut pungsi lumbal untuk semua pasien; hanya bila curiga infeksi SSP.', 'Fraktur dicari dengan CT, bukan pungsi lumbal.', 'Natrium diperiksa lewat lab darah (Na, Ca, Mg, K, glukosa).', 'Kepatuhan minum obat digali lewat anamnesis (subjektif).'] },
    { q: 'Mekanisme kerja fenitoin dan karbamazepin adalah…', o: ['Memblok kanal natrium', 'Memperkuat sistem GABA saja', 'Augmentasi GABA dan reseptor NMDA', 'Memblok kanal kalsium saja', 'Menurunkan agregasi trombosit'], a: 0, ex: ['Fenitoin dan karbamazepin sama-sama memblok kanal natrium.', 'Memperkuat GABA saja itu klonazepam dan vigabatrin.', 'Augmentasi GABA dan reseptor NMDA itu mekanisme asam valproat.', 'Blok kanal kalsium (plus GABA) itu fenobarbital dan primidon.', 'Agregasi trombosit turun itu efek samping valproat, bukan mekanisme kerja.'] },
    { q: 'AED yang berinteraksi dengan aspirin dan NSAID lain adalah…', o: ['Fenitoin', 'Asam valproat', 'Lamotrigin', 'Topiramat', 'Gabapentin'], a: 1, ex: ['Fenitoin efek khasnya pembesaran gingiva dan leukopenia; interaksi aspirin tidak disebut.', 'Valproat sudah menurunkan agregasi trombosit; ditambah aspirin/NSAID, risiko perdarahan makin berat.', 'Lamotrigin efek pentingnya ataksia dan risiko sindrom Stevens–Johnson.', 'Topiramat efek pentingnya gangguan kognitif.', 'Gabapentin efek pentingnya pusing, sedasi, dan kelelahan.'] },
    { q: 'Pasien yang minum obat ini mungkin perlu dibantu naik dan turun kursi dental karena ataksia:', o: ['Lamotrigin', 'Karbamazepin', 'Asam valproat', 'Topiramat', 'Okskarbazepin'], a: 0, ex: ['Lamotrigin: ataksia, mungkin perlu dibantu naik-turun kursi dental; juga risiko SJS.', 'Karbamazepin yang paling khas: xerostomia dan interaksi eritromisin.', 'Valproat yang paling khas: perdarahan, petekie, interaksi aspirin/NSAID.', 'Topiramat: gangguan kognitif.', 'Okskarbazepin: induksi enzim hati, lebih ringan dari karbamazepin.'] },
    { q: 'Pada epilepsi refrakter, pasien yang resisten terhadap semua obat mencapai…', o: ['Hingga 30%', 'Hingga 5%', 'Hingga 10%', 'Hingga 50%', 'Hingga 90%'], a: 0, keep: true, ex: ['Hingga 30% pasien resisten terhadap semua obat; sering butuh ≥3 AED.', 'Angka 5% tidak ada di materi; yang benar hingga 30%.', 'Angka 10% tidak ada di materi; yang benar hingga 30%.', 'Angka 50% terlalu besar; materi menyebut hingga 30%.', 'Angka 90% jauh dari materi; yang benar hingga 30%.'] },
    { q: 'Karbamazepin berinteraksi dengan antibiotik berikut:', o: ['Eritromisin', 'Amoksisilin', 'Klindamisin', 'Metronidazol', 'Tetrasiklin'], a: 0, ex: ['Interaksi karbamazepin di tabel: eritromisin dan propoksifen.', 'Amoksisilin tidak disebut sebagai interaksi karbamazepin di materi.', 'Klindamisin tidak disebut di materi; yang disebut eritromisin.', 'Metronidazol tidak disebut di materi; yang disebut eritromisin.', 'Tetrasiklin tidak disebut di materi; yang disebut eritromisin.'] },
    { q: 'Obat antiepilepsi umumnya dipertimbangkan dihentikan setelah…', o: ['2–4 tahun bebas kejang, neurologis dan EEG normal', '1 minggu bebas kejang', 'Pasien merasa sudah sehat', 'Gusi mulai membesar', 'Ada aura'], a: 0, ex: ['Umumnya setelah 2–4 tahun bebas kejang, kejang terkontrol penuh, neurologis dan EEG normal.', '1 minggu terlalu singkat; patokannya tahunan (terkontrol 1–5 tahun).', 'Merasa sehat bukan kriteria di materi; patokannya bebas kejang bertahun-tahun dengan neurologis dan EEG normal.', 'Pembesaran gingiva itu efek samping fenitoin, bukan kriteria menghentikan obat.', 'Aura justru tanda mau kejang, bukan tanda boleh berhenti obat.'] }
  ]
});
