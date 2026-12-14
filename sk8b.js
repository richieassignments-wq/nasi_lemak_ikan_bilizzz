const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, person } = G;
const PP = 'obstruksi pulmonary disease (PPOK)', PPc = 'Obstruksi pulmonary disease (PPOK)';

function airway(cx, cy, R, wall, mucus, spasm, label) {
  // cross-section of bronchus
  const outer = R, inner = Math.max(6, R - wall - spasm);
  circle(cx, cy, outer + 10, '#3B1A24');
  ctx.save(); ctx.strokeStyle = '#B45309'; ctx.lineWidth = 6; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.arc(cx, cy, outer + 4, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  circle(cx, cy, outer, mix('#E8A0AA', '#C2414B', wall / 40));
  circle(cx, cy, inner, '#0B1120');
  if (mucus > 0) { ctx.beginPath(); ctx.arc(cx, cy + inner * 0.5, inner * 0.55 * mucus, 0, Math.PI * 2); ctx.fillStyle = 'rgba(253,230,138,0.75)'; ctx.fill(); }
  if (label) text(label, cx, cy + outer + 38, { size: 15, weight: 700, align: 'center' });
  return inner;
}
function flow(x, y, w, h, fev1, fvc, col, lab, a) {
  // volume-time curve
  alpha(a == null ? 1 : a, () => {
    ctx.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60 * 6; const v = fvc * (1 - Math.exp(-t * (fev1 / fvc > 0.7 ? 2.2 : 0.75))); const px = x + t / 6 * w, py = y + h - v / 5.5 * h; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();
    if (lab) text(lab, x + w - 10, y + h - fvc / 5.5 * h - 10, { size: 13, weight: 700, color: col, align: 'right' });
  });
}
function axes(x, y, w, h) { line(x, y + h, x + w, y + h, C.sub, 1.5); line(x, y, x, y + h, C.sub, 1.5); text('waktu (detik)', x + w, y + h + 22, { size: 12, color: C.sub, align: 'right' }); text('volume (L)', x - 8, y - 8, { size: 12, color: C.sub }); for (let i = 0; i <= 6; i++) text(String(i), x + i / 6 * w, y + h + 16, { size: 11, color: C.dim, align: 'center' }); line(x + w / 6, y, x + w / 6, y + h, rgba(C.warn, 0.4), 1, [4, 4]); text('detik 1', x + w / 6 + 4, y + 12, { size: 11, color: C.warn }); }

defineModule({
  code: 'SK8-B', sk: 8, skName: 'Penyakit pernapasan',
  title: 'Asma vs obstruksi pulmonary disease (PPOK) + spirometri',
  scenes: [
    {
      title: 'Asma: saluran napas yang terlalu sensitif', dur: 14,
      caps: [
        'Asma = penyakit inflamasi kronis saluran napas dengan bronkus yang hiperresponsif. Obstruksinya bervariasi dan reversibel (bisa pulih).',
        'Pemicu: alergen (tungau debu, serbuk sari, bulu hewan), infeksi virus, olahraga, udara dingin, asap rokok, polusi, stres, aspirin/NSAID, β-blocker, sulfit.',
        'Saat terpapar, sel mast dan eosinofil melepas mediator; sel Th2 mengeluarkan IL-4, IL-5, IL-13. Otot polos mengerut (bronkospasme), dinding bengkak, lendir bertambah.',
        'Gejala: mengi, batuk, sesak, dada berat, sering malam atau dini hari. Bila lama tidak terkontrol: remodeling saluran napas.'
      ],
      ask: 'Sebutkan tiga sitokin Th2 yang berperan pada asma.',
      draw(G, p) {
        const atk = seg(p, 0.45, 0.65);
        airway(330, 320, 140, 22, 0, 0, 'Normal');
        const inn = airway(900, 320, 140, 22 + 18 * atk, atk, 50 * atk, atk > 0.5 ? 'Saat serangan asma' : 'Pasien asma (tenang)');
        const t = performance.now() / 1000;
        for (let i = 0; i < 10; i++) { const ph = (t * 0.6 + i / 10) % 1; circle(330 + Math.cos(i) * 60 * ph, 320 + Math.sin(i * 2) * 60 * ph, 4, rgba('#BAE6FD', 1 - ph)); circle(900 + Math.cos(i) * inn * 0.8 * ph, 320 + Math.sin(i * 2) * inn * 0.8 * ph, 4, rgba('#BAE6FD', (1 - ph) * (1 - atk * 0.6))); }
        const trig = ['tungau', 'serbuk sari', 'udara dingin', 'asap rokok', 'virus', 'aspirin/NSAID'];
        trig.forEach((s, i) => { const a = seg(p, 0.25 + i * 0.03, 0.35 + i * 0.03) * (1 - seg(p, 0.5, 0.6)); pill(s, 640 + Math.cos(i) * 20, 150 + i * 34, { size: 12, alpha: a, fill: C.panel }); });
        alpha(seg(p, 0.5, 0.7), () => { pill('sel mast · eosinofil', 1100, 150, { size: 12, align: 'right' }); pill('Th2: IL-4, IL-5, IL-13', 1100, 184, { size: 12, align: 'right' }); });
        alpha(atk, () => { text('bronkospasme', 1080, 220, { size: 13, color: '#F59E0B' }); text('lendir', 900, 400, { size: 13, color: '#FDE68A', align: 'center' }); });
        ui.tip(1040, 320, 'Hiperresponsif: bronkus bereaksi berlebihan (mengerut) terhadap pemicu yang bagi orang normal tidak berbahaya.');
      }
    },
    {
      title: PPc + ': rusak permanen', dur: 13,
      caps: [
        PPc + ' = hambatan aliran udara kronis dan progresif, gabungan emfisema dan bronkitis kronis. Penyebab utama: merokok; juga polusi kerja dan defisiensi α1-antitripsin.',
        'Pada emfisema dinding alveolus rusak sehingga kantong udara menyatu menjadi rongga besar yang tidak efektif. Udara terperangkap → barrel chest.',
        'Dua tipe klasik: blue bloater (gemuk, sianosis, lebih ke bronkitis) dan pink puffer (kurus, napas pursed-lip, lebih ke emfisema). Eksaserbasi biasanya dipicu infeksi.'
      ],
      ask: 'Apa perbedaan blue bloater dan pink puffer?',
      draw(G, p) {
        const d = seg(p, 0.3, 0.6);
        const cl = (cx, cy, br) => { for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const r = lerp(26, 0, br); if (r > 2) circle(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44, r, 'rgba(244,114,182,0.25)', '#F9A8D4', 2); } if (br > 0) circle(cx, cy, 70 * br, 'rgba(244,114,182,0.12)', '#F9A8D4', 2); };
        cl(220, 300, 0); text('Alveolus normal', 220, 400, { size: 14, align: 'center', weight: 700 });
        cl(480, 300, d); text('Emfisema', 480, 400, { size: 14, align: 'center', weight: 700 });
        alpha(seg(p, 0.05, 0.25), () => { panel(70, 430, 560, 70, { fill: C.panel }); wrap('Merokok (utama) · polusi kerja · defisiensi α1-antitripsin', 90, 446, 520, { size: 15, lh: 20 }); });
        const k = seg(p, 0.66, 0.85);
        alpha(k, () => {
          person(800, 330, 1.6, { color: '#3B82F6' }); ellipse(800, 300, 50, 40, 0, rgba('#3B82F6', 0.4));
          text('Blue bloater', 800, 450, { size: 16, weight: 700, align: 'center', color: '#60A5FA' }); text('gemuk, sianosis', 800, 474, { size: 13, align: 'center', color: C.sub });
          person(1060, 330, 1.6, { color: '#F472B6' });
          text('Pink puffer', 1060, 450, { size: 16, weight: 700, align: 'center', color: '#F472B6' }); text('kurus, pursed-lip', 1060, 474, { size: 13, align: 'center', color: C.sub });
          const t = performance.now() / 500; for (let i = 0; i < 4; i++) circle(1090 + i * 12 + (t % 1) * 10, 232 - i * 2, 3, rgba('#BAE6FD', 0.8));
        });
        alpha(seg(p, 0.4, 0.6), () => { text('udara terperangkap → barrel chest', 480, 180, { size: 14, color: C.warn, align: 'center' }); });
      }
    },
    {
      title: 'Spirometri: meniup sekuat-kuatnya', dur: 14,
      caps: [
        'Pasien duduk tegak, tarik napas sedalam mungkin, lalu hembus sekuat dan selama mungkin (≥ 6 detik). Diulang sampai 2 hasil konsisten.',
        'FVC = total volume yang dihembuskan. FEV1 = volume yang keluar pada detik pertama.',
        'FEV1/FVC < 0,7 berarti obstruksi: udara susah keluar cepat. Kontraindikasi: hemodinamik tidak stabil, aneurisma besar, tekanan intrakranial naik, ablasio retina.'
      ],
      ask: 'Berapa batas FEV1/FVC yang menandakan obstruksi?',
      draw(G, p) {
        const x = 120, y = 160, w = 620, h = 300; axes(x, y, w, h);
        const a = seg(p, 0.1, 0.5);
        ctx.save(); ctx.beginPath(); ctx.rect(x, y - 20, w * a + 2, h + 40); ctx.clip(); flow(x, y, w, h, 4, 5, C.ok, 'Normal'); ctx.restore();
        const fev = 5 * (1 - Math.exp(-1 * 2.2));
        alpha(seg(p, 0.4, 0.55), () => { line(x, y + h - fev / 5.5 * h, x + w / 6, y + h - fev / 5.5 * h, C.warn, 2, [4, 4]); text('FEV1', x + w / 6 + 6, y + h - fev / 5.5 * h + 16, { size: 13, weight: 700, color: C.warn }); line(x + w - 60, y + h - 5 / 5.5 * h, x + w, y + h - 5 / 5.5 * h, C.ok, 2, [4, 4]); text('FVC', x + w - 70, y + h - 5 / 5.5 * h + 18, { size: 13, weight: 700, color: C.ok }); });
        panel(800, 150, 420, 330, { fill: C.panel });
        text('Rasio kunci', 820, 184, { size: 16, weight: 700, color: C.sub });
        text('FEV1 / FVC', 1010, 250, { size: 34, weight: 800, align: 'center' });
        text('< 0,7 = obstruksi', 1010, 300, { size: 22, weight: 700, align: 'center', color: C.bad, alpha: seg(p, 0.6, 0.75) });
        alpha(seg(p, 0.7, 0.9), () => wrap('Kontraindikasi: hemodinamik tidak stabil, aneurisma besar, TIK naik, ablasio retina.', 820, 340, 380, { size: 14, lh: 19, color: C.sub }));
      }
    },
    {
      title: 'Coba sendiri: baca kurvanya', dur: 4, interactive: true,
      caps: 'Pilih pasien. Lihat bentuk kurva dan rasio FEV1/FVC. Lalu tekan "Beri bronkodilator": asma membaik (reversibel, FEV1 naik ≥ 12% dan ≥ 200 mL), ' + PP + ' hampir tidak berubah.',
      init(S) { S.pt = 'n'; S.bd = 0; },
      draw(G, p, t, S) {
        const pts = { n: ['Normal', 4.0, 5.0], a: ['Asma', 2.6, 4.4], c: ['Obstruksi pulmonary disease (PPOK)', 1.9, 3.9] };
        [['n', 'Normal'], ['a', 'Asma'], ['c', 'Obstruksi pulmonary disease (PPOK)']].forEach((b, i) => { if (ui.button('p' + b[0], 120 + [0, 140, 280][i], 140, [130, 130, 320][i], 40, b[1], { active: S.pt === b[0], size: 13 })) { S.pt = b[0]; S.bd = 0; } });
        if (ui.button('bd', 760, 140, 220, 40, 'Beri bronkodilator', { active: S.bd > 0, size: 13 })) S.bd = S.bd > 0 ? 0 : 0.001;
        if (S.bd > 0) S.bd = Math.min(1, S.bd + 0.02);
        const P = pts[S.pt];
        let fev = P[1], fvc = P[2];
        if (S.pt === 'a') fev = lerp(P[1], 3.4, S.bd);
        if (S.pt === 'c') fev = lerp(P[1], 2.0, S.bd);
        const x = 120, y = 210, w = 560, h = 260; axes(x, y, w, h);
        flow(x, y, w, h, P[1], P[2], rgba(C.sub, 0.5), S.bd > 0 ? 'sebelum' : '');
        if (S.bd > 0) flow(x, y, w, h, fev, fvc, C.ok, 'sesudah');
        const r = fev / fvc; const ch = (fev - P[1]);
        panel(740, 200, 480, 280, { fill: C.panel, stroke: r < 0.7 ? C.bad : C.ok });
        text(P[0], 760, 234, { size: 18, weight: 700, color: C.rose });
        text('FEV1 ' + fev.toFixed(2).replace('.', ',') + ' L   ·   FVC ' + fvc.toFixed(1).replace('.', ',') + ' L', 760, 270, { size: 16 });
        text('FEV1/FVC = ' + r.toFixed(2).replace('.', ','), 760, 310, { size: 24, weight: 800, color: r < 0.7 ? C.bad : C.ok });
        text(r < 0.7 ? 'Obstruksi' : 'Tidak obstruktif', 760, 340, { size: 15, weight: 700, color: r < 0.7 ? C.bad : C.ok });
        if (S.bd > 0.9 && S.pt !== 'n') {
          const pct = Math.round(ch / P[1] * 100), ml = Math.round(ch * 1000);
          const rev = pct >= 12 && ml >= 200;
          wrap('Setelah bronkodilator: FEV1 naik ' + pct + '% (' + ml + ' mL). ' + (rev ? 'Reversibel → khas asma.' : 'Tidak reversibel → khas ' + PP + '.'), 760, 362, 440, { size: 15, lh: 21, color: rev ? C.ok : C.warn });
        }
      }
    },
    {
      title: 'Tatalaksana asma bertahap', dur: 13,
      caps: [
        'Prinsip terbaru: SABA saja sebagai pereda tidak lagi disarankan. Tiap pasien asma perlu obat yang berisi kortikosteroid inhalasi (ICS).',
        'Jalur 1 (pilihan utama): langkah 1–2 ICS-formoterol dosis rendah saat perlu; langkah 3 MART dosis rendah; langkah 4 MART dosis menengah.',
        'Langkah 5: tambah LAMA, terapi biologis sesuai fenotipe, rujuk spesialis. Steroid oral dosis rendah hanya pilihan terakhir.'
      ],
      ask: 'Kenapa SABA saja tidak lagi disarankan sebagai pereda?',
      draw(G, p) {
        const S = [['1–2', 'ICS-formoterol dosis rendah, saat perlu', 'SABA saat perlu; step 2: ICS dosis rendah rutin'], ['3', 'ICS-formoterol dosis rendah: pemelihara + pereda (MART)', 'ICS-LABA dosis rendah + SABA saat perlu'], ['4', 'MART, dosis pemelihara menengah', 'ICS-LABA dosis menengah/tinggi + SABA'], ['5', 'Tambah LAMA; biologis sesuai fenotipe; rujuk spesialis', 'Sama; steroid oral dosis rendah pilihan terakhir']];
        text('Jalur 1 (utama) ↑ makin berat', 300, 150, { size: 14, weight: 700, color: C.rose }); text('Jalur 2 (alternatif)', 300, 470, { size: 14, weight: 700, color: C.sub });
        S.forEach((s, i) => { const a = seg(p, 0.25 + i * 0.12, 0.4 + i * 0.12); const h = 110 + i * 45; const x = 300 + i * 230; alpha(a, () => { panel(x, 430 - h, 210, h, { fill: C.panel }); text('Langkah ' + s[0], x + 16, 430 - h + 28, { size: 15, weight: 800, color: C.rose }); wrap(s[1], x + 16, 430 - h + 40, 180, { size: 13, lh: 17 }); wrap(s[2], x + 16, 484, 200, { size: 12, lh: 16, color: C.sub }); }); });
        alpha(seg(p, 0, 0.2), () => { panel(70, 160, 200, 230, { fill: '#2A1A24', stroke: C.maroon2 }); wrap('SABA saja sebagai pereda: tidak lagi disarankan. Semua butuh ICS.', 86, 180, 170, { size: 15, lh: 21, weight: 700, color: C.rose }); });
        ui.tip(250, 170, 'ICS: inhaled corticosteroid. SABA/LABA: β2-agonis kerja singkat/panjang. MART: satu inhaler ICS-formoterol untuk pemeliharaan sekaligus pereda. LAMA: antimuskarinik kerja panjang.');
      }
    },
    {
      title: 'Di kursi dokter gigi', dur: 15,
      caps: [
        'Asma: tanya frekuensi dan serangan terakhir, rawat inap, obat. Tunda elektif bila belum terkontrol. Pasien membawa inhaler pereda yang siap pakai. Posisi tegak.',
        'Efek obat di mulut: inhaler steroid → kandidiasis, disfonia (kumur setelah pakai, pakai spacer). SABA/LABA → xerostomia → karies, gingivitis. Steroid oral lama → supresi adrenal.',
        'Hindari: aspirin/NSAID pada yang sensitif, eritromisin/klaritromisin/siprofloksasin bila minum teofilin, waspada sulfit pada vasokonstriktor. N₂O boleh pada asma.',
        PPc + ': posisi tegak/semi-supine (hindari terlentang), janji siang-sore, hindari sedatif depresan napas, hindari N₂O stadium III–IV, hindari oksigen aliran tinggi, rujuk bila SpO₂ < 91%.'
      ],
      ask: 'Mengapa pasien ' + PP + ' tidak boleh diberi oksigen aliran tinggi dan diposisikan terlentang?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const lp = (p * 4) % 1;
        const pulse = 0.6 + 0.4 * Math.sin(performance.now() / 240);
        const cols = [['Asma', [['Tunda bila belum terkontrol / infeksi napas', 0], ['Inhaler pereda siap pakai', 0], ['Posisi tegak; janji singkat, tenang', 0], ['Steroid inhalasi: kandidiasis, disfonia', 1], ['SABA/LABA: xerostomia → karies', 1], ['Hindari NSAID (sensitif); makrolida/siprofloksasin bila teofilin', 2], ['Waspada sulfit; N₂O boleh', 2]]], [PPc, [['Semi-supine/tegak; hindari terlentang', 3], ['Janji siang atau sore', 3], ['Hindari sedatif depresan napas', 3], ['Hindari N₂O stadium III–IV', 3], ['Hindari O₂ aliran tinggi', 3], ['Antikolinergik: xerostomia; ICS: kandidiasis', 3], ['Rujuk bila SpO₂ < 91%', 3]]]];
        cols.forEach((c, j) => {
          const X = 70 + j * 580;
          text(c[0], X, 150, { size: 17, weight: 700, color: C.rose });
          c[1].forEach((l, i) => {
            const on = l[1] <= k, cur = l[1] === k;
            const slide = cur ? (1 - seg(lp, (i % 3) * 0.12, (i % 3) * 0.12 + 0.25)) * 14 : 0;
            alpha(on ? 1 : 0.22, () => {
              panel(X + slide, 166 + i * 46, 560, 40, { fill: cur ? '#2A1A24' : C.panel, stroke: cur ? rgba(C.maroon2, 0.7 + 0.3 * pulse) : C.border, r: 8, shadow: false });
              if (cur) circle(X + slide + 14, 186 + i * 46, 4, C.rose);
              text(l[0], X + slide + (cur ? 26 : 16), 192 + i * 46, { size: 14, color: cur ? C.text : C.sub });
            });
          });
        });
      }
    },
    {
      title: 'Asma vs ' + PP + ' vs TB', dur: 8,
      caps: 'Ringkasan perbandingan. Arahkan kursor ke baris untuk menyorotnya.',
      ask: 'Mana di antara asma, ' + PP + ', dan TB yang menular?',
      draw(G, p) {
        const H = ['', 'Asma', 'Obstruksi pulmonary disease (PPOK)', 'Tuberkulosis'];
        const R = [['Sifat', 'Radang kronis, sering pulih', 'Obstruksi progresif, tidak pulih', 'Infeksi M. tuberculosis'], ['Pola', 'Serangan hilang timbul', 'Sesak makin berat', 'Batuk kronis, keringat malam, BB turun'], ['Pemicu', 'Alergen, dingin, olahraga', 'Merokok, polusi', 'Kontak penderita, ventilasi buruk'], ['Menular', 'Tidak', 'Tidak', 'Ya (udara)'], ['Dental', 'Inhaler, hindari pemicu', 'Posisi tegak, SpO₂', 'Tunda elektif, N95']];
        const cw = [160, 330, 330, 330];
        let x = 70; H.forEach((h, i) => { text(h, x + 12, 160, { size: 14, weight: 700, color: C.rose }); x += cw[i]; });
        R.forEach((r, j) => {
          const a = seg(p, j * 0.1, j * 0.1 + 0.2);
          const y = 176 + j * 62 + (1 - a) * 12;
          const hv = G.hit(70, y, 1150, 56);
          alpha(a, () => {
            panel(70, y, 1150, 56, { fill: hv ? '#2A1A24' : C.panel, stroke: hv ? C.maroon2 : C.border, r: 8, shadow: false });
            let x = 70;
            r.forEach((c, i) => { wrap(c, x + 12, y + 12, cw[i] - 20, { size: 14, lh: 17, weight: i === 0 ? 700 : 400, color: j === 3 && i === 3 ? C.bad : C.text }); x += cw[i]; });
          });
        });
      }
    }
  ],
  quiz: [
    { q: 'Ciri obstruksi saluran napas pada asma adalah…', o: ['Progresif dan tidak pulih', 'Bervariasi dan reversibel', 'Selalu disertai demam', 'Hanya terjadi pada perokok', 'Menular lewat udara'], a: 1, ex: ['Obstruksi progresif dan tidak pulih itu ciri obstruksi pulmonary disease (PPOK), bukan asma.', 'Asma: obstruksi bervariasi dan reversibel, bronkus hiperresponsif, gejala sering malam/dini hari.', 'Demam bukan ciri asma; gejalanya mengi, batuk, sesak, dada berat.', 'Pemicu asma beragam (alergen, virus, olahraga, udara dingin, stres), bukan cuma rokok.', 'Asma tidak menular; yang menular lewat udara itu TB.'] },
    { q: 'Hasil spirometri yang menandakan obstruksi adalah…', o: ['FEV1/FVC > 0,9', 'FEV1/FVC < 0,7', 'FVC naik dua kali lipat', 'FEV1 sama dengan FVC', 'Tidak bisa dinilai spirometri'], a: 1, ex: ['FEV1/FVC tinggi berarti tidak ada obstruksi; patokannya <0,7.', 'FEV1/FVC <0,7 = obstruksi.', 'FVC naik bukan kriteria obstruksi; yang dilihat rasio FEV1/FVC.', 'FEV1 sama dengan FVC bukan kriteria; obstruksi dinilai dari FEV1/FVC <0,7.', 'Spirometri justru alat untuk menilai obstruksi (FEV1/FVC).'] },
    { q: 'Reversibilitas yang mendukung asma adalah FEV1 naik setelah bronkodilator sebesar…', o: ['≥ 5% saja', '≥ 12% dan ≥ 200 mL', '≥ 50%', '≥ 1 liter', 'Tidak berubah'], a: 1, ex: ['≥5% belum memenuhi; kriterianya ≥12% dan ≥200 mL.', 'Reversibilitas asma: FEV1 naik ≥12% dan ≥200 mL setelah bronkodilator.', '50% bukan kriteria di materi; patokannya ≥12% dan ≥200 mL.', '1 liter bukan kriteria di materi; patokannya ≥12% dan ≥200 mL.', 'Kalau FEV1 tidak berubah berarti tidak reversibel, lebih mirip obstruksi pulmonary disease (PPOK).'] },
    { q: 'Prinsip tatalaksana asma terbaru tentang SABA adalah…', o: ['SABA saja cukup untuk semua pasien', 'SABA saja sebagai pereda tidak lagi disarankan; semua butuh ICS', 'SABA dilarang total', 'SABA hanya untuk obstruksi pulmonary disease (PPOK)', 'SABA diganti antibiotik'], a: 1, ex: ['SABA saja sebagai pereda tidak lagi disarankan; tiap pasien perlu obat berisi ICS.', 'Tiap pasien asma perlu kortikosteroid inhalasi; SABA saja tidak lagi disarankan sebagai pereda.', 'SABA tidak dilarang; di jalur 2 SABA masih dipakai bersama ICS.', 'Materi membahas SABA di tatalaksana asma, bukan khusus obstruksi pulmonary disease (PPOK).', 'SABA tidak diganti antibiotik; materi mengganti pola pereda dengan obat berisi ICS.'] },
    { q: 'Efek samping inhaler steroid di mulut dan pencegahannya adalah…', o: ['Gingiva hiperplasia; berhenti pakai', 'Kandidiasis dan disfonia; kumur setelah pakai dan pakai spacer', 'Karies; tambah gula', 'Perdarahan; beri aspirin', 'Tidak ada efek oral'], a: 1, ex: ['Hiperplasia gingiva bukan efek inhaler steroid, dan pasien tidak disuruh berhenti obat.', 'Inhaler steroid bisa bikin kandidiasis dan disfonia; cegah dengan kumur air setelah pakai dan pakai spacer.', 'Karies naik karena xerostomia dari SABA/LABA, bukan steroid; dan tambah gula jelas salah.', 'Perdarahan bukan efek inhaler steroid, dan aspirin justru dihindari pada asma yang sensitif.', 'Ada efek oral: kandidiasis dan disfonia dari steroid inhalasi.'] },
    { q: 'Posisi pasien obstruksi pulmonary disease (PPOK) saat perawatan gigi adalah…', o: ['Terlentang penuh', 'Semi-supine atau tegak', 'Kepala lebih rendah dari kaki', 'Tengkurap', 'Bebas'], a: 1, ex: ['Terlentang penuh memicu ortopnea (sesak saat berbaring).', 'Semi-supine atau tegak supaya tidak ortopnea; janji singkat siang/sore, inhaler siap.', 'Kepala lebih rendah dipakai pada aspirasi isi lambung, bukan perawatan rutin pasien ini.', 'Tengkurap tidak ada di tabel posisi materi; prinsipnya hindari terlentang, pilih semi-supine atau tegak.', 'Ada aturannya: hindari terlentang, pilih semi-supine atau tegak.'] },
    { q: 'Obat yang dihindari pada pasien asma yang minum teofilin adalah…', o: ['Parasetamol', 'Eritromisin, klaritromisin, siprofloksasin', 'Amoksisilin', 'Klorheksidin kumur', 'Lidokain tanpa vasokonstriktor'], a: 1, ex: ['Parasetamol tidak disebut dihindari pada asma dengan teofilin.', 'Eritromisin, klaritromisin, siprofloksasin dihindari bila pasien minum teofilin.', 'Amoksisilin tidak masuk daftar yang dihindari bersama teofilin.', 'Klorheksidin kumur tidak berinteraksi dengan teofilin di materi.', 'Yang diwaspadai di materi itu sulfit pada anestesi dengan vasokonstriktor; lidokain tanpa vasokonstriktor tidak disebut.'] }
  ]
});
