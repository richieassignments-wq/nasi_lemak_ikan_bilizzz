const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, mouth, rbc, M, hit } = G;

const SKIN = '#B07A6A';
// tubuh tampak depan; origin di panggul
function body(x, y, s, o) {
  o = o || {}; const t = performance.now() / 1000;
  const ed = o.edema || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  // kaki
  const lw = 40 + ed * 14;
  rr(-10 - lw, 15, lw, 175, 18); ctx.fillStyle = SKIN; ctx.fill();
  rr(10, 15, lw, 175, 18); ctx.fill();
  // lengan
  rr(-90, -145, 26, 150, 13); ctx.fill(); rr(64, -145, 26, 150, 13); ctx.fill();
  // badan
  rr(-62, -152, 124, 172, 34); ctx.fillStyle = o.shirt || '#475569'; ctx.fill();
  // ginjal (tembus pandang)
  if (o.kidney) { alpha(o.kidney, () => { ellipse(-32, -40, 14, 24, 0.2, rgba('#F87171', 0.6), '#F87171', 2); ellipse(32, -40, 14, 24, -0.2, rgba('#F87171', 0.6), '#F87171', 2); }); }
  // leher + kepala
  rr(-11, -176, 22, 30, 6); ctx.fillStyle = SKIN; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, -205, 30 + ed * 8, 34 + ed * 5, 0, 0, Math.PI * 2); ctx.fillStyle = SKIN; ctx.fill();
  if (ed > 0.05) { ctx.strokeStyle = rgba('#FDA4AF', ed * (0.5 + 0.4 * Math.sin(t * 3))); ctx.lineWidth = 3; ctx.stroke(); rr(-14 - lw - 6, 100, lw + 10, 95, 20); ctx.stroke(); rr(4, 100, lw + 10, 95, 20); ctx.stroke(); }
  circle(-10, -210, 3, '#1E293B'); circle(10, -210, 3, '#1E293B');
  ctx.restore();
}
function cup(x, y, col, foam) {
  rr(x - 30, y - 70, 60, 74, 8); ctx.fillStyle = rgba('#E2E8F0', 0.15); ctx.fill(); ctx.strokeStyle = C.sub; ctx.lineWidth = 2; ctx.stroke();
  rr(x - 27, y - 40, 54, 41, 6); ctx.fillStyle = col; ctx.fill();
  if (foam) { const t = performance.now() / 500; for (let i = 0; i < 6; i++) circle(x - 20 + i * 8, y - 42 + Math.sin(t + i) * 1.5, 5, rgba('#F8FAFC', 0.85)); }
}
function bolt(x, y, col) { ctx.beginPath(); ctx.moveTo(x, y - 18); ctx.lineTo(x - 8, y); ctx.lineTo(x + 2, y); ctx.lineTo(x - 6, y + 18); ctx.lineTo(x + 10, y - 4); ctx.lineTo(x, y - 4); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }

// titik pemeriksaan fisik (koordinat lokal tubuh)
const EXAM = [
  ['Tanda vital', [77, -95], 'Catat tekanan darah, nadi, dan tanda vital lain di awal pemeriksaan.'],
  ['Edema', [-35, 150], 'Cari bengkak (edema) di wajah dan tungkai, cocokkan dengan keluhan pasien.'],
  ['Distensi vena jugularis', [0, -162], 'Vena jugularis (vena besar di leher) tampak menonjol dan penuh.'],
  ['Ronki', [-28, -112], 'Dengarkan paru: ronki = suara napas tambahan (berderak).'],
  ['Nyeri ketuk CVA', [32, -40], 'CVA (costovertebral angle) = sudut antara tulang rusuk bawah dan tulang belakang, tepat di atas ginjal. Ketuk dari pinggang belakang; nyeri = curiga ginjal.'],
  ['Kandung kemih penuh', [0, 0], 'Raba perut bawah: kandung kemih penuh berarti urin tertahan.'],
  ['Purpura, ruam malar', [-18, -198], 'Purpura = bercak ungu perdarahan di kulit. Ruam malar = ruam kemerahan di kedua pipi.'],
  ['Neuropati', [30, 182], 'Neuropati = gangguan saraf tepi; termasuk temuan yang dicari saat pemeriksaan fisik pasien ginjal.']
];

// data lab gagal ginjal progresif
const LAB = [
  ['GFR', '90–120 mL/mnt/1,73 m²', '< 15 mL/mnt', -1],
  ['Klirens kreatinin', 'wanita 85–125; pria 97–140 mL/mnt', '10–60 sedang; < 15 berat', -1],
  ['Kreatinin serum', '0,6–1,20 mg/dL', '> 5 mg/dL', 1],
  ['BUN (urea darah)', '8–18 mg/dL', '> 50 mg/dL', 1],
  ['Kalsium serum', '8,5–10,5 mg/dL', 'turun', -1],
  ['Fosfat serum', '2,5–4,5 mg/dL', 'naik', 1],
  ['Kalium serum', '3,8–5,0 mEq/L', 'naik', 1]
];

const MODS = [
  ['Hindari atau ubah dosis obat yang diekskresi (dibuang) lewat ginjal', 'hd', 'Khusus HD: obat yang dibuang lewat ginjal perlu dihindari atau diubah dosisnya.'],
  ['Hindari obat nefrotoksik (merusak ginjal)', 'both', 'Berlaku untuk keduanya: HD (plus jangan NSAID) dan ginjal cangkok.'],
  ['Jangan gunakan shunt (akses dialisis) untuk obat atau darah', 'hd', 'Shunt adalah jalur dialisis pasien HD; jangan dipakai injeksi atau ambil darah.'],
  ['Tunda sampai dokter bedah transplantasi mengizinkan', 'tx', 'Khusus pasien transplantasi: tunggu izin dokter bedah transplantasi.'],
  ['Tunda tindakan sampai sehari pasca dialisis', 'hd', 'Khusus HD: sehari setelah dialisis kondisi paling baik untuk tindakan.'],
  ['Pertimbangkan suplemen kortikosteroid', 'tx', 'Khusus pasien transplantasi: pertimbangkan suplemen kortikosteroid.'],
  ['Pantau tekanan darah dan nadi; skrining hepatitis B', 'hd', 'Khusus HD di materi: pantau TD dan nadi, skrining hepatitis B.'],
  ['Waspadai hiperplasia gingiva (gusi membesar) akibat siklosporin', 'tx', 'Siklosporin adalah imunosupresan pasien transplantasi.'],
  ['Profilaksis antibiotik; tekankan kebersihan mulut', 'tx', 'Khusus transplantasi di materi: imunosupresan bikin rentan infeksi.']
];
const COLS = { hd: ['Hemodialisis', 50], both: ['Keduanya', 460], tx: ['Transplantasi', 870] };

defineModule({
  code: 'SK9-F', sk: 9, skName: 'Kelainan ginjal',
  title: 'Memeriksa dan merawat pasien ginjal: dari anamnesis sampai rujukan',
  scenes: [
    {
      title: 'Anamnesis: keluhan dan riwayat', dur: 15,
      caps: [
        'Keluhan utama pasien ginjal: edema (bengkak) di wajah atau tungkai; urin sedikit, berbusa, gelap atau merah; nyeri pinggang atau kolik (nyeri hebat hilang-timbul); mual, lemah, gatal.',
        'Mual, lemah, gatal adalah gejala uremia (sisa metabolisme menumpuk di darah karena tidak dibuang ginjal). Kalau gejala ini muncul, gangguan ginjal sudah lanjut.',
        'Gali riwayat: obat (NSAID, aminoglikosida, herbal, kontras), DM, hipertensi, autoimun, ISK (infeksi saluran kemih) berulang, batu ginjal, keluarga dengan gagal ginjal atau PKD (ginjal polikistik).'
      ],
      ask: 'Gejala apa yang menandakan gangguan ginjal sudah lanjut?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999)); const t = performance.now() / 1000;
        body(230, 350, 0.9, { edema: k === 0 ? seg(p, 0.02, 0.15) : 0.4 });
        if (k === 0) {
          cup(400, 500, '#7F1D1D', true); text('urin sedikit, berbusa, gelap/merah', 400, 528, { size: 13, align: 'center', color: C.sub });
          alpha(0.6 + 0.4 * Math.sin(t * 5), () => { bolt(290, 318, C.warn); bolt(170, 318, C.warn); });
          text('nyeri pinggang/kolik', 322, 322, { size: 13, color: C.warn });
        }
        if (k === 1) for (let i = 0; i < 5; i++) { const ph = (t * 0.5 + i / 5) % 1; alpha(1 - ph, () => text(['mual', 'lemah', 'gatal'][i % 3], 300 + i * 34, 240 - ph * 60, { size: 14, color: C.rose, weight: 700 })); }
        if (k === 0) {
          const L = [['Edema', 'wajah atau tungkai'], ['Urin', 'sedikit, berbusa, gelap/merah'], ['Nyeri', 'pinggang atau kolik'], ['Uremia', 'mual, lemah, gatal']];
          L.forEach((l, i) => alpha(seg(p, 0.03 + i * 0.06, 0.1 + i * 0.06), () => { panel(520, 140 + i * 92, 700, 78, { fill: C.panel }); text(l[0], 548, 186 + i * 92, { size: 22, weight: 800, color: C.rose }); text(l[1], 700, 186 + i * 92, { size: 19 }); }));
        } else if (k === 1) {
          panel(520, 150, 700, 340, { fill: '#2A1218', stroke: C.bad });
          text('Gejala uremia', 548, 196, { size: 24, weight: 800, color: C.bad });
          ['Mual', 'Lemah', 'Gatal'].forEach((s, i) => { const X = 560 + i * 220; circle(X + 60, 280, 50, rgba(C.bad, 0.18), C.bad, 2); text(s, X + 60, 288, { size: 20, weight: 700, align: 'center' }); });
          arrow(870, 345, 870, 385, { color: C.bad, lw: 3 });
          text('gangguan ginjal sudah LANJUT', 870, 430, { size: 24, weight: 800, align: 'center', color: C.rose });
        } else {
          const R = [['Obat', 'NSAID, aminoglikosida, herbal, kontras'], ['Penyakit sistemik', 'DM, hipertensi, autoimun'], ['Saluran kemih', 'ISK berulang, batu ginjal'], ['Keluarga', 'Gagal ginjal, PKD (ginjal polikistik)']];
          R.forEach((r, i) => { const X = 520 + (i % 2) * 355, Y = 150 + Math.floor(i / 2) * 175; alpha(seg((p - 2 / 3) * 3, i * 0.15, i * 0.15 + 0.2), () => { panel(X, Y, 340, 160, { fill: C.panel, stroke: C.maroon2 }); text(r[0], X + 22, Y + 42, { size: 20, weight: 700, color: C.rose }); wrap(r[1], X + 22, Y + 64, 300, { size: 17, lh: 24 }); }); });
        }
      }
    },
    {
      title: 'Coba sendiri: periksa fisik pasien ginjal', dur: 4, interactive: true,
      caps: 'Klik titik yang berdenyut di tubuh pasien (atau tombol di kanan) untuk melihat apa yang diperiksa. Coba periksa semua delapan.',
      ask: 'Apa itu nyeri ketuk CVA dan di mana diketuk?',
      init(S) { S.h = -1; S.seen = {}; },
      draw(G, p, t, S) {
        const bx = 260, by = 345, s = 0.9;
        body(bx, by, s, { edema: 0.3, kidney: S.h === 4 ? 1 : 0.35 });
        if (S.h === 6) { ellipse(bx - 18 * s, by - 198 * s, 9, 6, 0, rgba('#F87171', 0.7)); ellipse(bx + 18 * s, by - 198 * s, 9, 6, 0, rgba('#F87171', 0.7)); circle(bx - 70 * s, by - 60 * s, 5, '#7C3AED'); circle(bx - 74 * s, by - 40 * s, 4, '#7C3AED'); }
        if (S.h === 4) { const tt = performance.now() / 200; text('✋', bx + 90 + Math.sin(tt) * 6, by - 30, { size: 30, align: 'center' }); }
        EXAM.forEach((e, i) => {
          const X = bx + e[1][0] * s, Y = by + e[1][1] * s;
          const on = S.h === i, seen = S.seen[i];
          const pulse = 9 + Math.sin(performance.now() / 250 + i) * 2;
          circle(X, Y, on ? 14 : pulse, rgba(on ? C.rose : seen ? C.ok : C.maroon2, on ? 0.6 : 0.45), on ? C.rose : seen ? C.ok : C.rose, 2);
          if (ui.button('hs' + i, X - 16, Y - 16, 32, 32, '', { alpha: 0 })) { S.h = i; S.seen[i] = 1; }
          if (ui.button('b' + i, 520 + (i % 2) * 355, 130 + Math.floor(i / 2) * 50, 340, 42, e[0], { active: on, size: 15, stroke: seen && !on ? C.ok : null })) { S.h = i; S.seen[i] = 1; }
        });
        const n = Object.keys(S.seen).length;
        panel(520, 340, 695, 190, { fill: S.h >= 0 ? '#2A1A24' : C.panel, stroke: S.h >= 0 ? C.maroon2 : C.border });
        if (S.h >= 0) { text(EXAM[S.h][0], 546, 378, { size: 22, weight: 800, color: C.rose }); wrap(EXAM[S.h][2], 546, 396, 650, { size: 17, lh: 25 }); }
        else text('Klik salah satu titik pemeriksaan', 867, 440, { size: 17, align: 'center', color: C.dim });
        text(n + '/8 diperiksa', 1205, 518, { size: 14, align: 'right', color: n === 8 ? C.ok : C.sub, weight: 700 });
      }
    },
    {
      title: 'Urinalisis: membaca isi urin', dur: 15,
      caps: [
        'Urinalisis dasar: cek protein dan darah di urin, plus gravitas spesifik (berat jenis urin, menggambarkan seberapa pekat urin).',
        'Di mikroskop, silinder eritrosit (sel darah merah yang tercetak berbentuk silinder) menunjukkan sumber masalah di glomerulus. Hematuria (darah di urin) pada usia > 40 tahun perlu dievaluasi.',
        'Pada CKD terjadi isostenuria: osmolalitas urin ≈ plasma, artinya urin tidak bisa dipekatkan lagi. Bila perlu lanjut: kultur, sitologi (periksa sel), USG/CT.'
      ],
      ask: 'Temuan urin apa yang menunjuk sumber glomerulus, dan apa arti isostenuria?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999)); const t = performance.now() / 1000; const q = (p * 3) % 1;
        if (k === 0) {
          cup(200, 470, '#B45309', true);
          rr(350, 150, 56, 360, 8); ctx.fillStyle = '#E2E8F0'; ctx.fill();
          const pads = [['Protein', '#FEF3C7', '#4ADE80'], ['Darah', '#FEF3C7', '#B91C1C'], ['Gravitas spesifik (berat jenis)', '#1E3A8A', '#65A30D']];
          pads.forEach((pd, i) => { const a = seg(q, 0.2 + i * 0.2, 0.35 + i * 0.2); rr(358, 180 + i * 100, 40, 50, 4); ctx.fillStyle = mix(pd[1], pd[2], a); ctx.fill(); line(406, 205 + i * 100, 470, 205 + i * 100, C.dim, 1.5); text(pd[0], 480, 211 + i * 100, { size: 19, weight: 700, color: a > 0.5 ? C.rose : C.text }); });
          arrow(240, 430, 340, 350, { color: C.dim, p: seg(q, 0, 0.2) });
          alpha(seg(q, 0.75, 0.9), () => { panel(820, 170, 400, 260, { fill: '#2A1A24', stroke: C.maroon2 }); wrap('Dipstick dicelup ke urin. Kotak warna berubah sesuai isi urin: ada protein? ada darah? seberapa pekat?', 844, 196, 356, { size: 17, lh: 25 }); });
        } else if (k === 1) {
          circle(360, 330, 170, '#FDF2F8', '#94A3B8', 6);
          ctx.save(); ctx.beginPath(); ctx.arc(360, 330, 166, 0, Math.PI * 2); ctx.clip();
          for (let i = 0; i < 12; i++) { const x = 230 + ((i * 53 + t * 18) % 260), y = 210 + (i * 71) % 240; rbc(x, y, 12); }
          const cx = 360, cy = 330 + Math.sin(t) * 6; rr(cx - 110, cy - 26, 220, 52, 26); ctx.fillStyle = rgba('#FDE68A', 0.55); ctx.fill(); ctx.strokeStyle = '#B45309'; ctx.lineWidth = 2; ctx.stroke();
          for (let i = 0; i < 7; i++) rbc(cx - 84 + i * 28, cy + (i % 2 ? 6 : -6), 11);
          ctx.restore();
          text('silinder eritrosit', 360, 530, { size: 15, align: 'center', color: '#FDE68A', weight: 700 });
          alpha(seg(q, 0.1, 0.3), () => { panel(620, 150, 600, 150, { fill: '#2A1A24', stroke: C.maroon2 }); text('Silinder eritrosit', 644, 190, { size: 21, weight: 800, color: C.rose }); arrow(644, 230, 760, 230, { color: C.rose, lw: 3 }); text('sumber: GLOMERULUS', 774, 238, { size: 22, weight: 800 }); });
          alpha(seg(q, 0.5, 0.7), () => { panel(620, 320, 600, 150, { fill: C.panel, stroke: C.warn }); text('Hematuria (darah di urin)', 644, 360, { size: 20, weight: 700, color: C.warn }); text('usia > 40 tahun → perlu evaluasi', 644, 406, { size: 20 }); });
        } else {
          const base = 470, plasma = 330;
          line(90, plasma, 640, plasma, C.warn, 2, [8, 6]); text('osmolalitas plasma', 640, plasma - 10, { size: 13, color: C.warn, align: 'right' });
          const hN = base - lerp(plasma, 190, 0.5 + 0.5 * Math.sin(t * 1.5));
          rr(170, base - hN, 110, hN, 8); ctx.fillStyle = rgba('#FBBF24', 0.8); ctx.fill();
          rr(430, plasma, 110, base - plasma, 8); ctx.fillStyle = rgba('#F87171', 0.8); ctx.fill();
          line(90, base, 640, base, C.border, 2);
          text('Ginjal sehat', 225, base + 28, { size: 16, align: 'center', weight: 700 }); text('bisa memekatkan urin', 225, base + 50, { size: 13, align: 'center', color: C.sub });
          text('CKD', 485, base + 28, { size: 16, align: 'center', weight: 700, color: C.bad }); text('urin ≈ plasma (isostenuria)', 485, base + 50, { size: 13, align: 'center', color: C.sub });
          alpha(seg(q, 0.45, 0.65), () => { panel(720, 150, 500, 330, { fill: C.panel }); text('Pemeriksaan lanjutan', 744, 190, { size: 20, weight: 700, color: C.rose }); [['Kultur', 'cari kuman penyebab infeksi'], ['Sitologi', 'periksa sel di urin'], ['USG / CT', 'lihat ginjal dan saluran kemih']].forEach((r, i) => { panel(744, 214 + i * 86, 452, 72, { fill: '#2A1A24', stroke: C.maroon2, r: 10 }); text(r[0], 766, 246 + i * 86, { size: 19, weight: 800 }); text(r[1], 766, 272 + i * 86, { size: 14, color: C.sub }); }); });
        }
      }
    },
    {
      title: 'Coba sendiri: tebak arah hasil lab', dur: 4, interactive: true,
      caps: 'Pasien gagal ginjal bergejala. Untuk tiap pemeriksaan, tebak hasilnya naik (↑) atau turun (↓) dibanding normal, lalu lihat nilai sebenarnya.',
      ask: 'Pada gagal ginjal bergejala, kreatinin serum dan BUN naik sampai berapa?',
      init(S) { S.g = {}; },
      draw(G, p, t, S) {
        text('Pemeriksaan', 50, 136, { size: 13, color: C.sub, weight: 700 }); text('Normal', 300, 136, { size: 13, color: C.sub, weight: 700 }); text('Tebakan', 600, 136, { size: 13, color: C.sub, weight: 700 }); text('Gagal ginjal bergejala', 780, 136, { size: 13, color: C.sub, weight: 700 });
        let score = 0, done = 0;
        LAB.forEach((r, i) => {
          const y = 148 + i * 52, g = S.g[i];
          panel(40, y, 1190, 46, { fill: i % 2 ? C.panel2 : C.panel, r: 8 });
          text(r[0], 58, y + 29, { size: 16, weight: 700 }); text(r[1], 300, y + 29, { size: 15, color: C.sub });
          if (ui.button('u' + i, 600, y + 5, 70, 36, '↑ naik', { size: 13, active: g === 1, disabled: g != null && g !== 1 })) S.g[i] = 1;
          if (ui.button('d' + i, 680, y + 5, 80, 36, '↓ turun', { size: 13, active: g === -1, disabled: g != null && g !== -1 })) S.g[i] = -1;
          if (g != null) {
            done++; const ok = g === r[3]; if (ok) score++;
            text((r[3] > 0 ? '↑ ' : '↓ ') + r[2], 780, y + 29, { size: 16, weight: 700, color: r[3] > 0 ? '#FB923C' : '#60A5FA' });
            text(ok ? '✓ benar' : '✕ meleset', 1215, y + 29, { size: 15, weight: 700, align: 'right', color: ok ? C.ok : C.bad });
          }
        });
        if (done === LAB.length) {
          text('Skor ' + score + '/7. Sisa metabolisme (kreatinin, BUN), fosfat, kalium menumpuk; GFR, klirens, kalsium turun.', 50, 530, { size: 15, color: C.rose, weight: 600 });
          if (ui.button('rst', 1110, 506, 120, 34, 'Ulangi', { size: 13 })) S.g = {};
        } else text('Terjawab ' + done + '/7', 50, 530, { size: 14, color: C.sub });
      }
    },
    {
      title: 'Efek samping terapi ginjal di tubuh dan mulut', dur: 16,
      caps: [
        'Dialisis: sindrom disequilibrium (sakit kepala, mual, gelisah; berat: kejang, koma). Amiloidosis β2-mikroglobulin (protein menumpuk di jaringan): nodul nyeri di lidah, makroglosia (lidah membesar).',
        'Transplantasi (imunosupresan): oral hairy leukoplakia (putih berbulu di lateral lidah; EBV, siklosporin), ulkus mukosa (sirolimus, mikofenolat), sarkoma Kaposi (HHV-8), pembesaran gingiva (siklosporin).',
        'Obat: kandidiasis oportunistik (infeksi jamur Candida yang muncul saat pertahanan tubuh lemah). Pemicunya antibiotik spektrum luas, steroid, dan azatioprin.'
      ],
      ask: 'Imunosupresan apa yang memicu pembesaran gingiva, dan apa saja pemicu kandidiasis?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999)); const q = (p * 3) % 1; const t = performance.now() / 1000;
        const P = mouth(320, 340, 0.95);
        const lab = (s, at, lx, ly, col) => { line(at[0], at[1], lx, ly, col, 1.5); circle(at[0], at[1], 4, col); text(s, lx + (lx < at[0] ? -6 : 6), ly + 5, { size: 14, weight: 700, color: col, align: lx < at[0] ? 'right' : 'left' }); };
        if (k === 0) {
          const g = seg(q, 0.35, 0.6);
          alpha(g, () => { ctx.beginPath(); ctx.ellipse(P.tongue[0] - 28, P.tongue[1], 118, 56, 0, 0, Math.PI * 2); ctx.fillStyle = '#C9636E'; ctx.fill(); for (let i = 0; i < 4; i++) circle(P.tongue[0] - 80 + i * 36, P.tongue[1] - 10 + (i % 2) * 18, 9, '#E9A3AE', '#9F1239', 2); });
          alpha(g, () => lab('nodul nyeri, makroglosia', [P.tongue[0] + 40, P.tongue[1]], 560, 470, '#FDE68A'));
          alpha(seg(q, 0.05, 0.25), () => { for (let i = 0; i < 3; i++) { const ph = (t * 0.6 + i / 3) % 1; alpha(1 - ph, () => circle(320, 180, 20 + ph * 40, null, C.warn, 2)); } text('disequilibrium', 320, 166, { size: 15, weight: 700, align: 'center', color: C.warn }); });
        } else if (k === 1) {
          const a = i => seg(q, 0.08 + i * 0.15, 0.2 + i * 0.15);
          alpha(a(0), () => { for (let i = 0; i < 6; i++) line(P.tongueR[0] - 10 + i * 4, P.tongueR[1] - 14, P.tongueR[0] - 6 + i * 4, P.tongueR[1] + 14, '#F8FAFC', 3); lab('hairy leukoplakia', P.tongueR, 560, 400, '#F8FAFC'); });
          alpha(a(1), () => { ellipse(P.buccal[0] + 8, P.buccal[1], 10, 14, 0, '#FCD34D', '#DC2626', 2); lab('ulkus mukosa', P.buccal, 170, 250, '#FCD34D'); });
          alpha(a(2), () => { ellipse(P.palate[0] + 30, P.palate[1] + 4, 22, 12, 0.3, '#6B21A8'); lab('sarkoma Kaposi', [P.palate[0] + 30, P.palate[1]], 560, 200, '#C084FC'); });
          alpha(a(3), () => { for (let i = -4; i <= 4; i++) ellipse(P.gingL[0] - 60 + i * 23, P.gingL[1] - 18, 12, 9, 0, '#E8909A'); lab('pembesaran gingiva', [P.gingL[0] - 60, P.gingL[1] - 18], 190, 515, '#FDA4AF'); });
        } else {
          alpha(seg(q, 0.1, 0.35), () => { for (let i = 0; i < 9; i++) ellipse(P.palate[0] - 70 + i * 18, P.palate[1] + 2 + (i % 2) * 8, 9, 6, i, rgba('#F8FAFC', 0.9)); for (let i = 0; i < 6; i++) ellipse(P.tongue[0] - 90 + i * 26, P.tongue[1] + (i % 2) * 10, 10, 7, i, rgba('#F8FAFC', 0.9)); lab('kandidiasis', [P.palate[0] + 50, P.palate[1]], 560, 220, '#F8FAFC'); });
        }
        const T = [['Dialisis', ['Disequilibrium: sakit kepala, mual, gelisah; berat: kejang, koma', 'Amiloidosis β2-mikroglobulin: nodul nyeri lidah, makroglosia', 'Neuropati melambat, tapi saraf yang sudah rusak sulit pulih']], ['Transplantasi', ['Oral hairy leukoplakia (EBV, siklosporin)', 'Ulkus mukosa (sirolimus, mikofenolat)', 'Sarkoma Kaposi (HHV-8)', 'Pembesaran gingiva (siklosporin)']], ['Obat', ['Kandidiasis oportunistik', 'Pemicu: antibiotik spektrum luas, steroid, azatioprin']]];
        T.forEach((x, i) => pill(x[0], 780 + i * 150, 134, { size: 14, fill: i === k ? C.maroon : C.panel, stroke: i === k ? C.maroon2 : C.border }));
        panel(780, 180, 440, 340, { fill: '#2A1A24', stroke: C.maroon2 });
        text(T[k][0], 804, 218, { size: 22, weight: 800, color: C.rose });
        let y = 240; T[k][1].forEach(l => { circle(810, y + 11, 5, C.maroon2); y += wrap(l, 826, y, 370, { size: 17, lh: 24 }) + 16; });
      }
    },
    {
      title: 'Coba sendiri: standar precaution', dur: 4, interactive: true,
      caps: 'Klik APD untuk dipakaikan, seret tiap limbah ke wadah yang benar, lalu tekan "Tertusuk jarum!" untuk melihat langkah daruratnya.',
      ask: 'Ke mana limbah tajam dibuang, dan apa tiga langkah bila tertusuk jarum?',
      init(S) {
        S.apd = {}; S.stick = false; S.msg = ''; S.t0 = 0;
        S.items = [['Kasa berdarah', 'bio'], ['Jarum suntik bekas', 'sharp'], ['Blade skalpel bekas', 'sharp'], ['Kapas berdarah', 'bio']].map((d, i) => ({ id: i, label: d[0], bin: d[1], w: 200, h: 44, hx: 430 + (i % 2) * 215, hy: 140 + Math.floor(i / 2) * 54, x: 430 + (i % 2) * 215, y: 140 + Math.floor(i / 2) * 54 }));
      },
      draw(G, p, t, S) {
        // APD
        panel(40, 130, 370, 400, { fill: C.panel });
        text('APD', 60, 160, { size: 17, weight: 700, color: C.rose });
        const fx = 225, fy = 215;
        rr(fx - 60, fy + 40, 120, 150, 30); ctx.fillStyle = S.apd.gown ? '#60A5FA' : '#475569'; ctx.fill();
        circle(fx, fy, 38, SKIN);
        circle(fx - 72, fy + 150, 14, S.apd.glove ? '#A78BFA' : SKIN); circle(fx + 72, fy + 150, 14, S.apd.glove ? '#A78BFA' : SKIN);
        rr(fx - 78, fy + 50, 18, 100, 9); ctx.fillStyle = S.apd.gown ? '#60A5FA' : '#475569'; ctx.fill(); rr(fx + 60, fy + 50, 18, 100, 9); ctx.fill();
        if (S.apd.goggle) { rr(fx - 34, fy - 14, 68, 18, 8); ctx.fillStyle = rgba('#7DD3FC', 0.7); ctx.fill(); ctx.strokeStyle = '#0EA5E9'; ctx.lineWidth = 2; ctx.stroke(); } else { circle(fx - 12, fy - 5, 3, '#1E293B'); circle(fx + 12, fy - 5, 3, '#1E293B'); }
        if (S.apd.mask) { rr(fx - 28, fy + 6, 56, 24, 8); ctx.fillStyle = '#E2E8F0'; ctx.fill(); }
        [['glove', 'Sarung tangan'], ['mask', 'Masker / N95'], ['goggle', 'Goggles'], ['gown', 'Gown']].forEach((a, i) => { if (ui.button('a' + a[0], 56 + (i % 2) * 172, 420 + Math.floor(i / 2) * 50, 164, 42, a[1], { size: 14, active: S.apd[a[0]] })) S.apd[a[0]] = !S.apd[a[0]]; });
        const nA = Object.values(S.apd).filter(Boolean).length;
        text(nA === 4 ? 'APD lengkap ✓' : 'APD ' + nA + '/4', 390, 160, { size: 14, align: 'right', weight: 700, color: nA === 4 ? C.ok : C.sub });
        // limbah
        const bins = { bio: [430, 330, 200, 160, 'Biohazard', '#F59E0B'], sharp: [645, 330, 200, 160, 'Sharp box', '#F87171'] };
        Object.values(bins).forEach(b => { panel(b[0], b[1], b[2], b[3], { fill: rgba(b[5], 0.12), stroke: b[5] }); text(b[4], b[0] + b[2] / 2, b[1] + 28, { size: 17, weight: 800, align: 'center', color: b[5] }); });
        const rel = ui.drag(S.items);
        if (rel) {
          const cx = rel.x + rel.w / 2, cy = rel.y + rel.h / 2; let hitBin = null;
          for (const k in bins) { const b = bins[k]; if (cx > b[0] && cx < b[0] + b[2] && cy > b[1] && cy < b[1] + b[3]) hitBin = k; }
          if (hitBin && hitBin === rel.bin) { rel.locked = true; const b = bins[hitBin]; const n = S.items.filter(it => it.locked && it.bin === hitBin).length - 1; rel.x = b[0] + 8; rel.y = b[1] + 44 + n * 52; rel.w = 184; S.msg = '✓ ' + rel.label + ' → ' + b[4]; }
          else { rel.x = rel.hx; rel.y = rel.hy; S.msg = hitBin ? '✕ ' + rel.label + (rel.bin === 'sharp' ? ' itu benda tajam → sharp box.' : ' itu limbah darah → biohazard.') : ''; }
        }
        S.items.forEach(it => { panel(it.x, it.y, it.w, it.h, { fill: it.locked ? '#123326' : it.dragging ? '#3B1A24' : C.panel, stroke: it.locked ? C.ok : C.maroon2, r: 10 }); text(it.label, it.x + it.w / 2, it.y + it.h / 2 + 5, { size: 14, weight: 700, align: 'center' }); });
        const nL = S.items.filter(it => it.locked).length;
        text(nL === 4 ? 'Limbah beres ✓' : S.msg || 'Seret limbah ke wadah', 637, 270, { size: 14, align: 'center', weight: 700, color: nL === 4 || S.msg[0] === '✓' ? C.ok : S.msg ? C.bad : C.sub });
        // needlestick
        if (ui.button('stick', 875, 130, 350, 46, S.stick ? 'Tutup langkah darurat' : 'Tertusuk jarum!', { size: 16, fill: S.stick ? null : '#3B1A24', stroke: C.bad })) { S.stick = !S.stick; S.t0 = performance.now(); }
        if (S.stick) {
          const e = (performance.now() - S.t0) / 1000;
          [['1. Bilas', 'bilas area yang tertusuk'], ['2. Lapor', 'laporkan kejadiannya'], ['3. PEP', 'profilaksis pascapajanan (obat pencegah setelah terpapar)']].forEach((s, i) => alpha(clamp(e * 2 - i * 0.8, 0, 1), () => { panel(875, 186 + i * 56, 350, 48, { fill: '#2A1218', stroke: C.bad, r: 10 }); text(s[0], 892, 216 + i * 56, { size: 16, weight: 800, color: C.rose }); wrap(s[1], 970, 198 + i * 56, 245, { size: 12, lh: 15, color: C.text }); }));
        } else {
          panel(875, 186, 350, 160, { fill: C.panel });
          wrap('Jangan recapping jarum (menutup kembali jarum bekas). Jarum dan benda tajam langsung ke sharp box.', 895, 204, 310, { size: 14, lh: 20, color: C.sub });
        }
        panel(875, 360, 350, 170, { fill: C.panel2 });
        text('Selalu', 895, 386, { size: 15, weight: 700, color: C.rose });
        ['Hand hygiene sebelum & sesudah pasien', 'Instrumen disterilkan', 'Rubber dam, HVE (penyedot volume tinggi), ventilasi', 'Disinfeksi permukaan tiap pasien'].reduce((y, l) => y + wrap('• ' + l, 895, y, 315, { size: 13, lh: 17 }) + 8, 400);
      }
    },
    {
      title: 'Coba sendiri: hemodialisis atau transplantasi?', dur: 4, interactive: true,
      caps: 'Baca tiap modifikasi perawatan, lalu tentukan: berlaku untuk pasien hemodialisis, pasien transplantasi ginjal, atau keduanya.',
      ask: 'Pada pasien hemodialisis, shunt tidak boleh dipakai untuk apa?',
      init(S) { S.i = 0; S.ans = []; S.last = null; },
      draw(G, p, t, S) {
        const N = MODS.length;
        if (S.i < N) {
          panel(240, 128, 800, 84, { fill: '#2A1A24', stroke: C.maroon2 });
          text((S.i + 1) + '/' + N, 1024, 150, { size: 13, align: 'right', color: C.sub });
          const ls = G.wrapLines(MODS[S.i][0], 740, 20, 700); ls.forEach((l, j) => text(l, 640, 176 - (ls.length - 1) * 13 + j * 26, { size: 20, weight: 700, align: 'center' }));
          [['hd', 'Hemodialisis'], ['both', 'Keduanya'], ['tx', 'Transplantasi']].forEach((b, j) => { if (ui.button('c' + b[0], 240 + j * 280, 222, 240, 44, b[1], { size: 15 })) { S.ans.push({ i: S.i, pick: b[0] }); S.last = { i: S.i, ok: b[0] === MODS[S.i][1] }; S.i++; } });
        } else {
          const sc = S.ans.filter(a => a.pick === MODS[a.i][1]).length;
          panel(240, 128, 800, 138, { fill: '#2A1A24', stroke: C.maroon2 });
          text('Skor ' + sc + '/' + N, 640, 175, { size: 26, weight: 800, align: 'center', color: sc === N ? C.ok : C.rose });
          if (ui.button('again', 560, 200, 160, 44, 'Ulangi', { size: 15 })) { S.i = 0; S.ans = []; S.last = null; }
        }
        if (S.last) { const m = MODS[S.last.i]; text((S.last.ok ? '✓ Benar. ' : '✕ Jawabannya: ' + COLS[m[1]][0] + '. ') + m[2], 640, 298, { size: 15, align: 'center', weight: 600, color: S.last.ok ? C.ok : C.bad }); }
        Object.keys(COLS).forEach(k => { const X = COLS[k][1]; panel(X, 316, 380, 222, { fill: C.panel }); text(COLS[k][0], X + 190, 342, { size: 17, weight: 800, align: 'center', color: C.rose }); let n = 0; S.ans.forEach(a => { if (MODS[a.i][1] !== k) return; const ok = a.pick === k; const Y = 356 + n * 44; panel(X + 10, Y, 360, 38, { fill: ok ? '#123326' : '#2A1218', stroke: ok ? C.ok : C.bad, r: 8 }); wrap(MODS[a.i][0], X + 22, Y + 4, 340, { size: 12, lh: 15 }); n++; }); });
      }
    },
    {
      title: 'Sistem rujukan dan tim multidisiplin', dur: 16,
      caps: [
        'Pasien ginjal ditangani tim multidisiplin: nefrolog, urolog, ahli bedah vaskular, ahli histopatologi, perawat nefrologi, apoteker, dan ahli diet. Dokter gigi merujuk dan berkonsultasi ke tim ini.',
        'Tujuan tim: mencegah progresi CKD (penyakit makin parah), mengelola komplikasi, dan menyiapkan transisi.',
        'Saat merujuk, sertakan riwayat medis, obat (termasuk NSAID dan herbal), riwayat keluarga, serta urin dipstick dan ACR/PCR (rasio albumin atau protein terhadap kreatinin di urin).',
        'Lengkapi dengan darah lengkap, urea, elektrolit, Ca, albumin, fosfat, data fungsi ginjal sebelumnya, dan hasil radiologi.'
      ],
      ask: 'Data urin apa yang disertakan saat merujuk pasien ginjal?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999)); const t = performance.now() / 1000;
        const cx = 370, cy = 330;
        const team = ['Nefrolog', 'Urolog', 'Ahli bedah vaskular', 'Ahli histopatologi', 'Perawat nefrologi', 'Apoteker', 'Ahli diet', 'Dokter gigi'];
        const pos = team.map((_, i) => { const a = -Math.PI / 2 + i / team.length * Math.PI * 2; return [cx + Math.cos(a) * 250, cy + Math.sin(a) * 158]; });
        pos.forEach((P, i) => alpha(seg(p, i * 0.025, i * 0.025 + 0.06), () => line(cx, cy, P[0], P[1], rgba(C.maroon2, 0.6), 2)));
        circle(cx, cy, 52, '#2A1A24', C.maroon2, 3); text('Pasien', cx, cy - 2, { size: 16, weight: 800, align: 'center' }); text('ginjal', cx, cy + 18, { size: 16, weight: 800, align: 'center' });
        pos.forEach((P, i) => alpha(seg(p, i * 0.025, i * 0.025 + 0.06), () => { const dg = i === 7; const w = 160; panel(P[0] - w / 2, P[1] - 18, w, 36, { fill: dg ? C.maroon : C.panel, stroke: dg ? C.rose : C.border, r: 18 }); text(team[i], P[0], P[1] + 5, { size: 13, weight: 700, align: 'center' }); }));
        if (k >= 2) { const ph = (t * 0.4) % 1; const a = pos[7], b = pos[0]; const x = lerp(a[0], b[0], ph), y = lerp(a[1], b[1], ph) + Math.sin(ph * Math.PI) * 50; rr(x - 16, y - 11, 32, 22, 3); ctx.fillStyle = '#FDE68A'; ctx.fill(); line(x - 16, y - 11, x, y + 1, '#92400E', 1.5); line(x + 16, y - 11, x, y + 1, '#92400E', 1.5); }
        if (k === 0) {
          panel(730, 150, 490, 330, { fill: C.panel });
          text('Tim multidisiplin', 754, 188, { size: 20, weight: 700, color: C.rose });
          [['Dokter spesialis', 'nefrolog, urolog, ahli bedah vaskular'], ['Pemeriksa jaringan', 'ahli histopatologi'], ['Tenaga kesehatan lain', 'perawat nefrologi, apoteker, ahli diet'], ['Dokter gigi', 'merujuk dan berkonsultasi']].forEach((r, i) => { text(r[0], 754, 236 + i * 60, { size: 16, weight: 700 }); text(r[1], 754, 258 + i * 60, { size: 15, color: C.sub }); });
        } else if (k === 1) {
          ['Cegah progresi CKD', 'Kelola komplikasi', 'Siapkan transisi'].forEach((g, i) => alpha(seg((p - 0.25) * 4, i * 0.2, i * 0.2 + 0.2), () => { panel(730, 160 + i * 110, 490, 90, { fill: '#2A1A24', stroke: C.maroon2 }); text((i + 1) + '', 770, 216 + i * 110, { size: 32, weight: 800, align: 'center', color: C.rose }); text(g, 810, 213 + i * 110, { size: 22, weight: 700 }); }));
        } else {
          panel(730, 136, 490, 400, { fill: '#F8FAFC', stroke: '#CBD5E1' });
          text('Surat rujukan', 754, 170, { size: 20, weight: 800, color: '#7F1D1D' });
          const L = [['Riwayat', 'Medis, obat (termasuk NSAID, herbal), keluarga', 0], ['Urin', 'Dipstick, ACR/PCR', 0], ['Darah', 'Darah lengkap, urea, elektrolit, Ca, albumin, fosfat', 1], ['Data lama', 'Fungsi ginjal sebelumnya, radiologi', 1]];
          L.forEach((r, i) => { const on = k - 2 >= r[2]; const a = on ? seg((p - 0.5 - r[2] * 0.25) * 4, (i % 2) * 0.3, (i % 2) * 0.3 + 0.3) : 0; const Y = 196 + i * 84; rr(754, Y, 22, 22, 4); ctx.strokeStyle = '#64748B'; ctx.lineWidth = 2; ctx.stroke(); alpha(a, () => { text('✓', 765, Y + 18, { size: 20, weight: 800, align: 'center', color: '#15803D' }); text(r[0], 790, Y + 17, { size: 17, weight: 800, color: '#1E293B' }); wrap(r[1], 790, Y + 26, 410, { size: 15, lh: 20, color: '#334155' }); }); });
        }
      }
    }
  ],
  quiz: [
    { q: 'Gejala yang menandakan gangguan ginjal sudah lanjut adalah…', o: ['Mual, lemah, gatal (uremia)', 'Nyeri gigi spontan', 'Batuk berdahak', 'Sakit tenggorokan', 'Bersin pagi hari'], a: 0, ex: ['Mual, lemah, gatal = gejala uremia; muncul saat gangguan ginjal sudah lanjut.', 'Nyeri gigi spontan bukan keluhan utama ginjal di materi.', 'Batuk berdahak keluhan saluran napas, bukan tanda uremia.', 'Sakit tenggorokan bukan keluhan ginjal; keluhannya edema, urin berubah, nyeri pinggang, uremia.', 'Bersin pagi tidak ada hubungannya dengan ginjal.'] },
    { q: 'Nyeri ketuk CVA diperiksa dengan mengetuk…', o: ['Sudut rusuk bawah dan tulang belakang', 'Ulu hati', 'Dada kiri', 'Tulang kering', 'Dahi'], a: 0, ex: ['CVA = costovertebral angle, sudut rusuk bawah–tulang belakang di atas ginjal.', 'Ulu hati di depan perut, bukan lokasi ginjal di belakang.', 'Dada kiri untuk jantung/paru (mis. ronki), bukan ketuk CVA.', 'Tulang kering tempat cari edema tungkai, bukan nyeri ketuk ginjal.', 'Dahi tidak berkaitan dengan pemeriksaan ginjal.'] },
    { q: 'Silinder eritrosit pada urinalisis menunjukkan sumber masalah di…', o: ['Glomerulus', 'Kandung kemih', 'Uretra', 'Ureter', 'Kelenjar prostat'], a: 0, ex: ['Silinder eritrosit menunjuk sumber glomerulus.', 'Kandung kemih bukan sumber yang ditunjuk silinder eritrosit.', 'Uretra saluran akhir; silinder eritrosit menunjuk ke glomerulus.', 'Ureter cuma saluran; silinder eritrosit berasal dari glomerulus.', 'Prostat tidak dibahas; silinder eritrosit menunjuk glomerulus.'] },
    { q: 'Isostenuria pada CKD artinya…', o: ['Osmolalitas urin ≈ plasma', 'Urin penuh glukosa', 'Protein urin > 3 g/hari', 'Urin sangat pekat', 'Ada silinder eritrosit'], a: 0, ex: ['Isostenuria: osmolalitas urin ≈ plasma, urin tidak bisa dipekatkan.', 'Glukosa urin bukan definisi isostenuria.', 'Protein > 3 g/hari itu tanda patologi glomerulus/nefrotik, bukan isostenuria.', 'Kebalikannya: pada isostenuria urin justru tidak bisa dipekatkan.', 'Silinder eritrosit menunjuk glomerulus, bukan definisi isostenuria.'] },
    { q: 'Pada gagal ginjal bergejala, kreatinin serum dan BUN mencapai…', o: ['> 5 mg/dL dan > 50 mg/dL', '0,6–1,2 dan 8–18 mg/dL', '< 1 dan < 5 mg/dL', '> 5 dan < 8 mg/dL', 'Keduanya turun'], a: 0, ex: ['Gagal ginjal bergejala: kreatinin > 5 mg/dL, BUN > 50 mg/dL.', 'Itu nilai normal kreatinin (0,6–1,2) dan BUN (8–18).', 'Di bawah normal; pada gagal ginjal keduanya justru naik.', 'BUN tidak turun; BUN naik > 50 mg/dL.', 'Kreatinin dan BUN naik karena ginjal gagal membuangnya.'] },
    { q: 'Pembesaran gingiva pada pasien transplantasi ginjal dipicu oleh…', o: ['Siklosporin', 'Sirolimus', 'Mikofenolat', 'HHV-8', 'Sindrom disequilibrium'], a: 0, ex: ['Siklosporin memicu pembesaran gingiva (juga terkait hairy leukoplakia).', 'Sirolimus dikaitkan dengan ulkus mukosa, bukan pembesaran gingiva.', 'Mikofenolat dikaitkan dengan ulkus mukosa.', 'HHV-8 penyebab sarkoma Kaposi.', 'Disequilibrium efek dialisis: sakit kepala, mual, gelisah.'] },
    { q: 'Makroglosia dan nodul nyeri lidah pada pasien dialisis berkaitan dengan…', o: ['Amiloidosis β2-mikroglobulin', 'Sindrom disequilibrium', 'Sarkoma Kaposi', 'Siklosporin', 'Azatioprin'], a: 0, ex: ['Amiloidosis β2-mikroglobulin: nodul nyeri lidah, makroglosia.', 'Disequilibrium: sakit kepala, mual, gelisah; berat kejang, koma.', 'Sarkoma Kaposi terkait HHV-8 pada transplantasi.', 'Siklosporin: pembesaran gingiva, hairy leukoplakia.', 'Azatioprin salah satu pemicu kandidiasis.'] },
    { q: 'Langkah yang benar bila operator tertusuk jarum adalah…', o: ['Bilas, lapor, PEP', 'Recapping jarum lalu lanjut kerja', 'Abaikan bila lukanya kecil', 'Buang jarum ke sampah biasa', 'Ganti sarung tangan saja'], a: 0, ex: ['Needlestick: bilas, lapor, lalu PEP (profilaksis pascapajanan).', 'Recapping jarum justru dilarang dalam standar precaution.', 'Sekecil apa pun tetap bilas, lapor, PEP.', 'Benda tajam ke sharp box, bukan sampah biasa.', 'Ganti sarung tangan tidak cukup; wajib bilas, lapor, PEP.'] },
    { q: 'Pada pasien hemodialisis, shunt (akses dialisis)…', o: ['Tidak boleh dipakai untuk obat atau darah', 'Dipakai untuk injeksi obat', 'Dipakai ambil darah agar praktis', 'Dipakai mengukur tekanan darah', 'Dipakai tiap kunjungan gigi'], a: 0, ex: ['Shunt jangan dipakai untuk obat atau darah; ini jalur dialisis pasien.', 'Injeksi obat lewat shunt dilarang.', 'Ambil darah lewat shunt dilarang.', 'Tensi di lengan akses juga dilarang; ukur di lengan lain.', 'Shunt bukan untuk keperluan dental sama sekali.'] },
    { q: 'Data urin yang disertakan saat merujuk pasien ginjal adalah…', o: ['Urin dipstick dan ACR/PCR', 'Kultur saliva', 'pH saliva', 'Swab tenggorok', 'Biopsi gingiva'], a: 0, ex: ['Surat rujukan memuat urin dipstick dan ACR/PCR.', 'Kultur saliva tidak tercantum di isi rujukan.', 'pH saliva bukan data rujukan ginjal.', 'Swab tenggorok tidak termasuk data rujukan ginjal.', 'Biopsi gingiva tidak termasuk; yang diminta data urin, darah, riwayat, radiologi.'] }
  ]
});
