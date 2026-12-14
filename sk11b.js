const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, mouth } = G;

function gauge(cx, cy, r, v, col, label, val) {
  ctx.lineWidth = 16; ctx.strokeStyle = '#334155'; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, 0); ctx.stroke();
  ctx.strokeStyle = col; ctx.beginPath(); ctx.arc(cx, cy, r, Math.PI, Math.PI + Math.PI * clamp(v, 0, 1)); ctx.stroke();
  const a = Math.PI + Math.PI * clamp(v, 0, 1); line(cx, cy, cx + Math.cos(a) * (r - 20), cy + Math.sin(a) * (r - 20), C.text, 3); circle(cx, cy, 7, C.text);
  text(label, cx, cy + 34, { size: 16, weight: 700, align: 'center', color: C.rose }); text(val, cx, cy + 58, { size: 14, align: 'center' });
}

const LES = {
  pseudo: { n: 'Kandidiasis pseudomembranosa', d: 'Plak putih yang BISA dikerok. Terapi nistatin topikal; flukonazol bila luas atau berat.', g: 1 },
  eritem: { n: 'Kandidiasis eritematosa', d: 'Bercak merah di palatum atau dorsum lidah. Terapi sama: nistatin topikal / flukonazol.', g: 1 },
  keilitis: { n: 'Keilitis angularis', d: 'Retak dan merah di sudut bibir; termasuk bentuk kandidiasis.', g: 1 },
  ohl: { n: 'Oral hairy leukoplakia (OHL)', d: 'Plak putih bergaris di tepi lateral lidah, TIDAK bisa dikerok. Virus Epstein–Barr. Biasanya tanpa terapi; penanda imun turun.', g: 1 },
  kaposi: { n: 'Sarkoma Kaposi', d: 'Makula/nodul ungu-merah, sering di palatum. HHV-8. Biopsi; rujuk onkologi dan dokter HIV.', g: 1 },
  lge: { n: 'Linear gingival erythema (LGE)', d: 'Garis merah di tepi gusi.', g: 1 },
  nug: { n: 'NUG / NUP', d: 'Nekrosis papila, nyeri, bau, tulang cepat rusak. Debridemen, irigasi, metronidazol, kebersihan mulut.', g: 1 }
};

defineModule({
  code: 'SK11-B', sk: 11, skName: 'Imunodefisiensi (HIV)',
  title: 'HIV: lab, stadium, dan manifestasi oral',
  scenes: [
    {
      title: 'Dua angka penting: CD4+ dan viral load', dur: 15,
      caps: [
        'Tes HIV: antibodi dan/atau antigen p24 (protein virus). Tes cepat atau antigen–antibodi generasi 4. Hasil reaktif dikonfirmasi dengan algoritma standar.',
        'CD4+ = jumlah sel T helper. Ibarat jumlah tentara penjaga. Turun berarti imun melemah; < 200 sel/mm³ = imunosupresi berat, kriteria AIDS.',
        'Viral load = jumlah RNA HIV (kopi/mL). Ibarat jumlah musuh. Tinggi berarti virus aktif; tak terdeteksi berarti ART efektif (virus masih ada). Dipakai memantau ART.',
        'Lab dasar lain: darah lengkap (anemia, leukopenia, trombositopenia), fungsi hati dan ginjal, skrining hepatitis B, C, dan TB.'
      ],
      ask: 'Apa arti viral load tidak terdeteksi?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const cd = lerp(0.9, 0.15, seg(p, 0.27, 0.45)); const vl = k >= 2 ? lerp(0.9, 0.03, seg(p, 0.55, 0.7)) : 0.6;
        alpha(k === 0 ? 1 : 0.35, () => { panel(70, 140, 300, 360, { fill: k === 0 ? '#2A1A24' : C.panel, stroke: k === 0 ? C.maroon2 : C.border }); text('Tes HIV', 220, 176, { size: 18, weight: 700, align: 'center', color: C.rose }); ['Antibodi dan/atau', 'antigen p24', 'Tes cepat / gen-4', 'Reaktif → konfirmasi'].forEach((l, i) => text(l, 220, 222 + i * 36, { size: 15, align: 'center' })); });
        alpha(k === 1 || k === 3 ? 1 : 0.6, () => gauge(560, 330, 120, cd, mix('#DC2626', '#60A5FA', cd), 'CD4+ (tentara)', Math.round(cd * 1000) + ' sel/mm³' + (cd < 0.2 ? '  → AIDS' : '')));
        alpha(k >= 2 ? 1 : 0.6, () => gauge(900, 330, 120, vl, mix('#22C55E', '#F43F5E', vl), 'Viral load (musuh)', vl < 0.05 ? 'tak terdeteksi' : 'tinggi'));
        if (k === 3) { panel(420, 420, 800, 80, { fill: C.panel }); wrap('Lab dasar: darah lengkap (anemia, leukopenia, trombositopenia) · fungsi hati & ginjal · skrining hepatitis B, C, TB', 440, 436, 760, { size: 15, lh: 21 }); }
      }
    },
    {
      title: 'Coba sendiri: alur tes HIV A1, A2, A3', dur: 6, interactive: true,
      caps: 'Klik tiap tes untuk mengganti hasilnya. Tes antibodi dikerjakan berurutan: A1 nonreaktif berhenti di situ; A1 reaktif lanjut A2; dua-duanya reaktif lanjut A3. Bila A1 reaktif tapi A2 nonreaktif, A1 dan A2 diulang dulu.',
      ask: 'Kapan hasil tes HIV dinyatakan positif menurut alur A1, A2, A3?',
      init(S) { S.r = [true, true, true]; },
      draw(G, p, t, S) {
        if (!S.r) S.r = [true, true, true];
        const [a1, a2, a3] = S.r;
        const one = a1 !== a2;
        const need3 = a1 || a2;
        const names = ['A1', 'A2', 'A3'];
        names.forEach((n, i) => {
          const off = i === 2 && !need3;
          alpha(off ? 0.35 : 1, () => {
            if (ui.button('t' + i, 90 + i * 220, 140, 200, 52, n + ': ' + (S.r[i] ? 'reaktif' : 'nonreaktif'), { active: S.r[i], size: 15 })) S.r[i] = !S.r[i];
          });
          if (i < 2) arrow(292 + i * 220, 166, 308 + i * 220, 166, { color: C.maroon2 });
        });
        let res, col, why;
        if (!a1 && !a2) { res = 'HIV negatif (nonreaktif)'; col = C.ok; why = 'A1 nonreaktif: hasil nonreaktif, A2 dan A3 tidak perlu. Bila ini hasil ulangan, A1 dan A2 sama-sama nonreaktif juga berarti negatif.'; }
        else if (a1 && a2 && a3) { res = 'HIV positif'; col = C.bad; why = 'A1, A2, dan A3 seluruhnya reaktif. Hanya pola ini yang dinyatakan HIV positif.'; }
        else if (one && !a3) { res = 'Berisiko'; col = C.warn; why = 'Hanya salah satu dari A1 atau A2 yang reaktif, sedangkan A3 nonreaktif. Hasilnya tidak konsisten.'; }
        else { res = 'Indeterminate'; col = C.warn; why = 'Pola ketiga tes tidak memenuhi kriteria HIV positif maupun HIV negatif.'; }
        if (a1 && !a2) { panel(90, 212, 640, 44, { fill: '#3B2A12', stroke: C.warn }); text('A1 reaktif, A2 nonreaktif → ulang A1 dan A2. Anggap tombol = hasil ulangan.', 108, 240, { size: 14, color: C.warn }); }
        panel(90, 272, 640, 228, { fill: C.panel, stroke: col });
        text('Hasil', 112, 306, { size: 14, color: C.sub });
        text(res, 112, 348, { size: 30, weight: 800, color: col });
        wrap(why, 112, 372, 596, { size: 16, lh: 22 });
        text('Positif = A1 + A2 + A3 semuanya reaktif', 112, 482, { size: 13, color: C.dim });
        panel(760, 140, 460, 360, { fill: C.panel });
        text('Tes lain yang perlu dikenal', 780, 172, { size: 16, weight: 700, color: C.rose });
        const L = [['ELISA', 'skrining antibodi; positif diulang, lalu dikonfirmasi'], ['Western blot', 'konfirmasi; ELISA + Western blot akurasi > 99%'], ['ELISA saliva', 'alternatif, sensitivitas 98%'], ['Ag/Ab combo', 'antigen p24 + antibodi sekaligus; penting di fase akut saat antibodi belum terbentuk'], ['PCR viral load', 'RNA HIV 40 sampai > 750.000 kopi/mL; pantau respons terapi']];
        let y = 196;
        L.forEach(l => { text(l[0], 780, y + 14, { size: 14, weight: 700 }); y += wrap(l[1], 910, y, 290, { size: 13, lh: 17, color: C.sub }) + 12; });
      }
    },
    {
      title: 'Coba sendiri: stadium CDC 2014', dur: 5, interactive: true,
      caps: 'Geser jumlah CD4+. Perhatikan stadium CDC 2014 dan apa artinya untuk perawatan gigi. Pasien skenario punya CD4+ 520.',
      init(S) {},
      draw(G, p, t, S) {
        const v = ui.slider('cd', 90, 160, 700, 0, 1000, 520, { step: 10, label: 'CD4+', fmt: v => v + ' sel/mm³', bands: [[0, 200, C.bad], [200, 500, C.warn], [500, 1000, C.ok]] });
        if (ui.button('sc', 840, 140, 200, 40, 'Pasien skenario (520)', { size: 13 })) ui.set('cd', 520);
        const st = v >= 500 ? 1 : v >= 200 ? 2 : 3; const col = [C.ok, C.warn, C.bad][st - 1];
        const T = [['Stadium 1', '≥ 500 (≥ 26%)'], ['Stadium 2', '200–499 (14–25%)'], ['Stadium 3 (AIDS)', '< 200 (< 14%) atau kondisi penentu AIDS']];
        T.forEach((r, i) => { const on = i + 1 === st; panel(90, 230 + i * 70, 520, 60, { fill: on ? '#2A1A24' : C.panel, stroke: on ? col : C.border }); text(r[0], 110, 266 + i * 70, { size: 16, weight: 700, color: on ? col : C.sub }); text(r[1], 300, 266 + i * 70, { size: 14, color: on ? C.text : C.dim }); });
        text('Stadium 0: infeksi awal · Tidak diketahui: data tidak cukup', 90, 460, { size: 13, color: C.dim });
        // soldiers
        panel(650, 230, 570, 270, { fill: C.panel, stroke: col });
        const n = Math.round(v / 50); for (let i = 0; i < 20; i++) circle(690 + (i % 10) * 50, 270 + Math.floor(i / 10) * 44, 14, i < n ? '#60A5FA' : rgba('#334155', 0.6));
        const M = st === 1 ? 'Fungsi imun relatif terjaga. Perawatan gigi rutin sesuai standar.' : st === 2 ? 'Imun mulai turun. Perhatikan lesi mulut; cek darah sebelum tindakan invasif.' : 'Imunosupresi berat. Antibiotik profilaksis diindikasikan; konsul dokter sebelum tindakan; tanda infeksi bisa samar.';
        wrap(M, 674, 370, 520, { size: 16, lh: 22 });
        if (v === 520) pill('pasien skenario: stadium 1', 1200, 480, { align: 'right', size: 12 });
      }
    },
    {
      title: 'Stadium klinis WHO: mulut jadi petunjuk', dur: 15,
      caps: [
        'Stadium 1 (asimtomatik): tanpa gejala, atau limfadenopati generalisata persisten.',
        'Stadium 2 (ringan): BB turun < 10%, ISPA atas berulang, herpes zoster, keilitis angularis, ulkus mulut berulang. Lesi mulut muncul sejak sini.',
        'Stadium 3 (lanjut): BB turun > 10%, diare kronis, demam > 1 bulan, kandidiasis oral menetap, OHL, TB paru, NUG/NUP, anemia/neutropenia/trombositopenia.',
        'Stadium 4 (AIDS): wasting, pneumonia Pneumocystis, kandidiasis esofagus, TB ekstraparu, sarkoma Kaposi, toksoplasmosis otak, ensefalopati HIV, limfoma.'
      ],
      ask: 'Sejak stadium WHO berapa lesi mulut mulai muncul?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const lp = (p * 4) % 1;
        const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 240);
        const W = [['1', 'Asimtomatik', ['Tanpa gejala', 'Limfadenopati generalisata persisten'], []], ['2', 'Ringan', ['BB turun < 10%', 'ISPA atas berulang', 'Herpes zoster'], ['Keilitis angularis', 'Ulkus mulut berulang']], ['3', 'Lanjut', ['BB turun > 10%, diare kronis', 'Demam > 1 bulan, TB paru', 'Anemia, neutropenia'], ['Kandidiasis oral menetap', 'OHL', 'NUG / NUP']], ['4', 'AIDS', ['Wasting, PCP', 'TB ekstraparu, toksoplasmosis', 'Ensefalopati, limfoma'], ['Kandidiasis esofagus', 'Sarkoma Kaposi']]];
        W.forEach((w, i) => {
          const on = i <= k, cur = i === k;
          const X = 70 + i * 290, lift = cur ? (1 - seg(lp, 0, 0.2)) * 12 : 0;
          if (i < 3) arrow(X + 272, 320, X + 288, 320, { p: i < k ? 1 : 0, color: C.maroon2, head: 7 });
          alpha(on ? 1 : 0.28, () => {
            panel(X, 140 + lift, 270, 360, { fill: cur ? '#2A1A24' : C.panel, stroke: cur ? rgba(C.maroon2, 0.7 + 0.3 * pulse) : C.border });
            text('Stadium ' + w[0], X + 135, 174 + lift, { size: 18, weight: 800, align: 'center', color: cur ? C.rose : C.sub });
            text(w[1], X + 135, 198 + lift, { size: 14, align: 'center', color: C.sub });
            let y = 226 + lift;
            w[2].forEach((l, j) => {
              const ba = cur ? seg(lp, j * 0.1, j * 0.1 + 0.2) : 1;
              alpha(ba, () => { y += wrap('• ' + l, X + 16, y, 240, { size: 13, lh: 17 }) + 6; });
            });
            if (w[3].length) {
              const ma = cur ? seg(lp, 0.35, 0.6) : 1;
              alpha(ma, () => {
                y += 6; text('Mulut', X + 16, y + 12, { size: 13, weight: 700, color: C.warn }); y += 22;
                w[3].forEach(l => { pill(l, X + 16, y + 10, { size: 12, fill: '#3B2A12', stroke: C.warn }); y += 32; });
              });
            }
          });
        });
      }
    },
    {
      title: 'Coba sendiri: kenali lesi mulut HIV', dur: 6, interactive: true,
      caps: 'Klik nama lesi kelompok 1 (paling kuat terkait HIV). Kunci: plak putih yang bisa dikerok = kandidiasis; tidak bisa dikerok di tepi lidah = OHL.',
      init(S) { S.l = 'pseudo'; },
      draw(G, p, t, S) {
        const keys = Object.keys(LES);
        keys.forEach((k, i) => { if (ui.button('l' + k, 70, 136 + i * 48, 300, 40, LES[k].n, { active: S.l === k, size: 12 })) S.l = k; });
        const P = mouth(720, 300, 0.95, {});
        const tt = performance.now() / 1000; const pulse = 0.7 + 0.3 * Math.sin(tt * 4);
        alpha(pulse, () => {
          if (S.l === 'pseudo') for (let i = 0; i < 7; i++) ellipse(P.tongue[0] - 40 + (i * 23) % 90, P.tongue[1] - 10 + (i * 13) % 30, 12, 7, i, '#F8FAFC');
          if (S.l === 'eritem') ellipse(P.palate[0], P.palate[1] + 10, 70, 18, 0, rgba('#DC2626', 0.75));
          if (S.l === 'keilitis') { circle(P.lipL[0] + 4, P.lipL[1], 12, null, '#DC2626', 4); circle(2 * 720 - P.lipL[0] - 4, P.lipL[1], 12, null, '#DC2626', 4); }
          if (S.l === 'ohl') { for (let i = 0; i < 5; i++) line(P.tongueL[0] + 6, P.tongueL[1] - 18 + i * 9, P.tongueL[0] + 30, P.tongueL[1] - 18 + i * 9, '#F1F5F9', 3); }
          if (S.l === 'kaposi') { ellipse(P.palate[0] + 30, P.palate[1] + 8, 26, 16, 0.3, '#7E22CE'); ellipse(P.palate[0] - 20, P.palate[1] + 14, 14, 10, 0, '#9333EA'); }
          if (S.l === 'lge') { ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(720, 300 - 52 * 0.95, 125, 8, 0, 0, Math.PI); ctx.stroke(); }
          if (S.l === 'nug') { for (let i = 0; i < 6; i++) { ctx.fillStyle = '#E7E5E4'; ctx.beginPath(); const x = 640 + i * 30, y = P.gingL[1] - 4; ctx.moveTo(x, y); ctx.lineTo(x + 14, y); ctx.lineTo(x + 7, y - 12); ctx.closePath(); ctx.fill(); } }
        });
        const l = LES[S.l];
        panel(420, 430, 800, 76, { fill: '#2A1A24', stroke: C.maroon2 }); text(l.n, 440, 456, { size: 16, weight: 700, color: C.rose }); wrap(l.d, 440, 466, 760, { size: 14, lh: 18 });
      }
    },
    {
      title: 'Tiga kelompok lesi mulut HIV', dur: 13,
      caps: [
        'Kelompok 1, kuat terkait HIV: kandidiasis, OHL, sarkoma Kaposi, limfoma non-Hodgkin, LGE, NUG, NUP.',
        'Kelompok 2, kurang sering: infeksi bakteri (MAC, M. tuberculosis), hiperpigmentasi melanotik, stomatitis nekrotikans, penyakit kelenjar ludah, purpura trombositopenik, ulserasi tidak spesifik, infeksi virus (HSV, HPV, VZV, CMV).',
        'Kelompok 3, terlihat pada HIV: infeksi bakteri dan jamur (kriptokokus, histoplasmosis), reaksi obat, neurologis (paresis fasial, neuralgia trigeminal), ulser aftosa berat. Lesi tak biasa atau tak membaik: pikirkan HIV dan rujuk.'
      ],
      ask: 'Sebutkan lesi kelompok 1 dan virus penyebab OHL serta sarkoma Kaposi.',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const G3 = [['Kelompok 1', 'Kuat terkait HIV', ['Kandidiasis', 'OHL (EBV)', 'Sarkoma Kaposi (HHV-8)', 'Limfoma non-Hodgkin', 'LGE, NUG, NUP']], ['Kelompok 2', 'Kurang sering', ['MAC, M. tuberculosis', 'Hiperpigmentasi melanotik', 'Kelenjar ludah, purpura', 'HSV, HPV, VZV, CMV']], ['Kelompok 3', 'Terlihat pada HIV', ['Jamur: kriptokokus, histoplasmosis', 'Reaksi obat', 'Paresis fasial, neuralgia trigeminal', 'Ulser aftosa berat']]];
        G3.forEach((g, i) => { const on = i === k; const X = 70 + i * 390; panel(X, 140, 370, 330, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border }); alpha(on ? 1 : 0.4, () => { text(g[0], X + 20, 178, { size: 19, weight: 700, color: C.rose }); text(g[1], X + 20, 202, { size: 14, color: C.sub }); g[2].forEach((l, j) => { circle(X + 28, 240 + j * 46, 5, C.maroon2); text(l, X + 44, 246 + j * 46, { size: 15 }); }); }); });
        alpha(seg(p, 0.8, 0.9), () => text('Lesi tak biasa / tak membaik → pikirkan HIV, rujuk', 640, 498, { size: 15, weight: 700, align: 'center', color: C.warn }));
      }
    },
    {
      title: 'Modifikasi perawatan: antibiotik, perdarahan, anestesi', dur: 16,
      caps: [
        'Antibiotik profilaksis TIDAK rutin karena status HIV saja. Baru diindikasikan bila CD4+ < 200 sel/µL dan/atau neutrofil < 500 sel/µL (neutropenia berat). Profilaksis infeksi oportunistik seperti PCP diatur dokter.',
        'Perdarahan: trombositopenia bila trombosit < 150.000/mm³; < 60.000 gusi mudah berdarah; < 20.000 perdarahan spontan. Cek trombosit 1–2 hari sebelum; < 50.000 pertimbangkan penggantian trombosit. Hindari aspirin/NSAID.',
        'Anestesi lokal topikal dan injeksi, dengan atau tanpa epinefrin, boleh. Bila cenderung berdarah: hindari blok dalam, pilih infiltrasi, intraligamen, krestal. HIV bukan kontraindikasi sedasi; nitrous oksida dan anxiolitik kerja pendek boleh.',
        'Pada imunosupresi berat, tanda infeksi (radang, nanah) bisa samar. Risiko alveolar osteitis dan infeksi lokal tidak lebih tinggi, tapi penyembuhan bisa lambat.'
      ],
      ask: 'Pada jumlah trombosit berapa gusi mulai mudah berdarah?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        // platelet scale
        const X0 = 90, X1 = 1190, Y = 200;
        const val = k === 1 ? lerp(200000, 15000, seg(p, 0.27, 0.48)) : 200000;
        const px = v => X1 - (v / 200000) * (X1 - X0);
        alpha(k === 1 ? 1 : 0.5, () => {
          rr(X0, Y, X1 - X0, 18, 9); ctx.fillStyle = '#334155'; ctx.fill();
          [[150000, 'trombositopenia', C.warn], [60000, 'gusi mudah berdarah', '#F97316'], [20000, 'perdarahan spontan', C.bad]].forEach(m => { const x = px(m[0]); line(x, Y - 10, x, Y + 30, m[2], 3); text('< ' + (m[0] / 1000) + '.000', x, Y - 16, { size: 13, weight: 700, color: m[2], align: 'center' }); text(m[1], x, Y + 48, { size: 12, color: m[2], align: 'center' }); });
          circle(px(val), Y + 9, 12, C.text); text('Trombosit /mm³ (makin ke kanan makin sedikit)', X0, Y - 40, { size: 13, color: C.sub });
        });
        const B = [['Antibiotik', ['Tidak rutin karena HIV saja', 'Indikasi: CD4+ < 200 sel/µL dan/atau neutrofil < 500 sel/µL', 'Profilaksis PCP dkk oleh dokter']], ['Perdarahan', ['Cek trombosit 1–2 hari sebelum', '< 50.000: pertimbangkan ganti trombosit', 'Hindari aspirin/NSAID', 'Gigi demi gigi']], ['Anestesi & sedasi', ['AL ± epinefrin boleh', 'Cenderung berdarah: hindari blok dalam', 'Pilih infiltrasi, intraligamen, krestal', 'N₂O, anxiolitik kerja pendek boleh']], ['Bedah', ['Tanda infeksi bisa samar', 'Alveolar osteitis tidak lebih tinggi', 'Penyembuhan bisa lambat']]];
        B.forEach((b, i) => { const on = i === k; const X = 70 + i * 290; panel(X, 280, 270, 220, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border }); alpha(on ? 1 : 0.4, () => { text(b[0], X + 16, 310, { size: 17, weight: 700, color: C.rose }); let y = 326; b[1].forEach(l => { y += wrap('• ' + l, X + 16, y, 240, { size: 13, lh: 17 }) + 8; }); }); });
      }
    }
  ],
  quiz: [
    { q: 'Viral load tidak terdeteksi berarti…', o: ['Pasien sembuh total', 'ART efektif, virus masih ada', 'CD4 pasti < 200', 'Tes HIV negatif', 'Harus berhenti ARV'], a: 1, ex: ['Tidak sembuh; viral load tak terdeteksi artinya ART efektif tapi virus masih ada.', 'ART efektif menekan virus sampai tidak terdeteksi, tapi virus masih ada di tubuh, jadi ARV tetap diminum.', 'CD4 <200 itu kriteria AIDS; dengan ART efektif CD4+ justru pulih.', 'Viral load tak terdeteksi bukan berarti tes HIV negatif; virusnya masih ada.', 'Jangan pernah suruh pasien berhenti ARV; viral load tak terdeteksi justru tanda ARV berhasil.'] },
    { q: 'Menurut alur A1, A2, A3, seseorang dinyatakan HIV positif bila…', o: ['A1 reaktif saja', 'A1, A2, dan A3 seluruhnya reaktif', 'A1 dan A2 reaktif, A3 nonreaktif', 'Salah satu dari A1 atau A2 reaktif', 'A1 nonreaktif'], a: 1, ex: ['A1 reaktif baru alasan lanjut ke A2, belum bisa disebut positif.', 'Benar: HIV positif hanya bila ketiga tes antibodi (A1, A2, A3) reaktif.', 'Pola ini tidak memenuhi kriteria positif maupun negatif, jadi indeterminate.', 'Bila cuma salah satu yang reaktif dan A3 nonreaktif, hasilnya berisiko, bukan positif.', 'A1 nonreaktif berarti hasil nonreaktif; tes berhenti di situ.'] },
    { q: 'Pasien dengan CD4+ 520 sel/mm³ termasuk stadium CDC 2014…', o: ['Stadium 0', 'Stadium 1', 'Stadium 2', 'Stadium 3', 'Tidak diketahui'], a: 1, ex: ['Stadium 0 itu infeksi awal dengan riwayat tes terdokumentasi, bukan berdasarkan CD4 520.', 'CD4+ ≥500 (≥26%) = stadium 1 CDC 2014, fungsi imun relatif terjaga.', 'Stadium 2 untuk CD4+ 200–499; pasien 520 sudah di atas batas itu.', 'Stadium 3 (AIDS) untuk CD4+ <200 atau kondisi penentu AIDS.', '"Tidak diketahui" dipakai bila data tidak cukup; di sini CD4+ sudah diketahui 520.'] },
    { q: 'Lesi mulut mulai muncul pada stadium klinis WHO…', o: ['1', '2', '3', '4', 'Tidak pernah'], a: 1, ex: ['Stadium 1 asimtomatik atau cuma limfadenopati generalisata persisten, belum ada lesi mulut.', 'Stadium 2 sudah muncul keilitis angularis dan ulkus mulut berulang, jadi petunjuk awal imun turun.', 'Stadium 3 memang ada kandidiasis oral menetap dan OHL, tapi lesi mulut sudah muncul sejak stadium 2.', 'Stadium 4 (AIDS) bukan awal munculnya lesi mulut; lesi sudah ada sejak stadium 2.', 'Salah: lesi mulut justru sering jadi petunjuk awal turunnya imunitas pada HIV.'] },
    { q: 'Plak putih bergaris di tepi lateral lidah yang tidak bisa dikerok, disebabkan EBV, adalah…', o: ['Kandidiasis pseudomembranosa', 'Oral hairy leukoplakia', 'Sarkoma Kaposi', 'LGE', 'NUG'], a: 1, ex: ['Kandidiasis pseudomembranosa plak putihnya bisa dikerok, sedangkan OHL tidak.', 'OHL: plak putih bergaris di tepi lateral lidah, tidak bisa dikerok, akibat EBV; biasanya tanpa terapi.', 'Sarkoma Kaposi berupa makula/nodul ungu-merah, sering di palatum, akibat HHV-8.', 'LGE berupa garis eritem di tepi gusi, bukan plak putih di lidah.', 'NUG berupa nekrosis papila gusi yang nyeri dan bau, bukan plak putih di lidah.'] },
    { q: 'Sarkoma Kaposi disebabkan oleh…', o: ['EBV', 'HHV-8', 'HSV-1', 'HPV', 'Candida'], a: 1, ex: ['EBV penyebab oral hairy leukoplakia, bukan sarkoma Kaposi.', 'Sarkoma Kaposi disebabkan HHV-8; tampak makula/nodul ungu-merah, perlu biopsi dan rujuk.', 'HSV penyebab herpes (misal herpes labialis), bukan sarkoma Kaposi.', 'HPV terkait kutil di bibir/mulut, bukan sarkoma Kaposi.', 'Candida penyebab kandidiasis, bukan sarkoma Kaposi.'] },
    { q: 'Antibiotik profilaksis pada pasien HIV dipertimbangkan bila…', o: ['Semua pasien HIV', 'CD4+ < 200 sel/µL dan/atau neutrofil < 500 sel/µL', 'CD4 > 500', 'Viral load tak terdeteksi', 'Pasien minta'], a: 1, ex: ['Antibiotik profilaksis tidak rutin hanya karena status HIV.', 'Benar: indikasinya CD4+ <200 sel/µL dan/atau neutropenia berat (neutrofil <500 sel/µL).', 'CD4 >500 justru imun relatif baik, bukan alasan profilaksis.', 'Viral load tak terdeteksi berarti ART efektif, bukan indikasi antibiotik.', 'Permintaan pasien saja tidak cukup; keputusan harus berdasar hasil lab (dan persetujuan pasien).'] },
    { q: 'Gusi mulai mudah berdarah bila trombosit…', o: ['< 150.000', '< 60.000', '< 20.000', '< 300.000', '< 100.000'], a: 1, ex: ['<150.000 itu batas trombositopenia; gusi baru mudah berdarah di bawah 60.000.', 'Trombosit <60.000: gusi mudah berdarah; makanya cek trombosit 1–2 hari sebelum tindakan.', '<20.000 sudah perdarahan spontan, bukan batas awal gusi mudah berdarah.', '300.000 masih dalam batas normal trombosit.', 'Angka 100.000 tidak dipakai di materi; batasnya 150.000, 60.000, dan 20.000.'] }
  ]
});
