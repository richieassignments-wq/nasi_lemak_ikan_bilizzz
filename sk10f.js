const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, cellBlob, person } = G;

/* ---------- helper umum ---------- */
const rnd = i => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function card(x, y, w, h, title, body, o) {
  o = o || {};
  panel(x, y, w, h, { fill: o.fill || (o.on ? '#2A1A24' : C.panel), stroke: o.stroke || (o.on ? (o.col || C.maroon2) : C.border) });
  text(title, x + 16, y + 26, { size: o.ts || 15, weight: 700, color: o.col || C.rose });
  if (body) wrap(body, x + 16, y + 36, w - 32, { size: o.bs || 13, lh: (o.bs || 13) + 4, color: o.bc || C.text });
}
function bullets(list, x, y, w, o) {
  o = o || {}; const size = o.size || 15, lh = o.lh || size + 5;
  list.forEach(l => { circle(x + 5, y + size * 0.6, 4, o.dot || C.maroon2); y += wrap(l, x + 18, y, w - 18, { size, lh, color: o.color }) + (o.gap || 6); });
  return y;
}
function film(x, y, w, h, label, o) {
  o = o || {};
  panel(x, y, w, h, { fill: '#05080F', stroke: o.stroke || '#475569', r: 10 });
  if (label) text(label, x + 12, y + 22, { size: 13, weight: 700, color: o.col || C.sub });
}

/* radiografi rahang skematis (panoramik / periapikal) */
function pano(x, y, w, h, o) {
  o = o || {};
  const dens = o.dens == null ? 0.55 : o.dens, cort = o.cort == null ? 12 : o.cort, N = o.n || 7;
  const crest = h * 0.34;
  const boneCol = mix('#1F2937', '#D1D5DB', dens);
  ctx.save(); ctx.translate(x, y);
  // tulang
  ctx.save(); rr(0, crest, w, h - crest, 16); ctx.fillStyle = boneCol; ctx.fill(); ctx.clip();
  const tb = o.trab || 'normal';
  if (tb === 'normal' || tb === 'sparse') {
    const n = tb === 'normal' ? Math.round(w * h / 900) : Math.round(w * h / 4200);
    ctx.strokeStyle = tb === 'normal' ? 'rgba(0,0,0,0.38)' : 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2;
    for (let i = 0; i < n; i++) { const a = rnd(i) * w, b = crest + rnd(i + 99) * (h - crest), an = rnd(i + 7) * Math.PI; ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(a + Math.cos(an) * 12, b + Math.sin(an) * 12); ctx.stroke(); }
  } else if (tb === 'granular') {
    const n = Math.round(w * h / 60);
    for (let i = 0; i < n; i++) { ctx.fillStyle = rnd(i + 3) > 0.5 ? 'rgba(0,0,0,0.35)' : 'rgba(255,255,255,0.18)'; ctx.fillRect(rnd(i) * w, crest + rnd(i + 51) * (h - crest), 2, 2); }
  }
  // kanalis mandibula
  if (o.canal !== false && h > 150) {
    const cy = h - cort - 22; const cl = o.canal || 1.2;
    ctx.fillStyle = mix(boneCol, '#000000', 0.45); ctx.fillRect(0, cy - 6, w, 12);
    ctx.strokeStyle = rgba('#FFFFFF', Math.min(1, 0.25 + cl * 0.18)); ctx.lineWidth = cl; line(0, cy - 6, w, cy - 6, ctx.strokeStyle, cl); line(0, cy + 6, w, cy + 6, rgba('#FFFFFF', Math.min(1, 0.25 + cl * 0.18)), cl);
  }
  // korteks inferior
  if (cort > 0) { ctx.fillStyle = mix(boneCol, '#FFFFFF', o.cortB == null ? 0.55 : o.cortB); ctx.fillRect(0, h - cort, w, cort); }
  // brown tumor
  if (o.tumor) { ellipse(w * o.tumor[0], h * o.tumor[1], 30, 22, 0, 'rgba(5,8,15,0.75)', 'rgba(255,255,255,0.35)', 1.5); }
  ctx.restore();
  // gigi
  const slot = w / N; const sizes = o.sizes || [];
  for (let i = 0; i < N; i++) {
    const sz = sizes[i] || 1;
    const cx = slot * (i + 0.5);
    const tw = slot * 0.6 * sz * (o.gap ? 0.78 : 1);
    const crownH = h * 0.2 * sz, top = crest - crownH - 6 - (o.supra || 0);
    const rootL = (h - crest) * 0.48 * (o.root == null ? 1 : o.root) * (o.rootVar ? (0.45 + rnd(i + 5) * 0.6) : 1);
    const rootTop = crest - 8 - (o.supra || 0) * 0.3;
    const rootCol = mix(boneCol, '#F3F4F6', o.rootVis == null ? 0.65 : o.rootVis);
    // bone loss (periodontitis)
    if (o.loss && (i < 2 || i > N - 3)) { ctx.beginPath(); ctx.moveTo(cx - tw * 0.9, crest - 1); ctx.lineTo(cx + tw * 0.9, crest - 1); ctx.lineTo(cx + tw * 0.25, crest + rootL * 0.75); ctx.lineTo(cx - tw * 0.25, crest + rootL * 0.75); ctx.closePath(); ctx.fillStyle = '#05080F'; ctx.fill(); }
    // lamina dura
    if (o.ld == null || o.ld > 0) { rr(cx - tw * 0.36, rootTop, tw * 0.72, rootL + 8, 10); ctx.strokeStyle = rgba('#FFFFFF', 0.9); ctx.lineWidth = o.ld == null ? 2.5 : o.ld; ctx.stroke(); }
    // akar
    ctx.save(); if (o.rootVar) { ctx.translate(cx, rootTop); ctx.rotate((rnd(i + 11) - 0.5) * 0.35); ctx.translate(-cx, -rootTop); }
    rr(cx - tw * 0.3, rootTop, tw * 0.6, rootL, 9); ctx.fillStyle = rootCol; ctx.fill();
    ctx.restore();
    // mahkota
    const tc = mix('#D1D5DB', '#FFFFFF', o.toothBright || 0);
    rr(cx - tw / 2, top, tw, crownH + 8, 7); ctx.fillStyle = tc; ctx.fill();
    const en = o.enamel === 'thin' ? 3 : o.enamel === 'hypo' ? 4 : 9;
    rr(cx - tw / 2, top, tw, en, 4); ctx.fillStyle = o.enamel === 'hypo' ? '#9CA3AF' : '#FFFFFF'; ctx.fill();
    if (o.enamel === 'hypo') { for (let j = 0; j < 4; j++) circle(cx - tw * 0.35 + j * tw * 0.23, top + 6 + (j % 2) * 5, 2.5, '#4B5563'); }
    // pulpa
    const pw = tw * (o.pulp || 0.16);
    rr(cx - pw / 2, top + crownH * 0.35, pw, crownH * 0.6 + rootL * 0.85, pw / 2); ctx.fillStyle = mix(boneCol, '#000000', 0.55); ctx.fill();
  }
  ctx.restore();
}

/* mandibula tampak samping; L = faktor panjang */
function mandSide(cx, cy, s, L, o) {
  o = o || {}; L = L || 1;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.beginPath();
  ctx.moveTo(10, 0); ctx.lineTo(-230 * L, -8); ctx.quadraticCurveTo(-262 * L, -14, -254 * L, -60);
  ctx.lineTo(-246 * L, -160 * L); ctx.lineTo(-226 * L, -162 * L); ctx.lineTo(-214 * L, -120 * L); ctx.lineTo(-190 * L, -150 * L); ctx.lineTo(-170 * L, -95);
  ctx.lineTo(-160 * L, -60); ctx.lineTo(-8, -62); ctx.quadraticCurveTo(14, -50, 10, 0); ctx.closePath();
  ctx.fillStyle = o.fill || '#CBD5E1'; ctx.fill(); ctx.strokeStyle = o.stroke || '#F8FAFC'; ctx.lineWidth = 2; ctx.stroke();
  circle(-236 * L, -164 * L, 10, o.fill || '#CBD5E1', o.stroke || '#F8FAFC', 2);
  if (o.teeth !== false) {
    const n = 7, x0 = -150 * L, x1 = -12; const st = (x1 - x0) / (n - 1);
    for (let i = 0; i < n; i++) { rr(x0 + i * st - 9, -88 - (o.supra || 0), 18, 28 + (o.supra || 0), 5); ctx.fillStyle = '#F1F5F9'; ctx.fill(); }
  }
  ctx.restore();
  return { cond: [cx - 236 * L * s, cy - 164 * L * s], ramus: [cx - 246 * L * s, cy - 100 * s], body: [cx - 100 * L * s, cy - 20 * s] };
}

/* tulang panjang: rakitis = cupping, fraying, melengkung */
function longBone(x, y, h, r) {
  const bow = r ? 26 : 0;
  ctx.save(); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y + 30); ctx.quadraticCurveTo(x + bow * 2, y + h / 2, x, y + h - 30); ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 30; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y + 40); ctx.quadraticCurveTo(x + bow * 2, y + h / 2, x, y + h - 40); ctx.strokeStyle = '#64748B'; ctx.lineWidth = 12; ctx.stroke();
  [[y, 1], [y + h, -1]].forEach(([yy, d]) => {
    ctx.beginPath(); ctx.moveTo(x - 15, yy + d * 34); ctx.lineTo(x - 30, yy + d * 6); ctx.lineTo(x + 30, yy + d * 6); ctx.lineTo(x + 15, yy + d * 34); ctx.closePath(); ctx.fillStyle = '#CBD5E1'; ctx.fill();
    ellipse(x, yy - d * 12, 30, 16, 0, '#E2E8F0');
    if (r) {
      ctx.beginPath(); ctx.ellipse(x, yy + d * 6, 26, 9, 0, d > 0 ? 0 : Math.PI, d > 0 ? Math.PI : Math.PI * 2); ctx.fillStyle = '#05080F'; ctx.fill();
      for (let i = 0; i < 7; i++) line(x - 26 + i * 8.6, yy + d * 6, x - 26 + i * 8.6 + (i % 2 ? 3 : -3), yy + d * 18, '#05080F', 2);
    }
  });
  ctx.restore();
}

/* wajah sederhana untuk kasus klinis */
function face(cx, cy, k, s) {
  s = s || 1; ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  const fw = k === 'cush' ? 92 : 70, jaw = k === 'akro' ? 1.35 : 1;
  const skin = k === 'add' ? '#A0705C' : '#D6A58E';
  if (k === 'hiper') { ellipse(0, 128 * jaw, 46, 20, 0, rgba('#F59E0B', 0.7)); }
  rr(-26, 70, 52, 60, 10); ctx.fillStyle = skin; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, fw, 90, 0, Math.PI, Math.PI * 2); ctx.ellipse(0, 0, fw, 90 * jaw, 0, 0, Math.PI); ctx.fillStyle = skin; ctx.fill();
  const er = k === 'hiper' ? 12 : 8;
  [-28, 28].forEach(ex => { circle(ex, -20, er, '#F8FAFC'); circle(ex, -20, 4, '#1E293B'); if (k === 'hipo') line(ex - 10, -26, ex + 10, -26, '#7C5A4A', 3); });
  ctx.beginPath(); ctx.ellipse(0, 42 * jaw, 26, 10, 0, 0, Math.PI * 2); ctx.fillStyle = k === 'add' ? '#3F2A2A' : '#B45563'; ctx.fill();
  if (k === 'akro' || k === 'hipo') ellipse(0, 46 * jaw, 22, 8, 0, '#E58A9A');
  if (k === 'add') for (let i = 0; i < 8; i++) circle(-20 + i * 6, 40 + Math.sin(i) * 4, 3, '#1C1917');
  if (k === 'cush') { line(-60, 60, -45, 80, '#9D174D', 3); line(55, 60, 42, 82, '#9D174D', 3); }
  ctx.restore();
}

/* ---------- data interaktif ---------- */
const GL = {
  pit: { n: 'Pituitari (hipofisis)', xy: [700, 176], lab: 'Prolaktin, IGF-1', tes: 'Tes glukosa (curiga akromegali)', img: 'MRI hipofisis' },
  thy: { n: 'Tiroid', xy: [700, 262], lab: 'TSH, FT3, FT4, antibodi', tes: 'Tidak ada tes fungsional khusus di materi', img: 'USG tiroid' },
  par: { n: 'Paratiroid', xy: [730, 282], lab: 'PTH, kalsium (Ca), fosfat', tes: 'Tidak dirinci di materi', img: 'Tidak dirinci di materi' },
  adr: { n: 'Adrenal', xy: [700, 392], lab: 'Kortisol, ACTH', tes: 'Deksametason (curiga Cushing), tes ACTH (curiga Addison)', img: 'CT adrenal' }
};

const CASES = [
  { k: 'hipo', s: 'Lelah, gampang kedinginan, BB naik, nadi lambat (bradikardia), miksedema. Lidah besar, mulut kering, luka lama sembuh.', dx: 'Hipotiroid', dent: 'Batasi obat depresan SSP (penekan otak) dan narkotik; posisi semi-tegak; luka sembuh lambat.', em: 'Koma miksedema: sangat jarang, butuh ICU.' },
  { k: 'hiper', s: 'Mata menonjol (proptosis), jantung berdebar cepat, tangan gemetar (tremor), BB turun. Leher membesar (goiter), sulit menelan (disfagia).', dx: 'Hipertiroid', dent: 'Tunda tindakan elektif bila tirotoksik; hindari epinefrin, aspirin, NSAID; cek darah lengkap.', em: 'Krisis tiroid (demam, takikardia berat): hentikan tindakan; propranolol, kalium iodida, antitiroid, steroid.' },
  { k: 'cush', s: 'Wajah bulat (moon face), striae ungu, kulit rapuh, otot lemah, hipertensi. Sering kandidiasis dan herpes berulang. Lama minum obat steroid.', dx: 'Cushing', dent: 'Pasien imunokompromais (daya tahan turun): pertimbangkan antibiotik pada infeksi atau bedah.', em: 'Infeksi bisa menyebar cepat.' },
  { k: 'add', s: 'Lemah, mual, pusing saat berdiri (hipotensi postural). Bibir dan mukosa berpigmen gelap. Lab: natrium rendah, kalium tinggi.', dx: 'Addison', dent: 'Steroid tambahan sebelum tindakan invasif (kira-kira 2× dosis, sesuai dokter).', em: 'Krisis adrenal (syok, dipicu stres): hidrokortison IM/IV.' },
  { k: 'akro', s: 'Rahang bawah makin besar (makrognatia), lidah besar (makroglosia), gigi depan merenggang (diastema). Ada hipertensi, DM, dan sleep apnea.', dx: 'Akromegali', dent: 'Tabel dental di materi tidak merinci akromegali. Yang dicatat: hipertensi, DM, sleep apnea ikut menyertai.', em: 'Radiografi: kondilus, ramus, korpus memanjang; supraerupsi gigi; anterior renggang.' }
];
const DX = ['Akromegali', 'Hipotiroid', 'Hipertiroid', 'Cushing', 'Addison'];

const RX = [
  { n: 'Osteoporosis', o: { dens: 0.28, cort: 4, trab: 'sparse', ld: 1, toothBright: 0.7 }, f: ['Rahang radiolusen (gelap)', 'Korteks inferior tipis', 'Trabekula berkurang, tidak teratur', 'Lamina dura tipis; gigi tampak lebih radiopak'] },
  { n: 'Hiperparatiroid', o: { dens: 0.34, cort: 4, trab: 'granular', ld: 0, tumor: [0.62, 0.72], toothBright: 0.5 }, f: ['Osteopenia, trabekula granular (berbintik halus)', 'Lamina dura hilang, korteks tipis', 'Brown tumor', 'Gigi menonjol kontras dengan tulang yang osteopenik'] },
  { n: 'Osteopetrosis', o: { dens: 0.92, cort: 0, trab: 'none', ld: 5, rootVis: 0.15, canal: 4 }, f: ['Radiopasitas sangat meningkat (marble bone)', 'Batas korteks dan tulang spons hilang', 'Akar sulit terlihat; lamina dura tebal', 'Kanalis alveolaris inferior menonjol'] },
  { n: 'Rakitis / osteomalasia', o: { dens: 0.3, cort: 4, trab: 'sparse', ld: 1.2, enamel: 'hypo' }, f: ['Rahang radiolusen, korteks tipis', 'Trabekula jarang', 'Email hipoplasia dan hipokalsifikasi (tipis, kurang mineral)', 'Erupsi terlambat'] },
  { n: 'Hipofosfatasia', o: { dens: 0.34, cort: 4, ld: 1, pulp: 0.42, enamel: 'thin' }, f: ['Email tipis', 'Pulpa dan saluran akar besar', 'Tulang osteopenik', 'Korteks dan lamina dura tipis'] },
  { n: 'Akromegali', o: { dens: 0.55, gap: 1, supra: 18 }, wide: true, f: ['Korpus (dan ramus, kondilus) lebih panjang', 'Gigi supraerupsi (keluar melebihi bidang oklusi)', 'Gigi anterior renggang karena makroglosia'] },
  { n: 'Diabetes melitus', o: { dens: 0.55, loss: true }, f: ['Tidak ada lesi tulang khas', 'Bone loss periodontal cepat dan progresif', 'Paling sering di posterior; bisa ada abses periodontal'] },
  { n: 'Hipoparatiroid', o: { dens: 0.55, sizes: [1, 0.72, 1.18, 0.8, 1.1, 0.7, 1.15], root: 0.6, rootVar: true }, f: ['Anomali perkembangan gigi', 'Bentuk dan ukuran gigi berubah', 'Gangguan pembentukan akar', 'Juga terjadi pada pseudohipoparatiroid'] }
];

defineModule({
  code: 'SK10-F', sk: 10, skName: 'DM, epilepsi, endokrin',
  title: 'Endokrin dan tulang lebih dalam: kelenjar, pemeriksaan, radiografi',
  scenes: [
    /* 1 */
    {
      title: 'Akromegali: GH berlebih lewat IGF-1', dur: 18,
      caps: [
        'Di hipofisis (pituitari) tumbuh adenoma somatotrof, tumor jinak sel penghasil GH (hormon pertumbuhan). GH berlebih ini tidak bekerja langsung: efeknya lewat IGF-1.',
        'Umur menentukan wujudnya. Kalau terjadi pada anak jadinya gigantisme (badan sangat tinggi). Pada dewasa jadinya akromegali.',
        'Di mulut: makrognatia (rahang membesar), makroglosia (lidah besar), diastema (celah antar gigi). Di radiografi kondilus, ramus, korpus lebih panjang, gigi supraerupsi, anterior renggang.',
        'Ikut menyertai secara sistemik: hipertensi, DM, dan sleep apnea (napas berhenti sesaat saat tidur). Ingat ini waktu menilai pasien sebelum tindakan.'
      ],
      ask: 'Lewat zat apa GH berlebih bekerja, dan apa beda gigantisme dengan akromegali?',
      draw(G, p, t) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const T = performance.now() / 1000;
        // poros kiri
        panel(60, 136, 330, 396, { fill: C.panel2 });
        ellipse(225, 200, 120, 52, 0, '#3B2B44', '#7C6A8A', 1.5); text('otak', 225, 186, { size: 13, color: C.sub, align: 'center' });
        circle(225, 262, 26, '#6B4C7A', C.rose, 2); text('hipofisis', 268, 266, { size: 13, color: C.rose });
        const ad = seg(p, 0.02, 0.15);
        cellBlob(218, 262, 6 + 10 * ad, '#F87171', null, { wob: 0.15, phase: T });
        text('adenoma somatotrof', 225, 312, { size: 13, color: C.bad, align: 'center', alpha: ad });
        arrow(225, 324, 225, 384, { color: '#FBBF24', lw: 3, p: seg(p, 0.08, 0.18) });
        for (let i = 0; i < 5; i++) { const f = ((T * 0.6 + i / 5) % 1); alpha(seg(p, 0.12, 0.2), () => circle(212, 324 + f * 60, 4, '#FBBF24')); }
        text('GH ↑', 245, 360, { size: 15, weight: 700, color: '#FBBF24', alpha: seg(p, 0.1, 0.18) });
        alpha(seg(p, 0.16, 0.24), () => { panel(150, 392, 150, 46, { fill: '#3A2A10', stroke: C.warn }); text('IGF-1', 225, 422, { size: 18, weight: 800, color: C.warn, align: 'center' }); });
        arrow(225, 442, 225, 492, { color: C.warn, lw: 3, p: seg(p, 0.2, 0.25) });
        text('efek ke tulang dan jaringan', 225, 515, { size: 13, color: C.sub, align: 'center', alpha: seg(p, 0.22, 0.25) });
        // kanan per fase
        if (k === 0) {
          card(430, 150, 790, 160, 'Kenapa disebut "lewat IGF-1"?', 'GH dari hipofisis tidak langsung bikin tulang tumbuh. GH memicu IGF-1, lalu IGF-1 yang bekerja pada jaringan. Jadi pemeriksaan lab pituitari salah satunya IGF-1 (lihat scene pemeriksaan).', { on: true, ts: 19, bs: 16 });
          card(430, 330, 790, 120, 'Sumber masalah: adenoma somatotrof', 'Tumor jinak di hipofisis yang selnya (somatotrof) memproduksi GH terus-menerus.', { ts: 17, bs: 15 });
        }
        if (k === 1) {
          const g = seg(p, 0.27, 0.45);
          panel(430, 150, 380, 370, { fill: C.panel });
          text('Anak → gigantisme', 620, 180, { size: 18, weight: 700, color: C.rose, align: 'center' });
          person(540, 470, 1.1, { color: '#64748B' }); text('normal', 540, 500, { size: 12, color: C.dim, align: 'center' });
          person(700, 470, 1.1 + 0.9 * g, { color: C.rose }); text('gigantisme', 700, 500, { size: 12, color: C.rose, align: 'center' });
          line(450, 472, 790, 472, C.border, 1);
          panel(840, 150, 380, 370, { fill: C.panel });
          text('Dewasa → akromegali', 1030, 180, { size: 18, weight: 700, color: C.rose, align: 'center' });
          mandSide(1090, 420, 0.8, 1 + 0.25 * g, { fill: '#CBD5E1' });
          text('kondilus, ramus, korpus memanjang', 1030, 480, { size: 14, color: C.sub, align: 'center' });
        }
        if (k === 2) {
          const g = 0.5 + 0.5 * Math.sin(T * 1.2);
          panel(430, 150, 500, 370, { fill: '#05080F', stroke: '#475569' });
          text('Mandibula tampak samping (skematis)', 450, 176, { size: 13, color: C.sub });
          alpha(0.35, () => mandSide(840, 440, 0.95, 1, { fill: 'transparent', stroke: '#64748B', teeth: false }));
          const P = mandSide(840, 440, 0.95, 1 + 0.28 * g, { fill: rgba('#CBD5E1', 0.85), supra: 10 * g });
          ellipse(740, 346, 70 + 18 * g, 18 + 4 * g, 0, rgba('#E58A9A', 0.8));
          text('makroglosia', 740, 318, { size: 12, color: C.rose, align: 'center' });
          text('kondilus', P.cond[0] + 18, P.cond[1] - 8, { size: 12, color: C.warn });
          text('ramus', P.ramus[0] - 4, P.ramus[1] + 40, { size: 12, color: C.warn, align: 'right' });
          text('korpus memanjang', P.body[0], P.body[1] + 44, { size: 12, color: C.warn, align: 'center' });
          text('garis abu = ukuran awal', 450, 506, { size: 12, color: C.dim });
          card(950, 150, 270, 370, 'Oral & radiografi', null, { on: true });
          bullets(['Makrognatia', 'Makroglosia', 'Diastema / anterior renggang', 'Kondilus, ramus, korpus lebih panjang', 'Gigi supraerupsi'], 966, 196, 240, { size: 15, gap: 12 });
        }
        if (k === 3) {
          const I = [['Hipertensi', 'tekanan darah tinggi', '#F87171'], ['DM', 'diabetes melitus', '#FBBF24'], ['Sleep apnea', 'napas berhenti sesaat saat tidur', '#60A5FA']];
          I.forEach((it, i) => alpha(seg(p, 0.76 + i * 0.05, 0.82 + i * 0.05), () => {
            const X = 440 + i * 262; panel(X, 170, 245, 250, { fill: C.panel, stroke: it[2] });
            circle(X + 122, 250, 40, rgba(it[2], 0.2), it[2], 2);
            if (i === 0) { for (let j = 0; j < 3; j++) circle(X + 122, 250, 14 + j * 8 + (T * 10 % 8), null, rgba(it[2], 0.5), 1.5); }
            if (i === 1) text('glu', X + 122, 258, { size: 20, weight: 800, color: it[2], align: 'center' });
            if (i === 2) text('Zz', X + 122, 260, { size: 26, weight: 800, color: it[2], align: 'center', alpha: 0.5 + 0.5 * Math.sin(T * 2) });
            text(it[0], X + 122, 330, { size: 20, weight: 700, align: 'center' });
            text(it[1], X + 122, 356, { size: 13, color: C.sub, align: 'center' });
          }));
          text('Akromegali bukan cuma soal wajah dan rahang.', 830, 470, { size: 16, color: C.rose, align: 'center' });
        }
      }
    },
    /* 2 */
    {
      title: 'Tiroid: mesin metabolisme kelambatan vs kebut', dur: 18,
      caps: [
        'Hipotiroid: primer (Hashimoto), sekunder, atau defisiensi yodium. Tanda: lelah, dingin, BB naik, bradikardia (jantung lambat), miksedema (bengkak di bawah kulit).',
        'Oral hipotiroid: makroglosia, erupsi gigi terlambat, penyembuhan lambat, xerostomia (mulut kering). Semua serba melambat.',
        'Hipertiroid tersering Graves: ada antibodi terhadap reseptor TSH di tiroid. Tanda: proptosis (mata menonjol), takikardia (jantung cepat), tremor, BB turun. Oral: goiter, disfagia, makroglosia.',
        'Puncaknya krisis tiroid: demam dan takikardia berat, mortalitas sekitar 10%. Cara menangani di kursi gigi sudah dibahas di SK10-C; di sini kenali tandanya.'
      ],
      ask: 'Apa penyebab hipertiroid Graves, dan apa tanda krisis tiroid?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const T = performance.now() / 1000;
        const lv = [0.18, 0.18, 0.72, 0.97][k];
        const hz = [0.6, 0.6, 1.6, 2.6][k];
        panel(60, 136, 520, 396, { fill: C.panel2 });
        // tiroid kupu-kupu
        const big = k >= 2 ? 1.3 : 1; const col = k >= 2 ? '#F59E0B' : '#A78B6A';
        ellipse(270, 230, 40 * big, 62 * big, -0.2, rgba(col, 0.85)); ellipse(370, 230, 40 * big, 62 * big, 0.2, rgba(col, 0.85)); rr(290, 240, 60, 26, 10); ctx.fillStyle = rgba(col, 0.85); ctx.fill();
        text(k >= 2 ? 'tiroid membesar (goiter)' : 'tiroid', 320, 330, { size: 13, color: C.sub, align: 'center' });
        if (k >= 2) for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2 + T * 0.4; const ax = 320 + Math.cos(a) * 90, ay = 230 + Math.sin(a) * 76; ctx.save(); ctx.translate(ax, ay); ctx.rotate(a + Math.PI / 2); line(0, 0, 0, 12, '#60A5FA', 2.5); line(0, 0, -7, -8, '#60A5FA', 2.5); line(0, 0, 7, -8, '#60A5FA', 2.5); ctx.restore(); }
        if (k >= 2) text('Y = antibodi reseptor TSH', 320, 352, { size: 12, color: '#60A5FA', align: 'center' });
        // gauge
        const gx = 160, gy = 470;
        ctx.beginPath(); ctx.arc(gx, gy, 70, Math.PI, 0); ctx.strokeStyle = C.border; ctx.lineWidth = 12; ctx.stroke();
        ctx.beginPath(); ctx.arc(gx, gy, 70, Math.PI, Math.PI + Math.PI * lv); ctx.strokeStyle = lv > 0.9 ? C.bad : lv > 0.5 ? C.warn : '#60A5FA'; ctx.stroke();
        const na = Math.PI + Math.PI * lv; line(gx, gy, gx + Math.cos(na) * 58, gy + Math.sin(na) * 58, C.text, 3); circle(gx, gy, 6, C.text);
        text('metabolisme', gx, gy + 24, { size: 12, color: C.sub, align: 'center' });
        // jantung
        const beat = Math.pow(Math.max(0, Math.sin(T * Math.PI * 2 * hz)), 8);
        const hx = 330, hy = 440, hs = 1 + 0.18 * beat;
        ctx.save(); ctx.translate(hx, hy); ctx.scale(hs, hs); ctx.beginPath(); ctx.moveTo(0, 18); ctx.bezierCurveTo(-36, -8, -18, -34, 0, -14); ctx.bezierCurveTo(18, -34, 36, -8, 0, 18); ctx.fillStyle = k === 3 ? C.bad : '#E11D48'; ctx.fill(); ctx.restore();
        text(k >= 2 ? (k === 3 ? 'takikardia berat' : 'takikardia') : 'bradikardia', hx, hy + 52, { size: 12, color: C.sub, align: 'center' });
        // termometer
        const tx = 480; rr(tx - 8, 380, 16, 90, 8); ctx.fillStyle = C.border; ctx.fill();
        const tl = [0.2, 0.2, 0.55, 0.95][k]; rr(tx - 5, 380 + 90 * (1 - tl), 10, 90 * tl, 5); ctx.fillStyle = k === 3 ? C.bad : k >= 2 ? C.warn : '#60A5FA'; ctx.fill(); circle(tx, 478, 13, k === 3 ? C.bad : k >= 2 ? C.warn : '#60A5FA');
        text(k === 3 ? 'demam' : k >= 2 ? '' : 'dingin', tx, 510, { size: 12, color: C.sub, align: 'center' });
        // panel kanan
        const D = [
          ['HIPOTIROID: serba lambat', '#60A5FA', ['Penyebab: primer (Hashimoto), sekunder, defisiensi yodium', 'Lelah, dingin, BB naik', 'Bradikardia', 'Miksedema']],
          ['HIPOTIROID: di mulut', '#60A5FA', ['Makroglosia', 'Erupsi gigi terlambat', 'Penyembuhan lambat', 'Xerostomia (mulut kering)']],
          ['HIPERTIROID: serba kebut', C.warn, ['Graves: antibodi terhadap reseptor TSH', 'Proptosis, takikardia, tremor, BB turun', 'Oral: goiter, disfagia (sulit menelan), makroglosia']],
          ['KRISIS TIROID', C.bad, ['Demam', 'Takikardia berat', 'Mortalitas sekitar 10%', 'Tatalaksana di kursi gigi: lihat SK10-C']]
        ][k];
        panel(610, 136, 610, 396, { fill: '#2A1A24', stroke: D[1] });
        text(D[0], 636, 180, { size: 22, weight: 800, color: D[1] });
        bullets(D[2], 636, 214, 560, { size: 18, lh: 24, gap: 16, dot: D[1] });
        if (k === 1 || k === 2) text('Makroglosia muncul di hipo maupun hiper', 636, 506, { size: 14, color: C.sub });
      }
    },
    /* 3 */
    {
      title: 'Adrenal: Cushing, Addison, dan letak kerusakannya', dur: 20,
      caps: [
        'Cushing = kortisol berlebih, tersering akibat obat steroid. Moon face, striae ungu, kulit rapuh, otot lemah, hipertensi, resistensi insulin, trombosis. Oral: kandidiasis, herpes berulang, luka lambat.',
        'Addison primer: kelenjar adrenalnya sendiri rusak (tersering autoimun, juga TB adrenal). Lemah, mual, hipotensi postural, hiponatremia (Na rendah), hiperkalemia (K tinggi). Oral: pigmentasi bibir dan mukosa.',
        'Sekunder: ACTH turun (masalah hipofisis atau steroid jangka panjang). Tersier: CRH turun (masalah hipotalamus). Bedanya dengan primer: hanya kortisol turun, aldosteron normal.',
        'Krisis adrenal: syok yang dipicu stres. Makanya pasien hipoadrenal perlu disiapkan sebelum tindakan invasif (rincian di scene tebak klinis).'
      ],
      ask: 'Pada insufisiensi adrenal sekunder/tersier, hormon apa yang turun dan apa yang tetap normal?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const T = performance.now() / 1000;
        const sub = k === 2 ? (Math.floor(T / 2.5) % 2) : 0; // 0 sekunder, 1 tersier
        const brk = k === 0 ? -1 : k === 1 || k === 3 ? 2 : sub === 0 ? 1 : 0;
        panel(60, 136, 520, 396, { fill: C.panel2 });
        const L = [['Hipotalamus', 166], ['Hipofisis', 266], ['Adrenal', 366]];
        L.forEach((l, i) => { const on = i === brk; panel(110, l[1], 200, 48, { fill: on ? '#3B0D0D' : C.panel, stroke: on ? C.bad : C.border }); text(l[0], 210, l[1] + 30, { size: 16, weight: 700, align: 'center', color: on ? C.bad : C.text }); if (on) { line(290, l[1] + 10, 310, l[1] + 38, C.bad, 4); line(310, l[1] + 10, 290, l[1] + 38, C.bad, 4); } });
        const hm = ['CRH', 'ACTH'];
        for (let i = 0; i < 2; i++) {
          const y0 = L[i][1] + 48, y1 = L[i + 1][1]; const flow = brk < 0 || i < brk;
          arrow(210, y0, 210, y1, { color: flow ? C.warn : C.border, lw: 2.5 });
          text(hm[i] + (flow ? '' : ' ↓'), 226, (y0 + y1) / 2 + 5, { size: 14, weight: 700, color: flow ? C.warn : C.bad });
          if (flow) for (let j = 0; j < 3; j++) { const f = (T * 0.8 + j / 3) % 1; circle(200, y0 + f * (y1 - y0), 3.5, C.warn); }
        }
        // output
        const cort = k === 0 ? 0.95 : 0.15, ald = k === 1 || k === 3 ? 0.15 : 0.55;
        const bars = k === 0 ? [['Kortisol', cort, 360]] : [['Kortisol', cort, 360], ['Aldosteron', ald, 470]];
        bars.forEach(b => { rr(b[2] - 26, 190, 52, 280, 8); ctx.fillStyle = C.panel; ctx.fill(); const hh = 280 * b[1]; rr(b[2] - 26, 470 - hh, 52, hh, 8); ctx.fillStyle = b[1] > 0.8 ? C.bad : b[1] < 0.3 ? '#60A5FA' : C.ok; ctx.fill(); text(b[0], b[2], 494, { size: 13, weight: 700, align: 'center' }); text(b[1] > 0.8 ? 'berlebih' : b[1] < 0.3 ? 'turun' : 'normal', b[2], 514, { size: 12, color: C.sub, align: 'center' }); });
        arrow(310, 390, 328, 420, { color: C.sub, lw: 1.5 });
        line(330, 316, 500, 316, C.dim, 1, [4, 4]); text('normal', 540, 320, { size: 11, color: C.dim });
        if (k === 0) { const f = (T * 0.7) % 1; pill('obat steroid', 360, 150 + f * 20, { align: 'center', size: 12, fill: '#3B0D0D', stroke: C.bad }); }
        if (k === 3) { const fl = 0.5 + 0.5 * Math.sin(T * 6); text('⚡ stres', 120, 156, { size: 15, weight: 700, color: C.warn, alpha: fl }); }
        const D = [
          ['SINDROM CUSHING', C.bad, ['Kortisol berlebih; tersering akibat obat steroid', 'Moon face (wajah bulat), striae ungu, kulit rapuh, otot lemah', 'Hipertensi, resistensi insulin, trombosis', 'Oral: kandidiasis, herpes berulang, luka lambat sembuh']],
          ['ADDISON (PRIMER)', '#60A5FA', ['Autoimun (tersering), TB adrenal', 'Kortisol dan aldosteron sama-sama turun', 'Lemah, mual, hipotensi postural (tensi turun saat berdiri)', 'Hiponatremia, hiperkalemia', 'Oral: pigmentasi bibir dan mukosa']],
          [sub === 0 ? 'SEKUNDER: ACTH turun' : 'TERSIER: CRH turun', '#A78BFA', sub === 0 ? ['Masalah di hipofisis', 'Atau akibat steroid jangka panjang', 'Hanya kortisol turun', 'Aldosteron normal'] : ['Masalah di hipotalamus', 'Rantai ke bawah ikut lemah', 'Hanya kortisol turun', 'Aldosteron normal']],
          ['KRISIS ADRENAL', C.bad, ['Syok', 'Dipicu stres', 'Hipoadrenal: siapkan sebelum tindakan invasif']]
        ][k];
        panel(610, 136, 610, 396, { fill: '#2A1A24', stroke: D[1] });
        text(D[0], 636, 180, { size: 22, weight: 800, color: D[1] });
        bullets(D[2], 636, 214, 560, { size: 18, lh: 24, gap: 14, dot: D[1] });
        if (k === 2) text('Bergantian: sekunder ↔ tersier', 636, 506, { size: 13, color: C.sub });
      }
    },
    /* 4 */
    {
      title: 'Coba sendiri: periksa kelenjar yang mana?', dur: 4, interactive: true,
      caps: 'Pemeriksaan berjalan dari kiri: anamnesis, klinis, lalu lab dan tes. Klik titik kelenjar di tubuh untuk lihat lab, tes fungsional, dan imaging-nya.',
      ask: 'Tes fungsional apa untuk curiga Cushing, Addison, dan akromegali?',
      init(S) { S.gl = 'adr'; },
      draw(G, p, t, S) {
        const St = [
          ['1. Anamnesis', 'Keluhan utama dan riwayat sekarang; pertanyaan terbuka, hindari leading (menggiring jawaban); riwayat medis, psikiatri, obat, prosedur.'],
          ['2. Pemeriksaan klinis', 'Umum: tangan, kuku, kulit. Intraoral sistematis: bibir, mukosa, dasar mulut, lidah, palatum, gusi, gigi.'],
          ['3. Laboratorium', 'Tergantung kelenjar yang dicurigai (klik kelenjar).'],
          ['4. Tes fungsional & imaging', 'Tes per kelenjar, plus imaging. FNA (ambil sel pakai jarum halus) juga termasuk.']
        ];
        St.forEach((s, i) => card(60, 136 + i * 100, 470, 92, s[0], s[1], { on: i >= 2, bs: 13 }));
        // tubuh
        panel(560, 136, 280, 396, { fill: C.panel2 });
        circle(700, 186, 40, '#334155'); rr(684, 222, 32, 30, 6); ctx.fillStyle = '#334155'; ctx.fill();
        rr(630, 250, 140, 220, 40); ctx.fillStyle = '#334155'; ctx.fill();
        ellipse(670, 410, 14, 22, 0, '#475569'); ellipse(730, 410, 14, 22, 0, '#475569'); text('ginjal', 700, 448, { size: 11, color: C.dim, align: 'center' });
        Object.keys(GL).forEach(key => {
          const g = GL[key]; const [gx, gy] = key === 'adr' ? [670, 388] : g.xy; const on = S.gl === key;
          if (key === 'adr') { circle(730, 388, on ? 9 : 7, on ? C.maroon2 : '#94A3B8', C.rose, 1.5); }
          circle(gx, gy, on ? 9 : 7, on ? C.maroon2 : '#94A3B8', C.rose, 1.5);
          if (ui.button('g' + key, gx - 14, gy - 14, 28, 28, '', { fill: 'rgba(0,0,0,0)', stroke: on ? C.rose : 'rgba(0,0,0,0)', r: 14 })) S.gl = key;
        });
        text('hipofisis', 748, 180, { size: 12, color: C.sub }); text('tiroid', 640, 266, { size: 12, color: C.sub, align: 'right' }); text('paratiroid', 748, 296, { size: 12, color: C.sub }); text('adrenal', 760, 392, { size: 12, color: C.sub });
        text('klik titik', 700, 518, { size: 12, color: C.rose, align: 'center', alpha: 0.6 + 0.4 * Math.sin(performance.now() / 300) });
        const g = GL[S.gl];
        panel(870, 136, 350, 396, { fill: '#2A1A24', stroke: C.maroon2 });
        text(g.n, 890, 174, { size: 20, weight: 800, color: C.rose });
        let y = 196;
        [['Laboratorium', g.lab, C.text], ['Tes fungsional', g.tes, C.warn], ['Imaging', g.img, '#60A5FA']].forEach(r => { text(r[0], 890, y + 16, { size: 13, weight: 700, color: C.sub }); y += 24; y += wrap(r[1], 890, y, 310, { size: 16, lh: 21, color: r[2] }) + 18; });
        wrap('Ingat: fungsi kelenjar dicek lewat hormonnya; letak kelainan dicari lewat imaging.', 890, 470, 310, { size: 13, lh: 18, color: C.dim });
      }
    },
    /* 5 */
    {
      title: 'Coba sendiri: tebak dari tanda klinisnya', dur: 4, interactive: true,
      caps: 'Baca keluhan dan tanda pasien, lalu pilih diagnosisnya. Setelah benar, muncul apa yang harus lu ubah di kursi gigi dan kegawatan yang perlu diwaspadai.',
      ask: 'Tanda apa yang membedakan Addison dari Cushing?',
      init(S) { S.ci = 0; S.cp = null; },
      draw(G, p, t, S) {
        const c = CASES[S.ci];
        panel(60, 136, 280, 396, { fill: C.panel2 });
        face(200, 300, c.k, 1.05);
        text('Pasien ' + (S.ci + 1) + ' dari ' + CASES.length, 200, 506, { size: 13, color: C.sub, align: 'center' });
        panel(360, 136, 860, 96, { fill: C.panel });
        text('Keluhan dan tanda', 380, 160, { size: 13, weight: 700, color: C.rose });
        wrap(c.s, 380, 172, 820, { size: 16, lh: 21 });
        DX.forEach((d, i) => {
          const right = d === c.dx, picked = S.cp === d;
          const fill = S.cp && picked ? (right ? rgba(C.ok, 0.25) : rgba(C.bad, 0.25)) : S.cp && right && S.cp === c.dx ? rgba(C.ok, 0.25) : null;
          if (ui.button('dx' + i, 360 + i * 174, 244, 164, 40, d, { fill, stroke: picked ? (right ? C.ok : C.bad) : null, size: 14 })) S.cp = d;
        });
        if (!S.cp) { text('Pilih satu diagnosis di atas.', 790, 400, { size: 16, color: C.dim, align: 'center' }); return; }
        if (S.cp !== c.dx) {
          panel(360, 298, 860, 110, { fill: '#2A1416', stroke: C.bad });
          text('Belum tepat.', 380, 330, { size: 18, weight: 700, color: C.bad });
          wrap('Cari tanda paling khas di kartu pasien: pigmentasi, moon face, mata menonjol, nadi lambat, atau rahang membesar. Coba lagi.', 380, 344, 820, { size: 15, lh: 20 });
          return;
        }
        card(360, 298, 420, 180, 'Di kursi gigi', c.dent, { on: true, col: C.ok, bs: 15, stroke: C.ok });
        card(800, 298, 420, 180, c.k === 'akro' ? 'Di radiografi' : 'Kegawatan', c.em, { on: true, col: c.k === 'akro' ? '#60A5FA' : C.bad, bs: 15, stroke: c.k === 'akro' ? '#60A5FA' : C.bad });
        if (ui.button('nextc', 1040, 488, 180, 38, 'Pasien berikutnya', { active: true, size: 14 })) { S.ci = (S.ci + 1) % CASES.length; S.cp = null; }
      }
    },
    /* 6 */
    {
      title: 'Radiografi: proyeksi, paratiroid, dan DM', dur: 22,
      caps: [
        'Tengkorak: lihat sella tursika (lekuk tulang tempat hipofisis duduk) dan gambaran pepper-pot (bintik kecil seperti taburan merica). Panoramik: menilai densitas tulang dan korteks rahang.',
        'Periapikal: menilai lamina dura (garis putih tipis di sekeliling akar) dan trabekula (anyaman tulang spons). Oblik lateral: melihat korpus dan ramus mandibula.',
        'Hiperparatiroid: osteopenia (massa tulang turun), trabekula granular, lamina dura hilang, korteks tipis, hipoplasia email, brown tumor. Gigi tampak menonjol karena tulangnya osteopenik.',
        'Hipoparatiroid dan pseudohipoparatiroid: yang menonjol di gigi. Anomali perkembangan gigi, gangguan pembentukan akar, bentuk dan ukuran gigi berubah.',
        'Diabetes melitus: tidak ada lesi tulang khas. Yang tampak periodontitis berat dengan bone loss cepat dan progresif, abses periodontal, terutama di posterior.'
      ],
      ask: 'Proyeksi mana untuk menilai lamina dura dan trabekula?',
      draw(G, p) {
        const k = Math.min(4, Math.floor(p * 5 * 0.999));
        if (k <= 1) {
          const tiles = [
            ['Tengkorak', 'sella tursika, pepper-pot', 0], ['Panoramik', 'densitas, korteks', 0], ['Periapikal', 'lamina dura, trabekula', 1], ['Oblik lateral', 'korpus, ramus', 1]
          ];
          tiles.forEach((tl, i) => {
            const X = 60 + i * 292, Y = 140, on = tl[2] === k;
            alpha(on ? 1 : 0.35, () => {
              film(X, Y, 276, 300, tl[0], { stroke: on ? C.maroon2 : '#475569', col: on ? C.rose : C.sub });
              if (i === 0) {
                ellipse(X + 138, Y + 150, 105, 80, 0, '#9CA3AF'); ellipse(X + 138, Y + 150, 95, 70, 0, '#4B5563');
                for (let j = 0; j < 40; j++) circle(X + 70 + rnd(j) * 140, Y + 95 + rnd(j + 40) * 100, 2, '#111827');
                ctx.beginPath(); ctx.arc(X + 150, Y + 196, 14, 0, Math.PI); ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 3; ctx.stroke();
                line(X + 170, Y + 210, X + 210, Y + 250, C.warn, 1.5); text('sella tursika', X + 200, Y + 266, { size: 12, color: C.warn, align: 'center' });
                text('pepper-pot', X + 70, Y + 266, { size: 12, color: C.warn, align: 'center' });
              }
              if (i === 1) { pano(X + 18, Y + 60, 240, 180, { n: 8 }); line(X + 30, Y + 242, X + 250, Y + 242, C.warn, 2); text('korteks inferior', X + 138, Y + 266, { size: 12, color: C.warn, align: 'center' }); }
              if (i === 2) { pano(X + 58, Y + 50, 160, 200, { n: 2, canal: false }); text('lamina dura + trabekula', X + 138, Y + 266, { size: 12, color: C.warn, align: 'center' }); }
              if (i === 3) { mandSide(X + 230, Y + 230, 0.7, 1, { fill: '#9CA3AF' }); text('ramus', X + 60, Y + 266, { size: 12, color: C.warn, align: 'center' }); text('korpus', X + 170, Y + 266, { size: 12, color: C.warn, align: 'center' }); }
            });
            text(tl[1], X + 138, Y + 330, { size: 15, weight: 700, color: on ? C.text : C.dim, align: 'center' });
          });
          text(k === 0 ? 'Gambaran luas: tengkorak dan panoramik' : 'Detail: periapikal dan oblik lateral', 640, 510, { size: 15, color: C.rose, align: 'center' });
          return;
        }
        film(60, 140, 380, 300, 'Normal (pembanding)'); pano(80, 190, 340, 230, { n: 5 });
        const R = k === 2 ? RX[1] : k === 3 ? RX[7] : RX[6];
        film(460, 140, 380, 300, R.n, { stroke: C.maroon2, col: C.rose }); pano(480, 190, 340, 230, Object.assign({}, R.o, { n: 5 }));
        if (k === 2) { arrow(760, 470 - 8, 700, 420, { color: C.warn, lw: 2 }); text('brown tumor', 760, 486, { size: 13, color: C.warn, align: 'center' }); }
        if (k === 4) { arrow(520, 470 - 8, 530, 330, { color: C.warn, lw: 2 }); text('bone loss posterior', 560, 486, { size: 13, color: C.warn, align: 'center' }); }
        panel(860, 140, 360, 380, { fill: '#2A1A24', stroke: C.maroon2 });
        text(R.n, 880, 176, { size: 20, weight: 800, color: C.rose });
        bullets(R.f, 880, 200, 320, { size: 15, lh: 20, gap: 12 });
        if (k === 3) wrap('Pseudohipoparatiroid juga memberi anomali perkembangan gigi.', 880, 456, 320, { size: 13, lh: 18, color: C.sub });
      }
    },
    /* 7 */
    {
      title: 'Marble bone vs tulang kurang mineral', dur: 22,
      caps: [
        'Pola pikir: kekurangan mineral = radiolusen (gelap) dan tipis. Gangguan osteoklas (sel peresorpsi tulang) = radiopak (putih), karena tulang lama tidak dibongkar dan terus menumpuk.',
        'Osteopetrosis (marble bone): gangguan fungsi osteoklas. Tipe resesif (kongenita, sejak lahir) dan dominan (tarda, muncul belakangan). Radiopasitas naik, batas kortikal–kanselus hilang.',
        'Di rahang osteopetrosis: akar sulit terlihat, kanalis alveolaris inferior menonjol, lamina dura tebal. Klinis: gigi hilang dini dan erupsi terlambat.',
        'Rakitis (anak) dan osteomalasia (dewasa): gangguan metabolit vitamin D. Email hipoplasia (tipis) dan hipokalsifikasi (kurang mineral), erupsi terlambat; rahang radiolusen, korteks tipis, trabekula jarang.',
        'Di tulang panjang, rakitis memberi cupping (ujung cekung seperti mangkuk), fraying (tepi ujung berjumbai), dan tulang melengkung.'
      ],
      ask: 'Apa gangguan dasar osteopetrosis, dan apa gangguan dasar rakitis/osteomalasia?',
      draw(G, p) {
        const k = Math.min(4, Math.floor(p * 5 * 0.999));
        const T = performance.now() / 1000;
        if (k === 0) {
          // dua jalur
          [['Mineral kurang', RX[0].o, 'radiolusen + tipis', '#60A5FA'], ['Osteoklas terganggu', RX[2].o, 'radiopak', C.warn]].forEach((d, i) => {
            const X = 60 + i * 590;
            panel(X, 136, 570, 396, { fill: C.panel2, stroke: d[3] });
            text(d[0], X + 285, 168, { size: 20, weight: 800, color: d[3], align: 'center' });
            // blok tulang mini
            for (let r = 0; r < 3; r++) for (let c = 0; c < 10; c++) {
              const bx = X + 60 + c * 46, by = 190 + r * 30;
              if (i === 0) { rr(bx, by, 40, 24, 4); ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 1.5; ctx.stroke(); if (rnd(r * 10 + c) > 0.65) { ctx.fillStyle = '#CBD5E1'; ctx.fill(); } }
              else { rr(bx, by - ((T * 8 + c) % 6 < 1 ? 2 : 0), 40, 24, 4); ctx.fillStyle = '#E5E7EB'; ctx.fill(); }
            }
            if (i === 1) { cellBlob(X + 500, 300, 20, rgba('#A78BFA', 0.5), '#4C1D95', { nr: 0.4, phase: T }); line(X + 486, 286, X + 514, 314, C.bad, 3); line(X + 514, 286, X + 486, 314, C.bad, 3); text('osteoklas tidak bekerja', X + 500, 340, { size: 12, color: '#A78BFA', align: 'center' }); }
            else text('kerangka ada, mineral kurang', X + 285, 300, { size: 13, color: C.sub, align: 'center' });
            film(X + 135, 350, 300, 170, 'tampak: ' + d[2], { col: d[3] }); pano(X + 150, 380, 270, 136, Object.assign({}, d[1], { n: 5, canal: false }));
          });
          return;
        }
        if (k === 1 || k === 2) {
          film(60, 140, 380, 300, 'Normal'); pano(80, 190, 340, 230, { n: 5 });
          film(460, 140, 380, 300, 'Osteopetrosis (marble bone)', { stroke: C.warn, col: C.warn }); pano(480, 190, 340, 230, Object.assign({}, RX[2].o, { n: 5 }));
          if (k === 2) { arrow(600, 470, 620, 392, { color: C.bad, lw: 2 }); text('kanalis alveolaris menonjol', 600, 488, { size: 13, color: C.bad, align: 'center' }); arrow(780, 470, 760, 330, { color: C.bad, lw: 2 }); text('akar samar, LD tebal', 790, 506, { size: 13, color: C.bad, align: 'center' }); }
          panel(860, 140, 360, 380, { fill: '#2A1A24', stroke: C.warn });
          if (k === 1) {
            text('Dua tipe', 880, 176, { size: 20, weight: 800, color: C.warn });
            card(880, 196, 320, 110, 'Resesif → kongenita', 'Muncul sejak lahir.', { bs: 15 });
            card(880, 320, 320, 110, 'Dominan → tarda', 'Muncul lebih belakangan (tarda = lambat).', { bs: 15 });
            wrap('Dasarnya sama: osteoklas tidak berfungsi.', 880, 456, 320, { size: 14, lh: 19, color: C.sub });
          } else {
            text('Di rahang dan gigi', 880, 176, { size: 20, weight: 800, color: C.warn });
            bullets(['Radiopasitas ↑', 'Batas kortikal–kanselus hilang', 'Akar sulit terlihat', 'Kanalis alveolaris inferior menonjol', 'Lamina dura tebal', 'Gigi hilang dini, erupsi terlambat'], 880, 200, 320, { size: 15, gap: 12 });
          }
          return;
        }
        if (k === 3) {
          film(60, 140, 380, 300, 'Normal'); pano(110, 190, 280, 230, { n: 3 });
          film(460, 140, 380, 300, 'Rakitis / osteomalasia', { stroke: '#60A5FA', col: '#60A5FA' }); pano(510, 190, 280, 230, Object.assign({}, RX[3].o, { n: 3 }));
          arrow(640, 470, 650, 222, { color: C.warn, lw: 2 }); text('email hipoplasia', 640, 488, { size: 13, color: C.warn, align: 'center' });
          panel(860, 140, 360, 380, { fill: '#2A1A24', stroke: '#60A5FA' });
          text('Gangguan metabolit vit. D', 880, 176, { size: 18, weight: 800, color: '#60A5FA' });
          pill('anak: rakitis', 880, 196, { size: 13 }); pill('dewasa: osteomalasia', 1010, 196, { size: 13 });
          bullets(['Hipoplasia email (email tipis)', 'Hipokalsifikasi email (kurang mineral)', 'Erupsi terlambat', 'Rahang radiolusen, korteks tipis', 'Trabekula jarang'], 880, 240, 320, { size: 15, gap: 12 });
          return;
        }
        panel(60, 136, 1160, 396, { fill: C.panel2 });
        film(140, 150, 260, 370, 'Normal'); longBone(270, 200, 300, false);
        const r = 0.5 + 0.5 * Math.sin(T * 1.2);
        film(440, 150, 260, 370, 'Rakitis', { stroke: '#60A5FA', col: '#60A5FA' }); longBone(570, 200, 300, true);
        panel(760, 170, 420, 330, { fill: '#2A1A24', stroke: '#60A5FA' });
        text('Tulang panjang pada rakitis', 784, 206, { size: 19, weight: 800, color: '#60A5FA' });
        card(784, 226, 372, 74, 'Cupping', 'Ujung tulang cekung seperti mangkuk.', { on: r > 0.66, bs: 14 });
        card(784, 312, 372, 74, 'Fraying', 'Tepi ujung tulang berjumbai, tidak rata.', { on: r > 0.33 && r <= 0.66, bs: 14 });
        card(784, 398, 372, 74, 'Melengkung', 'Batang tulang bengkok.', { on: r <= 0.33, bs: 14 });
      }
    },
    /* 8 */
    {
      title: 'Coba sendiri: tebak dari radiografinya', dur: 4, interactive: true,
      caps: 'Lihat gambaran rahangnya, bandingkan dengan normal di pojok, lalu pilih kelainannya. Kalau salah, tebak lagi. Kalau benar, ciri-cirinya muncul.',
      ask: 'Pada radiografi hipofosfatasia, apa yang khas pada pulpa dan email?',
      init(S) { S.ri = 0; S.rp = null; S.rwrong = []; },
      draw(G, p, t, S) {
        const order = [2, 0, 4, 1, 6, 3, 7, 5];
        const R = RX[order[S.ri]];
        film(60, 136, 660, 396, 'Kasus ' + (S.ri + 1) + ' dari ' + order.length);
        if (R.wide) pano(80, 200, 620, 300, Object.assign({ n: 7 }, R.o));
        else pano(150, 200, 480, 300, Object.assign({ n: 6 }, R.o));
        // normal mini
        panel(560, 146, 150, 96, { fill: '#0B1120', stroke: '#334155', r: 8 }); pano(574, 166, 122, 70, { n: 4, canal: false, cort: 6 }); text('normal', 572, 160, { size: 10, color: C.dim });
        const names = RX.map(r => r.n);
        names.forEach((n, i) => {
          const X = 740 + (i % 2) * 244, Y = 136 + Math.floor(i / 2) * 46;
          const right = n === R.n; const wrong = S.rwrong.includes(n);
          const fill = S.rp === R.n && right ? rgba(C.ok, 0.25) : wrong ? rgba(C.bad, 0.2) : null;
          if (ui.button('rx' + i, X, Y, 234, 38, n, { fill, stroke: S.rp === R.n && right ? C.ok : wrong ? C.bad : null, size: 13, disabled: S.rp === R.n })) { S.rp = n; if (!right && !wrong) S.rwrong.push(n); }
        });
        panel(740, 324, 480, 208, { fill: '#2A1A24', stroke: S.rp === R.n ? C.ok : C.border });
        if (S.rp === R.n) {
          text(R.n + ': ciri yang tampak', 760, 352, { size: 16, weight: 700, color: C.ok });
          bullets(R.f, 760, 366, 330, { size: 13, lh: 17, gap: 5 });
          if (ui.button('nextrx', 1100, 486, 110, 36, S.ri < order.length - 1 ? 'Berikutnya' : 'Ulang', { active: true, size: 13 })) { S.ri = (S.ri + 1) % order.length; S.rp = null; S.rwrong = []; }
        } else if (S.rp) {
          text('Belum tepat.', 760, 352, { size: 16, weight: 700, color: C.bad });
          wrap('Cek: tulangnya lebih gelap atau lebih putih dari normal? Korteks tipis? Lamina dura ada? Ukuran pulpa, email, jarak gigi, dan tulang di sekitar akar?', 760, 366, 440, { size: 14, lh: 19 });
        } else {
          text('Petunjuk', 760, 352, { size: 16, weight: 700, color: C.rose });
          wrap('Mulai dari densitas: radiolusen berarti mineral kurang, radiopak berarti osteoklas terganggu. Lalu lihat korteks, lamina dura, pulpa, email, akar.', 760, 366, 440, { size: 14, lh: 19 });
        }
      }
    }
  ],
  quiz: [
    { q: 'Pada akromegali, GH berlebih memberi efek lewat…, dan bila terjadi pada anak disebut…', o: ['IGF-1; gigantisme', 'TSH; akromegali', 'ACTH; gigantisme', 'Prolaktin; akromegali', 'PTH; gigantisme'], a: 0, ex: ['GH dari adenoma somatotrof bekerja lewat IGF-1; anak jadi gigantisme, dewasa akromegali.', 'TSH itu poros tiroid, bukan perantara GH; dan pada anak namanya gigantisme.', 'ACTH itu poros adrenal (kortisol), bukan perantara GH.', 'Prolaktin memang lab pituitari, tapi efek GH lewat IGF-1; dan anak = gigantisme.', 'PTH itu hormon paratiroid, tidak terkait GH.'] },
    { q: 'Hipertiroid Graves disebabkan oleh…, dan krisis tiroid ditandai…', o: ['Antibodi reseptor TSH; demam dan takikardia berat', 'Defisiensi yodium; bradikardia dan dingin', 'Hashimoto; demam dan takikardia berat', 'Adenoma somatotrof; hipotensi postural', 'TB adrenal; syok dipicu stres'], a: 0, ex: ['Graves: antibodi reseptor TSH. Krisis tiroid: demam, takikardia berat, mortalitas ±10%.', 'Defisiensi yodium penyebab hipotiroid; bradikardia dan dingin juga tanda hipotiroid.', 'Hashimoto penyebab hipotiroid primer, bukan Graves.', 'Adenoma somatotrof penyebab akromegali; hipotensi postural tanda Addison.', 'TB adrenal penyebab Addison; syok dipicu stres itu krisis adrenal.'] },
    { q: 'Pada insufisiensi adrenal sekunder dan tersier…', o: ['Hanya kortisol turun, aldosteron normal', 'Kortisol dan aldosteron sama-sama turun', 'Kortisol berlebih', 'Aldosteron turun, kortisol normal', 'ACTH naik'], a: 0, ex: ['Sekunder (ACTH turun) dan tersier (CRH turun): hanya kortisol turun, aldosteron normal.', 'Keduanya turun itu pola Addison primer, karena adrenalnya sendiri rusak.', 'Kortisol berlebih itu sindrom Cushing.', 'Kebalikannya: yang turun kortisol, aldosteron tetap normal.', 'Pada sekunder justru ACTH yang turun (hipofisis atau steroid jangka panjang).'] },
    { q: 'Pasangan tes fungsional yang benar (Cushing, Addison, akromegali) adalah…', o: ['Deksametason, ACTH, glukosa', 'ACTH, deksametason, glukosa', 'Glukosa, ACTH, deksametason', 'Deksametason, glukosa, ACTH', 'USG tiroid, CT adrenal, MRI hipofisis'], a: 0, ex: ['Cushing: tes deksametason. Addison: tes ACTH. Akromegali: tes glukosa.', 'Tertukar: ACTH itu untuk curiga Addison, deksametason untuk Cushing.', 'Tertukar: glukosa itu untuk akromegali, bukan Cushing.', 'Tertukar: Addison dicek dengan tes ACTH, akromegali dengan glukosa.', 'Itu imaging (USG tiroid, CT adrenal, MRI hipofisis), bukan tes fungsional.'] },
    { q: 'Pasien lemah, mual, hipotensi postural, natrium rendah, kalium tinggi, bibir dan mukosa berpigmen. Paling mungkin…', o: ['Addison', 'Cushing', 'Hipertiroid', 'Akromegali', 'Hipotiroid'], a: 0, ex: ['Addison primer: hiponatremia, hiperkalemia, hipotensi postural, pigmentasi bibir dan mukosa.', 'Cushing kebalikannya: kortisol berlebih, moon face, striae ungu, hipertensi.', 'Hipertiroid: proptosis, takikardia, tremor, BB turun, goiter.', 'Akromegali: makrognatia, makroglosia, diastema, hipertensi.', 'Hipotiroid: lelah, dingin, BB naik, bradikardia, miksedema.'] },
    { q: 'Proyeksi radiografi untuk menilai lamina dura dan trabekula adalah…', o: ['Periapikal', 'Tengkorak', 'Panoramik', 'Oblik lateral', 'CT adrenal'], a: 0, ex: ['Periapikal: lamina dura dan trabekula.', 'Tengkorak untuk sella tursika dan pepper-pot.', 'Panoramik untuk densitas dan korteks.', 'Oblik lateral untuk korpus dan ramus.', 'CT adrenal itu imaging kelenjar adrenal, bukan rahang.'] },
    { q: 'Gambaran pada hipoparatiroid dan pseudohipoparatiroid adalah…', o: ['Anomali perkembangan gigi, gangguan pembentukan akar, bentuk dan ukuran gigi berubah', 'Trabekula granular dan brown tumor', 'Radiopasitas meningkat', 'Bone loss periodontal cepat', 'Kondilus dan ramus memanjang'], a: 0, ex: ['Hipo/pseudohipoparatiroid: masalah di perkembangan gigi dan akar.', 'Trabekula granular dan brown tumor itu hiperparatiroid.', 'Radiopasitas meningkat itu osteopetrosis.', 'Bone loss periodontal cepat itu gambaran DM.', 'Kondilus dan ramus memanjang itu akromegali.'] },
    { q: 'Dasar kelainan osteopetrosis (marble bone) adalah…', o: ['Gangguan fungsi osteoklas', 'Gangguan metabolit vitamin D', 'Kelebihan PTH', 'Kelebihan GH', 'Kekurangan kortisol'], a: 0, ex: ['Osteoklas terganggu → tulang menumpuk → radiopak, lamina dura tebal.', 'Metabolit vitamin D itu dasar rakitis dan osteomalasia (radiolusen).', 'Kelebihan PTH = hiperparatiroid (osteopenia, lamina dura hilang).', 'Kelebihan GH = akromegali (rahang memanjang).', 'Kekurangan kortisol = insufisiensi adrenal, bukan kelainan tulang ini.'] },
    { q: 'Mana yang benar tentang rakitis dan osteomalasia?', o: ['Gangguan metabolit vitamin D; rakitis pada anak, osteomalasia pada dewasa', 'Gangguan osteoklas; rahang radiopak', 'Rakitis pada dewasa, osteomalasia pada anak', 'Lamina dura tebal dan kanalis menonjol', 'Tulang panjang lurus tanpa perubahan'], a: 0, ex: ['Benar. Rahang radiolusen, email hipoplasia; tulang panjang cupping, fraying, melengkung.', 'Gangguan osteoklas dan radiopak itu osteopetrosis.', 'Terbalik: rakitis anak, osteomalasia dewasa.', 'Lamina dura tebal dan kanalis menonjol itu osteopetrosis.', 'Pada rakitis tulang panjang justru cupping, fraying, dan melengkung.'] },
    { q: 'Pada radiografi hipofosfatasia tampak…', o: ['Email tipis serta pulpa dan saluran akar besar', 'Lamina dura tebal', 'Radiopasitas meningkat', 'Gigi supraerupsi', 'Tulang normal, hanya bone loss posterior'], a: 0, ex: ['Hipofosfatasia: email tipis, pulpa dan saluran akar besar, gigi tanggal dini, tulang osteopenik.', 'Lamina dura tebal itu osteopetrosis; pada hipofosfatasia justru tipis.', 'Radiopasitas meningkat itu osteopetrosis; hipofosfatasia osteopenik.', 'Supraerupsi itu akromegali.', 'Bone loss posterior tanpa lesi khas itu diabetes melitus.'] }
  ]
});
