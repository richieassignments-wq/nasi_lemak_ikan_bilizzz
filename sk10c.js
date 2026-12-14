const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, person, tooth } = G;

function mandible(x, y, w, h, o) {
  // simplified panoramic-like mandible strip with teeth
  o = o || {}; const dens = o.dens == null ? 0.5 : o.dens; const cort = o.cort == null ? 10 : o.cort;
  ctx.save(); ctx.translate(x, y);
  rr(0, 0, w, h, 30); ctx.fillStyle = mix('#1F2937', '#E5E7EB', dens); ctx.fill();
  // trabeculae
  ctx.strokeStyle = rgba('#0B1120', 0.5 * (1 - (o.trab == null ? 0.5 : o.trab))); ctx.lineWidth = 2;
  for (let i = 0; i < (o.trabN || 40); i++) { const a = (i * 2.399) % 1, b = (i * 1.618) % 1; ctx.beginPath(); ctx.moveTo(20 + a * (w - 40), 70 + b * (h - 100)); ctx.lineTo(20 + ((a + 0.05) % 1) * (w - 40), 70 + ((b + 0.08) % 1) * (h - 100)); ctx.stroke(); }
  // inferior cortex
  ctx.fillStyle = mix('#E5E7EB', '#FFFFFF', 0.5); ctx.fillRect(20, h - 12 - cort, w - 40, cort);
  // teeth
  for (let i = 0; i < 8; i++) { const tx = 30 + i * ((w - 60) / 8), tw = (w - 60) / 8 - 8; ctx.fillStyle = mix('#E5E7EB', '#FFFFFF', o.toothBright || 0); rr(tx, -20, tw, 50, 6); ctx.fill(); ctx.fillStyle = mix('#9CA3AF', '#E5E7EB', o.toothBright || 0); rr(tx + tw * 0.25, 30, tw * 0.5, 60 * (o.root == null ? 1 : o.root), 4); ctx.fill(); if (o.ld != null) { ctx.strokeStyle = rgba('#FFFFFF', o.ld); ctx.lineWidth = 2; rr(tx + tw * 0.2, 28, tw * 0.6, 66 * (o.root == null ? 1 : o.root), 6); ctx.stroke(); } if (o.pulp) { ctx.fillStyle = '#374151'; rr(tx + tw * 0.38, 0, tw * 0.24, 70 * (o.root == null ? 1 : o.root), 3); ctx.fill(); } }
  if (o.can) { ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(10, h - 50); ctx.quadraticCurveTo(w / 2, h - 30, w - 10, h - 50); ctx.stroke(); }
  ctx.restore();
}

const RAD = {
  normal: { n: 'Normal', o: { dens: 0.45, cort: 12, trab: 0.5, ld: 0.9 }, d: 'Pembanding: korteks inferior tebal, trabekula teratur, lamina dura jelas.' },
  osteo: { n: 'Osteoporosis', o: { dens: 0.25, cort: 4, trab: 0.1, trabN: 18, ld: 0.3, toothBright: 0.6 }, d: 'Radiolusen; korteks inferior tipis; trabekula berkurang dan tidak teratur; lamina dura tipis; gigi tampak lebih radiopak.' },
  hpt: { n: 'Hiperparatiroid', o: { dens: 0.3, cort: 4, trab: 0.2, trabN: 80, ld: 0 }, d: 'Osteopenia, trabekula granular (ground glass), lamina dura hilang, korteks tipis; hipoplasia email; brown tumor.' },
  petro: { n: 'Osteopetrosis', o: { dens: 0.9, cort: 40, trab: 1, ld: 1, root: 0.6, can: true }, d: 'Marble bone: radiopasitas naik, batas kortikal-kanselus hilang, akar sulit terlihat, kanalis alveolaris menonjol, lamina dura tebal.' },
  rickets: { n: 'Rakitis / osteomalasia', o: { dens: 0.25, cort: 4, trab: 0.1, trabN: 14, ld: 0.3 }, d: 'Gangguan vitamin D. Rahang radiolusen, korteks tipis, trabekula jarang; hipoplasia dan hipokalsifikasi email, erupsi terlambat.' },
  hpp: { n: 'Hipofosfatasia', o: { dens: 0.3, cort: 4, ld: 0.3, pulp: true }, d: 'Email tipis, pulpa dan saluran akar besar, gigi hipoplastik dan tanggal dini, tulang osteopenik, korteks dan lamina dura tipis.' },
  acro: { n: 'Akromegali', o: { dens: 0.45, cort: 12, ld: 0.9 }, d: 'Kondilus, ramus, korpus mandibula lebih panjang; supraerupsi gigi; anterior renggang karena makroglosia.' },
  dm: { n: 'Diabetes', o: { dens: 0.45, cort: 12, ld: 0.6 }, d: 'Tidak ada lesi tulang khas. Yang tampak: periodontitis berat, bone loss cepat dan progresif, abses periodontal terutama posterior.' }
};

defineModule({
  code: 'SK10-C', sk: 10, skName: 'DM, epilepsi, endokrin',
  title: 'Endokrin lain, radiografi tulang, dan MRONJ',
  scenes: [
    {
      title: 'Hormon berlebih atau kurang: tampak di mulut', dur: 15,
      caps: [
        'Akromegali (GH berlebih, lewat IGF-1; adenoma somatotrof): pada anak gigantisme, dewasa akromegali. Oral: makroglosia, makrognatia, diastema.',
        'Hipotiroid (Hashimoto, sekunder, defisiensi yodium): lelah, dingin, BB naik, bradikardia, miksedema. Oral: makroglosia, erupsi terlambat, penyembuhan lambat, xerostomia. Hipertiroid (Graves): proptosis, takikardia, tremor, BB turun; oral goiter, disfagia.',
        'Cushing (kelebihan kortisol, tersering akibat obat steroid): moon face, striae ungu, kulit rapuh; oral kandidiasis, herpes berulang, luka lambat sembuh.',
        'Addison (autoimun tersering, TB adrenal): lemah, mual, hipotensi postural, hiponatremia, hiperkalemia. Oral: pigmentasi bibir dan mukosa. Krisis adrenal: syok, dipicu stres.'
      ],
      ask: 'Apa tanda oral khas Addison?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const lp = (p * 4) % 1;
        const tt = performance.now() / 1000;
        const pulse = 0.65 + 0.35 * Math.sin(tt * 3.5);
        const D = [['Akromegali', 'GH ↑ (IGF-1)', ['Makroglosia', 'Makrognatia', 'Diastema'], 'acro'], ['Tiroid', 'Hipo / hiper', ['Hipo: makroglosia, erupsi terlambat, xerostomia', 'Hiper: goiter, disfagia', 'Krisis tiroid: mortalitas ±10%'], 'thy'], ['Cushing', 'Kortisol ↑', ['Kandidiasis', 'Herpes berulang', 'Luka lambat sembuh'], 'cush'], ['Addison', 'Kortisol + aldosteron ↓', ['Pigmentasi bibir & mukosa', 'Hipotensi postural', 'Krisis adrenal saat stres'], 'add']];
        D.forEach((d, i) => { const on = i === k; panel(70 + i * 290, 140, 270, 70, { fill: on ? C.maroon : C.panel, stroke: on ? C.rose : C.border }); text(d[0], 205 + i * 290, 170, { size: 16, weight: 700, align: 'center' }); text(d[1], 205 + i * 290, 194, { size: 12, align: 'center', color: on ? C.rose : C.dim }); });
        const d = D[k];
        const pop = seg(lp, 0, 0.25);
        // animated clinical face
        const cx = 330, cy = 360 + Math.sin(tt * 2) * 2.5;
        const fw = (d[3] === 'cush' ? 90 : 70) * (0.94 + 0.06 * pop), jaw = lerp(1, d[3] === 'acro' ? 1.35 : 1, pop);
        ctx.beginPath(); ctx.ellipse(cx, cy, fw, 90, 0, Math.PI, Math.PI * 2); ctx.ellipse(cx, cy, fw, 90 * jaw, 0, 0, Math.PI); ctx.fillStyle = d[3] === 'add' ? '#A0705C' : '#D6A58E'; ctx.fill();
        circle(cx - 28, cy - 20, d[3] === 'thy' ? 11 : 7, '#F8FAFC'); circle(cx + 28, cy - 20, d[3] === 'thy' ? 11 : 7, '#F8FAFC'); circle(cx - 28, cy - 20, 4, '#1E293B'); circle(cx + 28, cy - 20, 4, '#1E293B');
        ctx.beginPath(); ctx.ellipse(cx, cy + 40 * jaw, 26, 10, 0, 0, Math.PI * 2); ctx.fillStyle = d[3] === 'add' ? '#3F2A2A' : '#B45563'; ctx.fill();
        if (d[3] === 'acro') { ellipse(cx, cy + 44 * jaw, 22 * pop, 8, 0, '#E58A9A'); }
        if (d[3] === 'thy') { ellipse(cx, cy + 120, 40 * (0.85 + 0.15 * pulse), 18, 0, rgba('#F59E0B', 0.6)); text('goiter', cx + 60, cy + 126, { size: 13, color: C.warn }); }
        if (d[3] === 'add') { for (let i = 0; i < 8; i++) circle(cx - 20 + i * 6, cy + 40 + Math.sin(i) * 4, 3 * pop, '#1C1917'); }
        if (d[3] === 'cush') text('moon face', cx, cy - 110, { size: 13, color: C.rose, align: 'center', alpha: pop });
        panel(620, 240, 600, 260, { fill: '#2A1A24', stroke: C.maroon2 });
        text(d[0] + ': tanda yang perlu dikenali', 644, 278, { size: 18, weight: 700, color: C.rose });
        d[2].forEach((l, i) => {
          const ba = seg(lp, i * 0.15, i * 0.15 + 0.25);
          alpha(ba, () => { circle(654, 322 + i * 54, 6, C.maroon2); wrap(l, 672 + (1 - ba) * 14, 312 + i * 54, 520, { size: 17, lh: 22 }); });
        });
      }
    },
    {
      title: 'Modifikasi dental pada kelainan endokrin', dur: 14,
      caps: [
        'Hipotiroid: batasi depresan SSP/narkotik, posisi semi-tegak, luka lambat. Koma miksedema sangat jarang dan butuh ICU.',
        'Hipertiroid: tunda elektif bila tirotoksik; hindari epinefrin, aspirin, NSAID; cek darah lengkap. Krisis tiroid: hentikan tindakan, propranolol, kalium iodida, antitiroid, steroid.',
        'Cushing/steroid: imunokompromais, pertimbangkan antibiotik pada infeksi/bedah; infeksi menyebar cepat.',
        'Hipoadrenal: steroid tambahan sebelum tindakan invasif (±2× dosis, sesuai dokter). Krisis adrenal: hidrokortison IM/IV.'
      ],
      ask: 'Mengapa epinefrin dihindari pada pasien hipertiroid yang tirotoksik?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const lp = (p * 4) % 1;
        const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 240);
        const R = [['Hipotiroid', 'Batasi depresan SSP/narkotik; semi-tegak; luka lambat', 'Koma miksedema (sangat jarang): ICU'], ['Hipertiroid', 'Tunda bila tirotoksik; hindari epinefrin, aspirin, NSAID; cek darah lengkap', 'Krisis tiroid: stop; propranolol, kalium iodida, antitiroid, steroid'], ['Cushing / steroid', 'Imunokompromais; pertimbangkan antibiotik pada infeksi/bedah', 'Infeksi menyebar cepat'], ['Hipoadrenal', 'Steroid tambahan sebelum invasif (±2× dosis, sesuai dokter)', 'Krisis adrenal: hidrokortison IM/IV']];
        text('Pertimbangan dental', 330, 150, { size: 14, weight: 700, color: C.sub }); text('Kegawatan', 900, 150, { size: 14, weight: 700, color: C.sub });
        R.forEach((r, i) => {
          const on = i === k, seen = i <= k;
          const ox = on ? (1 - seg(lp, 0, 0.22)) * 16 : 0;
          const Y = 166 + i * 84;
          alpha(seen ? 1 : 0.35, () => {
            panel(70 + ox, Y, 1150, 74, { fill: on ? '#2A1A24' : C.panel, stroke: on ? rgba(C.maroon2, 0.7 + 0.3 * pulse) : C.border });
            text(r[0], 90 + ox, Y + 42, { size: 16, weight: 700, color: on ? C.rose : C.sub });
            wrap(r[1], 260 + ox, Y + 16, 480, { size: 14, lh: 19 });
            wrap(r[2], 780 + ox, Y + 16, 420, { size: 14, lh: 19, color: C.warn });
          });
        });
      }
    },
    {
      title: 'Coba sendiri: tebak dari radiografinya', dur: 4, interactive: true,
      caps: 'Pilih kelainan. Bandingkan gambaran mandibula dengan yang normal. Pola pikir: kekurangan mineral = radiolusen dan tipis; gangguan osteoklas = radiopak.',
      init(S) { S.r = 'osteo'; },
      draw(G, p, t, S) {
        const keys = ['osteo', 'hpt', 'petro', 'rickets', 'hpp', 'acro', 'dm'];
        keys.forEach((k, i) => { if (ui.button('r' + k, 70 + (i % 4) * 200, 136 + Math.floor(i / 4) * 46, 190, 38, RAD[k].n, { active: S.r === k, size: 12 })) S.r = k; });
        text('Normal', 230, 238, { size: 13, align: 'center', color: C.sub });
        mandible(70, 270, 320, 200, RAD.normal.o);
        const r = RAD[S.r];
        text(r.n, 640, 238, { size: 14, weight: 700, align: 'center', color: C.rose });
        if (S.r === 'acro') { mandible(440, 270, 400, 200, Object.assign({}, r.o)); } else mandible(480, 270, 320, 200, r.o);
        if (S.r === 'dm') { ctx.fillStyle = '#1F2937'; for (let i = 0; i < 8; i++) { const tx = 480 + 30 + i * 32.5; ctx.beginPath(); ctx.moveTo(tx, 290); ctx.lineTo(tx + 26, 290); ctx.lineTo(tx + 13, 330 + (i % 3) * 10); ctx.closePath(); ctx.fill(); } }
        if (S.r === 'hpt') { circle(700, 400, 26, rgba('#0B1120', 0.6), '#94A3B8', 1); text('brown tumor', 700, 448, { size: 11, color: C.sub, align: 'center' }); }
        panel(880, 136, 340, 364, { fill: C.panel, stroke: C.maroon2 });
        text(r.n, 900, 172, { size: 19, weight: 700, color: C.rose }); wrap(r.d, 900, 190, 300, { size: 15, lh: 21 });
      }
    },
    {
      title: 'Osteoporosis, antiresorptif, dan MRONJ', dur: 15,
      caps: [
        'Obat antiresorptif (bisfosfonat, denosumab) menekan osteoklas. Tulang rahang jadi sulit memperbarui diri setelah luka, sehingga berisiko MRONJ (medication-related osteonecrosis of the jaw).',
        'Risiko rendah: dosis rendah ≤ 4 tahun tanpa faktor risiko tambahan. Boleh restoratif, endodontik non-bedah, prostodontik, ortodontik, ekstraksi sederhana.',
        'Risiko tinggi: dosis tinggi atau > 4 tahun (terutama IV, denosumab). Periksa menyeluruh (periapikal, panoramik, CBCT), utamakan konservatif daripada ekstraksi.',
        'Sebelum terapi dimulai: selesaikan tindakan invasif, hilangkan sumber infeksi, rawat periodontal, pertahankan gigi berprognosis baik, pastikan jaringan lunak sembuh.'
      ],
      ask: 'Apa batas risiko rendah dan risiko tinggi MRONJ?',
      draw(G, p) {
        const yrs = ui.slider('yr', 70, 150, 500, 0, 8, lerp(1, 6, seg(p, 0.3, 0.6)), { step: 0.5, label: 'Lama terapi antiresorptif', fmt: v => v + ' tahun', bands: [[0, 4, C.ok], [4, 8, C.bad]] });
        ui.set('yr', lerp(1, 6, seg(p, 0.3, 0.6)));
        const iv = p > 0.55;
        const hi = yrs > 4 || iv;
        // bone + socket healing
        const t = performance.now() / 1000;
        panel(70, 210, 500, 290, { fill: '#111827' });
        ctx.fillStyle = '#E5E7EB'; rr(100, 330, 440, 140, 20); ctx.fill();
        ctx.fillStyle = '#0B1120'; rr(290, 330, 60, 80, 20); ctx.fill();
        const heal = hi ? 0.15 : (Math.sin(t * 0.8) + 1) / 2;
        ctx.fillStyle = hi ? '#FDE68A' : '#F9A8D4'; rr(290, 330 + 80 * (1 - heal), 60, 80 * heal, 10); ctx.fill();
        if (hi) { text('tulang terpapar, tidak sembuh', 320, 300, { size: 15, weight: 700, color: C.bad, align: 'center' }); for (let i = 0; i < 6; i++) circle(130 + i * 70, 350 + (i % 2) * 40, 8, '#78350F'); }
        else text('soket sembuh normal', 320, 300, { size: 15, weight: 700, color: C.ok, align: 'center' });
        for (let i = 0; i < 6; i++) { const on = !hi || i < 1; G.cellBlob(140 + i * 70, 450, 12, on ? '#A78BFA' : rgba('#A78BFA', 0.2), '#4C1D95', { nr: 0.5, phase: i }); }
        text('osteoklas', 100, 490, { size: 12, color: '#A78BFA' });
        panel(600, 150, 620, 350, { fill: C.panel, stroke: hi ? C.bad : C.ok });
        text(hi ? 'RISIKO TINGGI' : 'RISIKO RENDAH', 624, 190, { size: 24, weight: 800, color: hi ? C.bad : C.ok });
        text(hi ? 'Dosis tinggi atau > 4 tahun (terutama IV, denosumab)' : 'Dosis rendah, ≤ 4 tahun, tanpa faktor risiko lain', 624, 220, { size: 15, color: C.sub });
        const L = hi ? ['Pemeriksaan menyeluruh: periapikal, panoramik, CBCT', 'Utamakan konservatif daripada ekstraksi', 'Konsul bila denosumab atau bisfosfonat IV', 'OH ketat'] : ['Boleh restoratif, endodontik non-bedah', 'Prostodontik, ortodontik', 'Ekstraksi sederhana', 'Tanyakan jenis, lama, rute obat'];
        L.forEach((l, i) => { circle(634, 266 + i * 50, 6, hi ? C.bad : C.ok); text(l, 652, 272 + i * 50, { size: 17 }); });
        if (iv) pill('IV / denosumab', 1200, 190, { align: 'right', size: 12 });
      }
    },
    {
      title: 'Kegawatan: MRONJ dan fraktur kerapuhan', dur: 12,
      caps: [
        'Tanda MRONJ: tulang terpapar, nyeri, infeksi, halitosis. Fraktur kerapuhan: nyeri mendadak, bengkak, deformitas.',
        'Bila curiga MRONJ: cek tulang terbuka, infeksi, pus. Kumur klorheksidin 0,12%; amoksisilin ± klavulanat/metronidazol. Jangan manipulasi tulang; rujuk bila luas atau ada fraktur patologis.',
        'Pencegahan: tanyakan jenis, lama, rute obat osteoporosis; konservatif lebih baik daripada ekstraksi; OH ketat; bantu pasien bangun dari kursi, kursi stabil.'
      ],
      ask: 'Apa yang tidak boleh dilakukan pada tulang terpapar yang dicurigai MRONJ?',
      draw(G, p) {
        const B = [['Tanda MRONJ', ['Tulang terpapar', 'Nyeri, infeksi', 'Halitosis']], ['Bila curiga MRONJ', ['Cek tulang terbuka, infeksi, pus', 'CHX 0,12%', 'Amoksisilin ± klavulanat / metronidazol', 'JANGAN manipulasi tulang', 'Rujuk bila luas / fraktur patologis']], ['Pencegahan', ['Tanya jenis, lama, rute obat', 'Konservatif > ekstraksi', 'OH ketat', 'Bantu bangun; kursi stabil']]];
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const lp = (p * 3) % 1;
        const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 230);
        B.forEach((b, i) => {
          const on = i === k, seen = i <= k;
          const X = 70 + i * 390, lift = on ? (1 - seg(lp, 0, 0.2)) * 12 : 0;
          if (i < 2) arrow(X + 372, 320, X + 388, 320, { p: i < k ? 1 : 0, color: C.maroon2, head: 7 });
          alpha(seen ? 1 : 0.35, () => {
            panel(X, 140 + lift, 370, 360, { fill: on ? '#2A1A24' : C.panel, stroke: on ? rgba(C.maroon2, 0.7 + 0.3 * pulse) : C.border });
            text(b[0], X + 20, 178 + lift, { size: 19, weight: 700, color: on ? C.rose : C.sub });
            b[1].forEach((l, j) => {
              const ba = on ? seg(lp, j * 0.1, j * 0.1 + 0.2) : 1;
              const isBan = l.startsWith('JANGAN');
              alpha(ba, () => {
                circle(X + 28, 222 + lift + j * 52, isBan ? 6 : 5, isBan ? C.bad : C.maroon2);
                text(l, X + 44, 228 + lift + j * 52, { size: 15, weight: isBan ? 700 : 400, color: isBan ? C.bad : C.text });
              });
            });
          });
        });
      }
    }
  ],
  quiz: [
    { q: 'Tanda oral khas penyakit Addison adalah…', o: ['Makroglosia', 'Pigmentasi bibir dan mukosa', 'Pembesaran gingiva', 'Goiter', 'Diastema'], a: 1, ex: ['Makroglosia tanda oral akromegali, hipotiroid, dan hipertiroid, bukan Addison.', 'Addison primer: pigmentasi bibir dan mukosa, disertai lemah, hipotensi postural, hiponatremia.', 'Pembesaran gingiva efek obat seperti fenitoin, bukan tanda Addison.', 'Goiter tanda oral hipertiroid (Graves), bukan Addison.', 'Diastema tanda akromegali (dan thalassemia), bukan Addison.'] },
    { q: 'Penyebab tersering sindrom Cushing adalah…', o: ['Tumor tiroid', 'Obat steroid', 'Defisiensi yodium', 'Autoimun adrenal', 'Virus'], a: 1, ex: ['Tumor tiroid tidak disebut sebagai penyebab Cushing; Cushing itu kelebihan kortisol.', 'Cushing = kelebihan kortisol, tersering akibat obat steroid.', 'Defisiensi yodium penyebab hipotiroid, bukan Cushing.', 'Autoimun adrenal penyebab tersering Addison (kortisol kurang), kebalikan Cushing.', 'Virus tidak disebut sebagai penyebab Cushing; tersering justru obat steroid.'] },
    { q: 'Pada pasien hipoadrenal, sebelum tindakan invasif diberikan…', o: ['Epinefrin dosis tinggi', 'Steroid tambahan (±2× dosis, sesuai dokter)', 'Antikoagulan', 'Insulin', 'Tidak perlu apa-apa'], a: 1, ex: ['Epinefrin dosis tinggi tidak mencegah krisis adrenal; yang dibutuhkan steroid tambahan.', 'Steroid tambahan (±2× dosis, sesuai dokter) sebelum invasif mencegah krisis adrenal yang dipicu stres.', 'Antikoagulan tidak ada hubungannya dengan hipoadrenal dan malah menambah risiko perdarahan.', 'Insulin untuk diabetes, bukan untuk mencegah krisis adrenal.', 'Tanpa steroid tambahan, stres tindakan bisa memicu krisis adrenal (syok), yang ditangani hidrokortison IM/IV.'] },
    { q: 'Gambaran radiografi osteopetrosis adalah…', o: ['Radiolusen menyeluruh', 'Radiopasitas meningkat, batas kortikal-kanselus hilang', 'Trabekula granular dan lamina dura hilang', 'Pulpa besar dan email tipis', 'Tidak ada perubahan'], a: 1, ex: ['Radiolusen menyeluruh itu pola kekurangan mineral (osteoporosis, rakitis), kebalikan osteopetrosis.', 'Osteopetrosis (marble bone): gangguan osteoklas, radiopasitas naik, batas kortikal–kanselus hilang.', 'Trabekula granular dan lamina dura hilang itu gambaran hiperparatiroid.', 'Pulpa besar dan email tipis itu gambaran hipofosfatasia.', 'Osteopetrosis punya gambaran khas: radiopak, akar sulit terlihat, kanalis alveolaris inferior menonjol.'] },
    { q: 'Gambaran radiografi pada diabetes melitus adalah…', o: ['Brown tumor', 'Tidak ada lesi tulang khas; periodontitis berat dengan bone loss cepat', 'Marble bone', 'Makrognatia', 'Ground glass'], a: 1, ex: ['Brown tumor gambaran hiperparatiroid, bukan diabetes.', 'DM tidak punya lesi tulang khas; yang tampak periodontitis berat dengan bone loss cepat, terutama posterior.', 'Marble bone itu osteopetrosis (radiopasitas naik), bukan diabetes.', 'Makrognatia dan mandibula memanjang itu gambaran akromegali.', 'Ground glass tidak disebut di materi untuk DM; gambaran DM bukan lesi tulang khas tapi bone loss periodontal.'] },
    { q: 'Pasien risiko tinggi MRONJ adalah yang mendapat antiresorptif…', o: ['Dosis rendah 1 tahun', 'Dosis tinggi atau > 4 tahun, terutama IV/denosumab', 'Tidak pernah', 'Kalsium oral saja', 'Vitamin D saja'], a: 1, ex: ['Dosis rendah ≤4 tahun tanpa faktor risiko tambahan termasuk risiko rendah.', 'Risiko tinggi: antiresorptif dosis tinggi atau >4 tahun, terutama IV dan denosumab.', 'Tanpa antiresorptif berarti tidak masuk pembagian risiko MRONJ di materi.', 'Kalsium oral bukan antiresorptif, jadi tidak masuk kriteria risiko MRONJ.', 'Vitamin D bukan antiresorptif, jadi tidak masuk kriteria risiko MRONJ.'] },
    { q: 'Bila curiga MRONJ, dokter gigi sebaiknya…', o: ['Mengerok tulang yang terpapar', 'Tidak memanipulasi tulang; CHX 0,12%, antibiotik, rujuk bila luas', 'Mencabut semua gigi sekitar', 'Menghentikan obat sendiri', 'Mengabaikan'], a: 1, ex: ['Materi tegas: jangan manipulasi tulang yang terpapar; rujuk bila luas.', 'Jangan manipulasi tulang; kumur CHX 0,12%, amoksisilin ± klavulanat/metronidazol, rujuk bila luas/fraktur patologis.', 'Mencabut gigi sekitar justru tindakan invasif yang dihindari; materi memprioritaskan konservatif daripada ekstraksi.', 'Jangan hentikan obat sendiri; materi menyuruh konsul, terutama pada denosumab atau bisfosfonat IV.', 'MRONJ tidak boleh diabaikan: cek tulang terbuka, infeksi, pus, lalu tangani dan rujuk bila luas.'] }
  ]
});
