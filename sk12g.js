const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, mouth } = G;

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
function bubble(x, y, w, h, s, o) {
  o = o || {};
  panel(x, y, w, h, { fill: o.fill || '#F1F5F9', stroke: o.stroke || '#CBD5E1', r: 16 });
  ctx.beginPath(); ctx.moveTo(x + 30, y + h - 1); ctx.lineTo(x + 18, y + h + 16); ctx.lineTo(x + 50, y + h - 1); ctx.closePath(); ctx.fillStyle = o.fill || '#F1F5F9'; ctx.fill();
  wrap(s, x + 16, y + 12, w - 32, { size: o.size || 15, lh: (o.size || 15) + 5, color: o.color || '#0B1120', weight: 600 });
}
/* kepala tampak samping, dengan faring dan esofagus */
function head(x, y, s, o) {
  o = o || {};
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 70, 82, 0, 0, Math.PI * 2); ctx.fillStyle = '#D9A77E'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(52, 10); ctx.lineTo(84, 28); ctx.lineTo(60, 40); ctx.closePath(); ctx.fill();
  rr(-30, 60, 60, 120, 18); ctx.fill();
  circle(30, -14, 6, '#3F2A1E');
  ctx.beginPath(); ctx.moveTo(44, 52); ctx.quadraticCurveTo(60, 58, 70, 50); ctx.strokeStyle = '#7F1D1D'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(40, 40); ctx.quadraticCurveTo(-6, 30, -6, 80); ctx.lineTo(-6, 190); ctx.strokeStyle = o.eso || '#B4536A'; ctx.lineWidth = 16; ctx.lineCap = 'round'; ctx.stroke();
  if (o.bolus != null) {
    const b = o.bolus; let bx, by;
    if (b < 0.3) { const u = b / 0.3; bx = lerp(40, -6, u); by = lerp(40, 70, u); } else { bx = -6; by = lerp(70, 120, Math.min(1, (b - 0.3) / 0.3)); }
    circle(bx, by, 10, '#FDE047');
  }
  ctx.restore();
}
function heart(x, y, r, col) {
  ctx.save(); ctx.translate(x, y); ctx.beginPath();
  ctx.moveTo(0, r * 0.9); ctx.bezierCurveTo(-r * 1.4, -r * 0.1, -r * 0.7, -r * 1.1, 0, -r * 0.4); ctx.bezierCurveTo(r * 0.7, -r * 1.1, r * 1.4, -r * 0.1, 0, r * 0.9);
  ctx.fillStyle = col; ctx.fill(); ctx.restore();
}

const OLD = [
  ['O', 'Onset', 'kapan mulai', 'Kapan kesulitan menelannya dimulai?'],
  ['L', 'Location', 'di mana', 'Di mana Anda merasakannya: tenggorokan atau lebih rendah di esofagus atas?'],
  ['D', 'Duration', 'berapa lama, polanya', 'Apakah rasa sulit menelan itu konstan atau terputus-putus?'],
  ['C', 'Characteristic', 'seperti apa', 'Ceritakan kesulitannya. Bagaimana rasanya?'],
  ['A', 'Aggravating', 'yang memperberat', 'Apakah ada yang membuatnya lebih buruk, misal makan atau minum?'],
  ['R', 'Relieving', 'yang meringankan', 'Apakah ada yang membuatnya lebih baik, misal posisi tertentu?'],
  ['T', 'Treatment', 'pengobatan', 'Sudahkah Anda mengobatinya dengan sesuatu?'],
  ['S', 'Severity', 'keparahan', 'Seberapa buruk kesulitannya?']
];
const QORD = [5, 2, 7, 0, 3, 6, 1, 4];

const CASES = [
  { k: 'Saya baru-baru ini jadi susah menelan.', o: ['Anggap butuh tindakan segera: bisa tersedak atau pneumonia. Dudukkan tegak (High Fowler).', 'Baringkan pasien datar supaya lebih nyaman, lalu lanjut perawatan.', 'Cukup catat riwayat keluarga, tidak perlu ditanya lebih jauh.'], a: 0, ex: 'Disfagia dengan onset baru butuh tindakan segera karena bisa menyebabkan tersedak atau pneumonia. Waspadai aspirasi; posisikan duduk tegak (High Fowler).' },
  { k: 'Gusi saya sering berdarah.', o: ['Langsung anggap tanda angina dan kirim ke IGD.', 'Gusi berdarah selalu normal, tidak perlu diperiksa.', 'Konfirmasi lewat pemeriksaan objektif intraoral; intervensinya bergantung pada penyebab.'], a: 2, ex: 'Lesi oral, diskolorasi, dan gusi berdarah dikonfirmasi lewat pemeriksaan objektif intraoral. Penyebabnya bisa sikat gigi terlalu keras atau vaskularisasi yang meningkat.' },
  { k: 'Mulut saya kering terus, sudah lama.', o: ['Posisikan High Fowler karena pasti ada aspirasi.', 'Tanya asupan cairan per hari, obat, terapi radiasi, alkohol, rokok; periksa bibir pecah, gusi, kerusakan gigi, lesi.', 'Tanyakan semua gejala sekaligus dalam satu pertanyaan panjang.'], a: 1, ex: 'Xerostomia: gali berapa banyak cairan yang diminum, obat, radioterapi, alkohol, rokok. Bila kronis, periksa bibir pecah, penyakit gusi, kerusakan gigi, dan lesi mulut lain.' },
  { k: 'Rahang saya nyeri.', o: ['Pasti bruxism, tidak perlu ditanya lebih jauh.', 'Abaikan, karena nyeri rahang bukan urusan GI.', 'Gali dengan OLD CARTS dan prioritaskan: bisa terkait angina (gawat darurat).'], a: 2, ex: 'Nyeri rahang diprioritaskan karena bisa terkait jantung (angina), kondisi gawat darurat. Penyebab alternatifnya bruxism atau nyeri/sensitivitas gigi; pastikan dengan pemeriksaan objektif.' },
  { k: 'Akhir-akhir ini saya gampang lelah dan berat badan turun.', o: ['Tanya satu gejala per pertanyaan, gali OLD CARTS, lalu nilai keparahannya.', 'Gejala ini pasti tidak ada hubungannya dengan GI.', 'Langsung beri resep tanpa bertanya.'], a: 0, ex: 'Gejala GI bisa terkait sistem tubuh lain. Ajukan satu pertanyaan pada satu waktu, gali dengan OLD CARTS, lalu nilai keparahan: perlu intervensi segera atau tidak.' },
  { k: 'Ayah saya juga punya penyakit lambung.', o: ['Riwayat keluarga tidak ada gunanya untuk penyakit GI.', 'Catat. Ada komponen genetik, tapi faktor lingkungan dan budaya lebih mungkin jadi penyebab gejala.', 'Berarti penyakitnya pasti menurun secara genetik.'], a: 1, ex: 'Beberapa penyakit GI punya komponen genetik, tapi lingkungan dan budaya (tradisi keluarga, kebiasaan pribadi) lebih mungkin menyebabkan gejala seperti diare, sembelit, hepatitis.' }
];

const DX = [
  { n: 'GERD', c: '#60A5FA' },
  { n: 'Ulkus peptikum', c: C.warn },
  { n: 'Kolitis pseudomembranosa', c: '#F59E0B' },
  { n: 'IBD', c: '#A78BFA' }
];
const TESTS = [
  { n: 'Endoskopi saluran cerna atas', f: { 0: 'Esofagitis, ulserasi, striktur, displasia, Barrett esophagus.', 1: 'Endoskopi fiberoptik: lihat ulkus dan ambil biopsi dari mukosa tepi ulkus.' } },
  { n: 'Rapid urease test (pada biopsi)', f: { 1: 'Mendeteksi enzim urease buatan H. pylori pada spesimen biopsi mukosa.' } },
  { n: 'Urea breath test', f: { 1: 'Noninvasif, sensitivitas tinggi, pakai urea berlabel ¹³C atau ¹⁴C.' } },
  { n: 'Serologi antibodi H. pylori', f: { 1: 'Antibodi terhadap H. pylori: infeksi sekarang atau sebelumnya.' } },
  { n: 'Antigen H. pylori di feses', f: { 1: 'Mendeteksi antigen H. pylori lewat pemeriksaan feses.' } },
  { n: 'C. difficile / toksinnya di feses', f: { 2: 'Positif C. difficile atau toksinnya, lewat tissue culture assay atau EIA (enzyme immunoassay).' } },
  { n: 'Leukosit di feses', f: { 2: 'Leukocyte-laden stools: ditemukan leukosit (sel darah putih) dalam feses.' } },
  { n: 'Kolonoskopi / sigmoidoskopi', f: { 2: 'Pseudomembran kuning-putih di kolon, diameter sekitar 5–10 mm.', 3: 'Endoskopi + biopsi untuk histopatologi mukosa usus (pola UC vs Crohn).' } },
  { n: 'Darah lengkap', f: { 2: 'Leukositosis: jumlah leukosit dalam darah meningkat.', 3: 'Anemia (defisiensi besi, folat, B12), protein serum dan albumin turun, trombosit naik.' } },
  { n: 'ESR dan C-reactive protein', f: { 3: 'Keduanya meningkat: tanda aktivitas inflamasi.' } }
];

const ANTI = [
  { n: 'Simetidin', g: 'H2RA', own: 'Gejala sendi reversibel pada pasien yang sudah punya artritis.', x: { benzo: ['up', 'Metabolisme benzodiazepin di hati tertunda: efek diazepam memanjang.'] } },
  { n: 'Ranitidin', g: 'H2RA', own: 'Tabel tidak mencantumkan pertimbangan dental khusus.', x: {} },
  { n: 'Famotidin', g: 'H2RA', own: 'Anoreksia (nafsu makan hilang) dan mulut kering.', x: {} },
  { n: 'Nizatidin', g: 'H2RA', own: 'Waspadai bila pasien juga minum aspirin.', x: { asp: ['up', 'Kadar salisilat serum bisa naik bila dipakai bersama aspirin.'] } },
  { n: 'Omeprazol', g: 'PPI', own: 'Lihat interaksinya dengan obat di kanan.', x: { amp: ['down'], keto: ['down'], itra: ['down'], benzo: ['up'], warf: ['up'], fen: ['up'] } },
  { n: 'Lansoprazol', g: 'PPI', own: 'Lihat interaksinya dengan obat di kanan.', x: { amp: ['down'], keto: ['down'], itra: ['down'], warf: ['up'] } },
  { n: 'Pantoprazol', g: 'PPI', own: 'Lihat interaksinya dengan obat di kanan.', x: { amp: ['down'], keto: ['down'], itra: ['down'], warf: ['up'] } },
  { n: 'Rabeprazol', g: 'PPI', own: 'Lihat interaksinya dengan obat di kanan.', x: { amp: ['down'], keto: ['down'], itra: ['down'], klar: ['up'], warf: ['up'] } },
  { n: 'Esomeprazol', g: 'PPI', own: 'Lihat interaksinya dengan obat di kanan.', x: { amp: ['down'], keto: ['down'], itra: ['down'], benzo: ['up'], warf: ['up'], fen: ['up'] } }
];
const OTH = [['benzo', 'Benzodiazepin (diazepam)'], ['asp', 'Aspirin'], ['amp', 'Ampisilin'], ['keto', 'Ketokonazol'], ['itra', 'Itrakonazol'], ['klar', 'Klaritromisin'], ['warf', 'Warfarin'], ['fen', 'Fenitoin']];

defineModule({
  code: 'SK12-G', sk: 12, skName: 'Hepar dan gastrointestinal',
  title: 'Memeriksa pasien hepar dan GI: anamnesis sampai penunjang',
  scenes: [
    {
      title: 'Kerangka pemeriksaan subjektif', dur: 18,
      caps: [
        'Pemeriksaan subjektif = yang diceritakan pasien. Urutannya: identifikasi, keluhan utama, HPI, lalu ROS. Identifikasi: nama, tanggal periksa, tanggal lahir, gender, etnis, pekerjaan, dan kontak.',
        'Keluhan utama (chief complaint) = alasan utama pasien datang mencari perawatan ke fasilitas kesehatan. Keluhan ini yang lalu digali lebih dalam.',
        'HPI (history of present illness, riwayat penyakit sekarang) = catatan kronologis: kondisi sebelum masalah, gejala pertama dan perubahannya, yang memperbaiki atau memperburuk, dokter dan obat sebelumnya. Dirangkum dengan OLD CARTS.',
        'ROS (review of systems) = menilai gejala di berbagai sistem tubuh secara sistematis. Pada pasien hepar, tanyakan juga status sistemik dan riwayat sosial. Tanda fisiknya sudah dibahas di SK12-B.'
      ],
      ask: 'Di bagian mana pemeriksaan subjektif OLD CARTS dipakai?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const F = ['Identifikasi', 'Keluhan utama', 'HPI', 'ROS'];
        F.forEach((f, i) => {
          const X = 70 + i * 292, on = i === k, done = i < k;
          panel(X, 134, 250, 54, { fill: on ? C.maroon : done ? '#2A1A24' : C.panel, stroke: on ? C.rose : C.border });
          text((i + 1) + '. ' + f, X + 125, 168, { size: 17, weight: 700, align: 'center', color: on ? C.text : done ? C.rose : C.sub });
          if (i < 3) arrow(X + 254, 161, X + 288, 161, { color: i < k ? C.rose : C.border });
        });
        if (k === 0) {
          const a = seg(p, 0.02, 0.1);
          panel(110, 220, 420, 290, { fill: '#F1F5F9', stroke: '#CBD5E1', alpha: a });
          alpha(a, () => {
            rr(110, 220, 420, 48, 14); ctx.fillStyle = C.maroon; ctx.fill();
            text('KARTU IDENTITAS PASIEN', 320, 251, { size: 15, weight: 800, align: 'center' });
            circle(180, 340, 42, '#CBD5E1'); circle(180, 326, 16, '#94A3B8'); rr(154, 346, 52, 30, 14); ctx.fillStyle = '#94A3B8'; ctx.fill();
            for (let i = 0; i < 6; i++) { rr(250, 300 + i * 30, 240 * (0.6 + 0.4 * ((i * 7) % 5) / 4), 12, 6); ctx.fillStyle = '#CBD5E1'; ctx.fill(); }
          });
          const L = ['Nama', 'Tanggal pemeriksaan', 'Tanggal lahir', 'Gender', 'Etnis', 'Pekerjaan', 'Informasi kontak'];
          L.forEach((l, i) => alpha(seg(p, 0.05 + i * 0.022, 0.09 + i * 0.022), () => pill(l, 600 + (i % 2) * 300, 236 + Math.floor(i / 2) * 64, { size: 16, fill: '#2A1A24', stroke: C.maroon2 })));
        }
        if (k === 1) {
          ctx.save(); G.person(250, 460, 1.6, { color: '#64748B' }); ctx.restore();
          alpha(seg(p, 0.27, 0.33), () => bubble(330, 220, 300, 100, 'Dok, saya datang karena…', { size: 18 }));
          card(700, 220, 520, 220, 'Chief complaint (keluhan utama)', 'Alasan utama pasien mencari perawatan ke fasilitas kesehatan. Ini pintu masuk: semua pertanyaan berikutnya berangkat dari keluhan ini.', { on: true, ts: 19, bs: 17 });
        }
        if (k === 2) {
          const X0 = 90, X1 = 1190, Y = 290;
          const a = seg(p, 0.5, 0.62);
          line(X0, Y, lerp(X0, X1, a), Y, C.sub, 3);
          const E = ['Kondisi sebelum masalah', 'Gejala pertama', 'Perubahan gejala', 'Membaik / memburuk', 'Dokter sebelumnya', 'Obat dan responsnya'];
          E.forEach((e, i) => { const x = X0 + 60 + i * 200; alpha(seg(p, 0.52 + i * 0.015, 0.56 + i * 0.015), () => { circle(x, Y, 9, C.maroon2, C.rose, 2); wrap(e, x - 85, Y + (i % 2 ? -64 : 18), 170, { size: 14, lh: 18, align: 'center', color: C.text }); }); });
          text('kronologis →', X1, Y - 12, { size: 13, color: C.sub, align: 'right' });
          OLD.forEach((o, i) => alpha(seg(p, 0.6 + i * 0.012, 0.63 + i * 0.012), () => {
            const X = 90 + i * 140, on = Math.floor(tt * 1.2) % 8 === i;
            panel(X, 372, 124, 150, { fill: on ? C.maroon : C.panel, stroke: on ? C.rose : C.border });
            text(o[0], X + 62, 422, { size: 36, weight: 800, align: 'center', color: C.rose });
            text(o[1], X + 62, 454, { size: 14, weight: 700, align: 'center' });
            wrap(o[2], X + 8, 468, 108, { size: 12, lh: 15, align: 'center', color: C.sub });
          }));
        }
        if (k === 3) {
          const sys = ['Saraf', 'Jantung', 'Paru', 'Hati', 'Saluran cerna', 'Ginjal', 'Kulit'];
          sys.forEach((s, i) => { const on = Math.floor(seg(p, 0.76, 0.86) * 7.99) >= i; const y = 214 + i * 44; panel(80, y, 220, 36, { fill: on ? '#123B2E' : C.panel, stroke: on ? C.ok : C.border, r: 10, shadow: false }); text((on ? '✓  ' : '○  ') + s, 98, y + 24, { size: 15, weight: 600, color: on ? C.ok : C.sub }); });
          text('ROS: satu per satu', 190, 204, { size: 13, color: C.sub, align: 'center' });
          card(330, 196, 440, 336, 'Status sistemik (pasien hepar)', '', { on: true });
          bullets(['Riwayat obat', 'Perut tidak nyaman', 'Anoreksia (tidak nafsu makan), mual, muntah', 'Kelelahan, malaise (badan tidak enak), demam', 'Ruam, pruritus (gatal)', 'Jaundice (penyakit kuning)'], 352, 238, 400, { size: 15, lh: 20, gap: 9 });
          card(790, 196, 430, 336, 'Riwayat sosial (pasien hepar)', '', { on: true, col: C.warn });
          bullets(['Keluarga dengan penyakit serupa', 'Alkohol dan rokok', 'Tato dan tindikan', 'Transfusi darah'], 812, 238, 390, { size: 15, lh: 20, gap: 9, dot: C.warn });
          wrap('Keluhan utamanya tetap digali dengan OLD CARTS.', 812, 470, 390, { size: 14, lh: 19, color: C.sub });
        }
      }
    },
    {
      title: 'Coba sendiri: susun OLD CARTS untuk disfagia', dur: 6, interactive: true,
      caps: 'Pasien mengeluh disfagia (sulit menelan). Klik satu pertanyaan di kanan, lalu klik huruf OLD CARTS yang sesuai di kiri. Kalau salah, kartunya balik lagi.',
      ask: 'Pertanyaan "Apa yang membuatnya lebih baik?" masuk huruf apa di OLD CARTS?',
      init(S) { S.sel = -1; S.placed = {}; S.wrong = -1; S.wt = 0; },
      draw(G, p, t, S) {
        const tt = performance.now() / 1000;
        OLD.forEach((o, i) => {
          const y = 134 + i * 50, done = S.placed[i];
          const hov = G.hit(50, y, 470, 44);
          const flash = S.wrong === i && tt - S.wt < 0.6;
          panel(50, y, 470, 44, { fill: done ? '#123B2E' : flash ? '#3B0D0D' : hov && S.sel >= 0 ? '#273449' : C.panel, stroke: done ? C.ok : flash ? C.bad : C.border, r: 10, shadow: false });
          circle(76, y + 22, 16, done ? C.ok : C.maroon2);
          text(o[0], 76, y + 28, { size: 18, weight: 800, align: 'center', color: done ? '#0B1120' : C.text });
          text(o[1], 102, y + 20, { size: 14, weight: 700, color: done ? C.ok : C.text });
          text(o[2], 102, y + 37, { size: 12, color: C.sub });
          if (done) wrap(o[3], 232, y + 6, 280, { size: 12, lh: 15, color: C.text });
          if (hov && S.sel >= 0 && !done) {
            if (G.M.pressed) {
              G.M.pressed = false;
              if (S.sel === i) { S.placed[i] = true; S.sel = -1; } else { S.wrong = i; S.wt = tt; S.sel = -1; }
            }
          }
        });
        const left = QORD.filter(i => !S.placed[i]);
        text('Pertanyaan untuk pasien disfagia', 560, 150, { size: 15, weight: 700, color: C.rose });
        left.forEach((qi, j) => {
          const X = 560 + (j % 2) * 336, Y = 164 + Math.floor(j / 2) * 88;
          if (ui.button('q' + qi, X, Y, 326, 78, '', { active: S.sel === qi })) S.sel = S.sel === qi ? -1 : qi;
          wrap(OLD[qi][3], X + 14, Y + 12, 298, { size: 14, lh: 18 });
        });
        const n = Object.keys(S.placed).length;
        if (n === 8) {
          panel(560, 200, 660, 240, { fill: '#123B2E', stroke: C.ok });
          text('Lengkap: 8 dari 8', 890, 250, { size: 26, weight: 800, color: C.ok, align: 'center' });
          wrap('Delapan pertanyaan ini persis panduan anamnesis disfagia. Pola yang sama dipakai untuk keluhan lain, termasuk keluhan utama pasien hepar: onset, lokasi, durasi, karakter, pemberat, peringan, pengobatan, keparahan.', 590, 280, 600, { size: 16, lh: 22, align: 'center' });
          if (ui.button('again', 800, 384, 180, 40, 'Ulangi', {})) { S.placed = {}; S.sel = -1; }
        } else {
          text('Terpasang: ' + n + ' / 8', 1220, 150, { size: 14, color: C.sub, align: 'right' });
          if (S.sel < 0) text('Pilih satu kartu pertanyaan dulu', 890, 534, { size: 13, color: C.dim, align: 'center' });
          else text('Sekarang klik huruf yang cocok di kiri', 890, 534, { size: 13, color: C.warn, align: 'center' });
        }
      }
    },
    {
      title: 'Panduan klinis per keluhan GI', dur: 24,
      caps: [
        'Disfagia (sulit menelan): tanya rasanya, lokasinya, penyebab dan gejala terkait (kelenjar bengkak, air liur berlebih). Disfagia baru butuh tindakan segera: bisa tersedak atau pneumonia. Waspadai aspirasi, dudukkan tegak (High Fowler).',
        'Luka/ulkus di mulut, perubahan warna, atau gusi berdarah: tanya letak, kapan mulai, pola, pemberat dan peringan. Konfirmasi lewat pemeriksaan objektif intraoral. Gusi berdarah bisa karena sikat gigi terlalu keras atau vaskularisasi naik.',
        'Xerostomia (mulut kering): tanya rasanya, kapan mulai, banyaknya minum per hari, obat, terapi radiasi, alkohol, rokok. Bila kronis, periksa mulut: bibir pecah, penyakit gusi, kerusakan gigi, dan lesi mulut lain.',
        'Nyeri mulut, tenggorokan, gigi, atau rahang: gali dengan OLD CARTS, lalu pastikan sumbernya lewat pemeriksaan objektif. Prioritaskan nyeri rahang karena bisa terkait angina (gawat darurat). Alternatif: bruxism, gigi sensitif.',
        'Gejala lain (lelah, berat badan turun, demam, nyeri atau perdarahan dubur, gatal, kelenjar getah bening bengkak): satu pertanyaan per waktu, nilai keparahan. Riwayat keluarga: ada faktor genetik, tapi lingkungan dan budaya lebih berperan.'
      ],
      ask: 'Kenapa disfagia yang baru muncul butuh tindakan segera?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(4, Math.floor(p * 5 * 0.999));
        const tabs = ['Disfagia', 'Lesi oral, gusi berdarah', 'Xerostomia', 'Nyeri mulut, rahang', 'Gejala lain, keluarga'];
        tabs.forEach((s, i) => { const on = i === k; panel(70 + i * 232, 132, 220, 36, { fill: on ? C.maroon : C.panel, stroke: on ? C.rose : C.border, r: 18, shadow: false }); text(s, 180 + i * 232, 156, { size: 14, weight: 700, align: 'center', color: on ? C.text : C.sub }); });
        const R = (title, list, col) => { card(620, 186, 600, 346, title, '', { on: true, col: col || C.maroon2 }); bullets(list, 644, 228, 556, { size: 16, lh: 21, gap: 11, dot: col || C.maroon2 }); };
        if (k === 0) {
          const up = seg(p, 0.07, 0.15), ang = lerp(Math.PI, Math.PI * 1.45, up), px = 300, py = 470;
          rr(px - 10, py - 6, 230, 20, 8); ctx.fillStyle = '#334155'; ctx.fill();
          ctx.save(); ctx.translate(px, py); ctx.rotate(ang); rr(0, -10, 150, 20, 8); ctx.fillStyle = '#475569'; ctx.fill(); ctx.restore();
          const dx = Math.cos(ang), dy = Math.sin(ang);
          const ph = (tt * 0.45) % 1;
          head(px + dx * 205 + dy * 20, py + dy * 205 - dx * 20, 0.8, { rot: ang - Math.PI * 1.5, bolus: ph });
          if (ph > 0.6) text('tersangkut?', px + dx * 130 + 60, py + dy * 130, { size: 13, color: C.warn });
          pill(up > 0.9 ? 'Duduk tegak (High Fowler)' : 'Berbaring: risiko aspirasi', 330, 506, { size: 13, fill: up > 0.9 ? '#065F46' : '#3B0D0D', stroke: up > 0.9 ? C.ok : C.bad });
          R('Tanyakan', ['Kesulitan menelan sekarang atau baru-baru ini?', 'Bagaimana rasanya, seberapa buruk, di mana?', 'Penyebab dan gejala terkait: kelenjar bengkak, air liur berlebih', 'Kapan mulai, konstan atau terputus-putus, pemberat (makan/minum), peringan (posisi), sudah diobati?', 'Panduan: onset baru → tindakan segera']);
        }
        if (k === 1) {
          const m = mouth(330, 340, 0.95, { gingivaU: mix('#D07C84', '#B91C3C', 0.4) });
          for (let i = 0; i < 4; i++) { const ph = (tt * 0.6 + i / 4) % 1; circle(m.gingU[0] + i * 40 - 10, m.gingU[1] + 8 + ph * 26, 4 * (1 - ph) + 1, rgba('#DC2626', 1 - ph)); }
          ellipse(m.buccal[0] + 8, m.buccal[1] + 10, 10, 7, 0, '#F5F5DC', '#B91C3C', 2);
          circle(m.tongueR[0] - 10, m.tongueR[1] - 6, 9, '#4C1D24');
          pill('konfirmasi: pemeriksaan objektif intraoral', 330, 486, { align: 'center', size: 13, fill: '#172554', stroke: '#60A5FA' });
          R('Tanyakan, lalu periksa', ['Masalah kronis luka/ulkus, perubahan warna mulut, gusi berdarah?', 'Di mana letaknya? Kapan mulai, apa yang dilakukan saat itu?', 'Konstan atau terputus-putus? Pemberat dan peringan?', 'Sudah diobati? Tahu penyebab atau gejala lain yang berhubungan?', 'Intervensi bergantung penyebab: mis. sikat gigi terlalu keras, vaskularisasi meningkat']);
        }
        if (k === 2) {
          const m = mouth(330, 330, 0.95, { tongue: '#C9A0A0', mucosa: '#8F5A62', lip: '#B88A8E' });
          for (let i = 0; i < 6; i++) line(m.lipU[0] - 70 + i * 28, m.lipU[1] - 4, m.lipU[0] - 64 + i * 28, m.lipU[1] + 8, '#7F1D1D', 2);
          const lv = 0.5 + 0.5 * Math.sin(tt * 0.8);
          rr(520, 200, 40, 200, 8); ctx.strokeStyle = '#93C5FD'; ctx.lineWidth = 2; ctx.stroke();
          rr(522, 200 + 198 * (1 - lv), 36, 198 * lv, 6); ctx.fillStyle = rgba('#60A5FA', 0.6); ctx.fill();
          text('cairan/hari?', 540, 420, { size: 12, color: '#93C5FD', align: 'center' });
          pill('bibir pecah?', 230, 470, { size: 12, fill: '#3B0D0D', stroke: C.bad });
          R('Tanyakan, lalu periksa', ['Seperti apa rasanya, seberapa buruk, kapan mulai, terus-menerus atau terputus?', 'Berapa banyak cairan diminum per hari?', 'Obat? Sedang terapi radiasi?', 'Alkohol (seberapa banyak)? Merokok?', 'Bila kronis, periksa: bibir pecah, penyakit gusi, kerusakan gigi, lesi mulut lain'], '#60A5FA');
        }
        if (k === 3) {
          head(260, 270, 1.0);
          for (let i = 0; i < 3; i++) { const r = 14 + ((tt * 30 + i * 12) % 36); circle(320, 330, r, null, rgba(C.bad, 1 - r / 50), 2.5); }
          const hb = 1 + 0.12 * Math.max(0, Math.sin(tt * 6));
          heart(470, 430, 34 * hb, '#DC2626');
          arrow(340, 350, 440, 410, { color: C.bad, dash: [6, 5] });
          ctx.beginPath(); for (let x = 0; x <= 150; x += 2) { const ph = (x + tt * 80) % 50; const y = ph > 20 && ph < 26 ? -22 * Math.sin((ph - 20) / 6 * Math.PI) : 0; x ? ctx.lineTo(395 + x, 500 + y) : ctx.moveTo(395 + x, 500 + y); } ctx.strokeStyle = C.ok; ctx.lineWidth = 2; ctx.stroke();
          text('nyeri rahang', 372, 304, { size: 15, weight: 700, color: C.bad }); text('jantung (angina)?', 424, 470, { size: 15, weight: 700, color: C.bad, align: 'right' });
          R('Panduan klinis', ['Tanya: nyeri/sensitivitas mulut, sakit tenggorokan, nyeri atau sensitivitas gigi, nyeri rahang?', 'Jika ya: gali dengan OLD CARTS', 'Pastikan lewat pemeriksaan objektif: dari sistem GI atau lainnya', 'PRIORITAS: nyeri rahang bisa terkait jantung (angina) = gawat darurat', 'Penyebab alternatif: bruxism, nyeri/sensitivitas gigi'], C.bad);
        }
        if (k === 4) {
          const Q = ['Lelah?', 'Berat badan turun?', 'Demam?', 'Nyeri/perdarahan dubur?', 'Gatal (pruritus)?', 'Kelenjar getah bening bengkak?'];
          const n = Math.floor(seg(p, 0.81, 0.95) * 6.99);
          Q.forEach((q, i) => { const on = i === Math.min(5, n); alpha(i <= n ? 1 : 0.25, () => { panel(80, 190 + i * 52, 470, 42, { fill: on ? C.maroon : C.panel, stroke: on ? C.rose : C.border, r: 21, shadow: false }); text((i + 1) + '. ' + q, 104, 217 + i * 52, { size: 15, weight: 600 }); }); });
          text('satu pertanyaan, satu waktu', 315, 520, { size: 13, color: C.sub, align: 'center' });
          card(620, 186, 600, 168, 'Gejala terkait lainnya', 'Gejala penyakit GI bisa terkait sistem tubuh lain. Jika ya, gali dengan OLD CARTS. Nilai keparahannya untuk menentukan perlu intervensi segera atau tidak.', { on: true, bs: 15 });
          card(620, 366, 600, 166, 'Riwayat pribadi dan keluarga', 'Punya kondisi kronis terkait pencernaan? Keluarga punya penyakit GI? Ada komponen genetik, tapi lingkungan dan budaya (tradisi keluarga, kebiasaan) lebih mungkin memicu gejala: diare, sembelit, hepatitis.', { on: true, col: C.warn, bs: 15 });
        }
      }
    },
    {
      title: 'Coba sendiri: pasien bilang begini, lu ngapain?', dur: 6, interactive: true,
      caps: 'Klik kalimat pasien di kiri, lalu pilih langkah yang paling tepat sesuai panduan pemeriksaan subjektif GI. Penjelasannya muncul setelah lu memilih.',
      ask: 'Pasien mengeluh nyeri rahang: kenapa keluhan ini harus diprioritaskan?',
      init(S) { S.c = 0; S.pk = {}; },
      draw(G, p, t, S) {
        CASES.forEach((c, i) => {
          const y = 134 + i * 66, done = S.pk[i] != null, ok = done && S.pk[i] === c.a;
          if (ui.button('c' + i, 50, y, 400, 58, '', { active: S.c === i })) S.c = i;
          wrap('"' + c.k + '"', 66, y + 10, 340, { size: 14, lh: 18, color: C.text });
          if (done) circle(430, y + 29, 9, ok ? C.ok : C.bad);
        });
        const c = CASES[S.c], pk = S.pk[S.c];
        G.person(540, 250, 0.9, { color: '#64748B' });
        bubble(590, 140, 620, 70, '"' + c.k + '"', { size: 16 });
        c.o.forEach((o, i) => {
          const Y = 236 + i * 64;
          let fill = null, stroke = null;
          if (pk != null) { if (i === c.a) { fill = rgba(C.ok, 0.18); stroke = C.ok; } else if (i === pk) { fill = rgba(C.bad, 0.18); stroke = C.bad; } }
          if (ui.button('o' + i, 590, Y, 620, 56, '', { fill, stroke, disabled: pk != null })) S.pk[S.c] = i;
          wrap(o, 606, Y + 9, 590, { size: 14, lh: 18, color: pk != null && i !== c.a && i !== pk ? C.sub : C.text });
        });
        if (pk != null) {
          const ok = pk === c.a;
          panel(590, 432, 620, 100, { fill: C.panel2, stroke: ok ? C.ok : C.bad });
          text(ok ? 'Tepat' : 'Kurang tepat', 606, 456, { size: 15, weight: 800, color: ok ? C.ok : C.bad });
          wrap(c.ex, 606, 466, 590, { size: 13, lh: 17 });
        } else text('Pilih satu langkah', 900, 470, { size: 14, color: C.dim, align: 'center' });
        const sc = CASES.filter((c2, i) => S.pk[i] === c2.a).length;
        text('Benar: ' + sc + ' / ' + CASES.length, 450, 534, { size: 13, color: C.sub, align: 'right' });
      }
    },
    {
      title: 'Penunjang kolitis pseudomembranosa dan IBD', dur: 22,
      caps: [
        'Kolitis pseudomembranosa, darah dan feses: leukositosis (leukosit dalam darah meningkat) dan leukocyte-laden stools (ditemukan leukosit dalam feses).',
        'Tes feses positif C. difficile atau toksinnya, lewat tissue culture assay atau EIA (enzyme immunoassay). Kolonoskopi/sigmoidoskopi: tampak pseudomembran kuning-putih di kolon, diameter sekitar 5–10 mm.',
        'IBD: endoskopi + biopsi untuk histopatologi mukosa usus. UC: mukosa kolon rapuh, berbutir, eritematosa, erosi, edema, radang kronis. Crohn: erosi dan ulser tersebar tidak merata, granuloma nonkaseosa, di bagian mana pun.',
        'IBD, darah lengkap: anemia (defisiensi besi, folat, atau B12) karena malabsorpsi, protein serum dan albumin turun, aktivitas inflamasi, trombosit naik. ESR dan C-reactive protein naik = tanda inflamasi aktif.'
      ],
      ask: 'Hasil lab apa yang menandakan aktivitas inflamasi pada IBD?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        pill(k < 2 ? 'Kolitis pseudomembranosa' : 'Inflammatory bowel disease (IBD)', 1220, 82, { align: 'right', size: 14, fill: k < 2 ? '#3B2506' : '#2E1065', stroke: k < 2 ? '#F59E0B' : '#A78BFA' });
        const tube = (x, label, n, col, col2) => {
          rr(x, 200, 70, 230, 30); ctx.fillStyle = 'rgba(255,255,255,0.06)'; ctx.fill(); ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2; ctx.stroke();
          rr(x + 4, 260, 62, 166, 26); ctx.fillStyle = col2; ctx.fill();
          for (let i = 0; i < n; i++) { const yy = 280 + ((i * 37 + tt * 12) % 130), xx = x + 16 + (i * 23) % 40; circle(xx, yy, 6, '#F8FAFC', col, 2); }
          text(label, x + 35, 460, { size: 14, weight: 700, align: 'center' });
        };
        if (k === 0) {
          const g = seg(p, 0.04, 0.18);
          tube(120, 'darah: normal', 3, '#94A3B8', '#7F1D1D');
          tube(260, 'darah: pasien', Math.round(lerp(3, 14, g)), '#A78BFA', '#7F1D1D');
          tube(440, 'feses: pasien', Math.round(lerp(0, 10, g)), '#A78BFA', '#78350F');
          text('○ leukosit', 120, 500, { size: 14, color: C.sub });
          card(640, 170, 580, 160, 'Leukositosis', 'Jumlah leukosit (sel darah putih) dalam darah meningkat.', { on: true, col: '#F59E0B', ts: 19, bs: 17 });
          card(640, 350, 580, 160, 'Leukocyte-laden stools', 'Ditemukan leukosit (sel darah putih) dalam feses.', { on: true, col: '#F59E0B', ts: 19, bs: 17 });
        }
        if (k === 1) {
          const X0 = 70, X1 = 1220, Y0 = 230, Y1 = 380;
          rr(X0, Y0, X1 - X0, Y1 - Y0, 70); ctx.fillStyle = '#E8A1A1'; ctx.fill();
          rr(X0 + 14, Y0 + 14, X1 - X0 - 28, Y1 - Y0 - 28, 60); ctx.fillStyle = '#3B1520'; ctx.fill();
          const sc = seg(p, 0.3, 0.46), tipX = lerp(X0 + 10, X1 - 120, sc);
          ctx.beginPath(); ctx.moveTo(X0 - 30, 305); ctx.lineTo(tipX, 305); ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 6; ctx.stroke();
          circle(tipX, 305, 9, '#FDE047');
          ctx.save(); ctx.beginPath(); ctx.moveTo(tipX, 305); ctx.arc(tipX, 305, 260, -0.35, 0.35); ctx.closePath(); ctx.fillStyle = 'rgba(253,224,71,0.12)'; ctx.fill(); ctx.restore();
          for (let i = 0; i < 12; i++) {
            const x = X0 + 90 + i * 90; if (x > tipX + 230) continue;
            const yy = i % 2 ? Y0 + 30 : Y1 - 30; ellipse(x, yy, 18, 9, 0, '#FEF3C7', '#FBBF24', 1.5);
          }
          text('pseudomembran kuning-putih, ±5–10 mm', 645, 214, { size: 15, weight: 700, color: '#FDE68A', align: 'center' });
          text('kolonoskop', X0, 420, { size: 13, color: C.sub });
          card(70, 432, 560, 100, 'Tes feses: C. difficile atau toksinnya', 'Lewat tissue culture assay atau EIA (enzyme immunoassay).', { on: true, col: '#F59E0B', bs: 15 });
          card(660, 432, 560, 100, 'Kolonoskopi / sigmoidoskopi', 'Melihat langsung pseudomembran pada dinding kolon.', { on: true, col: '#F59E0B', bs: 15 });
        }
        if (k === 2) {
          const strip = (Y, uc) => {
            rr(70, Y, 640, 110, 20); ctx.fillStyle = '#E8A1A1'; ctx.fill();
            for (let i = 0; i < 16; i++) {
              const x = 100 + i * 38;
              if (uc) { const on = i < 12; if (on) { circle(x, Y + 40, 10, '#DC2626'); circle(x + 12, Y + 72, 6, '#B91C3C'); for (let j = 0; j < 3; j++) circle(x - 6 + j * 7, Y + 92, 2, '#7F1D1D'); } }
              else { const on = [1, 2, 7, 12, 13].includes(i); if (on) { rr(x - 6, Y + 22, 12, 66, 6); ctx.fillStyle = '#7F1D1D'; ctx.fill(); circle(x + 14, Y + 60, 7, '#FDE68A', '#B45309', 1.5); } }
            }
            text(uc ? 'UC: mukosa rapuh, berbutir, merah' : 'Crohn: tersebar tidak merata', 80, Y - 8, { size: 14, weight: 700, color: uc ? '#F9A8D4' : '#A78BFA' });
          };
          const a = seg(p, 0.52, 0.6);
          alpha(a, () => strip(170, true));
          alpha(seg(p, 0.56, 0.64), () => strip(370, false));
          card(740, 140, 480, 196, 'Kolitis ulseratif (UC)', 'Endoskopi dan mikroskopis: mukosa kolon rapuh, berbutir, eritematosa (merah), erosi, area edema, dan peradangan kronis.', { on: true, col: '#F9A8D4', bs: 16 });
          card(740, 350, 480, 182, 'Penyakit Crohn', 'Erosi dan ulserasi tersebar tidak merata, disertai granuloma nonkaseosa; bisa di bagian mana pun dari saluran cerna.', { on: true, col: '#A78BFA', bs: 16 });
        }
        if (k === 3) {
          const L = [['Hemoglobin (anemia)', -1, 'defisiensi besi, folat, atau B12 → malabsorpsi'], ['Protein serum', -1, 'berkurang'], ['Albumin', -1, 'berkurang'], ['Trombosit', 1, 'meningkat'], ['ESR', 1, 'meningkat: inflamasi aktif'], ['C-reactive protein', 1, 'meningkat: inflamasi aktif']];
          panel(70, 140, 1150, 392, { fill: C.panel2 });
          text('Pemeriksaan darah pada IBD', 94, 172, { size: 18, weight: 700, color: C.rose });
          L.forEach((l, i) => {
            const Y = 196 + i * 54, a = seg(p, 0.77 + i * 0.02, 0.84 + i * 0.02);
            text(l[0], 94, Y + 26, { size: 16, weight: 700 });
            const mid = 560; line(mid, Y + 6, mid, Y + 40, C.sub, 1.5, [3, 3]);
            rr(320, Y + 14, 480, 14, 7); ctx.fillStyle = C.border; ctx.fill();
            const w = 200 * a * l[1], col = l[1] > 0 ? C.bad : '#60A5FA';
            rr(Math.min(mid, mid + w), Y + 14, Math.abs(w), 14, 7); ctx.fillStyle = col; ctx.fill();
            text(l[1] > 0 ? '▲' : '▼', 820, Y + 27, { size: 18, color: col });
            text(l[2], 850, Y + 26, { size: 14, color: C.sub });
          });
          text('normal', 560, 528, { size: 12, color: C.dim, align: 'center' });
        }
      }
    },
    {
      title: 'Coba sendiri: pilih pemeriksaan penunjangnya', dur: 6, interactive: true,
      caps: 'Pilih dugaan penyakit di atas, lalu klik pemeriksaan yang menurut lu tepat. Hijau = relevan dan lu lihat temuannya; merah = bukan untuk penyakit ini. Coba temukan semua yang relevan.',
      ask: 'Tes feses apa yang dipakai untuk memastikan kolitis pseudomembranosa?',
      init(S) { S.d = 2; S.on = {}; S.last = -1; },
      draw(G, p, t, S) {
        DX.forEach((d, i) => { if (ui.button('d' + i, 70 + i * 290, 130, 276, 40, d.n, { active: S.d === i, size: 14 })) { S.d = i; S.last = -1; } });
        const on = S.on[S.d] || (S.on[S.d] = {});
        const need = TESTS.map((t2, i) => i).filter(i => TESTS[i].f[S.d]);
        TESTS.forEach((ts, i) => {
          const X = 70 + (i % 2) * 300, Y = 186 + Math.floor(i / 2) * 64;
          const st = on[i], rel = !!ts.f[S.d];
          let fill = null, stroke = null;
          if (st) { fill = rel ? rgba(C.ok, 0.2) : rgba(C.bad, 0.2); stroke = rel ? C.ok : C.bad; }
          if (ui.button('t' + i, X, Y, 288, 54, ts.n, { fill, stroke, size: 14 })) { on[i] = true; S.last = i; }
        });
        const found = need.filter(i => on[i]).length;
        const wrongN = Object.keys(on).filter(i => !TESTS[i].f[S.d]).length;
        panel(690, 186, 530, 346, { fill: C.panel, stroke: DX[S.d].c });
        text('Dugaan: ' + DX[S.d].n, 712, 216, { size: 17, weight: 800, color: DX[S.d].c });
        text('Relevan ketemu: ' + found + ' / ' + need.length + (wrongN ? '   ·   salah pilih: ' + wrongN : ''), 712, 240, { size: 13, color: C.sub });
        let y = 262;
        if (S.last >= 0) {
          const ts = TESTS[S.last], rel = ts.f[S.d];
          text(ts.n, 712, y + 16, { size: 15, weight: 700, color: rel ? C.ok : C.bad }); y += 26;
          if (rel) y += wrap(rel, 712, y, 486, { size: 15, lh: 20 }) + 8;
          else {
            const other = Object.keys(ts.f).map(j => DX[j].n).join(' dan ');
            y += wrap('Bukan pemeriksaan untuk ' + DX[S.d].n + '. Di materi, ini dipakai untuk ' + other + '.', 712, y, 486, { size: 15, lh: 20, color: C.sub }) + 8;
          }
        } else { wrap('Klik pemeriksaan di kiri.', 712, y, 486, { size: 15, color: C.dim }); y += 30; }
        line(712, y + 4, 1198, y + 4, C.border, 1); y += 16;
        need.filter(i => on[i]).forEach(i => { if (y < 510) { text('✓ ' + TESTS[i].n, 712, y + 12, { size: 13, color: C.ok }); y += 20; } });
        if (found === need.length) text('Lengkap untuk dugaan ini. Coba dugaan lain.', 712, 520, { size: 13, weight: 700, color: C.ok });
      }
    },
    {
      title: 'Coba sendiri: pasien minum obat lambung', dur: 6, interactive: true,
      caps: 'Pilih obat antisekresi pasien (H2RA atau PPI), lalu obat lain yang dipakai atau mau diresepkan. Lihat apakah serapannya turun atau kadarnya dalam darah naik, sesuai tabel obat antisekresi.',
      ask: 'PPI dapat menurunkan absorpsi obat apa saja?',
      init(S) { S.a = 4; S.o = 'keto'; },
      draw(G, p, t, S) {
        const tt = performance.now() / 1000;
        text('Obat lambung pasien', 70, 146, { size: 14, weight: 700, color: C.rose });
        ANTI.forEach((d, i) => {
          const h2 = d.g === 'H2RA', j = h2 ? i : i - 4;
          const X = h2 ? 70 : 230, Y = 160 + j * 46;
          if (ui.button('a' + i, X, Y, 150, 38, d.n, { active: S.a === i, size: 13 })) S.a = i;
        });
        text('H2RA', 145, 358, { size: 12, color: '#60A5FA', align: 'center' });
        text('PPI', 305, 404, { size: 12, color: C.ok, align: 'center' });
        text('Obat lain', 1060, 146, { size: 14, weight: 700, color: C.rose });
        OTH.forEach((o, i) => { if (ui.button('o' + o[0], 990, 160 + i * 46, 230, 38, o[1], { active: S.o === o[0], size: 13 })) S.o = o[0]; });
        const d = ANTI[S.a], o = OTH.find(x => x[0] === S.o), r = d.x[S.o];
        panel(410, 140, 560, 392, { fill: C.panel2, stroke: r ? (r[0] === 'up' ? C.bad : C.warn) : C.border });
        text(d.n + ' + ' + o[1], 690, 176, { size: 18, weight: 800, align: 'center' });
        // gut → blood animation
        rr(440, 200, 180, 150, 20); ctx.fillStyle = '#3B1520'; ctx.fill(); text('usus', 530, 222, { size: 13, color: C.sub, align: 'center' });
        rr(760, 200, 180, 150, 20); ctx.fillStyle = '#3B0D0D'; ctx.fill(); text('darah', 850, 222, { size: 13, color: C.sub, align: 'center' });
        const flow = r && r[0] === 'down' ? 3 : 8;
        for (let i = 0; i < 8; i++) { const ph = (tt * 0.5 + i / 8) % 1; const pass = i < flow; const x = pass ? lerp(480, 900, ph) : lerp(480, 600, Math.min(ph * 2, 1)); circle(x, 260 + (i % 4) * 18, 6, pass ? '#FDE047' : rgba('#FDE047', 0.4)); }
        arrow(630, 280, 750, 280, { color: C.sub });
        const lvl = !r ? 0.5 : r[0] === 'up' ? 0.88 : 0.2;
        rr(950, 200, 14, 150, 7); ctx.fillStyle = C.border; ctx.fill(); rr(950, 200 + 150 * (1 - lvl), 14, 150 * lvl, 7); ctx.fillStyle = !r ? C.sub : r[0] === 'up' ? C.bad : C.warn; ctx.fill();
        line(944, 275, 970, 275, C.text, 1.5, [3, 3]);
        let msg, col;
        if (!r) { msg = 'Tidak ada interaksi yang tercantum di tabel materi untuk pasangan ini.'; col = C.sub; }
        else if (r[1]) { msg = r[1]; col = r[0] === 'up' ? C.bad : C.warn; }
        else if (r[0] === 'down') { msg = 'PPI dapat mengurangi absorpsi ' + o[1].toLowerCase() + ': obat yang masuk ke darah lebih sedikit.'; col = C.warn; }
        else { msg = 'PPI dapat meningkatkan konsentrasi ' + o[1].toLowerCase() + ' dalam darah.'; col = C.bad; }
        text(!r ? 'Kadar: tidak tercatat berubah' : r[0] === 'up' ? 'Kadar dalam darah NAIK' : 'Absorpsi TURUN', 690, 384, { size: 17, weight: 800, align: 'center', color: col });
        wrap(msg, 434, 398, 512, { size: 15, lh: 20, align: 'center' });
        line(434, 452, 946, 452, C.border, 1);
        text('Catatan dental ' + d.n + ' (' + d.g + ')', 434, 474, { size: 13, weight: 700, color: C.rose });
        wrap(d.own, 434, 484, 512, { size: 14, lh: 18, color: C.sub });
      }
    }
  ],
  quiz: [
    { q: 'Dalam pemeriksaan subjektif, OLD CARTS dipakai untuk menggali…', o: ['Identifikasi pasien', 'Keluhan utama lewat riwayat penyakit sekarang (HPI)', 'Pemeriksaan objektif intraoral', 'Pemeriksaan penunjang darah', 'Hasil endoskopi'], a: 1, ex: ['Identifikasi berisi nama, tanggal lahir, gender, pekerjaan, kontak; bukan OLD CARTS.', 'HPI mencatat kronologi keluhan dan dirangkum dengan OLD CARTS.', 'Pemeriksaan objektif dilakukan pemeriksa, bukan cerita pasien.', 'Tes darah termasuk pemeriksaan penunjang, bukan subjektif.', 'Endoskopi adalah pemeriksaan penunjang.'] },
    { q: 'Pertanyaan "Apakah ada sesuatu yang membuatnya lebih baik, misal posisi?" masuk huruf…', o: ['O (Onset)', 'A (Aggravating)', 'R (Relieving)', 'T (Treatment)', 'S (Severity)'], a: 2, ex: ['Onset menanyakan kapan keluhan mulai.', 'Aggravating justru menanyakan apa yang memperberat.', 'Relieving = faktor yang meringankan keluhan.', 'Treatment menanyakan pengobatan yang sudah dicoba.', 'Severity menanyakan seberapa buruk keluhannya.'], keep: true },
    { q: 'Disfagia dengan onset baru butuh tindakan segera karena…', o: ['Selalu tanda kanker', 'Bisa menyebabkan tersedak atau pneumonia, jadi pasien didudukkan tegak (High Fowler)', 'Pasti efek samping PPI', 'Menandakan gusi berdarah', 'Tidak perlu tindakan segera'], a: 1, ex: ['Materi tidak menyebut disfagia selalu kanker.', 'Disfagia baru berisiko tersedak dan pneumonia; waspadai aspirasi, posisikan High Fowler.', 'PPI tidak disebut sebagai penyebab disfagia di materi.', 'Gusi berdarah adalah keluhan terpisah dengan panduan sendiri.', 'Justru panduan menyebut onset baru perlu tindakan segera.'] },
    { q: 'Nyeri rahang pada anamnesis harus diprioritaskan karena…', o: ['Selalu karena bruxism', 'Bisa terkait jantung (angina) yang merupakan gawat darurat', 'Tanda pasti GERD', 'Tanda xerostomia', 'Tidak penting untuk dokter gigi'], a: 1, ex: ['Bruxism hanya salah satu penyebab alternatif.', 'Nyeri rahang bisa terkait angina, kondisi gawat darurat, jadi evaluasinya diprioritaskan.', 'GERD tidak disebut sebagai penyebab nyeri rahang di panduan.', 'Xerostomia adalah mulut kering, keluhan berbeda.', 'Justru dokter gigi sering pertama mendengar keluhan nyeri rahang.'] },
    { q: 'Pasien dengan xerostomia kronis sebaiknya ditanya tentang…', o: ['Tato dan tindikan saja', 'Asupan cairan per hari, obat, terapi radiasi, alkohol, rokok', 'Riwayat sendawa', 'Warna feses saja', 'Golongan darah'], a: 1, ex: ['Tato dan tindikan masuk riwayat sosial pasien hepar.', 'Panduan xerostomia: cairan per hari, obat, radiasi, alkohol, rokok; lalu periksa bibir, gusi, gigi, lesi.', 'Sendawa tidak ada di panduan xerostomia.', 'Warna feses tidak termasuk panduan xerostomia.', 'Golongan darah tidak disebut di panduan.'] },
    { q: 'Tes feses untuk kolitis pseudomembranosa mencari…', o: ['Antigen H. pylori', 'C. difficile atau toksinnya, lewat tissue culture assay atau EIA', 'Darah samar saja', 'Telur cacing', 'Urea berlabel ¹³C'], a: 1, ex: ['Antigen H. pylori di feses dipakai untuk ulkus peptikum.', 'Feses positif C. difficile atau toksinnya, diperiksa lewat tissue culture assay atau EIA.', 'Darah samar tidak disebut di materi untuk penyakit ini.', 'Telur cacing tidak disebut di materi.', 'Urea berlabel ¹³C dipakai pada urea breath test (H. pylori).'] },
    { q: 'Pada kolonoskopi pasien kolitis pseudomembranosa tampak…', o: ['Granuloma nonkaseosa', 'Pseudomembran kuning-putih berdiameter sekitar 5–10 mm', 'Barrett esophagus', 'Mukosa normal', 'Cobblestone di mukosa bukal'], a: 1, ex: ['Granuloma nonkaseosa adalah gambaran penyakit Crohn.', 'Pseudomembran kuning-putih sekitar 5–10 mm adalah gambaran khasnya.', 'Barrett esophagus ada di esofagus pada GERD.', 'Kolonoskopi justru menunjukkan pseudomembran.', 'Gambaran itu tidak disebut untuk kolonoskopi kolitis pseudomembranosa; yang tampak pseudomembran.'] },
    { q: 'Hasil lab yang menandakan aktivitas inflamasi pada IBD adalah…', o: ['ESR dan C-reactive protein meningkat', 'Albumin meningkat', 'Trombosit menurun', 'Leukosit di feses negatif', 'Urea breath test positif'], a: 0, ex: ['ESR dan CRP yang naik menunjukkan aktivitas inflamasi.', 'Albumin pada IBD justru berkurang.', 'Trombosit pada IBD justru meningkat.', 'Leukosit feses disebut untuk kolitis pseudomembranosa.', 'UBT untuk H. pylori, bukan penanda inflamasi IBD.'] },
    { q: 'Anemia pada IBD terutama disebabkan oleh…', o: ['Malabsorpsi besi, folat, atau vitamin B12', 'Kelebihan zat besi', 'Infeksi H. pylori', 'Efek PPI', 'Toksin C. difficile'], a: 0, ex: ['Anemia defisiensi besi, folat, atau B12 muncul karena malabsorpsi.', 'Anemianya karena kekurangan, bukan kelebihan besi.', 'H. pylori dikaitkan dengan ulkus peptikum.', 'PPI tidak disebut sebagai penyebab anemia IBD.', 'Toksin C. difficile terkait kolitis pseudomembranosa.'] },
    { q: 'PPI (mis. omeprazol) dapat menurunkan absorpsi…', o: ['Ampisilin, ketokonazol, dan itrakonazol', 'Warfarin', 'Fenitoin', 'Benzodiazepin', 'Aspirin'], a: 0, ex: ['Tabel antisekresi: PPI dapat mengurangi absorpsi ampisilin, ketokonazol, itrakonazol.', 'Kadar warfarin justru bisa naik dengan PPI.', 'Kadar fenitoin bisa naik dengan omeprazol/esomeprazol.', 'Kadar benzodiazepin bisa naik dengan omeprazol/esomeprazol.', 'Aspirin dikaitkan dengan nizatidin (salisilat naik), bukan PPI.'] }
  ]
});
