const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, cellBlob, person } = G;

function cell(x, y, r, insulinOK, resist, t, glu) {
  cellBlob(x, y, r, '#334155', '#1E293B', { nr: 0.3, wob: 0.05, phase: t });
  // receptors
  for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.35; const rx = x + Math.cos(a) * r, ry = y + Math.sin(a) * r; ctx.save(); ctx.translate(rx, ry); ctx.rotate(a + Math.PI / 2); ctx.fillStyle = resist ? '#64748B' : '#38BDF8'; ctx.fillRect(-4, -14, 8, 14); ctx.restore(); }
  // glucose entering
  for (let i = 0; i < 10; i++) { const ph = (t * 0.35 + i / 10) % 1; const a = -Math.PI / 2 + ((i % 6) - 2.5) * 0.35; const enter = insulinOK && !resist ? 1 : resist ? 0.25 : 0; const d = lerp(r + 90, enter > 0 && (i % 4 < enter * 4) ? r * 0.3 : r + 20, ph); const gx = x + Math.cos(a) * d, gy = y + Math.sin(a) * d; ctx.save(); ctx.translate(gx, gy); ctx.rotate(Math.PI / 6); ctx.beginPath(); for (let j = 0; j < 6; j++) { const aa = j / 6 * Math.PI * 2; j ? ctx.lineTo(Math.cos(aa) * 7, Math.sin(aa) * 7) : ctx.moveTo(7, 0); } ctx.closePath(); ctx.fillStyle = '#FBBF24'; ctx.fill(); ctx.restore(); }
}

defineModule({
  code: 'SK10-A', sk: 10, skName: 'DM, epilepsi, endokrin',
  title: 'Diabetes melitus: insulin, gula darah, dan kursi gigi',
  scenes: [
    {
      title: 'Insulin: kunci pintu gula', dur: 12,
      caps: [
        'Gula (glukosa) di darah perlu masuk ke sel untuk menjadi energi. Insulin dari sel β pankreas menempel ke reseptor dan "membuka pintu" untuk glukosa.',
        'Tipe 1 (5–10% kasus): sel β dihancurkan autoimun (antibodi GAD, IA-2), insulin hilang total. Biasanya < 25 tahun.',
        'Tipe 2 (90–95%): sel resisten terhadap insulin, lalu sel β kelelahan. Dewasa > 30 tahun, bertahap; terkait obesitas, kurang gerak, hipertensi, dislipidemia, PCOS, keluarga.',
        'Gestasional (2–5% kehamilan): resistensi insulin akibat hormon plasenta, terdiagnosis trimester 2–3; 30–50% menjadi tipe 2 dalam 10 tahun.'
      ],
      ask: 'Apa beda mekanisme DM tipe 1 dan tipe 2?',
      draw(G, p) {
        const t = performance.now() / 1000; const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const mode = [{ ins: true, res: false, l: 'Normal' }, { ins: false, res: false, l: 'Tipe 1: insulin tidak ada' }, { ins: true, res: true, l: 'Tipe 2: reseptor resisten' }, { ins: true, res: true, l: 'Gestasional: resisten (hormon plasenta)' }][k];
        cell(380, 360, 110, mode.ins, mode.res, t);
        if (mode.ins) for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.35; const ph = (t * 0.5 + i / 6) % 1; const d = lerp(240, 130, Math.min(1, ph * 1.4)); circle(380 + Math.cos(a) * d, 360 + Math.sin(a) * d, 7, '#34D399'); }
        text(mode.l, 380, 520, { size: 17, weight: 700, align: 'center', color: C.rose });
        // pancreas
        ctx.save(); ctx.translate(140, 180); ctx.beginPath(); ctx.ellipse(0, 0, 70, 24, -0.3, 0, Math.PI * 2); ctx.fillStyle = k === 1 ? '#57534E' : '#F9A8D4'; ctx.fill(); ctx.restore(); text('pankreas (sel β)', 140, 225, { size: 13, align: 'center', color: C.sub });
        if (k === 1) for (let i = 0; i < 5; i++) { const ph = (t * 0.5 + i / 5) % 1; text('Y', 100 + ph * 80, 160 + Math.sin(i) * 10, { size: 16, weight: 800, color: C.bad }); }
        text('● insulin   ⬡ glukosa', 380, 150, { size: 13, color: C.sub, align: 'center' });
        const T = [['Tipe 1', '5–10%', 'Autoimun, insulin absolut hilang; < 25 th'], ['Tipe 2', '90–95%', 'Resistensi lalu sel β lelah; > 30 th'], ['Gestasional', '2–5% kehamilan', 'Hormon plasenta; 30–50% → T2DM']];
        T.forEach((x, i) => { const on = (k === i + 1); panel(700, 150 + i * 116, 520, 100, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border }); text(x[0], 722, 186 + i * 116, { size: 19, weight: 700, color: C.rose }); text(x[1], 1200, 186 + i * 116, { size: 15, weight: 700, align: 'right', color: C.warn }); text(x[2], 722, 220 + i * 116, { size: 15 }); });
      }
    },
    {
      title: 'Jenis insulin: kapan mulai, berapa lama', dur: 12,
      caps: [
        'Tipe 1 butuh insulin seumur hidup (basal-bolus atau pompa). Tipe 2 pakai obat non-insulin, insulin bila perlu. Target HbA1c < 7%.',
        'Rapid-acting (lispro, aspart): onset 10–15 menit, kerja 3–5 jam. Short-acting (regular): 30–60 menit, 5–8 jam.',
        'Intermediate (NPH): 1–2 jam, 14–24 jam. Long-acting (glargine, detemir): tanpa puncak, > 24 jam. Penting untuk menebak kapan pasien rawan hipoglikemia.'
      ],
      ask: 'Insulin mana yang bekerja paling cepat, dan berapa onsetnya?',
      draw(G, p) {
        const x0 = 110, w = 1060, y0 = 160, h = 300; const hx = hr => x0 + hr / 26 * w;
        line(x0, y0 + h, x0 + w, y0 + h, C.sub, 1.5); [0, 4, 8, 12, 16, 20, 24].forEach(hh => text(hh + ' jam', hx(hh), y0 + h + 20, { size: 12, align: 'center', color: C.dim }));
        const I = [['Rapid (lispro, aspart)', 0.2, 1, 4, '#F87171', 1], ['Short (regular)', 0.75, 2.5, 6.5, '#FBBF24', 0.8], ['Intermediate (NPH)', 1.5, 6, 19, '#38BDF8', 0.6], ['Long (glargine, detemir)', 1.5, null, 26, '#34D399', 0.35]];
        I.forEach((c, i) => { const a = seg(p, 0.3 + i * 0.12, 0.45 + i * 0.12); if (a <= 0) return; ctx.beginPath(); for (let j = 0; j <= 200 * a; j++) { const hh = j / 200 * 26; let v; if (c[2] == null) v = hh < c[1] ? hh / c[1] * c[5] : hh < c[3] ? c[5] : 0; else v = hh < c[1] ? 0 : hh < c[2] ? (hh - c[1]) / (c[2] - c[1]) * c[5] : hh < c[3] ? c[5] * (1 - (hh - c[2]) / (c[3] - c[2])) : 0; const X = hx(hh), Y = y0 + h - v * h * 0.9; j ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.strokeStyle = c[4]; ctx.lineWidth = 3; ctx.stroke(); text(c[0], 900, 180 + i * 26, { size: 14, weight: 700, color: c[4] }); });
        alpha(seg(p, 0, 0.2), () => pill('Target HbA1c < 7%', 1200, 470, { align: 'right', size: 13 }));
      }
    },
    {
      title: 'Coba sendiri: boleh dicabut hari ini?', dur: 4, interactive: true,
      caps: 'Geser gula darah pasien sebelum tindakan. 80–180 mg/dL relatif aman; 200–250 hanya tindakan minor dengan hati-hati; > 250 tunda elektif. < 70 adalah hipoglikemia.',
      init(S) { S.ate = true; S.morn = true; },
      draw(G, p, t, S) {
        const g = ui.slider('glu', 70, 150, 700, 40, 350, 140, { step: 1, label: 'Gula darah pra-tindakan', fmt: v => Math.round(v) + ' mg/dL', bands: [[40, 70, C.bad], [70, 80, C.warn], [80, 180, C.ok], [180, 200, C.warn], [200, 250, '#F97316'], [250, 350, C.bad]] });
        if (ui.button('ate', 840, 140, 180, 40, 'Sudah makan + obat', { active: S.ate, size: 13 })) S.ate = !S.ate;
        if (ui.button('morn', 1030, 140, 190, 40, 'Jadwal pagi', { active: S.morn, size: 13 })) S.morn = !S.morn;
        let v;
        if (g < 70) v = ['HIPOGLIKEMIA', 'Gula < 70 mg/dL. Jangan mulai. Pasien sadar: 15 g karbohidrat cepat (jus, soda non-diet, glukosa). Tidak bisa menelan: D50 IV 50 mL atau glukagon 1 mg IM.', C.bad];
        else if (g < 80) v = ['WASPADA', 'Mendekati hipoglikemia. Beri karbohidrat, cek ulang sebelum mulai.', C.warn];
        else if (g <= 180) v = ['RELATIF AMAN', '80–180 mg/dL relatif aman untuk tindakan. Anestesi lokal, vasokonstriktor secukupnya, minimalkan stres.', C.ok];
        else if (g < 200) v = ['BATAS ATAS', 'Di atas 180: pertimbangkan dengan hati-hati, idealnya kembali ke 100–180.', C.warn];
        else if (g <= 250) v = ['HANYA TINDAKAN MINOR', '200–250 mg/dL: hanya tindakan minor, dengan hati-hati.', '#F97316'];
        else v = ['TUNDA ELEKTIF', '> 250 mg/dL: tunda tindakan elektif; konsul dokter. Waspadai DKA/HHS bila ada gejala.', C.bad];
        panel(70, 230, 700, 270, { fill: C.panel, stroke: v[2] });
        text(v[0], 94, 276, { size: 28, weight: 800, color: v[2] }); wrap(v[1], 94, 300, 650, { size: 17, lh: 24 });
        panel(800, 230, 420, 270, { fill: C.panel });
        text('Checklist sebelum tindakan', 820, 262, { size: 15, weight: 700, color: C.rose });
        [['Sudah makan dan minum obat/insulin biasa', S.ate], ['Jadwal pagi, tidak menunggu lama', S.morn], ['Cek gula, riwayat hipoglikemia, waktu insulin', true], ['Glukosa oral dan glukometer siap', true]].forEach((c, i) => { text(c[1] ? '✓' : '✕', 826, 304 + i * 46, { size: 18, weight: 800, color: c[1] ? C.ok : C.bad }); wrap(c[0], 852, 290 + i * 46, 350, { size: 14, lh: 18 }); });
        if (!S.ate) text('Belum makan → risiko hipoglikemia saat tindakan', 1010, 492, { size: 13, color: C.bad, align: 'center' });
      }
    },
    {
      title: 'Manifestasi oral diabetes', dur: 13,
      caps: [
        'Xerostomia: poliuria → dehidrasi → saliva turun → kandidiasis, karies permukaan halus, mulut lengket/panas.',
        'Infeksi dan luka: ulkus lama sembuh, kandidiasis, lichen planus/lichenoid, mukormikosis pada kasus berat.',
        'Periodontal: gingivitis, abses periodontal, periodontitis cepat progresif. Hubungannya dua arah: periodontitis memperburuk kontrol gula, dan sebaliknya.',
        'Saraf dan lain-lain: burning mouth, sialadenosis, lidah geografik; risiko kanker mulut sedikit naik.'
      ],
      ask: 'Jelaskan hubungan dua arah antara periodontitis dan kontrol gula.',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999)); const t = performance.now() / 1000;
        const Q = [['Xerostomia', ['Poliuria → dehidrasi → saliva turun', 'Kandidiasis, karies permukaan halus', 'Mulut lengket / panas']], ['Infeksi & luka', ['Ulkus lama sembuh', 'Kandidiasis; lichen planus/lichenoid', 'Mukormikosis (berat)']], ['Periodontal', ['Gingivitis, abses periodontal', 'Periodontitis cepat progresif', 'Hubungan dua arah dengan gula']], ['Saraf & lain', ['Burning mouth', 'Sialadenosis, lidah geografik', 'Risiko kanker mulut sedikit naik']]];
        Q.forEach((q, i) => { const on = i === k; const X = 70 + (i % 2) * 290, Y = 140 + Math.floor(i / 2) * 185; panel(X, Y, 270, 170, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border }); alpha(on ? 1 : 0.4, () => { text(q[0], X + 16, Y + 30, { size: 17, weight: 700, color: C.rose }); q[1].forEach((l, j) => wrap('• ' + l, X + 16, Y + 46 + j * 38, 240, { size: 13, lh: 17 })); }); });
        if (k === 2) {
          const cx = 950, cy = 320, R = 120; const a = (t * 0.8) % (Math.PI * 2);
          circle(cx, cy, R, null, C.border, 2);
          panel(cx - 90, cy - R - 30, 180, 56, { fill: C.panel, stroke: C.warn }); text('Gula tinggi', cx, cy - R + 4, { size: 16, weight: 700, align: 'center', color: C.warn });
          panel(cx - 90, cy + R - 26, 180, 56, { fill: C.panel, stroke: C.bad }); text('Periodontitis', cx, cy + R + 8, { size: 16, weight: 700, align: 'center', color: C.bad });
          circle(cx + Math.cos(a) * R, cy + Math.sin(a) * R, 9, C.rose);
          text('memperparah', cx + R + 20, cy, { size: 13, color: C.sub }); text('memperparah', cx - R - 100, cy, { size: 13, color: C.sub });
        } else {
          const P = G.mouth(950, 330, 0.85, { mucosa: k === 0 ? '#D9A0A8' : undefined });
          if (k === 0 || k === 1) for (let i = 0; i < 6; i++) ellipse(P.tongue[0] - 40 + i * 16, P.tongue[1] + (i % 2) * 8, 8, 5, i, rgba('#F8FAFC', 0.85));
          if (k === 3) { ctx.save(); ctx.strokeStyle = '#F8FAFC'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(P.tongue[0] - 10, P.tongue[1], 30, 14, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
        }
      }
    },
    {
      title: 'Memantau kontrol gula', dur: 10,
      caps: [
        'HbA1c mencerminkan rata-rata gula 3 bulan: < 7% baik, > 8% buruk. Bisa keliru pada anemia berat atau hemoglobinopati.',
        'Fruktosamin mencerminkan 2–4 minggu. SMBG (glukometer) wajib bagi pengguna insulin.',
        'Glukosa pra-perawatan ideal 100–180 mg/dL. Skrining ADA: usia ≥ 45 tahun tiap 3 tahun, lebih dini bila BMI > 25 dengan faktor risiko.'
      ],
      ask: 'Berapa target HbA1c, dan berapa lama periode yang dicerminkannya?',
      draw(G, p) {
        const v = lerp(5.5, 9.5, (Math.sin(performance.now() / 1500) + 1) / 2);
        const x = 100, w = 600; text('HbA1c', x, 170, { size: 18, weight: 700 });
        [[4, 7, C.ok], [7, 8, C.warn], [8, 12, C.bad]].forEach(b => { const a = x + (b[0] - 4) / 8 * w, c = x + (b[1] - 4) / 8 * w; rr(a, 190, c - a, 26, 4); ctx.fillStyle = rgba(b[2], 0.55); ctx.fill(); });
        circle(x + (v - 4) / 8 * w, 203, 13, C.text); text(v.toFixed(1).replace('.', ',') + '%', x + w, 170, { size: 18, weight: 700, align: 'right', color: C.rose });
        text('< 7% baik', x + 1.5 / 8 * w, 240, { size: 13, align: 'center', color: C.ok }); text('> 8% buruk', x + 6 / 8 * w, 240, { size: 13, align: 'center', color: C.bad });
        const T = [['HbA1c', '±3 bulan', 0], ['Fruktosamin', '2–4 minggu', 0.33], ['SMBG (glukometer)', 'saat itu; wajib pengguna insulin', 0.4]];
        T.forEach((x, i) => alpha(seg(p, x[2], x[2] + 0.12), () => { panel(800, 150 + i * 90, 420, 76, { fill: C.panel }); text(x[0], 820, 182 + i * 90, { size: 17, weight: 700, color: C.rose }); text(x[1], 820, 208 + i * 90, { size: 14 }); }));
        alpha(seg(p, 0.66, 0.8), () => { panel(100, 300, 600, 180, { fill: C.panel }); wrap('Glukosa pra-perawatan ideal 100–180 mg/dL. Skrining ADA: ≥ 45 tahun tiap 3 tahun; lebih dini bila BMI > 25 dengan faktor risiko. HbA1c bisa keliru pada anemia berat/hemoglobinopati.', 120, 320, 560, { size: 16, lh: 23 }); });
      }
    },
    {
      title: 'Kegawatdaruratan diabetes', dur: 14,
      caps: [
        'Hipoglikemia (< 70 mg/dL): lapar, lemah, pucat, keringat dingin, berdebar; sedang bingung; berat tidak sadar, kejang.',
        'Tatalaksana: sadar → 15 g karbohidrat cepat. Tidak bisa menelan → D50 IV 50 mL atau glukagon 1 mg IM, O₂, panggil bantuan. Observasi ≥ 1 jam, dampingi pulang.',
        'DKA: DM tidak terkontrol + infeksi/trauma; napas Kussmaul, bau aseton, mual, nyeri perut, dehidrasi. HHS (lebih sering tipe 2): haus berat, dehidrasi berat, bingung hingga koma, tanpa ketoasidosis bermakna. Keduanya: hentikan perawatan, rujuk IGD.'
      ],
      ask: 'Apa tatalaksana hipoglikemia bila pasien tidak bisa menelan?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const lp = (p * 3) % 1;
        const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 220);
        const E = [['Hipoglikemia', '< 70 mg/dL', ['Lapar, lemah, pucat, keringat dingin, berdebar', 'Sedang: bingung', 'Berat: tidak sadar, kejang'], C.warn], ['Tatalaksana hipoglikemia', '', ['Sadar: 15 g karbohidrat cepat', 'Tak bisa menelan: D50 IV 50 mL / glukagon 1 mg IM', 'O₂, panggil bantuan, IGD bila berat', 'Observasi ≥ 1 jam, dampingi pulang'], C.ok], ['DKA vs HHS', '', ['DKA: Kussmaul, bau aseton, nyeri perut, dehidrasi', 'HHS: haus & dehidrasi berat, bingung → koma', 'HHS lebih sering tipe 2', 'Hentikan perawatan, rujuk IGD'], C.bad]];
        E.forEach((e, i) => {
          const on = i <= k, cur = i === k;
          const X = 70 + i * 390, lift = cur ? (1 - seg(lp, 0, 0.2)) * 12 : 0;
          if (i < 2) arrow(X + 372, 320, X + 388, 320, { p: i < k ? 1 : 0, color: e[3], head: 7 });
          alpha(on ? 1 : 0.24, () => {
            panel(X, 140 + lift, 370, 360, { fill: cur ? '#2A1A24' : C.panel, stroke: cur ? rgba(e[3], 0.7 + 0.3 * pulse) : C.border });
            text(e[0], X + 20, 178 + lift, { size: 19, weight: 700, color: e[3] });
            if (e[1]) text(e[1], X + 350, 178 + lift, { size: 15, weight: 700, align: 'right', color: e[3] });
            let y = 204 + lift;
            e[2].forEach((l, j) => {
              const ba = cur ? seg(lp, j * 0.12, j * 0.12 + 0.22) : 1;
              alpha(ba, () => { circle(X + 26, y + 10, 5, e[3]); y += wrap(l, X + 40, y, 310, { size: 15, lh: 20 }) + 16; });
            });
          });
        });
      }
    },
    {
      title: 'Modifikasi perawatan dental', dur: 14,
      caps: [
        'Evaluasi: terkontrol tanpa komplikasi → rutin; tidak terkontrol/komplikasi → konsul dokter; gejala akut → tunda elektif. Polifagia, poliuria, polidipsia, BB turun → rujuk Sp.PD.',
        'Jadwal pagi, hindari menunggu lama, pasien sudah makan dan minum obat. Sedasi/puasa: atur insulin dengan dokter.',
        'Anestesi: epinefrin 1:100.000 aman; maksimal 2 karpul bila ada penyakit jantung. Hindari aspirin/NSAID bersama sulfonilurea. Profilaksis antibiotik umumnya tidak perlu.',
        'Pasca tindakan: jangan lewatkan makan; parasetamol/ibuprofen (kecuali nefropati); amoksisilin atau klindamisin bila ada indikasi; pantau luka. Steroid menaikkan gula: pantau ketat.'
      ],
      ask: 'Mengapa aspirin/NSAID dihindari pada pasien yang minum sulfonilurea?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const lp = (p * 4) % 1;
        const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 240);
        const P = [['Evaluasi', ['Terkontrol: rutin', 'Tidak terkontrol: konsul', 'Gejala akut: tunda elektif', '3P + BB turun: rujuk Sp.PD']], ['Jadwal', ['Pagi hari', 'Tidak menunggu lama', 'Sudah makan + obat', 'Sedasi/puasa: atur insulin']], ['Anestesi & obat', ['Epinefrin 1:100.000 aman', 'Maks 2 karpul bila jantung', 'Hindari aspirin/NSAID + sulfonilurea (hipoglikemia)', 'Profilaksis umumnya tidak perlu']], ['Sesudah', ['Jangan lewatkan makan', 'Parasetamol/ibuprofen (bukan nefropati)', 'Amoksisilin/klindamisin bila indikasi', 'Steroid naikkan gula']]];
        P.forEach((x, i) => {
          const cur = i === k, seen = i <= k;
          const X = 70 + i * 290, lift = cur ? (1 - seg(lp, 0, 0.2)) * 12 : 0;
          if (i < 3) arrow(X + 272, 320, X + 288, 320, { p: i < k ? 1 : 0, color: C.maroon2, head: 7 });
          alpha(seen ? 1 : 0.35, () => {
            panel(X, 140 + lift, 270, 360, { fill: cur ? '#2A1A24' : C.panel, stroke: cur ? rgba(C.maroon2, 0.7 + 0.3 * pulse) : C.border });
            text(x[0], X + 18, 176 + lift, { size: 19, weight: 700, color: C.rose });
            let y = 198 + lift;
            x[1].forEach((l, j) => {
              const ba = cur ? seg(lp, j * 0.1, j * 0.1 + 0.2) : 1;
              alpha(ba, () => { circle(X + 24, y + 9, 4, cur ? C.maroon2 : C.dim); y += wrap(l, X + 36, y, 220, { size: 15, lh: 20 }) + 16; });
            });
          });
        });
      }
    }
  ],
  quiz: [
    { q: 'DM tipe 1 disebabkan oleh…', o: ['Resistensi insulin', 'Destruksi sel β autoimun sehingga insulin hilang', 'Hormon plasenta', 'Kelebihan kortisol', 'Obesitas saja'], a: 1, ex: ['Resistensi insulin mekanisme DM tipe 2 (dan gestasional), bukan tipe 1.', 'DM tipe 1: destruksi sel β autoimun (GAD, IA-2), insulin absolut hilang, biasanya onset <25 tahun.', 'Hormon plasenta penyebab resistensi insulin pada DM gestasional.', 'Kelebihan kortisol itu sindrom Cushing, bukan penyebab DM tipe 1.', 'Obesitas faktor risiko DM tipe 2, bukan penyebab tipe 1.'] },
    { q: 'Gula darah yang relatif aman untuk tindakan bedah mulut adalah…', o: ['40–60 mg/dL', '80–180 mg/dL', '200–250 mg/dL', '> 250 mg/dL', 'Berapa pun'], a: 1, ex: ['40–60 mg/dL di bawah 70, artinya hipoglikemia; tindakan malah berbahaya.', 'Gula 80–180 mg/dL relatif aman untuk bedah mulut.', '200–250 mg/dL cuma boleh tindakan minor dengan hati-hati.', '>250 mg/dL: tunda tindakan elektif.', 'Ada batasnya: aman 80–180, 200–250 minor saja, >250 tunda.'] },
    { q: 'Pasien sadar mengalami hipoglikemia di kursi gigi. Langkah pertama?', o: ['Beri insulin', 'Beri 15 g karbohidrat cepat (jus, soda non-diet, glukosa)', 'Lanjutkan tindakan', 'Beri aspirin', 'Suruh pulang sendiri'], a: 1, ex: ['Insulin malah menurunkan gula darah lagi, jadi memperparah hipoglikemia.', 'Pasien sadar: 15 g karbohidrat cepat (jus, soda non-diet, glukosa), lalu observasi dan dampingi pulang.', 'Tindakan dihentikan dulu, baru beri glukosa oral.', 'Aspirin bukan penanganan hipoglikemia; malah dihindari bersama sulfonilurea.', 'Jangan pulang sendiri; observasi ≥1 jam dan dampingi pulang.'] },
    { q: 'Insulin dengan onset 10–15 menit adalah…', o: ['Glargine', 'NPH', 'Lispro / aspart', 'Regular', 'Detemir'], a: 2, ex: ['Glargine long-acting: tanpa puncak, kerja >24 jam.', 'NPH intermediate: onset 1–2 jam, kerja 14–24 jam.', 'Lispro/aspart rapid-acting: onset 10–15 menit, kerja 3–5 jam.', 'Regular short-acting: onset 30–60 menit, kerja 5–8 jam.', 'Detemir long-acting seperti glargine, tanpa puncak.'] },
    { q: 'Target HbA1c pada pasien DM adalah…', o: ['< 7%', '> 8%', '10%', '15%', 'Tidak ada target'], a: 0, ex: ['Target HbA1c <7% (kontrol baik), cerminan gula rata-rata 3 bulan.', 'HbA1c >8% justru kontrol buruk.', '10% jauh di atas 8%, artinya kontrol buruk.', '15% sangat buruk; targetnya <7%.', 'Ada target: HbA1c <7%.'] },
    { q: 'Napas Kussmaul dan bau aseton mengarah ke…', o: ['Hipoglikemia', 'DKA (ketoasidosis diabetik)', 'HHS tanpa keton', 'Hiperventilasi cemas', 'Asma'], a: 1, ex: ['Hipoglikemia gejalanya lapar, keringat dingin, berdebar, bingung, tanpa bau aseton.', 'DKA: napas Kussmaul, bau aseton, mual, nyeri perut, dehidrasi; hentikan perawatan, rujuk IGD.', 'HHS lebih sering tipe 2, dehidrasi berat, tanpa ketoasidosis bermakna jadi tanpa bau aseton.', 'Hiperventilasi cemas tidak berbau aseton dan bukan kegawatan diabetes.', 'Asma gejalanya mengi dan sesak, bukan napas Kussmaul berbau aseton.'] },
    { q: 'Batas epinefrin pada pasien DM dengan penyakit jantung adalah…', o: ['Tanpa batas', 'Maksimal 2 karpul (1:100.000)', '10 karpul', 'Dilarang total', '1:10.000'], a: 1, ex: ['Ada batasnya: maksimal 2 karpul bila ada penyakit jantung.', 'Epinefrin 1:100.000 aman, tapi dibatasi 2 karpul bila ada penyakit jantung.', '10 karpul jauh melebihi batas 2 karpul pada penyakit jantung.', 'Tidak dilarang; epinefrin 1:100.000 aman dengan batas 2 karpul.', 'Konsentrasi yang dipakai di materi 1:100.000, bukan 1:10.000.'] }
  ]
});
