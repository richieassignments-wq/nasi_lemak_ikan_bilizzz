const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, cellBlob, person, tooth } = G;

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
function tube(x, y, col, lab, on) {
  alpha(on ? 1 : 0.35, () => {
    rr(x - 14, y - 60, 28, 90, 12); ctx.fillStyle = 'rgba(255,255,255,0.08)'; ctx.fill(); ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 2; ctx.stroke();
    rr(x - 12, y - 10, 24, 38, 10); ctx.fillStyle = col; ctx.fill();
    rr(x - 16, y - 70, 32, 14, 4); ctx.fillStyle = col; ctx.fill();
    wrap(lab, x - 60, y + 42, 120, { size: 13, lh: 16, align: 'center', weight: 600 });
  });
}

const STATUS = [
  { lab: 'Hepatitis aktif', col: C.bad, items: ['Hanya perawatan darurat', 'Di ruang terisolasi, standard precautions ketat, aerosol seminimal mungkin', 'Hindari obat yang dimetabolisme hati', 'Perlu bedah: cek PT dan BT; abnormal → konsul dokter', 'Rujuk untuk diagnosis dan terapi medis'] },
  { lab: 'Ada tanda/gejala hepatitis', col: C.bad, items: ['Tunda semua perawatan elektif', 'Rujuk segera untuk evaluasi medis', 'Darurat boleh dilakukan di ruang terisolasi dengan aerosol minimal'] },
  { lab: 'Riwayat hepatitis', col: C.warn, items: ['Banyak hepatitis B & C ringan/subklinis: pasien sering tidak sadar pernah terinfeksi', 'Terapkan asepsis ketat pada SEMUA pasien', 'Riwayat medis + tes HBsAg/anti-HCV membantu menentukan jenis hepatitis dan status infeksi'] },
  { lab: 'Risiko tinggi HBV/HCV', col: C.warn, items: ['Skrining HBsAg dan anti-HCV bila statusnya belum diketahui', 'Bila carrier: edukasi gaya hidup; cari tanda hepatitis kronis aktif (risiko perdarahan, gangguan metabolisme obat)', 'Status pasien penting bila terjadi needle-stick injury pada nakes yang belum divaksin'] },
  { lab: 'Carrier hepatitis', col: C.warn, items: ['Ikuti standard precautions', 'Sebagian carrier punya hepatitis kronis aktif: fungsi hati turun, risiko gangguan hemostasis dan metabolisme obat', 'Konsul dokter + tes fungsi hati sebelum tindakan', 'Gangguan fungsi hati: kurangi dosis atau hindari obat yang dimetabolisme hati'] },
  { lab: 'Sudah pulih dari hepatitis virus', col: C.ok, items: ['Tidak diperlukan modifikasi rencana perawatan', 'Tidak diperlukan pertimbangan obat khusus'] }
];
const SRC = ['HBsAg positif', 'HBsAg negatif', 'Tidak diketahui / tidak dites'];
const HCW = ['Belum divaksin', 'Sudah divaksin, responder', 'Sudah divaksin, nonresponder', 'Sudah divaksin, respons tidak diketahui'];
const PEP = [
  ['1 dosis HBIG (0,06 mL/kg IM) secepatnya, sebaiknya ≤ 24 jam, + mulai vaksin hepatitis B', 'Tidak perlu terapi', '1 dosis HBIG + vaksin hepatitis B, atau 2 dosis HBIG (dosis kedua 1 bulan setelah yang pertama)', 'Tes anti-HBs nakes. Respons kurang (< 10 mU/mL): 1 dosis HBIG + booster vaksin hepatitis B'],
  ['Mulai seri vaksin hepatitis B', 'Tidak perlu terapi', 'Tidak perlu terapi', 'Tidak perlu terapi'],
  ['Mulai seri vaksin hepatitis B', 'Tidak perlu terapi', 'Bila sumber diketahui berisiko tinggi, tangani seperti sumber HBsAg positif', 'Tes anti-HBs nakes. Respons kurang: vaksinasi ulang']
];

defineModule({
  code: 'SK12-C', sk: 12, skName: 'Hepar dan gastrointestinal',
  title: 'Pasien penyakit hati di kursi gigi',
  scenes: [
    {
      title: 'Sebelum menyentuh pasien: konsul dan lab', dur: 16,
      caps: [
        'Pasien dengan riwayat penyakit hati (termasuk alkoholik): anamnesis, lalu konsultasi dokter untuk memastikan kondisi terkini, obat yang dipakai, hasil lab, dan kontraindikasi obat atau tindakan.',
        'Lab yang dicek: CBC (darah lengkap), AST/ALT (enzim hati), bleeding time, thrombin time, PT, dan jumlah trombosit. Hasil abnormal + temuan klinis → rujuk ke dokter.',
        'Pasien alcoholic liver disease tidak boleh menjalani perawatan elektif sebelum stabil secara medis dan mendapat terapi. Perawatan elektif juga ditunda pada semua bentuk hepatitis aktif.'
      ],
      ask: 'Sebutkan pemeriksaan lab yang dicek sebelum perawatan pasien hati.',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        if (k === 0) {
          person(260, 350, 1.6, { color: '#94A3B8' }); text('Dokter gigi', 260, 420, { size: 16, weight: 700, align: 'center' });
          person(1020, 350, 1.6, { color: '#60A5FA' }); text('Dokter', 1020, 420, { size: 16, weight: 700, align: 'center', color: '#93C5FD' });
          arrow(340, 270, 940, 270, { color: C.rose, lw: 3, p: seg(p, 0.03, 0.12) });
          arrow(940, 300, 340, 300, { color: '#93C5FD', lw: 3, p: seg(p, 0.12, 0.22) });
          ['Kondisi pasien saat ini', 'Obat yang digunakan', 'Hasil laboratorium', 'Kontraindikasi obat/tindakan'].forEach((s, i) => alpha(seg(p, 0.14 + i * 0.03, 0.2 + i * 0.03), () => pill(s, 640, 330 + i * 40, { align: 'center', size: 14, fill: C.panel, stroke: C.border })));
        }
        if (k === 1) {
          const L = [['CBC', '#DC2626'], ['AST / ALT', '#F59E0B'], ['Bleeding time', '#F87171'], ['Thrombin time', '#A78BFA'], ['PT', '#60A5FA'], ['Trombosit', '#F9A8D4']];
          L.forEach((l, i) => tube(140 + i * 180, 270, l[1], l[0], p > 0.33 + i * 0.03));
          alpha(seg(p, 0.55, 0.64), () => { panel(240, 400, 800, 70, { fill: '#3B0D0D', stroke: C.bad }); text('Hasil abnormal + temuan klinis  →  rujuk ke dokter', 640, 443, { size: 19, weight: 700, align: 'center' }); });
        }
        if (k === 2) {
          card(70, 150, 560, 300, 'Alcoholic liver disease', '', { on: true, col: C.bad, ts: 20 });
          wrap('Tidak boleh perawatan elektif sebelum stabil secara medis dan mendapat terapi medis.', 92, 200, 516, { size: 19, lh: 26 });
          card(650, 150, 570, 300, 'Hepatitis aktif (bentuk apa pun)', '', { on: true, col: C.bad, ts: 20 });
          wrap('Perawatan elektif ditunda. Yang boleh hanya perawatan darurat.', 672, 200, 526, { size: 19, lh: 26 });
          [[350, 380], [930, 380]].forEach(c => { circle(c[0], c[1], 34, rgba(C.bad, 0.2), C.bad, 3); line(c[0] - 22, c[1] + 22, c[0] + 22, c[1] - 22, C.bad, 4); });
          text('ELEKTIF', 350, 430, { size: 13, weight: 800, align: 'center', color: C.bad }); text('ELEKTIF', 930, 430, { size: 13, weight: 800, align: 'center', color: C.bad });
        }
      }
    },
    {
      title: 'Coba sendiri: status hepatitis pasien, apa yang diubah?', dur: 6, interactive: true,
      caps: 'Prinsip dasar: semua pasien dengan riwayat hepatitis virus ditangani seolah-olah bisa menularkan infeksi. Klik status pasien untuk melihat modifikasi perawatannya.',
      init(S) { S.s = 0; },
      draw(G, p, t, S) {
        STATUS.forEach((s, i) => {
          if (ui.button('s' + i, 60, 134 + i * 67, 330, 58, '', { active: S.s === i })) S.s = i;
          circle(84, 163 + i * 67, 8, s.col);
          text(s.lab, 102, 168 + i * 67, { size: 15, weight: 700 });
        });
        const s = STATUS[S.s];
        panel(410, 134, 810, 400, { fill: C.panel, stroke: s.col });
        circle(442, 172, 11, s.col);
        text(s.lab, 464, 180, { size: 22, weight: 800, color: C.rose });
        bullets(s.items, 440, 214, 760, { size: 18, lh: 24, gap: 14, dot: s.col });
      }
    },
    {
      title: 'Kenapa pasien hati gampang berdarah?', dur: 16,
      caps: [
        'Hati membuat faktor pembekuan. Pada penyakit hati stadium akhir, faktor koagulasi turun dan trombosit rendah (trombositopenia), jadi risiko perdarahan setelah tindakan bedah meningkat.',
        'Cek PT karena sensitif terhadap faktor VII. Siapkan hemostasis sebelum tindakan invasif: konsul dokter, agen hemostatik lokal, dan bila perlu FFP (plasma beku segar), vitamin K, trombosit, antifibrinolitik.',
        'Sangat penting pada pasien ASA III ke atas, Child-Pugh B/C, atau MELD sedang–berat (skor keparahan penyakit) yang menjalani tindakan invasif besar. Tekanan darah dipantau karena bisa naik pada hipertensi portal.'
      ],
      ask: 'Kenapa PT dipakai untuk menilai risiko perdarahan pasien hati?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const low = seg(p, 0.05, 0.25);
        ctx.save(); ctx.translate(240, 250); ctx.scale(0.8, 0.8);
        ctx.beginPath(); ctx.moveTo(-150, -40); ctx.bezierCurveTo(-120, -95, 40, -100, 150, -70); ctx.bezierCurveTo(178, -62, 172, -32, 140, -10); ctx.bezierCurveTo(90, 30, 10, 70, -60, 75); ctx.bezierCurveTo(-130, 80, -178, 20, -150, -40); ctx.closePath();
        ctx.fillStyle = mix('#8B2E3C', '#57534E', low); ctx.fill(); ctx.restore();
        text('hati stadium akhir', 240, 340, { size: 14, color: C.sub, align: 'center' });
        const nF = Math.round(lerp(10, 3, low));
        for (let i = 0; i < nF; i++) { const ph = (tt * 0.3 + i / nF) % 1; circle(lerp(360, 620, ph), 240 + Math.sin(i * 2.3) * 22, 7, '#60A5FA'); }
        const nP = Math.round(lerp(10, 3, low));
        for (let i = 0; i < nP; i++) { const ph = (tt * 0.25 + i / nP + 0.5) % 1; ellipse(lerp(360, 620, ph), 300 + Math.cos(i * 1.7) * 14, 9, 4, 0, '#F9A8D4'); }
        pill('● faktor koagulasi ↓', 380, 150, { size: 13, fill: '#172554', stroke: '#60A5FA' });
        pill('⬬ trombosit ↓', 560, 150, { size: 13, fill: '#500724', stroke: '#F9A8D4' });
        tooth(800, 380, 70, 110, {});
        rr(730, 320, 140, 30, 10); ctx.fillStyle = '#E58A9A'; ctx.fill();
        for (let i = 0; i < 6; i++) { const ph = (tt * 0.8 + i / 6) % 1; circle(780 + (i % 3) * 18, 330 + ph * 120, 5, rgba('#DC2626', 1 - ph)); }
        text('perdarahan pascabedah ↑', 800, 490, { size: 14, weight: 700, color: C.bad, align: 'center' });
        if (k >= 1) {
          alpha(seg(p, 0.35, 0.42), () => {
            panel(920, 140, 300, 170, { fill: '#172554', stroke: '#60A5FA' });
            text('PT', 950, 186, { size: 30, weight: 800, color: '#93C5FD' });
            wrap('sensitif terhadap faktor VII', 950, 200, 250, { size: 16, lh: 21 });
            text('→ cek sebelum tindakan', 950, 280, { size: 14, color: C.sub });
          });
        }
        if (k === 1) {
          alpha(seg(p, 0.45, 0.55), () => { panel(920, 320, 300, 210, { fill: C.panel }); text('Siapkan hemostasis', 940, 350, { size: 15, weight: 700, color: C.ok }); bullets(['Konsul dokter', 'Agen hemostatik lokal', 'FFP, vitamin K, trombosit', 'Antifibrinolitik'], 940, 366, 260, { size: 14, gap: 6, dot: C.ok }); });
        }
        if (k === 2) {
          panel(920, 320, 300, 210, { fill: '#3B0D0D', stroke: C.bad });
          text('Terutama bila', 940, 350, { size: 15, weight: 700, color: C.bad });
          bullets(['ASA III ke atas', 'Child-Pugh B/C', 'MELD sedang–berat', 'Tindakan invasif besar'], 940, 366, 260, { size: 14, gap: 6, dot: C.bad });
          alpha(seg(p, 0.8, 0.9), () => pill('Pantau tekanan darah (hipertensi portal)', 70, 500, { size: 13, fill: '#3B2A12', stroke: C.warn, color: C.warn }));
        }
      }
    },
    {
      title: 'Obat: hati sakit, efek obat sulit ditebak', dur: 20,
      caps: [
        'Penyakit hati membuat metabolisme obat sulit diprediksi. Stadium awal: enzim hati terinduksi, jadi butuh dosis lebih besar untuk anestesi lokal, sedatif, dan anestesi umum. Pasien alkoholisme juga perlu lebih banyak anestesi lokal atau ansiolitik.',
        'Stadium lanjut: metabolisme turun sehingga efek obat naik. Asetaminofen dosis normal bisa menyebabkan kerusakan sel hati berat dan fatal. Dosis bisa perlu diturunkan, misalnya setengah dosis dewasa pada sirosis atau hepatitis alkoholik.',
        'Batasi atau hindari: asetaminofen, aspirin, ibuprofen, kodein, meperidin, diazepam, barbiturat, metronidazol, vankomisin. NSAID dihindari pada sirosis. Epinefrin 1:100.000 maksimal 2 karpul umumnya aman, tapi pasien tetap dipantau.',
        'Antibiotik profilaksis tidak diperlukan bila tidak ada infeksi mulut; antibiotik diberikan bila infeksi kemungkinan tidak sembuh tanpa obat. Beberapa antibiotik perlu penyesuaian dosis: konsul. Untuk cemas: teknik relaksasi, hindari benzodiazepin.'
      ],
      ask: 'Mengapa dosis anestesi lokal bisa perlu lebih besar pada stadium awal?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        if (k <= 1) {
          [['Stadium awal', 'Enzim hati terinduksi', 'Obat cepat dibuang → butuh dosis lebih besar (anestesi lokal, sedatif, anestesi umum)', 0.3, '#60A5FA'], ['Stadium lanjut', 'Metabolisme obat turun', 'Obat menumpuk → efek naik. Asetaminofen dosis normal bisa fatal. Dosis bisa ½ dosis dewasa', 0.9, C.bad]].forEach((b, i) => {
            const X = 70 + i * 585, on = i === k;
            alpha(on ? 1 : 0.35, () => {
              panel(X, 140, 565, 390, { fill: on ? '#2A1A24' : C.panel, stroke: on ? b[4] : C.border });
              text(b[0], X + 24, 178, { size: 21, weight: 800, color: b[4] });
              text(b[1], X + 24, 206, { size: 16, weight: 600 });
              rr(X + 40, 250, 60, 200, 10); ctx.fillStyle = C.panel2; ctx.fill();
              const lv = on ? lerp(0.5, b[3], seg(p, k * 0.25 + 0.05, k * 0.25 + 0.18)) : 0.5;
              rr(X + 40, 450 - 200 * lv, 60, 200 * lv, 10); ctx.fillStyle = lv > 0.7 ? C.bad : '#FDE047'; ctx.fill();
              line(X + 30, 450 - 200 * 0.7, X + 110, 450 - 200 * 0.7, C.bad, 2, [5, 5]);
              text('kadar obat', X + 70, 476, { size: 12, color: C.sub, align: 'center' });
              wrap(b[2], X + 140, 250, 400, { size: 17, lh: 24 });
              if (i === 0) for (let j = 0; j < 6; j++) { const ph = (tt * 0.8 + j / 6) % 1; circle(X + 140 + ph * 380, 420 + Math.sin(j) * 10, 7, '#FDE047'); }
              if (i === 1) for (let j = 0; j < 8; j++) circle(X + 160 + (j % 4) * 40 + Math.sin(tt * 2 + j) * 4, 410 + Math.floor(j / 4) * 30, 7, '#FDE047');
            });
          });
        }
        if (k === 2) {
          const D = ['Asetaminofen', 'Aspirin', 'Ibuprofen', 'Kodein', 'Meperidin', 'Diazepam', 'Barbiturat', 'Metronidazol', 'Vankomisin'];
          text('Batasi atau hindari (dimetabolisme di hati)', 70, 160, { size: 17, weight: 700, color: C.rose });
          D.forEach((d, i) => alpha(seg(p, 0.5 + i * 0.012, 0.56 + i * 0.012), () => { const X = 70 + (i % 3) * 200, Y = 180 + Math.floor(i / 3) * 70; panel(X, Y, 186, 56, { fill: '#3B0D0D', stroke: C.bad }); text(d, X + 93, Y + 34, { size: 16, weight: 600, align: 'center' }); }));
          card(70, 400, 586, 120, 'NSAID', 'Hindari pada pasien sirosis. Pilih analgesik dengan hati-hati.', { on: true, col: C.bad, bs: 15 });
          card(690, 180, 530, 150, 'Epinefrin', 'Dosis 1:100.000, maksimal 2 karpul umumnya tidak bermasalah, tapi pasien tetap dipantau.', { on: true, col: C.ok, bs: 16 });
          card(690, 350, 530, 170, 'Epinefrin/vasokonstriktor lain', 'Pemakaian epinefrin atau amin presor lain (misal di benang retraksi gingiva) dibatasi, terutama bila ada hipertensi portal.', { col: C.warn, bs: 15 });
        }
        if (k === 3) {
          card(70, 150, 560, 170, 'Antibiotik', 'Profilaksis tidak diperlukan bila tidak ada infeksi rongga mulut. Diberikan bila infeksi kemungkinan tidak sembuh tanpa antibiotik. Beberapa antibiotik dikontraindikasikan atau perlu penyesuaian dosis: konsul.', { on: true, bs: 15 });
          card(70, 340, 560, 170, 'Risiko infeksi', 'Risiko infeksi meningkat pada prosedur bedah/trauma; pasien penyakit hati berat mungkin lebih rentan infeksi.', { bs: 15 });
          card(660, 150, 560, 170, 'Cemas', 'Pakai teknik mengurangi cemas dan stres sesuai kebutuhan, tapi hindari benzodiazepin.', { on: true, col: C.warn, bs: 15 });
          card(660, 340, 560, 170, 'Oral neglect', 'Pasien sering karies dan periodontitis karena mulut tidak terawat. Perawatan ekstensif ditunda sampai minat dan kemampuan menjaga OH membaik.', { bs: 15 });
        }
      }
    },
    {
      title: 'Paparan virus hepatitis di klinik gigi', dur: 20,
      caps: [
        'Jalur paparan: kontak langsung (darah, cairan rongga mulut), kontak tidak langsung (instrumen, alat, permukaan klinik), droplet (percikan ke mata, hidung, mulut), dan airborne (mikroorganisme yang bertahan lama di udara).',
        'Virus infeksius dan partikel HBsAg bisa ditemukan di saliva. Risiko penularan dipengaruhi jumlah darah yang masuk, ukuran jarum, dan viral load pasien sumber. Kurang patuh standard precautions dan aseptik menaikkan risiko.',
        'Pencegahan: standard precautions untuk semua pasien, APD, sterilisasi alat dan disinfeksi permukaan, tidak recapping jarum anestesi, buang tajam bekas ke sharps container, vaksinasi hepatitis B, pelatihan rutin.',
        'Imunisasi aktif: vaksin HAV dan HBV (ada kombinasi Twinrix); vaksin HBV juga mencegah hepatitis D; anti-HBs dicek untuk menilai respons vaksin. Imunisasi pasif: imunoglobulin pascapaparan. ISG berisi antibodi HAV dan HBV, HBIG berisi anti-HBs.'
      ],
      ask: 'Apa yang tidak boleh dilakukan pada jarum anestesi setelah dipakai?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        if (k === 0) {
          const R = [['Kontak langsung', 'darah, cairan rongga mulut, bahan biologis'], ['Kontak tidak langsung', 'instrumen, peralatan, permukaan klinik'], ['Droplet', 'percikan ke mukosa mata, hidung, mulut'], ['Airborne', 'mikroorganisme bertahan lama di udara']];
          R.forEach((r, i) => alpha(seg(p, 0.02 + i * 0.04, 0.08 + i * 0.04), () => {
            const X = 70 + i * 292; panel(X, 150, 272, 360, { fill: C.panel });
            const cx = X + 136, cy = 260;
            if (i === 0) { circle(cx, cy, 40, '#7F1D1D'); for (let j = 0; j < 5; j++) circle(cx - 30 + j * 15, cy + 50 + Math.sin(tt * 3 + j) * 4, 5, '#DC2626'); }
            if (i === 1) { line(cx - 50, cy + 30, cx + 50, cy - 30, '#CBD5E1', 6); circle(cx + 10, cy - 5, 6, rgba('#DC2626', 0.8)); }
            if (i === 2) for (let j = 0; j < 9; j++) { const ph = (tt * 0.7 + j / 9) % 1; circle(cx - 60 + ph * 120, cy - 20 + Math.sin(j * 2) * 30 + ph * 30, 6, rgba('#60A5FA', 1 - ph * 0.6)); }
            if (i === 3) for (let j = 0; j < 14; j++) circle(cx + Math.sin(tt * 0.6 + j) * 70, cy + Math.cos(tt * 0.4 + j * 1.7) * 50, 3, rgba('#CBD5E1', 0.7));
            text(r[0], cx, 360, { size: 18, weight: 700, align: 'center', color: C.rose });
            wrap(r[1], X + 20, 380, 232, { size: 14, lh: 19, align: 'center', color: C.sub });
          }));
        }
        if (k === 1) {
          card(70, 150, 560, 150, 'Saliva', 'Virus infeksius dan partikel HBsAg bisa ditemukan di saliva. Darah dan saliva tercemar = sumber risiko.', { on: true, bs: 15 });
          card(70, 320, 560, 190, 'Cedera perkutan', 'Luka tusuk/iris karena instrumen tajam. Kurang patuh standard precautions, teknik aseptik, dan pembersihan alat menaikkan risiko.', { bs: 15 });
          panel(660, 150, 560, 360, { fill: C.panel2 });
          text('Risiko penularan ditentukan oleh', 940, 186, { size: 16, weight: 700, color: C.sub, align: 'center' });
          [['Jumlah darah yang masuk', 0.7], ['Ukuran jarum', 0.55], ['Viral load pasien sumber', 0.85]].forEach((r, i) => { const Y = 230 + i * 92; text(r[0], 690, Y, { size: 16 }); rr(690, Y + 14, 500, 16, 8); ctx.fillStyle = C.border; ctx.fill(); rr(690, Y + 14, 500 * r[1] * seg(p, 0.3 + i * 0.04, 0.42 + i * 0.04), 16, 8); ctx.fillStyle = C.bad; ctx.fill(); });
        }
        if (k === 2) {
          const P = ['Standard precautions pada SEMUA pasien', 'Pakai APD', 'Sterilisasi instrumen, disinfeksi permukaan', 'Tangani alat secara aseptik', 'Jangan recapping jarum anestesi', 'Buang tajam bekas ke sharps container', 'Vaksinasi hepatitis B', 'Pelatihan rutin'];
          P.forEach((s, i) => alpha(seg(p, 0.5 + i * 0.015, 0.56 + i * 0.015), () => { const X = 70 + (i % 2) * 400, Y = 150 + Math.floor(i / 2) * 92; panel(X, Y, 380, 78, { fill: i === 4 ? '#3B0D0D' : C.panel, stroke: i === 4 ? C.bad : C.border }); text(i === 4 ? '✗' : '✓', X + 24, Y + 46, { size: 20, weight: 800, color: i === 4 ? C.bad : C.ok }); wrap(s, X + 52, Y + 26, 310, { size: 15, lh: 19 }); }));
          panel(880, 150, 340, 356, { fill: C.panel2 });
          rr(960, 250, 180, 200, 16); ctx.fillStyle = '#B91C3C'; ctx.fill(); rr(990, 230, 120, 30, 6); ctx.fillStyle = '#7F1D1D'; ctx.fill();
          text('SHARPS', 1050, 360, { size: 20, weight: 800, align: 'center' });
          const ph = (tt * 0.5) % 1; line(1050, 150 + ph * 100, 1050, 200 + ph * 100, '#CBD5E1', 3); circle(1050, 145 + ph * 100, 5, '#CBD5E1');
          text('sharps container', 1050, 480, { size: 14, color: C.sub, align: 'center' });
        }
        if (k === 3) {
          card(70, 150, 560, 360, 'Imunisasi aktif (vaksin)', '', { on: true, col: C.ok, ts: 19 });
          bullets(['Vaksin HAV dan HBV mencegah hepatitis A dan B; ada vaksin kombinasi Twinrix', 'Vaksin HBV dianjurkan untuk tenaga kesehatan, termasuk dokter gigi', 'Vaksin HBV juga mencegah hepatitis D', 'Anti-HBs diperiksa untuk menilai respons vaksinasi'], 92, 200, 516, { size: 16, lh: 22, gap: 12, dot: C.ok });
          card(660, 150, 560, 360, 'Imunisasi pasif (imunoglobulin)', '', { on: true, col: '#93C5FD', ts: 19 });
          bullets(['Imunoglobulin sebagai perlindungan pascapaparan, sesuai indikasi', 'ISG: berisi antibodi HAV dan HBV', 'HBIG: berisi antibodi anti-HBs'], 682, 200, 516, { size: 16, lh: 22, gap: 12, dot: '#93C5FD' });
        }
      }
    },
    {
      title: 'Coba sendiri: tertusuk jarum, perlu HBIG?', dur: 6, interactive: true,
      caps: 'Pilih status pasien sumber dan status vaksin tenaga kesehatan (nakes) yang tertusuk. Langkahnya: evaluasi jenis paparan, periksa serologi sumber dan nakes, tentukan statusnya, lalu tindak lanjut.',
      init(S) { S.a = 0; S.b = 0; },
      draw(G, p, t, S) {
        text('Pasien sumber', 70, 152, { size: 14, weight: 700, color: C.sub });
        SRC.forEach((s, i) => { if (ui.button('a' + i, 200 + i * 240, 130, 228, 36, s, { active: S.a === i, size: 13 })) S.a = i; });
        text('Nakes', 70, 204, { size: 14, weight: 700, color: C.sub });
        HCW.forEach((s, i) => { if (ui.button('b' + i, 200 + i * 255, 182, 245, 36, s, { active: S.b === i, size: 12 })) S.b = i; });
        const r = PEP[S.a][S.b];
        const none = r === 'Tidak perlu terapi';
        panel(70, 232, 1150, 120, { fill: none ? '#052E1A' : '#2A1A24', stroke: none ? C.ok : C.maroon2 });
        text('Tindakan', 94, 262, { size: 14, weight: 700, color: none ? C.ok : C.rose });
        wrap(r, 94, 276, 1100, { size: 20, lh: 27, weight: 600 });
        panel(70, 364, 1150, 172, { fill: C.panel2 });
        text('Pemeriksaan setelah paparan', 94, 390, { size: 14, weight: 700, color: C.sub });
        const L = [['HBsAg', 'adanya infeksi HBV'], ['Anti-HBs', 'kekebalan terhadap HBV'], ['Anti-HBc', 'riwayat/adanya infeksi HBV'], ['Anti-HCV', 'antibodi terhadap HCV'], ['HCV-RNA (PCR)', 'keberadaan virus HCV'], ['ALT/AST', 'kerusakan sel hati']];
        L.forEach((l, i) => { const X = 94 + (i % 3) * 375, Y = 412 + Math.floor(i / 3) * 56; text(l[0], X, Y + 16, { size: 16, weight: 700, color: C.rose }); text(l[1], X, Y + 38, { size: 14 }); });
      }
    },
    {
      title: 'Kegawatdaruratan dan rujukan', dur: 20,
      caps: [
        'Komplikasi medis penyakit hati: hepatitis fulminan, perdarahan saluran cerna, ruptur varises esofagus, ensefalopati hepatik, koma hepatik (kesadaran turun sampai kematian), dan koagulopati (risiko perdarahan naik).',
        'Pasien hati berat yang butuh perawatan mendesak sebaiknya dirawat di special care clinic atau rumah sakit; hepatitis aktif perlu isolasi. Setelah konsul dokter, perawatan dibatasi: kontrol nyeri, atasi infeksi akut, kontrol perdarahan sampai kondisi membaik.',
        'Rujuk darurat ke IGD (dengan ambulans bila perlu): hematemesis (muntah darah), melena (feses hitam) + hipotensi/pucat/takikardia, perdarahan mulut sulit berhenti, sinkop karena dehidrasi berat, muntah + aspirasi/sesak/kesadaran turun, nyeri perut hebat + demam tinggi.',
        'Rujuk terencana ke Sp.PD atau Sp.PD-KGEH (konsultan gastroenterologi-hepatologi): penyakit hepar/GI belum terkontrol, perlu lab (INR/PT, trombosit, elektrolit), perlu penilaian kelayakan tindakan invasif, atau penyesuaian obat sebelum perawatan gigi.'
      ],
      ask: 'Sebutkan dua kondisi yang membuat pasien harus dirujuk darurat.',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        if (k === 0) {
          const R = [['Hepatitis fulminan', 'hepatitis akut berat yang berkembang sangat cepat'], ['Perdarahan saluran cerna', ''], ['Ruptur varises esofagus', 'pembuluh vena di esofagus pecah'], ['Ensefalopati hepatik', 'fungsi otak terganggu'], ['Koma hepatik', 'kesadaran turun hingga kematian'], ['Koagulopati', 'risiko perdarahan meningkat']];
          R.forEach((r, i) => alpha(seg(p, 0.02 + i * 0.025, 0.08 + i * 0.025), () => { const X = 70 + (i % 3) * 388, Y = 150 + Math.floor(i / 3) * 180; panel(X, Y, 368, 160, { fill: '#3B0D0D', stroke: C.bad }); text(r[0], X + 22, Y + 44, { size: 19, weight: 700, color: C.rose }); if (r[1]) wrap(r[1], X + 22, Y + 64, 324, { size: 15, lh: 20, color: '#E2E8F0' }); }));
        }
        if (k === 1) {
          panel(70, 150, 520, 360, { fill: C.panel });
          text('Penyakit hati berat + butuh perawatan mendesak', 92, 186, { size: 16, weight: 700, color: C.rose });
          wrap('Rawat di special care clinic atau rumah sakit. Hepatitis aktif: perlu isolasi. Konsul dokter yang merawat dulu.', 92, 204, 476, { size: 16, lh: 22 });
          text('Perawatan dibatasi pada:', 640, 186, { size: 16, weight: 700, color: C.sub });
          ['Pengendalian nyeri', 'Penanganan infeksi akut', 'Pengendalian perdarahan sampai kondisi membaik'].forEach((s, i) => alpha(seg(p, 0.3 + i * 0.04, 0.38 + i * 0.04), () => { panel(640, 206 + i * 100, 580, 84, { fill: '#2A1A24', stroke: C.maroon2 }); circle(676, 248 + i * 100, 18, C.maroon2); text(String(i + 1), 676, 254 + i * 100, { size: 16, weight: 800, align: 'center' }); text(s, 708, 254 + i * 100, { size: 18 }); }));
        }
        if (k === 2) {
          const R = ['Hematemesis (muntah darah)', 'Melena (feses hitam) + hipotensi / pucat / takikardia', 'Perdarahan oral sulit berhenti (gangguan koagulasi)', 'Sinkop karena dehidrasi berat', 'Muntah + aspirasi / sesak / kesadaran turun', 'Nyeri abdomen hebat + demam tinggi'];
          text('DARURAT → IGD rumah sakit (EMS/ambulans bila perlu)', 640, 160, { size: 18, weight: 800, color: C.bad, align: 'center' });
          R.forEach((r, i) => alpha(seg(p, 0.5 + i * 0.02, 0.56 + i * 0.02), () => { const X = 70 + (i % 2) * 585, Y = 180 + Math.floor(i / 2) * 112; panel(X, Y, 565, 96, { fill: '#3B0D0D', stroke: C.bad }); wrap(r, X + 22, Y + 30, 520, { size: 17, lh: 22, weight: 600 }); }));
        }
        if (k === 3) {
          text('TERENCANA (non-darurat)', 70, 160, { size: 18, weight: 800, color: C.warn });
          bullets(['Penyakit GI atau hepar belum terkontrol', 'Perlu evaluasi lab: INR/PT, trombosit, elektrolit', 'Perlu penilaian kelayakan tindakan dental invasif', 'Perlu penyesuaian obat sebelum perawatan gigi'], 70, 184, 560, { size: 17, lh: 23, gap: 16, dot: C.warn });
          card(680, 150, 540, 170, 'Sp.PD', 'Spesialis Penyakit Dalam: evaluasi awal dan penanganan penyakit sistemik, termasuk gangguan hepar dan gastrointestinal.', { on: true, col: C.warn, bs: 15 });
          card(680, 340, 540, 170, 'Sp.PD-KGEH', 'Konsultan Gastroenterologi-Hepatologi: evaluasi dan penanganan lebih lanjut penyakit hepar dan saluran cerna.', { on: true, col: C.warn, bs: 15 });
        }
      }
    }
  ],
  quiz: [
    { q: 'Pasien dengan hepatitis aktif datang ke klinik gigi. Yang benar adalah…', o: ['Boleh semua perawatan elektif', 'Hanya perawatan darurat, di ruang terisolasi dengan aerosol minimal', 'Langsung cabut gigi tanpa cek lab', 'Tidak perlu standard precautions', 'Beri obat yang dimetabolisme hati'], a: 1, ex: ['Elektif justru ditunda pada semua bentuk hepatitis aktif.', 'Hepatitis aktif: hanya darurat, ruang terisolasi, standard precautions ketat, aerosol minimal.', 'Bila perlu bedah, PT dan BT harus dicek dulu; abnormal → konsul dokter.', 'Standard precautions wajib, bahkan harus ketat pada hepatitis aktif.', 'Obat yang dimetabolisme hati harus dihindari pada hepatitis aktif.'] },
    { q: 'PT dipakai untuk menilai risiko perdarahan pasien hati karena…', o: ['Sensitif terhadap faktor VII', 'Mengukur bilirubin', 'Menilai kekebalan HBV', 'Mendeteksi H. pylori', 'Mengukur gula darah'], a: 0, ex: ['PT sensitif terhadap faktor VII, faktor pembekuan yang dibuat hati.', 'Bilirubin dinilai lewat tes fungsi hati, bukan PT.', 'Kekebalan HBV dinilai dengan anti-HBs, bukan PT.', 'H. pylori dideteksi dengan UBT, serologi, atau antigen feses.', 'Gula darah tidak ada hubungannya dengan PT.'] },
    { q: 'Pada penyakit hati stadium lanjut, efek obat cenderung…', o: ['Turun karena enzim terinduksi', 'Naik karena metabolisme menurun', 'Tidak berubah', 'Hilang total', 'Hanya berubah pada antibiotik'], a: 1, ex: ['Enzim terinduksi terjadi di stadium awal, bukan lanjut.', 'Stadium lanjut: metabolisme turun → efek obat naik (asetaminofen dosis normal bisa fatal).', 'Materi justru menyebut metabolisme obat jadi tak terprediksi.', 'Efek obat tidak hilang; malah bisa menumpuk.', 'Perubahan berlaku untuk banyak obat: anestesi, sedatif, analgesik.'] },
    { q: 'Analgesik yang dihindari pada pasien sirosis adalah…', o: ['NSAID', 'Anestesi lokal dosis lazim', 'Chlorhexidine', 'Vitamin K', 'Agen hemostatik lokal'], a: 0, ex: ['NSAID dihindari pada sirosis; aspirin dan ibuprofen termasuk yang dibatasi.', 'Anestesi lokal tetap dipakai; stadium awal malah bisa butuh dosis lebih besar.', 'Chlorhexidine adalah obat kumur, bukan analgesik.', 'Vitamin K justru disiapkan untuk mengatasi gangguan koagulasi.', 'Agen hemostatik lokal untuk mengontrol perdarahan, bukan analgesik.'] },
    { q: 'Setelah dipakai, jarum anestesi sebaiknya…', o: ['Ditutup kembali (recapping)', 'Langsung dibuang ke sharps container tanpa recapping', 'Dicuci dan dipakai lagi', 'Dibuang ke tempat sampah biasa', 'Disimpan di meja'], a: 1, ex: ['Recapping jarum anestesi justru dilarang karena risiko tertusuk.', 'Jangan recapping; segera buang jarum dan instrumen tajam bekas ke sharps container.', 'Jarum bekas tidak dipakai ulang; alat tajam bekas dibuang.', 'Sampah biasa tidak aman; jarum harus ke sharps container.', 'Membiarkan jarum di meja menaikkan risiko cedera perkutan.'] },
    { q: 'Nakes belum divaksin tertusuk jarum dari pasien HBsAg positif. Tindakannya…', o: ['Tidak perlu terapi', '1 dosis HBIG secepatnya (sebaiknya ≤ 24 jam) + mulai vaksin hepatitis B', 'Hanya tes ulang 6 bulan lagi', 'Ribavirin', 'Antibiotik profilaksis'], a: 1, ex: ['"Tidak perlu terapi" hanya untuk nakes responder atau sumber HBsAg negatif.', 'Belum divaksin + sumber HBsAg positif: HBIG 0,06 mL/kg IM secepatnya + mulai vaksin hepatitis B.', 'Menunggu tanpa HBIG dan vaksin tidak sesuai tabel profilaksis.', 'Ribavirin terapi hepatitis C kronis, bukan profilaksis HBV.', 'Antibiotik tidak bekerja pada virus hepatitis B.'] },
    { q: 'Pasien yang sudah pulih dari hepatitis virus memerlukan…', o: ['Modifikasi rencana perawatan besar', 'Hanya perawatan darurat', 'Tidak perlu modifikasi rencana perawatan maupun pertimbangan obat khusus', 'Ruang isolasi', 'Selalu HBIG'], a: 2, ex: ['Materi menyebut modifikasi rencana perawatan tidak diperlukan pada pasien pulih.', '"Hanya darurat" berlaku untuk hepatitis aktif, bukan yang sudah pulih.', 'Pulih dari hepatitis virus: tidak perlu modifikasi rencana maupun obat khusus.', 'Ruang isolasi untuk hepatitis aktif atau yang bergejala.', 'HBIG untuk nakes yang terpapar, bukan untuk pasien yang sudah pulih.'] },
    { q: 'HBIG berisi…', o: ['Antibodi anti-HBs', 'Antibodi HAV dan HBV', 'Virus HBV yang dilemahkan', 'Interferon', 'Ribavirin'], a: 0, ex: ['HBIG berisi antibodi anti-HBs untuk perlindungan pascapaparan.', 'Antibodi HAV dan HBV adalah isi ISG, bukan HBIG.', 'HBIG imunisasi pasif berisi antibodi, bukan vaksin virus.', 'Interferon adalah obat hepatitis, bukan isi HBIG.', 'Ribavirin obat hepatitis C, bukan isi HBIG.'] }
  ]
});
