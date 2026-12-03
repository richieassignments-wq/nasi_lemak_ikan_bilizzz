const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, cellBlob } = G;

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
function eye(x, y, r, sclera) {
  ellipse(x, y, r * 1.8, r, 0, sclera, '#1E293B', 2);
  circle(x, y, r * 0.7, '#5B3A29'); circle(x, y, r * 0.32, '#0B1120');
}
function card(x, y, w, h, title, body, o) {
  o = o || {};
  panel(x, y, w, h, { fill: o.on ? '#2A1A24' : C.panel, stroke: o.on ? (o.col || C.maroon2) : C.border });
  text(title, x + 16, y + 26, { size: o.ts || 15, weight: 700, color: o.col || C.rose });
  if (body) wrap(body, x + 16, y + 36, w - 32, { size: o.bs || 13, lh: (o.bs || 13) + 4, color: o.bc || C.text });
}
function virusDot(x, y, r, col) {
  circle(x, y, r, col, '#0B1120', 1);
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * (r + 4), y + Math.sin(a) * (r + 4), col, 1.5); }
}
function antibody(x, y, s, col) {
  line(x, y, x, y + 12 * s, col, 2.2); line(x, y, x - 7 * s, y - 8 * s, col, 2.2); line(x, y, x + 7 * s, y - 8 * s, col, 2.2);
}

const VIR = [
  { id: 'HAV', col: '#34D399', tag: 'Fekal-oral',
    rows: [
      ['Virus', 'Virus RNA, famili Picornaviridae (genus Hepatovirus). Replikasinya terbanyak di sitoplasma hepatosit (sel hati).'],
      ['Penularan', 'Fekal-oral: kontak langsung, makanan/minuman tercemar feses, kerang dari perairan tercemar; transfusi darah (jarang).'],
      ['Skrining', 'IgM anti-HAV untuk infeksi akut; anti-HAV total (IgG) positif berarti pernah terinfeksi atau sudah divaksin.'],
      ['Angka & risiko', 'Sangat menular, sporadis atau wabah. Risiko: pelancong, anak daycare, MSM, pengguna narkoba suntik, hemofilia, penghuni institusi.'],
      ['Perjalanan', 'Jarang sampai komplikasi serius. Jumlah HAV terbanyak saat masa inkubasi dan awal gejala.'],
      ['Terapi & cegah', 'Tidak ada terapi spesifik; profilaksis untuk kontak erat; hepatitis fulminan dirujuk (kemungkinan transplantasi hati). Vaksin Havrix/Vaqta 2 dosis, atau Twinrix (HAV–HBV) 0, 1, 6 bulan.']
    ] },
  { id: 'HBV', col: '#F87171', tag: 'Darah & cairan tubuh',
    rows: [
      ['Virus', 'Famili Hepadnaviridae (genus Orthohepadnavirus).'],
      ['Penularan', 'Jarum suntik bergantian, ibu yang terinfeksi ke bayinya, hubungan seks.'],
      ['Angka & risiko', '350–400 juta orang di dunia mengidap hepatitis B kronis; banyak di Kepulauan Pasifik Asia, Eskimo Alaska, penduduk asli Australia.'],
      ['Perjalanan', 'Virus masuk → infeksi hepatosit → aktivasi sistem imun → kerusakan hati.'],
      ['Skrining', 'HBsAg dan anti-HBc IgG.'],
      ['Terapi & cegah', 'Interferon alfa dan lamivudin. Vaksin HBV dianjurkan untuk tenaga kesehatan, termasuk dokter gigi.']
    ] },
  { id: 'HCV', col: '#FBBF24', tag: 'Darah & cairan tubuh',
    rows: [
      ['Virus', 'Virus RNA, famili Flaviviridae (genus Hepacivirus).'],
      ['Penularan', 'Terutama lewat darah: jarum suntik bergantian, transfusi darah yang tidak diskrining, alat medis/gigi yang tidak steril, tertusuk jarum. Lebih jarang: hubungan seks dan ibu ke bayi.'],
      ['Angka & risiko', 'Lebih dari 58 juta orang hidup dengan HCV. Di Amerika Serikat diperkirakan 29.718 kasus akut HCV pada 2013.'],
      ['Perjalanan', 'Virus masuk → infeksi hepatosit → replikasi → menyebar → kerusakan hati.'],
      ['Skrining', 'Anti-HCV antibody test.'],
      ['Terapi', 'Peginterferon alfa + ribavirin.']
    ] },
  { id: 'HDV', col: '#C084FC', tag: 'Darah & cairan tubuh',
    rows: [
      ['Virus', 'Virus RNA satelit defektif (genus Deltavirus): butuh selubung HBsAg milik HBV untuk bereplikasi.'],
      ['Penularan', 'Kontak parenteral dengan darah/cairan tubuh (termasuk saliva tercemar darah), jarum bergantian, hubungan seksual.'],
      ['Angka & risiko', 'Sekitar 5% (±12 juta) penderita HBV kronis. Risiko tinggi pada klinisi gigi karena cedera jarum/instrumen tajam dan aerosol.'],
      ['Perjalanan', 'Koinfeksi atau superinfeksi hepatosit; progresi cepat ke sirosis dan karsinoma hepatoseluler; gangguan koagulasi (perdarahan gingiva, petekie, ikterus sublingual).'],
      ['Terapi & cegah', 'Bulevirtide dan pegylated interferon-alfa (PEG-IFNα). Pencegahan wajib: vaksinasi hepatitis B.']
    ] },
  { id: 'HEV', col: '#60A5FA', tag: 'Fekal-oral',
    rows: [
      ['Virus', 'Virus RNA untai tunggal (famili Hepeviridae, genus Paslahepevirus); umumnya akut dan sembuh sendiri (self-limiting).'],
      ['Penularan', 'Fekal-oral lewat air/makanan tercemar feses, daging mentah/setengah matang (zoonotik), air dental unit (dental unit waterlines).'],
      ['Angka & risiko', '±20 juta infeksi per tahun (terutama Asia Selatan & Timur). Mortalitas 20–25% pada ibu hamil trimester ke-3.'],
      ['Perjalanan', 'Masuk lewat saluran cerna ke hepatosit; kerusakan dimediasi imun; pada ibu hamil bisa nekrosis hepatosit masif (hepatitis fulminan).'],
      ['Terapi & cegah', 'Terapi suportif (belum ada antivirus spesifik untuk fase akut). Cegah dengan sanitasi air bersih.']
    ] }
];

defineModule({
  code: 'SK12-A', sk: 12, skName: 'Hepar dan gastrointestinal',
  title: 'Hepatitis virus: lima virus, satu organ',
  scenes: [
    {
      title: 'Hati: organ yang kerjanya banyak', dur: 17,
      caps: [
        'Hati punya banyak tugas: metabolisme zat makanan, detoksifikasi obat, membuat faktor pembekuan, mengolah bilirubin, membentuk lipid, dan menyimpan glikogen.',
        'Kelainan hepar artinya tugas-tugas itu terganggu. Gejala yang paling sering: jaundice, yaitu kulit dan mata menguning.',
        'Kalau penyakitnya terus berlanjut, hati bisa jadi sirosis (penuh jaringan parut) bahkan gagal hati.',
        'Penyebab hepatitis: lima virus hepatotropik (virus yang menyerang hati): HAV, HBV, HCV, HDV, HEV. Penyebab non-viral: alkohol, obat atau toksin, dan gangguan autoimun.'
      ],
      ask: 'Gejala apa yang paling sering muncul pada disfungsi hati?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const yel = k >= 1 ? seg(p, 0.25, 0.4) : 0;
        if (k < 2) {
          liver(330, 330, 1.15, mix('#8B2E3C', '#B08A2E', yel * 0.6));
          text('Hati', 330, 336, { size: 22, weight: 800, align: 'center', color: '#FCE7F3' });
        }
        if (k === 0) {
          const F = ['Metabolisme zat makanan', 'Detoksifikasi obat', 'Membuat faktor pembekuan', 'Mengolah bilirubin', 'Membentuk lipid', 'Menyimpan glikogen'];
          F.forEach((f, i) => {
            const X = 640 + (i % 2) * 295, Y = 140 + Math.floor(i / 2) * 120;
            alpha(seg(p, i * 0.025, i * 0.025 + 0.08), () => {
              panel(X, Y, 275, 100, { fill: C.panel, stroke: C.maroon2 });
              circle(X + 36, Y + 50, 20, rgba(C.maroon2, 0.35 + 0.15 * Math.sin(tt * 2 + i)), C.rose, 1.5);
              text(String(i + 1), X + 36, Y + 56, { size: 16, weight: 800, align: 'center' });
              wrap(f, X + 68, Y + 34, 195, { size: 16, lh: 20, weight: 600 });
            });
          });
        }
        if (k === 1) {
          const F = ['Metabolisme', 'Detoksifikasi obat', 'Faktor pembekuan', 'Bilirubin', 'Lipid', 'Glikogen'];
          F.forEach((f, i) => { const X = 640 + (i % 3) * 195, Y = 140 + Math.floor(i / 3) * 56; panel(X, Y, 180, 44, { fill: '#2B1B1B', stroke: C.bad }); text('✗ ' + f, X + 14, Y + 28, { size: 14, color: C.sub }); });
          panel(640, 270, 570, 230, { fill: '#2A1A24', stroke: C.warn });
          eye(760, 360, 34, mix('#F8FAFC', '#E9C84A', yel));
          text('Jaundice', 880, 330, { size: 24, weight: 800, color: C.warn });
          wrap('Kulit dan mata menguning. Gejala yang paling sering muncul saat fungsi hati terganggu.', 880, 346, 310, { size: 15, lh: 20 });
          text('fungsi hati terganggu', 330, 470, { size: 15, color: C.warn, align: 'center' });
        }
        if (k === 2) {
          const st = [['Hati terganggu', '#8B2E3C'], ['Sirosis', '#6B4A2E'], ['Gagal hati', '#3F3A36']];
          const a = seg(p, 0.5, 0.7);
          st.forEach((s, i) => {
            const X = 220 + i * 420;
            alpha(i === 0 ? 1 : seg(p, 0.52 + i * 0.06, 0.6 + i * 0.06), () => {
              liver(X, 300, 0.75, s[1]);
              if (i >= 1) for (let j = 0; j < 14; j++) line(X - 90 + (j * 37) % 180, 270 + (j * 23) % 60, X - 70 + (j * 37) % 180, 285 + (j * 19) % 60, 'rgba(255,255,255,0.35)', 2);
              text(s[0], X, 400, { size: 19, weight: 700, align: 'center', color: i === 2 ? C.bad : C.rose });
              if (i < 2) arrow(X + 140, 300, X + 270, 300, { color: C.maroon2, lw: 3, p: a });
            });
          });
          text('kalau proses penyakit berlanjut', 640, 470, { size: 16, color: C.sub, align: 'center' });
        }
        if (k === 3) {
          panel(70, 140, 700, 360, { fill: C.panel, stroke: C.maroon2 });
          text('Virus hepatotropik', 96, 178, { size: 19, weight: 700, color: C.rose });
          text('virus yang memang menyerang hati', 96, 202, { size: 14, color: C.sub });
          VIR.forEach((v, i) => { const X = 130 + i * 128, Y = 300 + Math.sin(tt * 2 + i) * 6; virusDot(X, Y, 30, v.col); text(v.id, X, Y + 6, { size: 15, weight: 800, align: 'center', color: '#0B1120' }); text('Hepatitis ' + v.id[1], X, 380, { size: 13, align: 'center', color: C.sub }); });
          panel(800, 140, 420, 360, { fill: C.panel });
          text('Hepatitis non-viral', 826, 178, { size: 19, weight: 700, color: C.rose });
          ['Alkohol', 'Obat atau toksin', 'Gangguan autoimun'].forEach((s, i) => { panel(826, 210 + i * 90, 368, 70, { fill: C.panel2 }); text(s, 850, 252 + i * 90, { size: 18, weight: 600 }); });
        }
      }
    },
    {
      title: 'Siapa sebenarnya yang merusak hepatosit?', dur: 16,
      caps: [
        'Ternyata kelima virus hepatitis tidak langsung membunuh hepatosit. Virus masuk dan memperbanyak diri, tapi selnya tidak hancur karena virus itu sendiri.',
        'Hepatosit yang terinfeksi memajang antigen virus di membrannya. Sel T sitotoksik mengenali antigen itu lalu menyerang selnya. Inilah efektor utama cedera hati.',
        'Ikut membantu: sitokin proinflamasi, sel natural killer, dan ADCC (antibodi menempel di sel yang terinfeksi, lalu sel imun membunuh sel yang sudah ditandai itu). Hasilnya radang dan kerusakan sel hati.'
      ],
      ask: 'Apa efektor utama cedera hepatosit pada hepatitis virus?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const xs = [200, 420, 640, 860, 1080];
        const infected = [1, 2, 3];
        const kill = k >= 1 ? seg(p, 0.5, 0.64) : 0;
        xs.forEach((x, i) => {
          const inf = infected.includes(i);
          const dmg = inf ? kill : 0;
          cellBlob(x, 320, 78, mix('#B4536A', '#3B1A20', dmg * 0.8), mix('#5B2333', '#1F0A10', dmg), { phase: tt + i, wob: 0.04 + dmg * 0.08 });
          if (inf) for (let j = 0; j < 5; j++) { const a = j * 1.3 + tt * 0.6; virusDot(x + Math.cos(a) * 44, 320 + Math.sin(a) * 40, 6, '#FBBF24'); }
          if (inf && k >= 1) for (let j = 0; j < 6; j++) { const a = j / 6 * Math.PI * 2 + 0.3; const ax = x + Math.cos(a) * 82, ay = 320 + Math.sin(a) * 82; ctx.save(); ctx.translate(ax, ay); ctx.rotate(a + Math.PI / 4); ctx.fillStyle = C.warn; ctx.fillRect(-5, -5, 10, 10); ctx.restore(); }
          text(inf ? (dmg > 0.5 ? 'hepatosit rusak' : 'terinfeksi') : 'sehat', x, 462, { size: 13, align: 'center', color: inf ? (dmg > 0.5 ? C.bad : C.warn) : C.sub });
        });
        if (k === 0) { panel(380, 140, 520, 56, { fill: C.panel }); text('Virus bereplikasi, sel belum hancur', 640, 175, { size: 17, weight: 600, align: 'center' }); }
        if (k >= 1) {
          infected.forEach((i, j) => {
            const a = seg(p, 0.36 + j * 0.03, 0.5);
            const tx = lerp(xs[i] - 40, xs[i] - 10, a), ty = lerp(520, 400, a);
            circle(tx, ty, 22, '#3B82F6', '#BFDBFE', 2); text('T', tx, ty + 6, { size: 16, weight: 800, align: 'center' });
          });
          pill('■ antigen virus di membran', 70, 140, { size: 13, fill: '#3B2A12', stroke: C.warn, color: C.warn });
          pill('T = sel T sitotoksik (efektor utama)', 1210, 140, { size: 13, align: 'right', fill: '#172554', stroke: '#60A5FA' });
        }
        if (k === 2) {
          const a = seg(p, 0.7, 0.82);
          alpha(a, () => {
            circle(640 + 70, 220, 18, '#A855F7', '#E9D5FF', 2); text('NK', 640 + 70, 225, { size: 12, weight: 800, align: 'center' });
            antibody(860 - 60, 250, 1.2, '#F9A8D4'); antibody(860 + 40, 245, 1.2, '#F9A8D4');
            for (let j = 0; j < 8; j++) circle(420 + Math.cos(tt + j) * 90, 230 + Math.sin(tt * 1.3 + j) * 20, 4, C.rose);
            pill('sitokin proinflamasi', 330, 176, { size: 12, fill: C.maroon });
            pill('sel natural killer', 650, 176, { size: 12, fill: '#3B0764' });
            pill('ADCC', 860, 176, { size: 12, fill: '#500724' });
          });
        }
      }
    },
    {
      title: 'Coba sendiri: kenali lima virus hepatitis', dur: 6, interactive: true,
      caps: 'Klik tiap virus. Bandingkan jenis virus, cara menular, angka kejadian, perjalanan penyakit, skrining, dan terapinya. Perhatikan mana yang menular fekal-oral dan mana lewat darah/cairan tubuh.',
      init(S) { S.v = 0; },
      draw(G, p, t, S) {
        const tt = performance.now() / 1000;
        VIR.forEach((v, i) => {
          const Y = 136 + i * 78;
          if (ui.button('v' + i, 60, Y, 220, 66, '', { active: S.v === i })) S.v = i;
          virusDot(100, Y + 33, 18, v.col);
          text('Hepatitis ' + v.id[1], 132, Y + 30, { size: 16, weight: 700 });
          text(v.tag || 'jalur: tidak dirinci', 132, Y + 50, { size: 12, color: v.tag ? (v.tag === 'Fekal-oral' ? C.ok : C.bad) : C.dim });
        });
        const v = VIR[S.v];
        panel(300, 136, 920, 402, { fill: C.panel, stroke: v.col });
        virusDot(346, 176, 22 + Math.sin(tt * 3), v.col);
        text(v.id, 346, 182, { size: 13, weight: 800, align: 'center', color: '#0B1120' });
        text('Hepatitis ' + v.id[1], 384, 186, { size: 22, weight: 800, color: C.rose });
        if (v.tag) pill(v.tag, 1196, 166, { align: 'right', size: 13, fill: v.tag === 'Fekal-oral' ? '#052E1A' : '#3B0D0D', stroke: v.tag === 'Fekal-oral' ? C.ok : C.bad });
        let y = 214;
        v.rows.forEach(r => {
          text(r[0], 324, y + 14, { size: 13, weight: 700, color: C.sub });
          const h = wrap(r[1], 470, y, 730, { size: 15, lh: 20 });
          y += Math.max(20, h) + 10;
        });
      }
    },
    {
      title: 'Hepatitis A: membaca grafik perjalanannya', dur: 18,
      caps: [
        'Grafik ini dimulai saat terpapar. HAV paling banyak justru saat masa inkubasi dan awal gejala, terlihat sebagai HAV di feses (HAV in stool) sekitar bulan pertama.',
        'Sekitar bulan pertama sampai kedua muncul gejala dan jaundice. Bersamaan, ALT (enzim hati, penanda sel hati rusak) melonjak lalu turun lagi.',
        'IgM anti-HAV naik, memuncak sekitar bulan ke-3–4, lalu turun dan hilang. Anti-HAV terus naik dan bertahan sampai bulan ke-12.',
        'Tidak ada terapi spesifik untuk memperpendek hepatitis A; yang penting profilaksis untuk kontak erat. Vaksin: Havrix atau Vaqta (2 dosis), atau Twinrix (HAV–HBV) jadwal 0, 1, 6 bulan. Komplikasi serius vaksin <0,1%.'
      ],
      ask: 'Kapan jumlah HAV paling banyak di tubuh pasien?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const X0 = 110, X1 = 700, Y0 = 470, Y1 = 170;
        const mx = m => m <= 6 ? X0 + m / 6 * (X1 - X0 - 80) : X1 - 40 + (m - 6) / 6 * 40;
        const my = v => Y0 - v * (Y0 - Y1);
        panel(70, 132, 670, 400, { fill: C.panel2, shadow: false });
        line(X0, Y0, X1, Y0, C.sub, 2); line(X0, Y0, X0, Y1 - 10, C.sub, 2);
        [0, 1, 2, 3, 4, 5, 6, 12].forEach(m => { text(String(m), mx(m), Y0 + 22, { size: 13, color: C.sub, align: 'center' }); line(mx(m), Y0, mx(m), Y0 + 5, C.sub, 1.5); });
        line(X1 - 62, Y0 - 6, X1 - 54, Y0 + 6, C.sub, 2); line(X1 - 56, Y0 - 6, X1 - 48, Y0 + 6, C.sub, 2);
        text('bulan setelah terpapar', (X0 + X1) / 2, Y0 + 46, { size: 13, color: C.sub, align: 'center' });
        const band = (m0, m1, y, lab, col, a) => alpha(a, () => { rr(mx(m0), y, mx(m1) - mx(m0), 24, 6); ctx.fillStyle = rgba(col, 0.3); ctx.fill(); text(lab, mx(m0) + 6, y + 17, { size: 12, weight: 700, color: col }); });
        band(0.5, 1.6, 438, 'HAV di feses', '#FBBF24', seg(p, 0.02, 0.12));
        if (k >= 1) { band(0.9, 2.1, 186, 'Jaundice', C.warn, seg(p, 0.27, 0.35)); band(0.8, 2.3, 216, 'Gejala', C.rose, seg(p, 0.27, 0.35)); }
        const curve = (fn, col, dash, upTo) => { ctx.save(); ctx.beginPath(); let first = true; for (let m = 0; m <= upTo; m += 0.05) { const v = fn(m); const x = mx(m), y = my(v); if (first) { ctx.moveTo(x, y); first = false; } else ctx.lineTo(x, y); } ctx.strokeStyle = col; ctx.lineWidth = 3.5; if (dash) ctx.setLineDash(dash); ctx.stroke(); ctx.restore(); };
        const alt = m => m < 0.5 ? 0.05 : m < 1.3 ? 0.05 + 0.62 * Math.sin((m - 0.5) / 0.8 * Math.PI / 2) : 0.05 + 0.62 * Math.exp(-(m - 1.3) * 1.3);
        const igm = m => m < 0.6 ? 0 : m < 3.6 ? 0.68 * Math.sin((m - 0.6) / 3 * Math.PI / 2) : Math.max(0, 0.68 * (1 - (m - 3.6) / 3.4));
        const tot = m => m < 0.6 ? 0 : 0.8 * (1 - Math.exp(-(m - 0.6) * 0.9)) + 0.012 * m;
        if (k >= 1) curve(alt, '#34D399', null, lerp(0, 12, seg(p, 0.27, 0.45)));
        if (k >= 2) { curve(igm, '#FB923C', [8, 6], lerp(0, 12, seg(p, 0.52, 0.7))); curve(tot, '#818CF8', null, lerp(0, 12, seg(p, 0.52, 0.7))); }
        const L = [['ALT', '#34D399', 1], ['IgM anti-HAV', '#FB923C', 2], ['Anti-HAV', '#818CF8', 2]];
        L.forEach((l, i) => alpha(k >= l[2] ? 1 : 0.25, () => { line(560, 160 + i * 22, 586, 160 + i * 22, l[1], 3.5); text(l[0], 594, 165 + i * 22, { size: 13 }); }));
        const notes = [
          ['HAV terbanyak', 'Saat masa inkubasi dan awal gejala, sebelum ALT naik tinggi.'],
          ['Gejala + jaundice', 'Muncul sekitar bulan 1–2, ALT melonjak (sel hati rusak).'],
          ['Dua antibodi', 'IgM anti-HAV naik lalu hilang; anti-HAV naik dan menetap.'],
          ['Terapi & vaksin', 'Tanpa terapi spesifik. Profilaksis kontak erat. Havrix/Vaqta 2 dosis; Twinrix 0-1-6 bulan; komplikasi serius <0,1%. Fulminan: rujuk (transplantasi).']
        ];
        notes.forEach((n, i) => { const on = i === k; alpha(i <= k ? 1 : 0.3, () => card(770, 132 + i * 101, 450, 92, n[0], n[1], { on, bs: 13 })); });
      }
    },
    {
      title: 'Hepatitis D menumpang pada hepatitis B', dur: 16,
      caps: [
        'HDV itu virus defektif: dia tidak punya selubung sendiri, jadi harus meminjam selubung HBsAg milik HBV supaya bisa bereplikasi.',
        'Jadi HDV hanya muncul bersama HBV: masuk bersamaan (koinfeksi) atau menyerang orang yang sudah membawa HBV (superinfeksi). Sekitar 5% penderita HBV kronis terkena HDV.',
        'Akibatnya berat: cepat jadi sirosis dan karsinoma hepatoseluler (kanker hati), plus gangguan koagulasi (perdarahan gingiva, petekie, ikterus sublingual). Untungnya vaksin hepatitis B juga mencegah hepatitis D.'
      ],
      ask: 'Kenapa vaksin hepatitis B juga bisa mencegah hepatitis D?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const hbv = (x, y, r, a) => alpha(a == null ? 1 : a, () => { circle(x, y, r, rgba('#F87171', 0.25), '#F87171', 3); for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2 + tt * 0.2; circle(x + Math.cos(an) * r, y + Math.sin(an) * r, 6, '#FCA5A5'); } circle(x, y, r * 0.45, '#7F1D1D'); });
        const hdv = (x, y, env) => { if (env > 0) alpha(env, () => { circle(x, y, 40, rgba('#F87171', 0.2), '#F87171', 3); for (let i = 0; i < 10; i++) { const an = i / 10 * Math.PI * 2; circle(x + Math.cos(an) * 40, y + Math.sin(an) * 40, 5, '#FCA5A5'); } }); circle(x, y, 22, '#7E22CE', '#E9D5FF', 2); text('D', x, y + 6, { size: 15, weight: 800, align: 'center' }); };
        if (k === 0) {
          hbv(330, 310, 90);
          text('HBV', 330, 316, { size: 18, weight: 800, align: 'center' });
          pill('HBsAg = protein selubung HBV', 330, 430, { align: 'center', size: 13 });
          const a = seg(p, 0.05, 0.25);
          const x = lerp(900, 640, a);
          hdv(x, 310, seg(p, 0.2, 0.3));
          arrow(560, 250, x - 30, 290, { color: '#FCA5A5', lw: 2, p: seg(p, 0.15, 0.25), dash: [5, 5] });
          text(a < 0.9 ? 'HDV tanpa selubung' : 'HDV memakai selubung HBsAg', x, 400, { size: 15, align: 'center', color: '#E9D5FF', weight: 600 });
        }
        if (k === 1) {
          [['Koinfeksi', 'HBV dan HDV masuk bersamaan'], ['Superinfeksi', 'HDV menyerang orang yang sudah membawa HBV']].forEach((b, i) => {
            const X = 70 + i * 585;
            panel(X, 140, 565, 330, { fill: C.panel, stroke: i ? '#C084FC' : '#F87171' });
            text(b[0], X + 24, 178, { size: 20, weight: 800, color: C.rose });
            text(b[1], X + 24, 204, { size: 15, color: C.sub });
            cellBlob(X + 282, 340, 90, '#9F4A54', '#5B2333', { phase: tt });
            const a = seg(p, 0.38, 0.5);
            if (i === 0) { hdv(lerp(X + 80, X + 250, a), 300, 1); circle(lerp(X + 500, X + 320, a), 360, 18, '#F87171'); }
            else { for (let j = 0; j < 4; j++) circle(X + 250 + j * 22, 370 + (j % 2) * 16, 8, '#F87171'); hdv(lerp(X + 500, X + 310, a), 300, 1); }
          });
          text('±5% penderita HBV kronis (±12 juta orang)', 640, 500, { size: 16, weight: 700, color: C.warn, align: 'center' });
        }
        if (k === 2) {
          const R = [['Cepat memburuk', 'Progresi cepat menuju sirosis hepatis dan karsinoma hepatoseluler', C.bad], ['Gangguan koagulasi', 'Perdarahan gingiva, petekie (bintik perdarahan), ikterus sublingual (kuning di bawah lidah)', C.warn], ['Terapi', 'Bulevirtide dan PEG-IFNα', '#C084FC']];
          R.forEach((r, i) => alpha(seg(p, 0.67 + i * 0.03, 0.75 + i * 0.03), () => card(70, 140 + i * 112, 640, 100, r[0], r[1], { col: r[2], bs: 15, ts: 17 })));
          alpha(seg(p, 0.8, 0.9), () => {
            panel(740, 140, 480, 324, { fill: '#052E1A', stroke: C.ok });
            ctx.beginPath(); ctx.moveTo(980, 190); ctx.lineTo(1060, 220); ctx.lineTo(1060, 290); ctx.quadraticCurveTo(1050, 350, 980, 380); ctx.quadraticCurveTo(910, 350, 900, 290); ctx.lineTo(900, 220); ctx.closePath(); ctx.fillStyle = rgba(C.ok, 0.25); ctx.fill(); ctx.strokeStyle = C.ok; ctx.lineWidth = 3; ctx.stroke();
            text('Vaksin HBV', 980, 296, { size: 18, weight: 800, align: 'center', color: C.ok });
            wrap('Tanpa HBV, HDV tidak bisa bereplikasi. Jadi vaksin hepatitis B juga mencegah hepatitis D.', 770, 400, 420, { size: 15, lh: 20, align: 'center' });
          });
        }
      }
    },
    {
      title: 'Tatalaksana hepatitis', dur: 18,
      caps: [
        'Terapi hepatitis pada dasarnya paliatif dan suportif: istirahat total dan pemberian cairan terutama saat fase akut, makanan bergizi tinggi kalori, hindari alkohol dan obat yang dimetabolisme hati.',
        'Antigen virus dan ALT dipantau selama 6 bulan untuk melihat apakah hepatitis membaik atau sembuh. Hepatitis kronis jarang sembuh spontan: terapi standarnya interferon alfa-2b, tiga kali seminggu selama 6 bulan sampai 1 tahun.',
        'Hepatitis C kronis: interferon (merangsang imun menyerang virus) + ribavirin (menghambat produksi RNA virus HCV, efektif tapi banyak efek samping dan interaksi). Hepatitis B: peginterferon + lamivudin (analog nukleosida anti-HBV).',
        'Kortikosteroid biasanya hanya untuk hepatitis fulminan, yaitu hepatitis akut berat yang berkembang sangat cepat. Transplantasi hati jadi pilihan terakhir bila sudah sirosis.'
      ],
      ask: 'Berapa lama antigen virus dan ALT dipantau?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const T = [['Suportif', 'Istirahat total, cairan (fase akut), gizi tinggi kalori; hindari alkohol & obat yang dimetabolisme hati'], ['Pantau 6 bulan', 'Antigen virus + ALT. Kronis: interferon alfa-2b 3×/minggu, 6 bulan–1 tahun'], ['Antivirus', 'HCV: interferon + ribavirin · HBV: peginterferon + lamivudin'], ['Kasus berat', 'Kortikosteroid: hepatitis fulminan · Transplantasi hati: pilihan terakhir (sirosis)']];
        T.forEach((r, i) => alpha(i <= k ? 1 : 0.3, () => card(70, 136 + i * 100, 520, 90, r[0], r[1], { on: i === k, bs: 14 })));
        panel(620, 136, 600, 390, { fill: C.panel2, shadow: false });
        if (k === 0) {
          rr(700, 330, 300, 40, 10); ctx.fillStyle = '#334155'; ctx.fill(); rr(700, 300, 80, 34, 10); ctx.fillStyle = '#E2E8F0'; ctx.fill();
          ellipse(840, 312, 70, 22, 0, '#475569'); circle(760, 290, 20, '#FBCFE8');
          const tt = performance.now() / 1000; const dy = (tt * 60) % 80;
          rr(1060, 190, 50, 70, 8); ctx.fillStyle = rgba('#60A5FA', 0.5); ctx.fill(); line(1085, 260, 1085, 300, '#60A5FA', 2); circle(1085, 300 + dy * 0.3, 5, '#60A5FA');
          text('istirahat total', 850, 420, { size: 16, align: 'center', color: C.sub }); text('cairan', 1085, 180, { size: 14, align: 'center', color: '#60A5FA' });
        }
        if (k === 1) {
          const X0 = 680, X1 = 1180, Y0 = 440, Y1 = 200;
          line(X0, Y0, X1, Y0, C.sub, 2); line(X0, Y0, X0, Y1, C.sub, 2);
          for (let m = 0; m <= 6; m++) { const x = lerp(X0, X1, m / 6); text(m + ' bl', x, Y0 + 22, { size: 12, color: C.sub, align: 'center' }); }
          const a = seg(p, 0.27, 0.45);
          ctx.beginPath(); for (let m = 0; m <= 6 * a; m += 0.05) { const x = lerp(X0, X1, m / 6), y = lerp(Y1 + 20, Y0 - 30, 1 - Math.exp(-m * 0.8)); m ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.strokeStyle = '#34D399'; ctx.lineWidth = 3.5; ctx.stroke();
          text('ALT + antigen virus dipantau 6 bulan', 930, 180, { size: 15, weight: 700, align: 'center', color: '#34D399' });
          text('membaik / sembuh?', 1180, 380, { size: 13, color: C.sub, align: 'right' });
        }
        if (k === 2) {
          [['Hepatitis C kronis', [['Interferon', 'merangsang sistem imun menyerang virus'], ['Ribavirin', 'menghambat produksi RNA HCV; banyak efek samping']]], ['Hepatitis B', [['Peginterferon', ''], ['Lamivudin', 'analog nukleosida yang aktif melawan HBV']]]].forEach((b, i) => {
            const Y = 160 + i * 180;
            text(b[0], 650, Y + 10, { size: 17, weight: 700, color: C.rose });
            b[1].forEach((d, j) => { panel(650 + j * 280, Y + 26, 265, 120, { fill: C.panel }); text(d[0], 668 + j * 280, Y + 58, { size: 16, weight: 700 }); if (d[1]) wrap(d[1], 668 + j * 280, Y + 72, 230, { size: 13, lh: 17, color: C.sub }); });
            text('+', 922, Y + 92, { size: 22, weight: 800, color: C.rose, align: 'center' });
          });
        }
        if (k === 3) {
          card(650, 160, 540, 130, 'Kortikosteroid', 'Biasanya hanya untuk hepatitis fulminan: hepatitis akut berat yang berkembang sangat cepat.', { on: true, bs: 15, col: C.warn });
          card(650, 320, 540, 130, 'Transplantasi hati', 'Pilihan terakhir bagi pasien yang sudah mengalami sirosis hati.', { on: true, bs: 15, col: C.bad });
        }
      }
    }
  ],
  quiz: [
    { q: 'Gejala yang paling sering muncul pada disfungsi hati adalah…', o: ['Jaundice', 'Batuk kronis', 'Sesak napas', 'Nyeri sendi', 'Kejang'], a: 0, ex: ['Benar: jaundice (kulit dan mata kuning) adalah gejala tersering disfungsi hati.', 'Batuk kronis tidak disebut sebagai gejala disfungsi hati di materi ini.', 'Sesak napas bukan gejala utama yang disebut untuk disfungsi hati.', 'Nyeri sendi tidak termasuk gejala tersering disfungsi hati di materi.', 'Kejang tidak disebut; gejala tersering disfungsi hati adalah jaundice.'] },
    { q: 'Efektor utama cedera hepatosit pada hepatitis virus adalah…', o: ['Virus langsung menghancurkan hepatosit', 'Sel T sitotoksik yang menyerang antigen virus di membran hepatosit', 'Asam lambung', 'Alkohol', 'Endotoksin usus'], a: 1, ex: ['Kelima virus hepatitis justru tidak tampak sitopatik langsung pada hepatosit.', 'Sel T sitotoksik mengenali antigen virus di membran hepatosit lalu menyerangnya: efektor utama cedera.', 'Asam lambung terkait ulkus peptikum, bukan cedera hepatosit pada hepatitis virus.', 'Alkohol penyebab hepatitis non-viral (ALD), bukan mekanisme pada hepatitis virus.', 'Endotoksin usus berperan di alcoholic liver disease lewat sel Kupffer, bukan hepatitis virus.'] },
    { q: 'HDV hanya bisa bereplikasi bila ada…', o: ['Selubung HBsAg milik HBV', 'Infeksi HAV', 'Alkohol', 'Air dental unit tercemar', 'Infeksi HEV'], a: 0, ex: ['HDV virus defektif yang meminjam selubung HBsAg HBV; makanya vaksin HBV juga mencegah HDV.', 'HAV tidak terkait replikasi HDV; HDV bergantung pada HBV.', 'Alkohol penyebab ALD, tidak ada hubungannya dengan replikasi HDV.', 'Air dental unit tercemar adalah jalur hepatitis E, bukan syarat replikasi HDV.', 'HEV virus terpisah yang menular fekal-oral; HDV butuh HBV, bukan HEV.'] },
    { q: 'Dua virus hepatitis yang menular lewat jalur fekal-oral adalah…', o: ['HBV dan HCV', 'HAV dan HEV', 'HBV dan HDV', 'HCV dan HDV', 'HDV dan HEV'], a: 1, ex: ['HBV dan HCV sama-sama menular lewat darah (jarum, transfusi, ibu ke bayi), bukan fekal-oral.', 'HAV (makanan/minuman tercemar feses, kerang) dan HEV (air/makanan tercemar, daging mentah) menular fekal-oral.', 'HBV dan HDV menular lewat darah dan cairan tubuh, bukan fekal-oral.', 'HDV menular lewat darah/cairan tubuh; HCV juga menular lewat darah, bukan fekal-oral.', 'HEV memang fekal-oral, tapi HDV lewat darah/cairan tubuh.'] },
    { q: 'Skrining hepatitis B memakai…', o: ['Anti-HCV antibody test', 'HBsAg dan anti-HBc IgG', 'Urea breath test', 'Tes antigen feses', 'IgM anti-HAV saja'], a: 1, ex: ['Anti-HCV dipakai untuk skrining hepatitis C, bukan B.', 'Skrining hepatitis B memakai HBsAg dan anti-HBc IgG.', 'Urea breath test untuk H. pylori pada ulkus peptikum.', 'Tes antigen feses untuk H. pylori, bukan hepatitis B.', 'IgM anti-HAV muncul pada grafik hepatitis A, bukan skrining hepatitis B.'] },
    { q: 'Hepatitis E punya mortalitas tinggi (20–25%) pada…', o: ['Anak daycare', 'Ibu hamil trimester ke-3', 'Pelancong', 'Lansia', 'Tenaga kesehatan'], a: 1, ex: ['Anak daycare disebut sebagai kelompok risiko hepatitis A, bukan mortalitas HEV.', 'Pada ibu hamil trimester ke-3, HEV bisa menyebabkan nekrosis hepatosit masif (fulminan), mortalitas 20–25%.', 'Pelancong termasuk kelompok risiko hepatitis A.', 'Lansia tidak disebut sebagai kelompok mortalitas tinggi HEV di materi.', 'Tenaga kesehatan disebut berisiko untuk HDV/HBV, bukan mortalitas tinggi HEV.'] },
    { q: 'Antigen virus dan ALT pasien hepatitis dipantau selama…', o: ['1 minggu', '1 bulan', '3 bulan', '6 bulan', '5 tahun'], a: 3, ex: ['1 minggu terlalu singkat untuk menilai perbaikan atau kesembuhan.', '1 bulan belum cukup; pemantauan di materi 6 bulan.', '3 bulan masih kurang dari waktu pemantauan di materi.', 'Antigen virus dan ALT dipantau 6 bulan untuk menentukan membaik atau sembuh.', '5 tahun tidak disebut; pemantauan dilakukan 6 bulan.'] },
    { q: 'Pengobatan hepatitis C kronis menggunakan kombinasi…', o: ['Interferon + ribavirin', 'Lamivudin + vaksin', 'Kortikosteroid + transplantasi', 'Bulevirtide + PEG-IFNα', 'PPI + klaritromisin'], a: 0, ex: ['Interferon merangsang imun, ribavirin menghambat produksi RNA HCV.', 'Lamivudin dipakai untuk hepatitis B, bukan C.', 'Kortikosteroid hanya untuk fulminan; transplantasi pilihan terakhir.', 'Bulevirtide + PEG-IFNα adalah terapi hepatitis D.', 'PPI + klaritromisin bagian terapi H. pylori, bukan hepatitis C.'] }
  ]
});
