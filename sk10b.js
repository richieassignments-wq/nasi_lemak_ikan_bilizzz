const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, person, mouth } = G;

function brain(cx, cy, s, act, t, mode) {
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 160, 115, 0, 0, Math.PI * 2); ctx.fillStyle = '#3B2A3A'; ctx.fill(); ctx.strokeStyle = '#F9A8D4'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = rgba('#F9A8D4', 0.35); ctx.lineWidth = 2; for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.moveTo(-140 + i * 50, -80); ctx.quadraticCurveTo(-120 + i * 50, 0, -140 + i * 50, 80); ctx.stroke(); }
  line(0, -115, 0, 115, rgba('#F9A8D4', 0.4), 2);
  // neurons
  for (let i = 0; i < 40; i++) {
    const x = -130 + (i * 53) % 260, y = -80 + (i * 37) % 160;
    let on = 0;
    if (mode === 'focal') on = Math.hypot(x + 70, y + 20) < 40 + act * 40 ? 0.5 + 0.5 * Math.sin(t * 20 + i) : 0;
    else if (mode === 'spread') on = Math.hypot(x + 70, y + 20) < 40 + act * 260 ? 0.5 + 0.5 * Math.sin(t * 20 + i) : 0;
    else if (mode === 'gen') on = act * (0.5 + 0.5 * Math.sin(t * 20 + i));
    else on = 0.15 * (0.5 + 0.5 * Math.sin(t * 2 + i * 1.7));
    circle(x, y, 5 + on * 4, mix('#475569', '#FDE047', on));
  }
  ctx.restore();
}

defineModule({
  code: 'SK10-B', sk: 10, skName: 'DM, epilepsi, endokrin',
  title: 'Epilepsi dan kasus lidah tergigit',
  scenes: [
    {
      title: 'Kejang = listrik otak yang berlebihan', dur: 13,
      caps: [
        'Normalnya neuron otak menyala bergantian dan teratur.',
        'Pada kejang fokal, lonjakan listrik dimulai dari satu area. Bisa tetap sadar (fokal sederhana) atau kesadaran terganggu dengan automatisme seperti mengunyah, menjilat bibir (fokal kompleks, tersering pada dewasa, lobus temporal/frontal).',
        'Lonjakan bisa menjalar ke seluruh otak (Jacksonian march) dan menjadi kejang umum.',
        'Kejang umum tonik-klonik: hilang sadar mendadak, kaku (tonik), lalu menyentak (klonik). Bisa menggigit lidah dan inkontinensia. Bila berlanjut terus: status epileptikus.'
      ],
      ask: 'Apa ciri kejang tonik-klonik, dan cedera oral apa yang sering terjadi?',
      draw(G, p) {
        const t = performance.now() / 1000; const k = Math.min(3, Math.floor(p * 4 * 0.999)); const lp = (p * 4) % 1;
        const mode = ['none', 'focal', 'spread', 'gen'][k];
        brain(400, 330, 1.3, k === 1 ? lp : k === 2 ? lp : 1, t, mode);
        const lab = ['Normal: menyala bergantian', 'Fokal: mulai dari satu area', 'Menjalar ke seluruh otak', 'Umum tonik-klonik'];
        text(lab[k], 400, 510, { size: 18, weight: 700, align: 'center', color: k ? C.warn : C.ok });
        // EEG trace
        panel(760, 160, 460, 200, { fill: '#0F172A' }); text('EEG', 780, 186, { size: 13, color: C.sub });
        ctx.beginPath(); for (let i = 0; i <= 420; i++) { const x = 780 + i, ph = i / 420; let v = Math.sin(i * 0.15 + t * 6) * 8 + Math.sin(i * 0.4) * 4; if (k >= 1 && ph > 0.4) v += Math.sin(i * 0.9 + t * 30) * (k === 3 ? 60 : 30) * (k >= 2 ? 1 : 0.6); ctx[i ? 'lineTo' : 'moveTo'](x, 270 + v); } ctx.strokeStyle = k ? C.warn : C.ok; ctx.lineWidth = 2; ctx.stroke();
        text(k ? 'discharge epileptiform' : 'irama normal', 1000, 350, { size: 13, align: 'center', color: k ? C.warn : C.ok });
        if (k === 3) { panel(760, 380, 460, 120, { fill: '#2A1A24', stroke: C.maroon2 }); wrap('Tonik: kaku → klonik: menyentak. Gigit lidah, inkontinensia. Berlanjut = status epileptikus.', 780, 400, 420, { size: 16, lh: 22 }); }
      }
    },
    {
      title: 'Klasifikasi ILAE dan penyebab', dur: 12,
      caps: [
        'ILAE membagi dalam tiga level: tipe kejang (fokal, umum, tidak diketahui) → tipe epilepsi (umum, fokal, kombinasi, tidak diketahui) → sindrom epilepsi.',
        'Penyebab: struktural (stroke, trauma kepala, tumor, malformasi), metabolik (hipoglikemia, elektrolit, asidosis), genetik (misal JME), imun (ensefalitis autoimun), infeksi (meningitis, ensefalitis, HIV, toksoplasmosis), atau tidak diketahui.',
        'Tipe lain: absence (hilang sadar beberapa detik, melamun, tanpa bingung pasca-kejang, membaik sebelum dewasa) dan fotosensitif (dipicu cahaya strobo).'
      ],
      ask: 'Sebutkan tiga level klasifikasi ILAE.',
      draw(G, p) {
        const L = ['Tipe kejang', 'Tipe epilepsi', 'Sindrom epilepsi'];
        L.forEach((l, i) => { const a = seg(p, i * 0.1, i * 0.1 + 0.12); alpha(a, () => { panel(70 + i * 250, 140, 220, 60, { fill: C.maroon }); text('Level ' + (i + 1), 180 + i * 250, 164, { size: 12, align: 'center', color: C.rose }); text(l, 180 + i * 250, 188, { size: 16, weight: 700, align: 'center' }); if (i < 2) arrow(290 + i * 250, 170, 318 + i * 250, 170, { color: C.maroon2 }); }); });
        const Cz = [['Struktural', 'Stroke, trauma, tumor, malformasi'], ['Metabolik', 'Hipoglikemia, elektrolit, asidosis'], ['Genetik', 'Mutasi; JME'], ['Imun', 'Ensefalitis autoimun, paraneoplastik'], ['Infeksi', 'Meningitis, ensefalitis, HIV, toksoplasma'], ['Tidak diketahui', 'Evaluasi lengkap tanpa sebab']];
        Cz.forEach((c, i) => alpha(seg(p, 0.33 + i * 0.05, 0.43 + i * 0.05), () => { const X = 70 + (i % 3) * 250, Y = 230 + Math.floor(i / 3) * 96; panel(X, Y, 230, 84, { fill: C.panel }); text(c[0], X + 16, Y + 28, { size: 15, weight: 700, color: C.rose }); wrap(c[1], X + 16, Y + 40, 200, { size: 13, lh: 17 }); }));
        alpha(seg(p, 0.66, 0.8), () => { panel(840, 140, 380, 360, { fill: C.panel }); text('Tipe kejang lain', 860, 174, { size: 16, weight: 700, color: C.rose }); [['Absence', 'Hilang sadar beberapa detik; melamun; tanpa bingung pasca-kejang'], ['Fotosensitif', 'Dipicu cahaya strobo / pola kontras tinggi'], ['Fokal kompleks', 'Tersering dewasa; aura; automatisme']].forEach((r, i) => { text(r[0], 860, 216 + i * 96, { size: 15, weight: 700 }); wrap(r[1], 860, 226 + i * 96, 340, { size: 14, lh: 18, color: C.sub }); }); });
      }
    },
    {
      title: 'Obat antiepilepsi dan mulut', dur: 6, interactive: true,
      caps: 'Klik tiap obat antiepilepsi (AED) untuk melihat efek yang penting bagi dokter gigi.',
      init(S) { S.d = 0; },
      draw(G, p, t, S) {
        const D = [['Fenitoin', 'Pembesaran gingiva, hirsutisme, ataksia, leukopenia', 'ging'], ['Karbamazepin', 'Xerostomia, leukopenia, trombositopenia, anemia aplastik', 'dry'], ['Asam valproat', 'Perdarahan/petekie, agregasi trombosit turun; hindari bila sumsum/hati bermasalah', 'bleed'], ['Lamotrigin', 'Ruam, sindrom Stevens–Johnson', 'rash'], ['Fenobarbital', 'Sedasi, induksi enzim hati', 'sed'], ['Topiramat, levetirasetam', 'Gangguan kognitif; levetirasetam banyak jadi lini pertama', 'sed'], ['Benzodiazepin, gabapentin', 'Sedasi, kelelahan', 'sed']];
        D.forEach((d, i) => { if (ui.button('d' + i, 70, 140 + i * 52, 300, 44, d[0], { active: S.d === i, size: 14 })) S.d = i; });
        const d = D[S.d];
        const P = mouth(780, 300, 0.9, { gingivaU: d[2] === 'ging' ? '#E06C7A' : undefined, gingivaL: d[2] === 'ging' ? '#E06C7A' : undefined, mucosa: d[2] === 'dry' ? '#D9B4B8' : undefined });
        if (d[2] === 'ging') { ellipse(780, P.gingU[1] + 2, 112, 12, 0, rgba('#F472B6', 0.7)); ellipse(780, P.gingL[1] - 2, 112, 12, 0, rgba('#F472B6', 0.7)); text('gingiva membesar', 780, 410, { size: 14, weight: 700, align: 'center', color: '#F472B6' }); }
        if (d[2] === 'bleed') for (let i = 0; i < 14; i++) circle(680 + (i * 37) % 200, 250 + (i * 23) % 100, 3, '#7F1D1D');
        if (d[2] === 'rash') for (let i = 0; i < 10; i++) ellipse(700 + (i * 41) % 170, 290 + (i * 19) % 40, 10, 6, i, rgba('#DC2626', 0.5));
        if (d[2] === 'dry') for (let i = 0; i < 6; i++) line(720 + i * 22, 290, 730 + i * 22, 300, '#A8A29E', 2);
        panel(470, 430, 750, 70, { fill: '#2A1A24', stroke: C.maroon2 }); text(d[0], 490, 458, { size: 17, weight: 700, color: C.rose }); text(d[1], 490, 484, { size: 15 });
      }
    },
    {
      title: 'Modifikasi perawatan dental', dur: 13,
      caps: [
        'Pencetus kejang: cahaya berkedip, alkohol, kurang tidur, menstruasi, hipoglikemia, dan stres (tersering). Kurangi semuanya di klinik.',
        'Waktu: saat kondisi baik dan kejang jarang, 2–3 jam setelah minum obat antikejang. Pasien diminta melapor bila muncul aura. Sering kejang: konsul neurolog.',
        'Cegah cedera: mouth prop diikat ekstraoral, jauhkan instrumen. Anestesi lokal dosis dental tidak meningkatkan risiko kejang; lidokain IV dosis besar yang bisa memicu.'
      ],
      ask: 'Kapan waktu terbaik merawat pasien epilepsi?',
      draw(G, p) {
        const P = [['Pencetus', ['Cahaya berkedip', 'Alkohol, kurang tidur', 'Menstruasi, hipoglikemia', 'Stres (tersering)']], ['Waktu', ['Kondisi baik, kejang jarang', '2–3 jam setelah obat', 'Lapor bila aura', 'Sering kejang: konsul neurolog']], ['Cegah cedera & anestesi', ['Mouth prop diikat ekstraoral', 'Jauhkan instrumen', 'AL dosis dental aman', 'Lidokain IV dosis besar bisa picu kejang']]];
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        P.forEach((x, i) => { const on = i === k; const X = 70 + i * 390; panel(X, 140, 370, 360, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border }); alpha(on ? 1 : 0.4, () => { text(x[0], X + 20, 178, { size: 19, weight: 700, color: C.rose }); x[1].forEach((l, j) => { circle(X + 28, 222 + j * 60, 5, C.maroon2); text(l, X + 44, 228 + j * 60, { size: 16 }); }); }); });
        if (k === 0) { const t = performance.now() / 150; alpha(0.5 + 0.5 * Math.sin(t), () => circle(1180, 120, 10, '#FDE047')); }
      }
    },
    {
      title: 'Kejang di dental chair', dur: 14,
      caps: [
        'Saat kejang: hentikan perawatan, posisikan supine, lindungi pasien dari benda di sekitar. Jangan memasukkan apa pun ke mulut.',
        'Setelah kejang, bila tidak sadar: minta bantuan, miringkan pasien, jaga jalan napas, TTV, BLS, O₂, bawa ke IGD.',
        'Bila sadar: jalan napas, TTV, O₂, konsul dokter, observasi 1 jam.',
        'Status epileptikus: diazepam IV 5 mg/menit (maks 10 mg) atau midazolam, panggil bantuan.'
      ],
      ask: 'Berapa dosis diazepam IV pada status epileptikus?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999)); const t = performance.now() / 1000;
        // patient figure on chair, shaking during k=0
        const sh = k === 0 ? Math.sin(t * 30) * 4 : 0;
        ctx.save(); ctx.translate(330 + sh, 360); ctx.rotate(k === 1 ? 0 : 0);
        rr(-200, 40, 400, 24, 10); ctx.fillStyle = '#334155'; ctx.fill();
        if (k === 1) { ellipse(0, 10, 140, 34, 0, '#64748B'); circle(-160, 10, 30, '#94A3B8'); text('posisi miring', 0, 110, { size: 14, align: 'center', color: C.sub }); }
        else { rr(-160, 0, 300, 40, 18); ctx.fillStyle = '#64748B'; ctx.fill(); circle(-190, 18, 30, '#94A3B8'); }
        ctx.restore();
        if (k === 0) { for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(560 + i * 50, 300); ctx.rotate(0.5); ctx.fillStyle = '#CBD5E1'; ctx.fillRect(-4, -30, 8, 60); ctx.restore(); } arrow(560, 360, 680, 420, { color: C.warn }); text('jauhkan benda', 620, 460, { size: 14, color: C.warn, align: 'center' }); }
        const S = [['Saat kejang', ['Hentikan perawatan', 'Supine', 'Lindungi dari benda sekitar']], ['Tidak sadar', ['Minta bantuan', 'Miringkan, jalan napas', 'TTV, BLS, O₂ → IGD']], ['Sadar', ['Jalan napas, TTV, O₂', 'Konsul dokter', 'Observasi 1 jam']], ['Status epileptikus', ['Diazepam IV 5 mg/menit', 'Maksimal 10 mg', 'atau midazolam; panggil bantuan']]];
        const s = S[k]; panel(780, 150, 440, 330, { fill: '#2A1A24', stroke: k === 3 ? C.bad : C.maroon2 });
        text(s[0], 804, 192, { size: 22, weight: 800, color: k === 3 ? C.bad : C.rose });
        s[1].forEach((l, i) => { circle(812, 240 + i * 60, 6, C.maroon2); text(l, 830, 246 + i * 60, { size: 18 }); });
      }
    },
    {
      title: 'Kasus SK 10: luka di lidah', dur: 15,
      caps: [
        'Laki-laki 48 tahun, luka di tepi lidah kiri sejak 2 hari setelah tergigit saat kejang. Terapi epilepsi sejak setahun, mengeluh mulut kering, keluarga punya riwayat diabetes.',
        'Intraoral: ulserasi ireguler dalam di lateral lidah kiri 20 × 15 mm, nyeri tekan (+), perdarahan (−), indurasi (−).',
        'Diagnosis: ulkus traumatik akut akibat trauma mekanis saat kejang. Xerostomia: efek AED (misal karbamazepin) atau DM tidak terkontrol.',
        'DD: ulkus aftosa mayor; karsinoma sel skuamosa (bila persisten, indurasi). Prognosis baik, sembuh ±7–10 hari setelah penyebab hilang; bisa lambat bila efek obat atau DM tidak terkontrol.'
      ],
      ask: 'Apa dua kemungkinan penyebab xerostomia pada pasien SK 10?',
      draw(G, p) {
        const P = mouth(320, 330, 1.05, {});
        const u = seg(p, 0.25, 0.45);
        alpha(u, () => { ctx.beginPath(); const x = P.tongueL[0] + 24, y = P.tongueL[1]; for (let j = 0; j <= 16; j++) { const an = j / 16 * Math.PI * 2; const r = 22 + Math.sin(an * 4) * 5; j ? ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r * 0.75) : ctx.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r * 0.75); } ctx.closePath(); ctx.fillStyle = '#F5E6C8'; ctx.fill(); ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 3; ctx.stroke(); text('20 × 15 mm', x, y + 50, { size: 13, weight: 700, color: C.rose, align: 'center' }); });
        const R = [['Subjektif', 'Tergigit saat kejang 2 hari lalu; epilepsi 1 th; mulut kering; keluarga DM', 0], ['Objektif', 'Ulkus ireguler dalam 20×15 mm lateral kiri; nyeri tekan +, perdarahan −, indurasi −', 0.25], ['Diagnosis', 'Ulkus traumatik akut (trauma saat kejang); xerostomia: AED atau DM', 0.5], ['DD & prognosis', 'Aftosa mayor; SCC bila persisten/indurasi. Sembuh ±7–10 hari', 0.75]];
        R.forEach((r, i) => alpha(seg(p, r[2], r[2] + 0.1), () => { panel(640, 140 + i * 92, 580, 82, { fill: i === 2 ? '#2A1A24' : C.panel, stroke: i === 2 ? C.maroon2 : C.border }); text(r[0], 660, 168 + i * 92, { size: 16, weight: 700, color: C.rose }); wrap(r[1], 660, 180 + i * 92, 540, { size: 14, lh: 18 }); }));
      }
    },
    {
      title: 'Tatalaksana dan rujukan pasien SK 10', dur: 13,
      caps: [
        'Epilepsi dan diabetes: jangan hentikan obat sendiri; rujuk neurolog untuk evaluasi AED dan kontrol kejang; skrining glukosa darah dan HbA1c, rujuk Sp.PD bila mengarah DM.',
        'Ulkus dan xerostomia: hilangkan penyebab trauma, analgesik topikal, klorheksidin 0,12–0,2% bila kejang terkontrol, kontrol 7–14 hari. Hidrasi, saliva pengganti, permen karet xylitol.',
        'Rujukan: Sp.PD (skrining dan terapi DM), neurolog (kontrol kejang, ganti obat/dosis, cegah trauma ulang), Sp.PM bila ulkus tidak sembuh 2 minggu → biopsi.'
      ],
      ask: 'Kapan ulkus pasien ini harus dirujuk untuk biopsi?',
      draw(G, p) {
        const B = [['Epilepsi & DM', ['Jangan hentikan obat sendiri', 'Neurolog: evaluasi AED', 'Skrining glukosa + HbA1c', 'Sp.PD bila mengarah DM']], ['Ulkus & xerostomia', ['Hilangkan penyebab trauma', 'Analgesik topikal', 'CHX 0,12–0,2% bila kejang terkontrol', 'Hidrasi, saliva pengganti, xylitol', 'Kontrol 7–14 hari']], ['Rujukan', ['Sp.PD: skrining & terapi DM', 'Neurolog: kontrol kejang, cegah trauma ulang', 'Sp.PM: tidak sembuh 2 minggu → biopsi']]];
        B.forEach((b, i) => { const a = seg(p, i * 0.3, i * 0.3 + 0.15); const X = 70 + i * 390; alpha(a, () => { panel(X, 140, 370, 360, { fill: C.panel, stroke: i === 2 ? C.maroon2 : C.border }); text(b[0], X + 20, 178, { size: 19, weight: 700, color: C.rose }); let y = 204; b[1].forEach(l => { circle(X + 26, y + 9, 5, C.maroon2); y += wrap(l, X + 40, y, 310, { size: 15, lh: 20 }) + 18; }); }); });
      }
    }
  ],
  quiz: [
    { q: 'Ciri kejang tonik-klonik adalah…', o: ['Sadar penuh dengan sentakan satu tangan', 'Hilang sadar mendadak, kaku lalu menyentak', 'Melamun beberapa detik tanpa bingung', 'Hanya halusinasi bau', 'Tidak ada perubahan kesadaran'], a: 1, ex: ['Sadar dengan sentakan itu fokal sederhana, bisa menjalar (Jacksonian march).', 'Tonik-klonik: hilang sadar mendadak, kaku (tonik) lalu menyentak (klonik); bisa gigit lidah dan inkontinensia.', 'Melamun beberapa detik tanpa bingung pasca-kejang itu absence.', 'Gejala olfaktori (bau) saja termasuk fokal sederhana, pasien tetap sadar.', 'Tonik-klonik justru hilang sadar mendadak, bukan kesadaran tetap.'] },
    { q: 'Obat antiepilepsi yang menyebabkan pembesaran gingiva adalah…', o: ['Fenitoin', 'Lamotrigin', 'Levetirasetam', 'Gabapentin', 'Topiramat'], a: 0, ex: ['Fenitoin: pembesaran gingiva, hirsutisme, ataksia, leukopenia.', 'Lamotrigin efeknya ruam dan sindrom Stevens–Johnson, bukan pembesaran gingiva.', 'Levetirasetam efeknya gangguan kognitif; banyak jadi lini pertama.', 'Gabapentin efeknya sedasi dan kelelahan.', 'Topiramat efeknya gangguan kognitif, bukan pembesaran gingiva.'] },
    { q: 'AED yang menurunkan agregasi trombosit dan bisa menyebabkan petekie adalah…', o: ['Asam valproat', 'Fenitoin', 'Fenobarbital', 'Gabapentin', 'Lamotrigin'], a: 0, ex: ['Asam valproat menurunkan agregasi trombosit, jadi bisa perdarahan/petekie; hindari bila sumsum/hati bermasalah.', 'Fenitoin efeknya pembesaran gingiva dan leukopenia, bukan gangguan agregasi trombosit.', 'Fenobarbital efeknya sedasi dan induksi enzim hati.', 'Gabapentin efeknya sedasi dan kelelahan.', 'Lamotrigin efeknya ruam dan sindrom Stevens–Johnson.'] },
    { q: 'Waktu terbaik merawat pasien epilepsi adalah…', o: ['Saat aura muncul', '2–3 jam setelah minum obat antikejang, saat kondisi baik', 'Setelah begadang', 'Saat puasa panjang', 'Kapan saja'], a: 1, ex: ['Kalau aura muncul pasien harus lapor; itu tanda mau kejang, jadi jangan mulai tindakan.', 'Rawat saat kondisi baik dan kejang jarang, 2–3 jam setelah minum obat antikejang.', 'Kurang tidur termasuk pencetus kejang, jadi jangan dirawat setelah begadang.', 'Puasa panjang bisa bikin hipoglikemia, salah satu pencetus kejang.', 'Tidak bisa kapan saja: materi menyarankan 2–3 jam setelah obat antikejang saat kondisi baik.'] },
    { q: 'Penanganan saat pasien kejang di kursi gigi adalah…', o: ['Memasukkan sendok ke mulut', 'Hentikan perawatan, supine, lindungi dari benda sekitar', 'Menahan gerakan pasien sekuat tenaga', 'Memberi minum', 'Melanjutkan tindakan cepat'], a: 1, ex: ['Memasukkan benda ke mulut saat kejang berisiko cedera; materi cuma minta lindungi dari benda sekitar.', 'Saat kejang: hentikan perawatan, posisikan supine, lindungi dari benda sekitar.', 'Materi tidak menyuruh menahan gerakan; cukup lindungi pasien dari benda sekitar.', 'Memberi minum tidak ada di langkah materi; saat kejang hentikan, supine, lindungi, lalu jaga jalan napas.', 'Tindakan harus dihentikan saat pasien kejang, bukan dipercepat.'] },
    { q: 'Diagnosis ulkus pasien SK 10 adalah…', o: ['Karsinoma sel skuamosa', 'Ulkus traumatik akut akibat tergigit saat kejang', 'Ulkus TB', 'Stomatitis uremik', 'Herpes'], a: 1, ex: ['SCC cuma DD bila persisten dan ada indurasi; pada pasien ini indurasi negatif.', 'Ulkus traumatik akut: tergigit saat kejang 2 hari lalu, ulkus ireguler 20 × 15 mm, tanpa indurasi.', 'Ulkus TB butuh gejala sistemik (batuk kronis, keringat malam, BB turun) yang tidak ada di SK 10.', 'Stomatitis uremik butuh CKD dan napas amonia, tidak ada pada pasien SK 10.', 'Herpes tidak masuk DD materi; DD-nya ulkus aftosa mayor dan SCC oral.'] },
    { q: 'Ulkus pasien SK 10 dirujuk ke Sp.PM untuk biopsi bila…', o: ['Tidak sembuh dalam 2 minggu', 'Sembuh dalam 3 hari', 'Pasien minta', 'Nyeri tekan positif', 'Tidak berdarah'], a: 0, ex: ['Ulkus yang tidak sembuh 2 minggu dirujuk ke Sp.PM untuk biopsi.', 'Sembuh dalam 3 hari justru sesuai ulkus traumatik, tidak perlu biopsi.', 'Permintaan pasien bukan indikasi biopsi; patokannya ulkus tidak sembuh 2 minggu.', 'Nyeri tekan wajar pada ulkus traumatik akut, bukan alasan biopsi.', 'Tidak berdarah bukan alasan biopsi; patokannya tidak sembuh 2 minggu (atau ada indurasi).'] }
  ]
});
