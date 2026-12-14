const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, cellBlob, mouth } = G;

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
function tract(cx, cy, s, hl, o) {
  o = o || {}; hl = hl || [];
  const base = '#7A4552', on = o.on || '#F87171';
  const col = k => hl.includes(k) ? on : base;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const tube = (pts, k, w) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.strokeStyle = col(k); ctx.lineWidth = w || 14; ctx.stroke(); };
  circle(0, -205, 20, col('mouth'));
  tube([[0, -185], [0, -95]], 'eso', 12);
  ctx.save(); ctx.translate(30, -62); ctx.rotate(-0.35); ellipse(0, 0, 62, 36, 0, col('stomach')); ctx.restore();
  tube([[86, -50], [104, -20], [96, 14], [66, 24]], 'duo', 13);
  ctx.beginPath(); ctx.moveTo(66, 24); for (let i = 0; i < 6; i++) { ctx.quadraticCurveTo(70 - i * 22, i % 2 ? 40 : 100, 50 - i * 22, 70 + (i % 2) * 10); } ctx.strokeStyle = col('small'); ctx.lineWidth = 11; ctx.stroke();
  tube([[-82, 78], [-96, 104], [-112, 112]], 'ileum', 11);
  tube([[-112, 130], [-112, -6], [122, -6], [122, 120], [60, 150], [30, 140]], 'colon', 18);
  tube([[30, 140], [30, 185]], 'rectum', 16);
  circle(30, 194, 6, col('anus'));
  ctx.restore();
}
function bact(x, y, a, col, len) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); rr(-len / 2, -4, len, 8, 4); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }

const UC = [['Lokasi', 'Paling sering rektum, dapat meluas ke proksimal mengenai bagian kolon lain'], ['Gambaran', 'Ringan: mukosa granular. Berat: mukosa mengelupas, ulserasi, perdarahan superfisial'], ['Gejala', 'Nyeri perut kram yang memburuk sebelum BAB, perdarahan rektal, diare berdarah 5–8× per 24 jam (termasuk malam)'], ['Lab', 'Anemia mikrositik hipokromik, leukositosis saat aktif; elektrolit, albumin, Mg, K turun bila diare berat'], ['Endoskopi', 'Mukosa kolon rapuh, berbutir, eritematosa, erosi, edema'], ['Imun', 'Dominan Th2 (IL-5, IL-13)']];
const CD = [['Lokasi', 'Bisa di mana saja dari mulut sampai anus; khas ileum terminal'], ['Gambaran', 'Skip lesions (lesi lompat-lompat), radang granulomatosa transmural (menembus seluruh dinding usus)'], ['Gejala', 'Nyeri perut kolik yang mereda setelah BAB, diare cair, berat badan turun; nyeri kanan bawah bila ileum terminal'], ['Bentuk', 'Non-perforasi: striktur → obstruksi. Perforasi: fistula (20–40%) dan abses. Perianal pada sepertiga pasien'], ['Endoskopi', 'Erosi dan ulser tidak merata, granuloma nonkaseosa'], ['Imun', 'Dominan Th1 dan Th17 (IL-17, IFN-γ, TNF-α)']];
const ORAL = [
  { n: "Penyakit Crohn", g: 'Inflamasi', t: 'Mucosal tags, cobblestoning (mukosa berbenjol seperti batu bulat), mukogingivitis, bibir dan wajah bengkak, ulser linear, ulser mirip RAS (sariawan berulang), angular cheilitis. Bisa muncul 1 tahun sampai beberapa tahun sebelum lesi usus.', k: 'cd' },
  { n: 'Kolitis ulseratif', g: 'Inflamasi', t: 'Pyostomatitis vegetans: pustula kekuningan multipel di atas mukosa merah, membentuk pola jejak siput (snail-track). Penanda oral yang sangat spesifik untuk IBD, terutama UC. Ulser besar mirip aftosa di palatum lunak.', k: 'uc' },
  { n: 'Gardner syndrome', g: 'Genetik', t: 'Osteoma, kelainan gigi: odontoma, gigi impaksi, gigi supernumerari (gigi berlebih).', k: 'gard' },
  { n: 'Peutz-Jeghers', g: 'Genetik', t: 'Makula melanotik (bercak gelap) dan lesi akibat anemia.', k: 'pj' },
  { n: 'Penyakit celiac', g: 'Hipersensitivitas', t: 'Hipoplasia enamel, erupsi gigi terlambat, cenderung berdarah, dermatitis herpetiformis, tanda anemia (glositis, ulser mirip RAS).', k: 'cel' },
  { n: 'Ulkus peptikum / gastritis H. pylori', g: 'Infeksi', t: 'Ulkus peptikum: lidah merah gelap dengan lapisan kuning berlendir; vena sublingual melebar. Gastritis H. pylori: gejala terkait anemia.', k: 'pud' },
  { n: 'GERD', g: 'Lain-lain', t: 'Erosi gigi, dysgeusia, rasa asam, halitosis, mukositis, hiperestesia, burning mouth, ulser mirip RAS.', k: 'gerd' },
  { n: 'Anemia pernisiosa', g: 'Lain-lain', t: 'Glositis atrofik (lidah licin), glossodynia (lidah nyeri), ulser mirip RAS.', k: 'pa' },
  { n: 'Plummer-Vinson', g: 'Lain-lain', t: 'Disfagia (sulit menelan) dan lesi karena anemia defisiensi besi: stomatitis, ulser mirip RAS, angular cheilitis, mukosa pucat, glositis atrofik.', k: 'pv' }
];

defineModule({
  code: 'SK12-E', sk: 12, skName: 'Hepar dan gastrointestinal',
  title: 'IBD, mulut sebagai petunjuk, dan pasien GI di kursi gigi',
  scenes: [
    {
      title: 'IBD: barrier usus jebol, imun bereaksi berlebihan', dur: 20,
      caps: [
        'IBD (inflammatory bowel disease) = radang kronis saluran cerna yang dimediasi imun. Pemicunya faktor lingkungan yang belum diketahui, berinteraksi dengan mikrobiota usus pada orang yang rentan secara genetik.',
        'Barrier epitel usus rusak (misalnya kelainan gen NOD2 pada Crohn), sehingga bakteri komensal masuk ke dinding usus.',
        'Sel T helper aktif berlebihan. Crohn: Th1 dan Th17 (IL-17, IFN-γ, TNF-α), radangnya transmural (menembus seluruh lapisan dinding usus). Kolitis ulseratif: Th2 (IL-5, IL-13).',
        'Kerabat tingkat pertama berisiko 5× lipat. Diet tinggi lemak jenuh dan daging olahan serta gangguan mikrobioma (misal karena antibiotik) menaikkan risiko; diet tinggi serat menurunkan risiko Crohn. Puncak onset: 20–30 th (Crohn), 30–40 th (UC), lalu 60–70 th.'
      ],
      ask: 'Respons sel T helper apa yang dominan pada penyakit Crohn?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const X0 = 40, X1 = 1240;
        const L = [['Lumen usus', 130, 250, '#2B2433'], ['Epitel (barrier)', 250, 292, '#F2B8B5'], ['Lamina propria', 292, 360, '#F5D5D2'], ['Submukosa', 360, 420, '#EBCFC0'], ['Muskularis propria', 420, 490, '#C9706F'], ['Serosa', 490, 546, '#F1E4DC']];
        L.forEach(l => { ctx.fillStyle = l[3]; ctx.fillRect(X0, l[1], X1 - X0, l[2] - l[1]); });
        const gaps = k >= 1 ? seg(p, 0.27, 0.4) : 0;
        for (let x = X0; x < X1; x += 46) { const gap = gaps > 0 && (Math.floor(x / 46) % 4 === 1); if (gap && gaps > 0.5) continue; rr(x + 2, 252, 42, 38, 6); ctx.fillStyle = '#F4BDBD'; ctx.fill(); ctx.strokeStyle = '#C9706F'; ctx.lineWidth = 1; ctx.stroke(); circle(x + 23, 274, 5, '#7F1D1D'); }
        for (let i = 0; i < 40; i++) { const inside = k >= 1 && i % 3 === 0; const ph = inside ? seg(p, 0.3 + (i % 5) * 0.01, 0.45) : 0; const x = X0 + 60 + (i * 97) % 1120 + Math.sin(tt + i) * 6; const y = lerp(150 + (i * 53) % 90, 320 + (i % 3) * 12, ph); bact(x, y, i + tt * 0.3, '#22C55E', 20); }
        const th = k >= 2 ? Math.round(lerp(2, 16, seg(p, 0.52, 0.64))) : 2;
        for (let i = 0; i < th; i++) { const x = 120 + (i * 151) % 1080, y = 300 + (i * 41) % 50; circle(x, y, 10, '#8B5CF6', '#E9D5FF', 1.5); text('Th', x, y + 4, { size: 9, weight: 800, align: 'center' }); }
        if (k >= 2) { const tm = seg(p, 0.58, 0.72); ctx.fillStyle = rgba('#DC2626', 0.35 * tm); ctx.fillRect(640, 292, 600, lerp(0, 254, tm)); ctx.fillStyle = rgba('#DC2626', 0.35 * tm); ctx.fillRect(40, 292, 560, 40); alpha(tm, () => { pill('Crohn: transmural', 920, 500, { align: 'center', size: 13, fill: C.maroon }); pill('UC: lebih superfisial', 320, 340, { align: 'center', size: 13, fill: '#3B0764' }); }); }
        L.forEach(l => { const lw = G.measure(l[0], 12, 700) + 16; rr(X0 + 8, (l[1] + l[2]) / 2 - 10, lw, 20, 10); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill(); text(l[0], X0 + 16, (l[1] + l[2]) / 2 + 4, { size: 12, weight: 700, color: '#0B1120' }); });
        const lab = ['Barrier utuh', 'Barrier rusak: bakteri komensal masuk', 'Sel T helper aktif berlebih → inflamasi', 'Genetik + lingkungan + mikrobiota'][k];
        pill(lab, 640, 140, { align: 'center', size: 15, fill: k ? C.maroon : '#065F46' });
        if (k === 2) {
          panel(870, 170, 350, 70, { fill: 'rgba(11,17,32,0.9)', stroke: C.maroon2 });
          text('Crohn: Th1 + Th17', 890, 196, { size: 14, weight: 700, color: C.rose }); text('IL-17, IFN-γ, TNF-α', 890, 222, { size: 13 });
          panel(500, 170, 350, 70, { fill: 'rgba(11,17,32,0.9)', stroke: '#A78BFA' });
          text('Kolitis ulseratif: Th2', 520, 196, { size: 14, weight: 700, color: '#C4B5FD' }); text('IL-5, IL-13 (aktifkan sel B, NKT)', 520, 222, { size: 13 });
        }
        if (k === 3) {
          panel(70, 166, 1150, 360, { fill: 'rgba(11,17,32,0.94)', stroke: C.maroon2 });
          const R = [['Genetik', 'Kembar: konkordansi tinggi. Kerabat tingkat pertama: risiko 5× lipat. Gen NOD2 pada Crohn.'], ['Lingkungan', 'Lemak jenuh & daging olahan, gangguan mikrobioma (antibiotik) ↑ risiko; diet tinggi serat ↓ risiko Crohn.'], ['Epidemiologi', 'Lebih banyak di negara Barat, perkotaan; tanpa beda jenis kelamin. Insidensi 0–20 per 100.000/tahun.'], ['Usia onset', 'Bimodal: 20–30 th (Crohn) dan 30–40 th (UC); puncak kedua 60–70 th. Median diagnosis: Crohn 30 th, UC 40–45 th.']];
          R.forEach((r, i) => card(90 + (i % 2) * 565, 186 + Math.floor(i / 2) * 166, 545, 150, r[0], r[1], { bs: 15 }));
        }
      }
    },
    {
      title: 'Coba sendiri: kolitis ulseratif atau Crohn?', dur: 6, interactive: true,
      caps: 'Klik untuk membandingkan kolitis ulseratif (UC) dan penyakit Crohn (CD). Lihat letak radangnya di saluran cerna, bentuk lesinya, gejala, dan respons imunnya.',
      init(S) { S.d = 1; },
      draw(G, p, t, S) {
        const tt = performance.now() / 1000;
        if (ui.button('uc', 70, 134, 200, 44, 'Kolitis ulseratif', { active: S.d === 0 })) S.d = 0;
        if (ui.button('cd', 280, 134, 200, 44, 'Penyakit Crohn', { active: S.d === 1 })) S.d = 1;
        if (S.d === 0) tract(270, 360, 0.78, ['rectum', 'colon'], { on: '#F87171' });
        else {
          tract(270, 360, 0.78, []);
          const sp = [[0, -205], [-96, 104], [-112, 60], [-60, 82], [60, -6], [122, 70], [30, 194], [20, 60]];
          sp.forEach((s, i) => circle(270 + s[0] * 0.78, 360 + s[1] * 0.78, 9 + Math.sin(tt * 3 + i) * 1.5, '#F87171', '#FECACA', 1.5));
        }
        text(S.d === 0 ? 'rektum → meluas ke proksimal' : 'skip lesions, mulut sampai anus', 270, 530, { size: 14, color: C.rose, align: 'center' });
        const D = S.d === 0 ? UC : CD;
        panel(500, 134, 720, 400, { fill: C.panel, stroke: S.d === 0 ? '#A78BFA' : C.maroon2 });
        let y = 156;
        D.forEach(r => { text(r[0], 520, y + 15, { size: 13, weight: 700, color: C.sub }); const h = wrap(r[1], 620, y, 580, { size: 15, lh: 20 }); y += Math.max(20, h) + 12; });
      }
    },
    {
      title: 'Crohn mengganggu penyerapan nutrisi', dur: 16,
      caps: [
        'Pada Crohn, letak radang menentukan nutrisi apa yang gagal diserap. Keterlibatan duodenum mengganggu penyerapan kalsium, zat besi, dan folat.',
        'Ileum terminal: garam empedu dan vitamin B12. Bila radangnya luas di usus halus dan besar: lemak, vitamin larut lemak, garam, air, protein, dan zat besi.',
        'Kekurangan besi, B12, atau folat → anemia. Di mulut: depapilasi lidah (glositis), burning mouth, angular cheilitis, ulser. Penyembuhan luka lambat, jadi tindakan bedah ditunda sampai penyakit terkontrol dan defisiensi dikoreksi.'
      ],
      ask: 'Bagian usus mana yang terkait penyerapan vitamin B12?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const hl = k === 0 ? ['duo'] : k === 1 ? (Math.floor(performance.now() / 1600) % 2 ? ['ileum'] : ['small', 'ileum', 'colon', 'duo']) : [];
        tract(260, 340, 0.95, hl);
        if (k < 2) {
          const R = [['Duodenum', ['Kalsium', 'Zat besi', 'Folat'], 0], ['Ileum terminal', ['Garam empedu', 'Vitamin B12'], 1], ['Luas (usus halus + besar)', ['Lemak', 'Vitamin larut lemak', 'Garam', 'Air', 'Protein', 'Zat besi'], 1]];
          R.forEach((r, i) => { const on = r[2] === k; alpha(r[2] <= k ? 1 : 0.3, () => { panel(520, 140 + i * 132, 700, 118, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border }); text(r[0], 544, 172 + i * 132, { size: 18, weight: 700, color: C.rose }); let x = 544; r[1].forEach(n => { x += pill(n, x, 190 + i * 132, { size: 14, fill: '#3B2A12', stroke: C.warn, color: '#FDE68A' }) + 8; }); }); });
        }
        if (k === 2) {
          const m = mouth(640, 300, 0.75, { tongue: '#E7A0A8' });
          ctx.save(); ellipse(m.tongue[0] - 30, m.tongue[1], 60, 26, 0, rgba('#F43F5E', 0.5)); ctx.restore();
          line(m.corner[0] - 4, m.corner[1] - 8, m.corner[0] + 14, m.corner[1] + 4, '#7F1D1D', 3); line(m.cornerR[0] + 4, m.cornerR[1] - 8, m.cornerR[0] - 14, m.cornerR[1] + 4, '#7F1D1D', 3);
          circle(m.buccal[0] + 8, m.buccal[1] + 10, 8, '#F5F5DC', '#B91C3C', 2);
          card(70, 140, 330, 390, 'Defisiensi', '', { on: true, col: C.warn });
          bullets(['Zat besi', 'Vitamin B12', 'Folat'], 92, 180, 290, { size: 18, gap: 12, dot: C.warn });
          wrap('Penyebab: malabsorpsi atau perdarahan → anemia', 92, 300, 290, { size: 15, lh: 20, color: C.sub });
          card(880, 140, 340, 390, 'Di mulut', '', { on: true });
          bullets(['Depapilasi lidah / glositis', 'Burning mouth sensation', 'Angular cheilitis', 'Ulserasi oral', 'Luka lambat sembuh → tunda bedah sampai terkontrol & defisiensi dikoreksi'], 902, 180, 300, { size: 15, gap: 10 });
        }
      }
    },
    {
      title: 'Coba sendiri: mulut sebagai petunjuk penyakit GI', dur: 6, interactive: true,
      caps: 'Klik penyakitnya, lihat manifestasi oralnya. Pada Crohn, lesi mulut bisa muncul bertahun-tahun sebelum lesi usus, jadi dokter gigi bisa jadi yang pertama curiga.',
      init(S) { S.o = 0; },
      draw(G, p, t, S) {
        const tt = performance.now() / 1000;
        ORAL.forEach((d, i) => { if (ui.button('o' + i, 60, 132 + i * 45, 300, 40, d.n, { active: S.o === i, size: 13 })) S.o = i; });
        const d = ORAL[S.o];
        const opt = {};
        if (d.k === 'pud') opt.tongue = '#7F1D1D';
        if (d.k === 'pa') opt.tongue = '#E11D48';
        if (d.k === 'pv') { opt.mucosa = '#B49598'; opt.tongue = '#D8A0A6'; opt.gingiva = '#D9B4B8'; }
        const lipCol = d.k === 'cd' ? '#C2606B' : undefined; if (lipCol) opt.lip = lipCol;
        const cx = 610, cy = 320;
        if (d.k === 'cd') { ellipse(cx, cy + 62, 132, 34, 0, '#C2606B'); ellipse(cx, cy - 58, 124, 24, 0, '#C2606B'); }
        const m = mouth(cx, cy, 0.62, opt);
        if (d.k === 'cd') { for (let i = 0; i < 10; i++) circle(m.buccal[0] + 8 + (i % 2) * 10, m.buccal[1] - 30 + i * 7, 5, '#D58A92', '#7A2E3A', 1); for (let i = 0; i < 10; i++) circle(m.buccalR[0] - 8 - (i % 2) * 10, m.buccalR[1] - 30 + i * 7, 5, '#D58A92', '#7A2E3A', 1); line(m.tongue[0] - 40, m.tongue[1] - 6, m.tongue[0], m.tongue[1] + 4, '#F5F5DC', 4); }
        if (d.k === 'uc') { for (let i = 0; i < 12; i++) circle(m.palate[0] - 60 + i * 11, m.palate[1] + Math.sin(i * 1.4) * 8, 4, '#FDE047', '#A16207', 1); }
        if (d.k === 'gard') { ellipse(cx + 70, cy + 96, 26, 14, 0, '#F1F5F9', '#94A3B8', 2); G.tooth(cx - 8, cy - 70, 10, 16, { fill: '#F8FAFC' }); }
        if (d.k === 'pj') { for (let i = 0; i < 12; i++) circle(cx - 90 + i * 16, cy - 72 + (i % 3) * 3 + (i % 2 ? 140 : 0), 4, '#3F2A1E'); }
        if (d.k === 'cel') { for (let i = -4; i <= 4; i++) circle(cx + i * 15, cy - 38 + Math.abs(i), 3, '#FDE68A'); }
        if (d.k === 'pud') { ellipse(m.tongue[0] - 30, m.tongue[1] - 4, 44, 16, 0, rgba('#FDE047', 0.55)); }
        if (d.k === 'gerd') { for (let i = -3; i <= 3; i++) { ctx.fillStyle = rgba('#FDE68A', 0.8); ctx.fillRect(cx + i * 15 - 5, cy - 34, 10, 6); } }
        if (d.k === 'pv' || d.k === 'cd') { line(m.corner[0] - 2, m.corner[1] - 6, m.corner[0] + 10, m.corner[1] + 3, '#7F1D1D', 3); line(m.cornerR[0] + 2, m.cornerR[1] - 6, m.cornerR[0] - 10, m.cornerR[1] + 3, '#7F1D1D', 3); }
        panel(830, 132, 390, 400, { fill: C.panel, stroke: C.maroon2 });
        pill(d.g, 850, 150, { size: 12, fill: C.panel2, stroke: C.border });
        wrap(d.n, 850, 190, 350, { size: 21, weight: 800, color: C.rose, lh: 26 });
        wrap(d.t, 850, 250, 350, { size: 16, lh: 22 });
      }
    },
    {
      title: 'Tatalaksana IBD: bertingkat', dur: 20,
      caps: [
        'Lini pertama: 5-ASA (sulfasalazin, mesalamin, olsalazin, balsalazid), terapi utama kolitis ulseratif dan perannya terbatas pada Crohn. Efek samping sulfasalazin: mual, sakit kepala, demam, ruam, anemia, agranulositosis, hepatitis kolestatik; fungsi ginjal dipantau.',
        'Kortikosteroid menginduksi remisi pada penyakit sedang–berat dan mengendalikan serangan akut; serangan berat dirawat di rumah sakit dengan steroid parenteral. Tidak dipakai untuk pemeliharaan remisi karena efek samping jangka panjang.',
        'Lini kedua: imunomodulator azatioprin dan 6-merkaptopurin, bisa dipakai bertahun-tahun; efek samping mirip flu, leukopenia, pankreatitis, hepatitis, infeksi berat. Lini ketiga: terapi biologis infliximab (anti-TNF) untuk Crohn berat yang tidak respons.',
        'Antibiotik (metronidazol, siprofloksasin): Crohn aktif terutama dengan abses, demam + leukositosis. Bedah: perdarahan masif, obstruksi, perforasi, megakolon toksik, keganasan. Pada UC, proktokolektomi + ileostomi bersifat kuratif.'
      ],
      ask: 'Obat apa yang menjadi terapi utama kolitis ulseratif?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const lp = (p * 4) % 1;
        const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 240);
        const T = [['Lini 1', '5-ASA'], ['Lini 1', 'Kortikosteroid'], ['Lini 2–3', 'Imunomodulator · Biologis'], ['Tambahan', 'Antibiotik · Bedah']];
        T.forEach((s, i) => {
          const X = 70, Y = 470 - i * 84, w = 220 + i * 40;
          if (i < 3 && i < k) arrow(X + 90, Y - 2, X + 90, Y - 14, { color: C.rose, head: 6 });
          alpha(i <= k ? 1 : 0.28, () => {
            panel(X, Y, w, 70, { fill: i === k ? C.maroon : C.panel, stroke: i === k ? rgba(C.rose, 0.7 + 0.3 * pulse) : C.border });
            text(s[0], X + 16, Y + 28, { size: 12, weight: 700, color: C.rose });
            text(s[1], X + 16, Y + 52, { size: 15, weight: 700 });
          });
        });
        const B = [
          ['5-Aminosalicylic acid (5-ASA)', ['Terapi utama kolitis ulseratif; peran terbatas pada Crohn', 'Sulfasalazin, mesalamin, olsalazin, balsalazid', 'UC ringan–sedang: 2–3 g/hari', 'Efek samping sulfasalazin: mual, sakit kepala, demam, artralgia, ruam, anemia, agranulositosis, hepatitis kolestatik', 'Bisa nefrotoksik: fungsi ginjal dipantau dokter']],
          ['Kortikosteroid', ['Induksi remisi penyakit sedang–berat, sering bersama sulfasalazin', 'Kendalikan serangan akut dan inflamasi', 'Serangan berat (nyeri tekan perut, dehidrasi, demam, muntah, diare berdarah berat): rawat inap, steroid parenteral', 'UC: 40 mg/hari diturunkan bertahap 6–8 minggu', 'Tidak untuk pemeliharaan remisi (efek samping jangka panjang)']],
          ['Imunomodulator & biologis', ['Lini 2: azatioprin dan 6-merkaptopurin, menekan sistem imun; bisa bertahun-tahun', 'Efek samping: mirip flu, leukopenia, pankreatitis, hepatitis, infeksi berat', 'Lini 3: infliximab (antibodi monoklonal anti-TNF) untuk Crohn berat yang tidak respons, terutama terhadap kortikosteroid', 'UC lanjut: siklosporin, tiopurin, infliximab']],
          ['Antibiotik & pembedahan', ['Antibiotik: metronidazol, siprofloksasin', 'Indikasi: Crohn aktif (terutama abses), pemeliharaan remisi tertentu, kolitis toksik pascaoperasi, demam + leukositosis', 'Bedah: perdarahan GI masif, obstruksi, perforasi, megakolon toksik, keganasan', 'UC: proktokolektomi + ileostomi = kuratif']]
        ][k];
        const pa = seg(lp, 0, 0.22);
        panel(420 + (1 - pa) * 16, 134, 800, 400, { fill: C.panel, stroke: C.maroon2 });
        text(B[0], 444 + (1 - pa) * 16, 170, { size: 21, weight: 800, color: C.rose });
        B[1].forEach((item, idx) => {
          const ba = seg(lp, idx * 0.08, idx * 0.08 + 0.18);
          alpha(ba, () => {
            let yy = 192;
            for (let j = 0; j < idx; j++) yy += G.wrapLines(B[1][j], 734, 16).length * 22 + 12;
            circle(449 + (1 - ba) * 10, yy + 9.6, 4, C.maroon2);
            wrap(item, 462 + (1 - ba) * 10, yy, 734, { size: 16, lh: 22 });
          });
        });
      }
    },
    {
      title: 'Pasien GI di kursi gigi', dur: 22,
      caps: [
        'Evaluasi: anamnesis penyakit, gejala GI, penyakit penyerta, obat. Konsul/rujuk bila tidak terkontrol atau diagnosis belum jelas. Jadwalkan elektif saat remisi, fleksibel saat flare-up (kambuh), kunjungan lebih singkat; posisi kursi sesuai kenyamanan pasien.',
        'Analgesik: hindari aspirin dan NSAID pada PUD/IBD, utamakan parasetamol. Antibiotik: hindari pemakaian jangka panjang/tidak rasional (risiko kolitis pseudomembranosa, IBD kambuh). Antasida (Ca, Mg, Al) mengikat eritromisin/tetrasiklin: beri jeda 1 jam sebelum atau 2 jam sesudah antasida.',
        'Simetidin memperpanjang efek diazepam dan lidokain; simetidin dan ranitidin sesekali terkait trombositopenia. PPI memengaruhi serapan obat tertentu dan berinteraksi dengan warfarin. Pertimbangkan CBC untuk anemia, leukopenia, trombositopenia.',
        'Steroid/imunosupresan: risiko kandidiasis oral. Steroid jangka panjang: cek tekanan darah, gula darah, pertimbangkan steroid tambahan sebelum tindakan yang memicu stres. Sulfasalazin bisa memicu reaksi likenoid oral. Antikolinergik → mulut kering.'
      ],
      ask: 'Berapa jarak minum antibiotik dengan antasida?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        if (k === 0) {
          const R = [['Evaluasi pasien', 'Riwayat penyakit, gejala GI, penyakit penyerta, obat. Konsul/rujuk bila tak terkontrol atau diagnosis belum jelas.'], ['Penjadwalan', 'Elektif saat remisi; fleksibel bila flare-up; kunjungan lebih singkat; evaluasi medis berkala.'], ['Posisi dental', 'Sesuaikan posisi kursi dengan kenyamanan dan kondisi GI pasien.']];
          R.forEach((r, i) => alpha(seg(p, 0.02 + i * 0.04, 0.08 + i * 0.04), () => card(70, 140 + i * 132, 1150, 118, r[0], r[1], { on: i === 0, ts: 18, bs: 17 })));
        }
        if (k === 1) {
          card(70, 140, 560, 180, 'Analgesik', 'Hindari aspirin dan NSAID pada PUD/IBD. Utamakan parasetamol; celecoxib + PPI/misoprostol bisa dipertimbangkan pada pasien tertentu.', { on: true, bs: 15 });
          card(70, 340, 560, 180, 'Antibiotik', 'Pertimbangkan riwayat antibiotik. Hindari pemakaian jangka panjang/tidak rasional: risiko kolitis pseudomembranosa dan eksaserbasi IBD.', { on: true, bs: 15 });
          panel(660, 140, 560, 380, { fill: C.panel2 });
          text('Antasida vs antibiotik', 940, 172, { size: 17, weight: 700, color: C.rose, align: 'center' });
          const X0 = 700, X1 = 1180, mid = 940, hr = 80;
          line(X0, 330, X1, 330, C.sub, 2);
          for (let h = -2; h <= 2; h++) { line(mid + h * hr, 324, mid + h * hr, 336, C.sub, 2); text((h > 0 ? '+' : '') + h + ' j', mid + h * hr, 356, { size: 12, color: C.sub, align: 'center' }); }
          rr(mid - 20, 270, 40, 50, 10); ctx.fillStyle = '#94A3B8'; ctx.fill(); text('antasida', mid, 258, { size: 13, weight: 700, align: 'center' });
          const a = seg(p, 0.3, 0.45);
          alpha(a, () => { rr(mid - hr - 16, 280, 32, 40, 16); ctx.fillStyle = C.ok; ctx.fill(); rr(mid + 2 * hr - 16, 280, 32, 40, 16); ctx.fillStyle = C.ok; ctx.fill(); text('≥ 1 jam sebelum', mid - hr, 392, { size: 14, weight: 700, color: C.ok, align: 'center' }); text('≥ 2 jam sesudah', mid + 2 * hr, 392, { size: 14, weight: 700, color: C.ok, align: 'center' }); });
          wrap('Antasida berisi kalsium, magnesium, atau aluminium mengikat eritromisin dan tetrasiklin, serapannya bisa turun 75–85%.', 690, 430, 500, { size: 14, lh: 19, color: C.sub });
        }
        if (k === 2) {
          const R = [['Simetidin', 'Memperpanjang efek diazepam dan lidokain; menghambat CYP3A4 sehingga kadar ketokonazol sistemik turun (pakai antijamur topikal).', '#60A5FA'], ['Simetidin & ranitidin', 'Sesekali berkaitan dengan trombositopenia.', C.warn], ['PPI', 'Memengaruhi serapan obat tertentu; waspadai interaksi dengan warfarin.', '#A78BFA'], ['Cek CBC', 'Pada pasien berisiko: deteksi anemia, leukopenia, trombositopenia.', C.ok]];
          R.forEach((r, i) => alpha(seg(p, 0.5 + i * 0.03, 0.56 + i * 0.03), () => card(70 + (i % 2) * 585, 140 + Math.floor(i / 2) * 196, 565, 180, r[0], r[1], { on: true, col: r[2], ts: 19, bs: 16 })));
        }
        if (k === 3) {
          const R = [['Steroid & imunosupresan', 'Risiko kandidiasis oral: angular cheilitis, denture stomatitis, kandidiasis pseudomembranosa, rasa terbakar di lidah.'], ['Steroid jangka panjang', 'Pantau tekanan darah, gula darah; pertimbangkan terapi pengganti steroid sebelum tindakan yang memicu stres.'], ['Sulfasalazin', 'Obat yang mengandung sulfa bisa memicu reaksi likenoid oral.'], ['Antikolinergik', 'Hiposalivasi/xerostomia → karies servikal/akar, kandidiasis pada pemakai gigi tiruan.']];
          R.forEach((r, i) => alpha(seg(p, 0.76 + i * 0.03, 0.82 + i * 0.03), () => card(70 + (i % 2) * 585, 140 + Math.floor(i / 2) * 196, 565, 180, r[0], r[1], { on: true, ts: 19, bs: 16 })));
        }
      }
    },
    {
      title: 'Kegawatdaruratan pada pasien GI', dur: 18,
      caps: [
        'Ulkus peptikum: perdarahan saluran cerna bisa menyebabkan kehilangan darah besar sampai syok hipovolemik. Waspadai hematemesis (muntah darah) dan melena (feses hitam karena darah tercerna), anemia berat, trombositopenia.',
        'IBD: dehidrasi dan gangguan elektrolit karena diare, perdarahan GI, megakolon toksik (kolon melebar akut dengan demam, nyeri dan perut membesar, takikardia, risiko perforasi dan sepsis), infeksi pada pasien imunosupresi, krisis adrenal karena steroid jangka panjang.',
        'Kolitis pseudomembranosa: diare berat dengan dehidrasi, kolitis berat, megakolon toksik dan perforasi kolon, syok/sepsis. Bila ada tanda darurat, rujuk segera ke IGD; bila belum stabil tapi tidak darurat, rujuk terencana ke internis/gastroenterolog.'
      ],
      ask: 'Apa yang dimaksud megakolon toksik?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const D = [
          ['Peptic ulcer disease', ['Perdarahan GI → kehilangan darah signifikan', 'Syok hipovolemik pada perdarahan berat', 'Hematemesis dan melena', 'Anemia berat atau trombositopenia, terutama bila perdarahan aktif']],
          ['Inflammatory bowel disease', ['Dehidrasi & gangguan elektrolit (diare berat berulang)', 'Perdarahan GI → anemia', 'Megakolon toksik: kolon melebar akut + demam, nyeri, perut membesar, takikardia; risiko perforasi dan sepsis', 'Infeksi/sepsis bila imunosupresi; perdarahan karena trombositopenia obat', 'Krisis adrenal karena steroid jangka panjang']],
          ['Kolitis pseudomembranosa', ['Diare berat (C. difficile) → dehidrasi, gangguan elektrolit', 'Kolitis berat → komplikasi sistemik', 'Megakolon toksik dan perforasi kolon', 'Syok/sepsis']]
        ];
        D.forEach((d, i) => { const on = i === k; const X = 70 + i * 390; alpha(on ? 1 : 0.35, () => { panel(X, 134, 370, 300, { fill: on ? '#3B0D0D' : C.panel, stroke: on ? C.bad : C.border }); text(d[0], X + 18, 164, { size: 17, weight: 700, color: C.rose }); bullets(d[1], X + 18, 184, 336, { size: 14, lh: 18, gap: 8, dot: C.bad }); }); });
        panel(70, 448, 1150, 84, { fill: C.panel2 });
        text('DARURAT → IGD:', 90, 478, { size: 14, weight: 800, color: C.bad });
        wrap('hematemesis · melena + hipotensi/pucat/takikardia · perdarahan oral sulit berhenti · sinkop dehidrasi berat · muntah + aspirasi/sesak/kesadaran turun · nyeri perut hebat + demam tinggi', 236, 464, 960, { size: 14, lh: 19 });
        const pulse = 0.5 + 0.5 * Math.sin(tt * 4); circle(1196, 474, 6, rgba(C.bad, pulse));
      }
    }
  ],
  quiz: [
    { q: 'Pada penyakit Crohn, respons sel T yang dominan adalah…', o: ['Th2 (IL-5, IL-13)', 'Th1 dan Th17 (IL-17, IFN-γ, TNF-α)', 'Sel T sitotoksik terhadap hepatosit', 'Sel B saja', 'Tidak ada peran sel T'], a: 1, ex: ['Th2 dengan IL-5 dan IL-13 dominan pada kolitis ulseratif, bukan Crohn.', 'Crohn didominasi Th1 dan Th17 yang meningkatkan inflamasi lewat IL-17, IFN-γ, TNF-α.', 'Sel T sitotoksik terhadap hepatosit adalah mekanisme hepatitis virus.', 'Sel B diaktifkan pada jalur Th2 (UC), bukan dominan pada Crohn.', 'Kedua bentuk IBD justru melibatkan amplifikasi respons sel T.'] },
    { q: 'Kolitis ulseratif paling sering mengenai…', o: ['Mulut', 'Rektum, dapat meluas ke proksimal', 'Ileum terminal saja', 'Esofagus', 'Duodenum'], a: 1, ex: ['Lesi mulut lebih khas Crohn; UC terutama di kolon.', 'Inflamasi UC paling sering di rektum dan dapat meluas ke proksimal kolon.', 'Ileum terminal lokasi khas Crohn, bukan UC.', 'Esofagus terkait GERD, bukan lokasi UC.', 'Duodenum lokasi ulkus duodenum atau keterlibatan Crohn, bukan UC.'] },
    { q: 'Skip lesions dan radang transmural adalah ciri…', o: ['Kolitis ulseratif', 'Penyakit Crohn', 'GERD', 'Ulkus lambung', 'Kolitis pseudomembranosa'], a: 1, ex: ['UC mulai dari rektum dan radangnya tidak transmural.', 'Crohn: segmen diskontinu (skip lesions), radang granulomatosa transmural, bisa mulut sampai anus.', 'GERD terbatas di esofagus.', 'Ulkus lambung adalah luka lokal di mukosa lambung.', 'Kolitis pseudomembranosa ditandai plak pseudomembran setelah antibiotik.'] },
    { q: 'Keterlibatan ileum terminal pada Crohn mengganggu penyerapan…', o: ['Kalsium dan folat', 'Garam empedu dan vitamin B12', 'Glukosa saja', 'Hanya air', 'Tidak ada'], a: 1, ex: ['Kalsium, zat besi, dan folat terganggu bila duodenum terlibat.', 'Ileum terminal: garam empedu dan vitamin B12.', 'Glukosa tidak disebut di materi.', 'Air ikut terganggu bila keterlibatannya luas, bukan khas ileum terminal.', 'Keterlibatan ileum terminal jelas mengganggu penyerapan B12 dan garam empedu.'] },
    { q: 'Pustula kekuningan dengan pola jejak siput (snail-track) di mukosa mulut paling khas untuk…', o: ['Penyakit Crohn', 'Kolitis ulseratif (pyostomatitis vegetans)', 'GERD', 'Peutz-Jeghers', 'Anemia pernisiosa'], a: 1, ex: ['Crohn khas dengan cobblestoning, mucosal tags, bibir bengkak.', 'Pyostomatitis vegetans: penanda oral sangat spesifik untuk IBD, terutama kolitis ulseratif.', 'GERD menyebabkan erosi gigi dan rasa asam, bukan pustula.', 'Peutz-Jeghers ditandai makula melanotik (bercak gelap).', 'Anemia pernisiosa: glositis atrofik dan lidah nyeri.'] },
    { q: 'Bibir bengkak difus dan mukosa bukal berbenjol (cobblestone) paling mengarah ke…', o: ['GERD', 'Penyakit Crohn', 'Celiac', 'Gardner syndrome', 'Ulkus duodenum'], a: 1, ex: ['GERD tidak menyebabkan bibir bengkak atau cobblestoning.', 'Crohn: bibir/pipi bengkak, cobblestone, mucosal tags, ulser linear, angular cheilitis.', 'Celiac: hipoplasia enamel, erupsi terlambat, tanda anemia.', 'Gardner: osteoma dan kelainan gigi (odontoma, supernumerari).', 'Ulkus duodenum tidak punya manifestasi oral seperti ini di materi.'] },
    { q: 'Terapi utama kolitis ulseratif adalah…', o: ['5-ASA (misal sulfasalazin, mesalamin)', 'Infliximab sebagai lini pertama', 'Vankomisin oral', 'Interferon', 'Bulevirtide'], a: 0, ex: ['5-ASA adalah terapi utama UC; perannya terbatas pada Crohn.', 'Infliximab lini ketiga untuk Crohn berat yang tidak respons.', 'Vankomisin oral untuk kolitis pseudomembranosa.', 'Interferon dipakai pada hepatitis virus.', 'Bulevirtide terapi hepatitis D.'] },
    { q: 'Antibiotik seperti tetrasiklin sebaiknya diminum dengan jeda dari antasida…', o: ['Bersamaan saja', '1 jam sebelum atau 2 jam sesudah antasida', '10 menit setelah antasida', '1 hari setelah antasida', 'Tidak boleh sama sekali'], a: 1, ex: ['Bersamaan membuat serapan antibiotik turun hingga 75–85%.', 'Antasida Ca/Mg/Al mengikat antibiotik, jadi beri jeda 1 jam sebelum atau 2 jam sesudahnya.', '10 menit terlalu singkat untuk menghindari ikatan antasida.', 'Jeda sehari tidak disebut; cukup 1 jam sebelum atau 2 jam sesudah.', 'Tetap boleh diberikan, asal diberi jeda.'] },
    { q: 'Megakolon toksik adalah…', o: ['Kolon melebar akut dengan demam, nyeri dan perut membesar, takikardia, berisiko perforasi dan sepsis', 'Sinonim GERD', 'Erosi gigi palatal', 'Infeksi H. pylori', 'Pembesaran hati'], a: 0, ex: ['Megakolon toksik: dilatasi kolon akut, bisa disertai demam, nyeri dan distensi abdomen, takikardia; risiko perforasi dan sepsis.', 'GERD adalah refluks asam, bukan kelainan kolon.', 'Erosi palatal adalah manifestasi oral GERD.', 'H. pylori terkait ulkus peptikum.', 'Pembesaran hati tidak dibahas sebagai megakolon toksik.'] }
  ]
});
