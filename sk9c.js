const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, mouth, person } = G;

function lesions(P, a, yellow) {
  if (a <= 0) return;
  alpha(a, () => {
    // white plaques on tongue + yellow irregular ulcers
    for (let i = 0; i < 5; i++) ellipse(P.tongue[0] - 50 + i * 24, P.tongue[1] - 6 + (i % 2) * 12, 12, 7, i, rgba('#F8FAFC', 0.9));
    if (yellow) for (let i = 0; i < 4; i++) { const x = [P.tongueL[0] + 20, P.tongueR[0] - 20, P.lipL[0] - 30, P.palate[0] + 30][i], y = [P.tongueL[1], P.tongueR[1], P.lipL[1] - 6, P.palate[1] + 4][i]; ctx.beginPath(); for (let j = 0; j <= 14; j++) { const an = j / 14 * Math.PI * 2; const r = 10 + Math.sin(an * 3 + i) * 4; j ? ctx.lineTo(x + Math.cos(an) * r, y + Math.sin(an) * r * 0.7) : ctx.moveTo(x + Math.cos(an) * r, y + Math.sin(an) * r * 0.7); } ctx.closePath(); ctx.fillStyle = '#FCD34D'; ctx.fill(); ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 2; ctx.stroke(); }
  });
}

defineModule({
  code: 'SK9-C', sk: 9, skName: 'Ginjal',
  title: 'Kasus SK 9: dari ginjal ke mulut (uremic stomatitis)',
  scenes: [
    {
      title: 'Pasien datang', dur: 14,
      caps: [
        'Perempuan 68 tahun: sariawan bercak putih di lidah 2 minggu, nyeri, sulit makan dan bicara. Dua bulan terakhir mulut kering, makanan terasa aneh, sensasi panas. Membaik bila kumur air dingin.',
        'Riwayat hipertensi 25 tahun. Kulit gatal, mudah memar, pusing, berkunang-kunang, lelah, napas terengah-engah, napas berbau pesing.',
        'Gigi 46 patah tinggal akar; pasien ingin dicabut. Umum: lemah, pucat. Ekstraoral: bibir kering, deskuamasi.',
        'Intraoral: OH buruk, kalkulus, radiks, karies dalam; ulserasi kekuningan irregular multipel; atrofi papila lidah dengan bercak putih tebal yang tidak bisa diseka. Napas berbau amonia.'
      ],
      ask: 'Temuan apa saja yang membuat kita curiga uremia pada pasien ini?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const P = mouth(300, 330, 1.0, { tongue: mix('#E58A9A', '#D9A0A8', seg(p, 0.75, 0.9)) });
        lesions(P, seg(p, 0.05, 0.2), k >= 3);
        const t = performance.now() / 1000;
        if (k >= 1) for (let i = 0; i < 6; i++) { const ph = (t * 0.4 + i / 6) % 1; alpha(1 - ph, () => text('~', 300 + Math.sin(i) * 60, 200 - ph * 70, { size: 24, color: '#FDE68A', align: 'center' })); }
        if (k >= 1) text('napas berbau amonia', 372, 166, { size: 13, color: '#FDE68A', align: 'left' });
        const G4 = [['Keluhan oral', ['Bercak putih lidah 2 minggu, nyeri', 'Sulit makan dan bicara', 'Mulut kering, rasa aneh, panas (2 bulan)', 'Membaik dengan kumur air dingin']], ['Sistemik', ['Hipertensi 25 tahun', 'Gatal, mudah memar', 'Pusing, lelah, sesak', 'Napas berbau pesing']], ['Rencana & umum', ['Ingin cabut 46 (radiks)', 'Lemah, pucat', 'Bibir kering, deskuamasi']], ['Intraoral', ['OH buruk, kalkulus, radiks, karies', 'Ulser kekuningan irregular multipel', 'Atrofi papila, bercak putih tak bisa diseka', 'Napas amonia']]];
        const g = G4[k]; panel(620, 150, 600, 320, { fill: C.panel, stroke: C.maroon2 });
        text(g[0], 644, 190, { size: 20, weight: 700, color: C.rose }); g[1].forEach((l, i) => { circle(654, 232 + i * 52, 6, C.maroon2); text(l, 672, 238 + i * 52, { size: 17 }); });
      }
    },
    {
      title: 'Gagal ginjal memengaruhi seluruh tubuh', dur: 15,
      caps: [
        'Cairan dan elektrolit: kalium naik (hiperkalemia), asidosis metabolik, retensi cairan → edema dan hipertensi.',
        'Tulang dan mineral: fosfat naik, kalsium turun → hiperparatiroid sekunder → tulang rapuh (osteodistrofi renal).',
        'Darah: eritropoietin turun → anemia (pucat, lelah, sesak). Trombosit tidak berfungsi baik → mudah memar.',
        'Uremia: racun menumpuk → mual, lemah, gatal, napas amonia, stomatitis uremik. Semua cabang ini terlihat di mulut.'
      ],
      ask: 'Mengapa pasien CKD mengalami anemia dan mudah memar?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        ctx.save(); ctx.translate(640, 330); ctx.beginPath(); ctx.ellipse(0, 0, 70, 100, 0, 0, Math.PI * 2); ctx.fillStyle = '#3F3F46'; ctx.fill(); ctx.strokeStyle = C.bad; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
        text('CKD', 640, 337, { size: 22, weight: 800, align: 'center', color: C.bad });
        const B = [['Cairan & elektrolit', ['K⁺ naik', 'Asidosis metabolik', 'Edema, hipertensi'], 230, 210], ['Tulang & mineral', ['Fosfat naik, Ca turun', 'Hiperparatiroid sekunder', 'Osteodistrofi renal'], 1050, 210], ['Darah', ['EPO turun → anemia', 'Trombosit tak berfungsi', '→ mudah memar'], 230, 450], ['Uremia', ['Mual, lemah, gatal', 'Napas amonia', 'Stomatitis uremik'], 1050, 450]];
        B.forEach((b, i) => { const a = seg(p, i * 0.25, i * 0.25 + 0.12); const on = i === k; arrow(640 + (b[2] < 640 ? -72 : 72), 330 + (b[3] < 330 ? -40 : 40), b[2] + (b[2] < 640 ? 170 : -170), b[3], { p: a, color: on ? C.maroon2 : C.dim }); alpha(a, () => { panel(b[2] - 170, b[3] - 80, 340, 160, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border }); text(b[0], b[2] - 150, b[3] - 46, { size: 17, weight: 700, color: C.rose }); b[1].forEach((l, j) => text('• ' + l, b[2] - 150, b[3] - 12 + j * 28, { size: 15 })); }); });
      }
    },
    {
      title: 'Coba sendiri: GFR turun, mulut berubah', dur: 4, interactive: true,
      caps: 'Geser GFR dari normal ke ESRD. Perhatikan bagaimana kondisi mulut berubah dan stadium mana yang memerlukan dialisis.',
      init() { },
      draw(G, p) {
        const g = ui.slider('gfr', 70, 150, 520, 5, 120, 100, { step: 1, label: 'GFR (mL/mnt/1,73 m²)', fmt: v => Math.round(v), bands: [[5, 15, C.bad], [15, 60, '#F97316'], [60, 90, C.warn], [90, 120, C.ok]] });
        const sev = clamp((90 - g) / 80, 0, 1);
        const P = mouth(330, 370, 0.95, { mucosa: mix('#E58A9A', '#D8B4B8', sev), tongue: mix('#E58A9A', '#D9A0A8', sev) });
        lesions(P, clamp((sev - 0.5) * 2.2, 0, 1), sev > 0.75);
        if (sev > 0.4) { const t = performance.now() / 1000; for (let i = 0; i < 5; i++) { const ph = (t * 0.4 + i / 5) % 1; alpha((1 - ph) * sev, () => text('~', 330 + Math.sin(i) * 60, 250 - ph * 50, { size: 22, color: '#FDE68A', align: 'center' })); } }
        const stage = g >= 90 ? ['Normal', C.ok] : g >= 60 ? ['Fungsi turun ringan', C.warn] : g >= 15 ? ['Gagal ginjal sedang', '#F97316'] : ['ESRD: dialisis / transplantasi', C.bad];
        panel(680, 150, 540, 360, { fill: C.panel, stroke: stage[1] });
        text(stage[0], 700, 188, { size: 22, weight: 800, color: stage[1] });
        const signs = [['Xerostomia, saliva turun', 0.25], ['Disgeusia, rasa logam', 0.3], ['Gingivitis, periodontitis', 0.35], ['Purpura, mudah berdarah', 0.5], ['Kandidiasis, lidah berselaput', 0.55], ['Uremic fetor (napas amonia)', 0.6], ['Stomatitis uremik: ulser, bercak putih', 0.75], ['Osteodistrofi: lamina dura hilang', 0.8]];
        signs.forEach((s, i) => { const on = sev >= s[1]; text((on ? '● ' : '○ ') + s[0], 700, 230 + i * 34, { size: 15, color: on ? C.text : C.dim }); });
      }
    },
    {
      title: 'Manifestasi oral penyakit ginjal', dur: 13,
      caps: [
        'Napas: uremic fetor, urea diubah menjadi amonia di mulut. Rasa dan saliva: disgeusia, hipogeusia, rasa logam, xerostomia.',
        'Mukosa: stomatitis uremik (ulser, eritema, perdarahan), purpura, kandidiasis, lidah berselaput. Periodontal: gingivitis, periodontitis, pembesaran gusi karena obat.',
        'Gigi: karies, erosi, hipoplasia email, gigi hilang. Tulang rahang: renal osteodystrophy (rahang membesar, lamina dura hilang). Napas amonia + ulser + mulut kering = curiga uremia.'
      ],
      ask: 'Mengapa napas pasien gagal ginjal berbau amonia?',
      draw(G, p) {
        const R = [['Napas', 'Uremic fetor: urea → amonia di mulut'], ['Rasa & saliva', 'Disgeusia, hipogeusia, rasa logam; xerostomia'], ['Mukosa', 'Stomatitis uremik, purpura, kandidiasis, lidah berselaput'], ['Periodontal', 'Gingivitis, periodontitis, pembesaran gusi karena obat'], ['Gigi', 'Karies, erosi, hipoplasia email, gigi hilang'], ['Tulang rahang', 'Renal osteodystrophy: rahang membesar, lamina dura hilang']];
        R.forEach((r, i) => { const a = seg(p, i * 0.1, i * 0.1 + 0.15); alpha(a, () => { panel(70, 140 + i * 58, 760, 50, { fill: C.panel, r: 10 }); text(r[0], 90, 171 + i * 58, { size: 15, weight: 700, color: C.rose }); text(r[1], 240, 171 + i * 58, { size: 15 }); }); });
        alpha(seg(p, 0.75, 0.9), () => { panel(860, 140, 360, 340, { fill: '#2A1A24', stroke: C.maroon2 }); text('Kunci curiga uremia', 1040, 180, { size: 17, weight: 700, color: C.rose, align: 'center' }); ['Napas amonia', '+ ulser', '+ mulut kering'].forEach((s, i) => text(s, 1040, 250 + i * 50, { size: 24, weight: 800, align: 'center' })); });
      }
    },
    {
      title: 'Diagnosis banding bercak putih dan ulser', dur: 13,
      caps: [
        'Kandidiasis: bercak putih, rasa terbakar, bisa diusap; terkait xerostomia dan imunitas turun.',
        'Stomatitis uremik: ulser/lapisan kekuningan, nyeri; napas amonia; membaik setelah dialisis. Leukoplakia: bercak putih tetap, tidak bisa diusap, biopsi bila menetap. Liken planus/reaksi obat: garis putih, erosi, bilateral.',
        'Diagnosis pasien: uremic stomatitis tipe ulseratif e.c. CKD. Banding utamanya kandidiasis oral, tetapi ulser kekuningan multipel dan bau amonia lebih mendukung uremic stomatitis.'
      ],
      ask: 'Apa yang membedakan stomatitis uremik dari kandidiasis pada pasien ini?',
      draw(G, p) {
        const D = [['Kandidiasis', 'Bercak putih, rasa terbakar', 'Bisa diusap; xerostomia, imunitas turun'], ['Stomatitis uremik', 'Ulser/lapisan kekuningan, nyeri', 'Napas amonia; membaik setelah dialisis'], ['Leukoplakia', 'Bercak putih tetap', 'Tidak bisa diusap; biopsi bila menetap'], ['Liken planus / reaksi obat', 'Garis putih, erosi', 'Terkait obat; bilateral']];
        const win = p > 0.66;
        D.forEach((d, i) => { const X = 70 + (i % 2) * 580, Y = 140 + Math.floor(i / 2) * 150; const hl = win && i === 1; alpha(win && !hl ? 0.45 : 1, () => { panel(X, Y, 560, 132, { fill: hl ? '#2A1A24' : C.panel, stroke: hl ? C.maroon2 : C.border, lw: hl ? 2 : 1 }); text(d[0], X + 20, Y + 34, { size: 19, weight: 700, color: C.rose }); text('Ciri: ' + d[1], X + 20, Y + 70, { size: 15 }); text('Pembeda: ' + d[2], X + 20, Y + 100, { size: 15, color: C.sub }); }); });
        alpha(seg(p, 0.7, 0.85), () => pill('Diagnosis: uremic stomatitis tipe ulseratif e.c. CKD', 640, 486, { align: 'center', size: 15 }));
      }
    },
    {
      title: 'Rencana perawatan pasien SK 9', dur: 14,
      caps: [
        '1. Evaluasi: anamnesis, pemeriksaan objektif. 2. Informasi dan OHI: jelaskan diagnosis, edukasi kebersihan mulut.',
        '3. Tunda tindakan invasif, termasuk pencabutan 46. 4. Simptomatik: obat kumur analgesik dan antiplak. 5. Rujuk Sp.PD/nefrolog dan Sp.PM.',
        'Perawatan definitif: kunjungan setelah hemodialisis, konsul nefrolog sebelum tindakan invasif, bersihkan semua area untuk mengurangi bakteremia.',
        'Prognosis cenderung baik: lesi membaik beberapa hari pasca hemodialisis, bergantung pada kontrol CKD dan respons terapi.'
      ],
      ask: 'Mengapa pencabutan 46 ditunda dulu?',
      draw(G, p) {
        const S = ['Evaluasi', 'Informasi & OHI', 'Tunda invasif (termasuk cabut 46)', 'Simptomatik: kumur analgesik + antiplak', 'Rujuk Sp.PD/nefrolog + Sp.PM'];
        S.forEach((s, i) => { const a = seg(p, i * 0.1, i * 0.1 + 0.12); const X = 70 + i * 232; alpha(a, () => { panel(X, 140, 214, 130, { fill: i === 2 ? '#2A1A24' : C.panel, stroke: i === 2 ? C.maroon2 : C.border }); circle(X + 30, 172, 16, C.maroon); text(String(i + 1), X + 30, 178, { size: 14, weight: 700, align: 'center' }); wrap(s, X + 18, 198, 184, { size: 15, lh: 20, weight: 600 }); }); });
        alpha(seg(p, 0.5, 0.65), () => { panel(70, 300, 560, 190, { fill: C.panel }); text('Perawatan definitif', 90, 334, { size: 17, weight: 700, color: C.rose }); ['Kunjungan setelah hemodialisis', 'Konsul nefrolog sebelum invasif', 'Bersihkan semua area, kurangi bakteremia'].forEach((l, i) => text('• ' + l, 90, 372 + i * 34, { size: 16 })); });
        alpha(seg(p, 0.75, 0.9), () => { panel(660, 300, 560, 190, { fill: '#123326', stroke: C.ok }); text('Prognosis: cenderung baik', 680, 334, { size: 17, weight: 700, color: C.ok }); wrap('Membaik beberapa hari pasca hemodialisis; bergantung pada kontrol CKD dan respons terapi.', 680, 352, 520, { size: 16, lh: 23 }); });
      }
    }
  ],
  quiz: [
    { q: 'Diagnosis lesi oral pasien SK 9 adalah…', o: ['Kandidiasis pseudomembran', 'Uremic stomatitis tipe ulseratif e.c. CKD', 'Leukoplakia', 'Ulkus TB', 'Stomatitis aftosa'], a: 1, ex: ['Kandidiasis DD utama, tapi ulser kekuningan multipel dan bau amonia lebih mendukung uremik.', 'Uremic stomatitis e.c. CKD: ulser kekuningan, bercak putih, napas amonia, xerostomia, hipertensi lama.', 'Leukoplakia bercak putih tetap yang perlu biopsi, tidak disertai napas amonia dan ulser multipel.', 'Ulkus TB butuh gejala sistemik (batuk kronis, keringat malam, BB turun), tidak ada di SK 9.', 'Stomatitis aftosa tidak menjelaskan napas amonia, gatal, pucat, dan riwayat hipertensi lama pasien.'] },
    { q: 'Napas pasien gagal ginjal berbau amonia karena…', o: ['Infeksi jamur', 'Urea diubah menjadi amonia di mulut', 'Gigi berlubang', 'Obat kumur', 'Diabetes'], a: 1, ex: ['Infeksi jamur (kandidiasis) bukan penyebab bau amonia.', 'Uremic fetor: urea di saliva diubah jadi amonia di mulut.', 'Gigi berlubang bukan penyebab bau amonia; bau ini khas uremia.', 'Obat kumur bukan penyebab; bau amonia datang dari urea yang tinggi.', 'DM memberi bau aseton pada ketoasidosis, bukan amonia.'] },
    { q: 'Anemia pada CKD terutama karena…', o: ['Perdarahan gusi', 'Eritropoietin turun', 'Defisiensi vitamin C', 'Infeksi TB', 'Kelebihan kalsium'], a: 1, ex: ['Perdarahan gusi bukan penyebab utama anemia pada CKD.', 'Ginjal yang gagal membuat lebih sedikit eritropoietin, jadi anemia; makanya BEANS ada "E" untuk EPO.', 'Vitamin C tidak disebut di materi sebagai penyebab anemia CKD.', 'TB tidak terkait anemia pada CKD di materi.', 'Kalsium justru cenderung turun pada CKD, dan bukan penyebab anemia.'] },
    { q: 'Gangguan mineral pada CKD adalah…', o: ['Fosfat turun, kalsium naik', 'Fosfat naik, kalsium turun → hiperparatiroid sekunder', 'Kalium turun', 'Natrium nol', 'Tidak ada gangguan'], a: 1, ex: ['Terbalik: pada CKD fosfat naik dan kalsium turun.', 'Fosfat naik, kalsium turun memicu hiperparatiroid sekunder lalu osteodistrofi renal.', 'Kalium justru naik (hiperkalemia) pada CKD.', 'Natrium tidak nol; gangguan elektrolit CKD yang disebut itu kalium naik dan asidosis.', 'Ada gangguan mineral: fosfat naik, kalsium turun, tulang rapuh.'] },
    { q: 'Tanda oral renal osteodystrophy pada radiograf adalah…', o: ['Lamina dura hilang', 'Gigi supernumerari', 'Radiolusen periapikal saja', 'Taurodontisme', 'Hipersementosis'], a: 0, ex: ['Renal osteodystrophy: rahang membesar dan lamina dura hilang.', 'Gigi supernumerari tidak terkait renal osteodystrophy di materi.', 'Radiolusen periapikal saja tidak spesifik; yang khas lamina dura hilang.', 'Taurodontisme disebut di thalassemia, bukan renal osteodystrophy.', 'Hipersementosis tidak disebut di materi untuk kelainan ginjal.'] },
    { q: 'Lesi stomatitis uremik biasanya membaik…', o: ['Setelah diberi antijamur saja', 'Beberapa hari setelah hemodialisis', 'Setelah gigi dicabut', 'Tidak pernah membaik', 'Setelah diet tinggi protein'], a: 1, ex: ['Antijamur cuma memperbaiki kandidiasis; stomatitis uremik membaik setelah urea turun.', 'Stomatitis uremik membaik beberapa hari setelah hemodialisis karena urea turun.', 'Pencabutan 46 justru ditunda; lesi membaik dengan kontrol CKD, bukan cabut gigi.', 'Prognosis cenderung baik, bergantung kontrol CKD dan respons terapi.', 'Diet protein justru diatur/dibatasi pada CKD, bukan ditinggikan.'] }
  ]
});
