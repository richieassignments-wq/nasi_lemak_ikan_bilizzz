const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, cellBlob, person, mouth } = G;
const TB = { imm: 70 };

function bacillus(x, y, a, s, col) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); rr(-9 * (s || 1), -3 * (s || 1), 18 * (s || 1), 6 * (s || 1), 3); ctx.fillStyle = col || '#F43F5E'; ctx.fill(); ctx.restore(); }
function lungs(cx, cy, s, a) {
  alpha(a == null ? 1 : a, () => {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s);
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, -150); ctx.lineTo(0, -70); ctx.moveTo(0, -70); ctx.lineTo(-40, -40); ctx.moveTo(0, -70); ctx.lineTo(40, -40); ctx.stroke();
    [-1, 1].forEach(d => { ctx.beginPath(); ctx.moveTo(d * 20, -110); ctx.bezierCurveTo(d * 150, -130, d * 170, 60, d * 110, 110); ctx.bezierCurveTo(d * 60, 130, d * 30, 60, d * 20, -110); ctx.fillStyle = 'rgba(244,114,182,0.18)'; ctx.fill(); ctx.strokeStyle = '#F9A8D4'; ctx.lineWidth = 2; ctx.stroke(); });
    ctx.restore();
  });
}

defineModule({
  code: 'SK8-A', sk: 8, skName: 'Penyakit pernapasan',
  title: 'Perjalanan kuman TB: dari batuk sampai lidah',
  scenes: [
    {
      title: 'Kenalan dengan kumannya', dur: 11,
      caps: [
        'TB disebabkan Mycobacterium tuberculosis complex (M. tuberculosis, M. bovis, M. africanum): basil tipis, aerob obligat, tidak berspora.',
        'Dinding selnya kaya asam mikolat, jadi tahan asam. Itu sebabnya disebut BTA (basil tahan asam) dan tampak merah pada pewarnaan Ziehl–Neelsen.',
        'Kuman ini membelah sangat lambat, sekitar 15–20 jam sekali, sehingga biakan butuh 2–8 minggu.'
      ],
      ask: 'Kenapa M. tuberculosis disebut basil tahan asam (BTA)?',
      draw(G, p) {
        const z = seg(p, 0, 0.3); const t = performance.now() / 1000;
        ctx.save(); ctx.translate(330, 330); ctx.rotate(-0.25); ctx.scale(1 + z * 0.4, 1 + z * 0.4);
        rr(-170, -40, 340, 80, 40); ctx.fillStyle = '#7F1D3A'; ctx.fill();
        const wall = seg(p, 0.3, 0.55); ctx.lineWidth = 6 + 10 * wall; ctx.strokeStyle = mix('#9F1239', '#F59E0B', wall); ctx.stroke();
        ctx.restore();
        alpha(wall, () => { arrow(560, 190, 450, 260, { color: C.warn }); text('dinding kaya asam mikolat', 570, 186, { size: 16, weight: 700, color: C.warn }); text('→ tahan asam (BTA)', 570, 210, { size: 15, color: C.sub }); });
        const zn = seg(p, 0.45, 0.65);
        alpha(zn, () => { panel(820, 140, 400, 190, { fill: '#E2E8F0', stroke: C.border }); for (let i = 0; i < 9; i++) bacillus(860 + (i * 47) % 320, 180 + (i * 31) % 120, i * 0.7, 1.3, '#DC2626'); text('Ziehl–Neelsen: BTA merah', 1020, 320, { size: 14, weight: 700, align: 'center', color: '#1E293B' }); });
        const sl = seg(p, 0.7, 1);
        alpha(sl, () => {
          panel(820, 360, 400, 130, { fill: C.panel });
          text('Membelah ±15–20 jam', 840, 392, { size: 16, weight: 700 }); text('Biakan 2–8 minggu', 840, 420, { size: 15, color: C.sub });
          const n = 1 + Math.floor(((t * 0.6) % 4)); for (let i = 0; i < Math.pow(2, n - 1); i++) bacillus(860 + i * 22, 460, 0, 0.9);
        });
        ui.tip(330, 280, 'Aerob obligat: butuh oksigen. Itu sebabnya TB suka bagian paru yang kaya oksigen (apeks).');
      }
    },
    {
      title: 'Lima langkah patogenesis', dur: 18,
      caps: [
        '1. Inhalasi: droplet nuclei dari penderita TB aktif (batuk, bersin, bicara) terhirup sampai alveolus.',
        '2. Fagositosis: makrofag alveolar menelan kuman ke dalam fagosom.',
        '3. Bertahan: kuman menghambat fusi fagosom dengan lisosom, sehingga tidak dihancurkan dan malah berkembang di dalam makrofag.',
        '4. Granuloma: sel imun mengepung, membentuk tuberkel dengan nekrosis kaseosa di tengah. TB primer: fokus Ghon.',
        '5. Menyebar: bila imunitas gagal, kuman keluar lewat sputum atau darah, termasuk ke mukosa mulut.'
      ],
      ask: 'Apa trik M. tuberculosis supaya tidak hancur di dalam makrofag?',
      draw(G, p) {
        const st = Math.min(4, Math.floor(p * 5 * 0.999)); const lp = (p * 5) % 1; const t = performance.now() / 1000;
        const steps = ['Inhalasi', 'Fagositosis', 'Bertahan', 'Granuloma', 'Menyebar'];
        steps.forEach((s, i) => { const on = i <= st; circle(130 + i * 250, 150, 18, on ? C.maroon2 : C.panel, on ? C.rose : C.border, 2); text(String(i + 1), 130 + i * 250, 156, { size: 15, weight: 700, align: 'center' }); text(s, 130 + i * 250, 188, { align: 'center', size: 15, weight: 700, color: i === st ? C.rose : on ? C.text : C.dim }); if (i < 4) line(150 + i * 250, 150, 240 + i * 250, 150, i < st ? C.maroon2 : C.border, 2); });
        const cx = 640, cy = 340;
        if (st === 0) {
          lungs(300, 360, 0.8);
          ellipse(800, 340, 160, 110, 0, 'rgba(244,114,182,0.08)', '#F9A8D4', 2); text('alveolus', 800, 470, { size: 13, align: 'center', color: C.sub });
          for (let i = 0; i < 6; i++) { const ph = (lp + i / 6) % 1; circle(lerp(420, 790, ph) , 300 + i * 14 + Math.sin(t * 3 + i) * 6, 6, rgba('#E2E8F0', 0.8)); bacillus(lerp(420, 790, ph), 300 + i * 14 + Math.sin(t * 3 + i) * 6, i, 0.5); }
          text('droplet nuclei', 600, 270, { size: 14, color: C.sub, align: 'center' });
        }
        if (st >= 1 && st <= 2) {
          const mx = 560, my = 340; cellBlob(mx, my, 130, '#334155', '#1E293B', { nr: 0.25, nx: -0.4, ny: -0.3, wob: 0.06, phase: t });
          text('makrofag alveolar', mx, 500, { size: 14, align: 'center', color: C.sub });
          const eat = st === 1 ? seg(lp, 0.1, 0.6) : 1;
          circle(lerp(800, 600, eat), lerp(300, 350, eat), 34, rgba('#0EA5E9', 0.15), '#38BDF8', 2);
          for (let i = 0; i < 3; i++) bacillus(lerp(800, 600, eat) + (i - 1) * 12, lerp(300, 350, eat) + (i % 2) * 8, i, 0.8);
          text('fagosom', lerp(800, 600, eat), lerp(300, 350, eat) + 52, { size: 12, align: 'center', color: '#38BDF8' });
          if (st === 2) {
            const ly = seg(lp, 0, 0.5);
            circle(lerp(470, 540, ly), 300, 22, rgba(C.warn, 0.25), C.warn, 2); text('lisosom', 470, 270, { size: 12, color: C.warn, align: 'center' });
            alpha(seg(lp, 0.45, 0.7), () => { line(560, 290, 590, 320, C.bad, 5); line(590, 290, 560, 320, C.bad, 5); panel(800, 230, 400, 120, { fill: '#2A1A24', stroke: C.maroon2 }); wrap('Fusi fagosom–lisosom dihambat. Kuman aman di dalam makrofag dan terus membelah.', 820, 250, 360, { size: 16, lh: 22 }); });
            const n = 3 + Math.floor(seg(lp, 0.6, 1) * 8); for (let i = 3; i < n; i++) bacillus(600 + Math.cos(i) * 22, 350 + Math.sin(i * 1.7) * 18, i, 0.8);
          }
        }
        if (st === 3) {
          const g = seg(lp, 0, 0.7);
          circle(cx, cy, 170 * g, rgba('#64748B', 0.2));
          for (let i = 0; i < 30; i++) { const a = i / 30 * Math.PI * 2; circle(cx + Math.cos(a) * 150 * g, cy + Math.sin(a) * 150 * g, 9, '#A5B4FC'); }
          for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2; ellipse(cx + Math.cos(a) * 100 * g, cy + Math.sin(a) * 100 * g, 18, 10, a, '#94A3B8'); }
          circle(cx - 80 * g, cy - 40 * g, 22 * g, '#C4B5FD', '#7C3AED', 2); text('sel datia Langhans', cx - 230, cy - 120, { size: 12, color: '#C4B5FD', alpha: g });
          circle(cx, cy, 60 * g, '#E7D9B5'); text('nekrosis kaseosa', cx, cy + 5, { size: 13, weight: 700, color: '#78350F', align: 'center', alpha: g });
          text('limfosit di tepi', cx + 200, cy - 140, { size: 12, color: '#A5B4FC', alpha: g }); text('makrofag epiteloid', cx + 170, cy + 140, { size: 12, color: '#94A3B8', alpha: g });
          alpha(seg(lp, 0.6, 1), () => { panel(940, 230, 280, 110, { fill: C.panel }); wrap('TB primer: fokus Ghon. Bila imun berhasil menahan → TB laten (tidak bergejala, tidak menular).', 956, 246, 250, { size: 14, lh: 19 }); });
        }
        if (st === 4) {
          lungs(300, 360, 0.8);
          circle(260, 290, 16, '#E7D9B5', C.bad, 2);
          const P = mouth(900, 330, 0.8, {});
          for (let i = 0; i < 6; i++) { const ph = (lp * 1.4 + i / 6) % 1; const x = lerp(270, P.tongue[0], ph), y = lerp(290, P.tongue[1], ph) - Math.sin(ph * Math.PI) * 70; bacillus(x, y, ph * 6, 0.8); }
          text('sputum / darah', 600, 250, { size: 15, color: C.rose, align: 'center' });
          circle(P.tongue[0] + 30, P.tongue[1] - 10, 18, '#E7D9B5', C.bad, 2);
          text('TB oral sekunder: lidah tersering', P.tongue[0], 500, { size: 15, weight: 700, color: C.rose, align: 'center' });
        }
      }
    },
    {
      title: 'Coba sendiri: imunitas menentukan nasib', dur: 4, interactive: true,
      caps: 'Geser kekuatan imunitas. Imun kuat → kuman terkurung dalam granuloma (TB laten). Imun lemah (HIV, diabetes, malnutrisi, steroid, kemoterapi) → granuloma jebol, TB aktif dan menyebar.',
      init() { },
      draw(G, p) {
        const v = ui.slider('imm', 70, 150, 500, 0, 100, 75, { label: 'Kekuatan imunitas', fmt: v => Math.round(v) + '%', bands: [[0, 35, C.bad], [35, 60, C.warn], [60, 100, C.ok]] });
        const t = performance.now() / 1000;
        const strong = v / 100; const cx = 400, cy = 360;
        const wallR = 110; const breach = 1 - strong;
        for (let i = 0; i < 28; i++) { const a = i / 28 * Math.PI * 2; if (breach > 0.45 && (i % 4 === 0)) continue; circle(cx + Math.cos(a) * wallR, cy + Math.sin(a) * wallR, 9 * (0.5 + strong * 0.6), '#A5B4FC'); }
        circle(cx, cy, 50, '#E7D9B5');
        const n = Math.round(6 + breach * 30);
        for (let i = 0; i < n; i++) { const esc = breach > 0.45 && i > 10; const r = esc ? 120 + ((t * 30 + i * 23) % 140) : (i * 13) % 45; const a = i * 2.4 + t * 0.2; bacillus(cx + Math.cos(a) * r, cy + Math.sin(a) * r, a, 0.8); }
        const state = v >= 60 ? ['TB laten', 'Tanpa gejala, tidak menular. Bisa diberi terapi pencegahan (isoniazid 6 bln, atau H+R 3 bln).', C.ok] : v >= 35 ? ['Rawan reaktivasi', 'Granuloma mulai melemah. Faktor risiko: HIV, DM, malnutrisi, steroid, anti-TNF, kemoterapi.', C.warn] : ['TB aktif', 'Batuk kronis berdahak, hemoptisis, berat badan turun, keringat malam, demam hilang timbul. Menular lewat udara.', C.bad];
        panel(640, 220, 580, 200, { fill: C.panel, stroke: state[2] });
        text(state[0], 664, 262, { size: 26, weight: 800, color: state[2] }); wrap(state[1], 664, 284, 530, { size: 16, lh: 23 });
      }
    },
    {
      title: 'Dua jalan kuman ke mulut', dur: 13,
      caps: [
        'TB oral primer jarang: kuman masuk langsung lewat jaringan mulut yang trauma. Lebih sering di gingiva, lipatan mukobukal, bekas cabut.',
        'TB oral sekunder jauh lebih sering: berasal dari TB paru, lewat sputum terinfeksi atau hematogen. Hampir semua lesi TB mulut adalah sekunder.',
        'Lokasi tersering TB sekunder: lidah, lalu palatum dan bibir. Karena itu, lesi mulut yang dicurigai TB wajib rontgen toraks dan pemeriksaan dahak.'
      ],
      ask: 'Lokasi tersering TB oral primer dan sekunder?',
      draw(G, p) {
        const P = mouth(640, 340, 1.1, {});
        const a1 = seg(p, 0.05, 0.3), a2 = seg(p, 0.38, 0.65);
        alpha(a1, () => { panel(70, 150, 300, 160, { fill: C.panel }); text('PRIMER (jarang)', 90, 182, { size: 16, weight: 700, color: C.warn }); wrap('Dari luar, lewat jaringan trauma. Gingiva, lipatan mukobukal, bekas cabut.', 90, 196, 260, { size: 14, lh: 19 }); arrow(370, 230, P.gingL[0] - 60, P.gingL[1], { color: C.warn }); circle(P.gingL[0] - 60, P.gingL[1], 12, rgba(C.warn, 0.4), C.warn, 2); });
        alpha(a2, () => { panel(910, 150, 300, 160, { fill: '#2A1A24', stroke: C.maroon2 }); text('SEKUNDER (tersering)', 930, 182, { size: 16, weight: 700, color: C.rose }); wrap('Dari TB paru lewat sputum atau darah. Lidah > palatum > bibir.', 930, 196, 260, { size: 14, lh: 19 }); arrow(910, 240, P.tongue[0] + 40, P.tongue[1], { color: C.maroon2 }); circle(P.tongue[0] + 40, P.tongue[1], 16, rgba(C.bad, 0.4), C.bad, 2); circle(P.palate[0], P.palate[1], 10, rgba(C.bad, 0.3), C.bad, 2); });
        alpha(seg(p, 0.75, 0.95), () => { panel(70, 440, 1140, 60, { fill: C.panel, stroke: C.maroon2 }); text('Curiga TB mulut → rontgen toraks + pemeriksaan dahak (karena sumbernya biasanya paru)', 640, 477, { size: 17, weight: 700, align: 'center', color: C.rose }); });
      }
    },
    {
      title: 'Bentuk lesi TB di mulut', dur: 12,
      caps: [
        'Bentuk tersering: ulkus TB. Kronis, tepi tidak rata (undermined), dasar granular, nyeri ringan atau tidak nyeri.',
        'Bentuk lain: nodul/tuberkel yang pecah jadi ulkus, TB gingiva (merah granular, tidak membaik dengan scaling), osteomielitis TB (soket tidak menutup, fistula).',
        'Di kepala-leher: skrofula (KGB leher kenyal, fistula kulit) dan lupus vulgaris (nodul merah seperti "jeli apel" di wajah).'
      ],
      ask: 'Sebutkan ciri ulkus TB di mulut.',
      draw(G, p) {
        // ulcer drawing
        ctx.save(); ctx.translate(300, 330);
        ellipse(0, 0, 200, 140, 0, '#D97786');
        const u = seg(p, 0.05, 0.3);
        ctx.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * Math.PI * 2; const r = (90 + Math.sin(a * 5) * 10 + Math.sin(a * 11) * 6) * u; i ? ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r * 0.7) : ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r * 0.7); } ctx.closePath(); ctx.fillStyle = '#E8C9A0'; ctx.fill(); ctx.strokeStyle = '#9F1239'; ctx.lineWidth = 4; ctx.stroke();
        for (let i = 0; i < 40; i++) circle(Math.cos(i * 2.4) * 70 * u * ((i % 7) / 7), Math.sin(i * 2.4) * 45 * u * ((i % 7) / 7), 3, '#C2410C');
        ctx.restore();
        text('Ulkus TB lidah', 300, 510, { size: 15, weight: 700, align: 'center', color: C.sub });
        ui.tip(390, 300, 'Tepi undermined: tepi ulkus menggaung ke dalam, seolah jaringan di bawah tepi ikut terkikis.');
        const L = [['Ulkus TB (tersering)', 'Kronis, tepi tidak rata, dasar granular; tidak/sedikit nyeri. Lidah, palatum, bibir, bukal.'], ['Nodul / tuberkel', 'Nodul keras yang pecah jadi ulkus.'], ['TB gingiva', 'Merah granular/hiperplastik; tidak membaik dengan scaling.'], ['Osteomielitis TB', 'Nyeri, bengkak, fistula; soket pasca cabut tidak menutup.'], ['Skrofula & lupus vulgaris', 'KGB leher kenyal + fistula; nodul "jeli apel" di wajah.']];
        L.forEach((l, i) => { const on = i === 0 ? p < 0.4 : i < 4 ? p >= 0.33 && p < 0.7 : p >= 0.66; const a = seg(p, i * 0.12, i * 0.12 + 0.15); alpha(a * (on ? 1 : 0.4), () => { panel(560, 136 + i * 74, 660, 66, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border }); text(l[0], 580, 162 + i * 74, { size: 15, weight: 700, color: C.rose }); text(l[1], 580, 186 + i * 74, { size: 13, color: C.text }); }); });
      }
    },
    {
      title: 'Klasifikasi TB', dur: 10,
      caps: [
        'TB dikelompokkan dari beberapa sisi: lokasi (paru / ekstraparu), riwayat pengobatan (baru, kambuh, gagal, putus berobat), bukti diagnosis (bakteriologis / klinis).',
        'Resistensi: sensitif, RR, MDR (resisten R dan H), pre-XDR (+ fluorokuinolon), XDR. Status HIV dan tahap infeksi (laten vs sakit) juga dicatat.',
        'Pasien skenario: TB paru aktif dengan TB ekstraparu (lesi lidah) secara klinis; status HIV perlu diperiksa.'
      ],
      ask: 'Apa yang dimaksud MDR-TB?',
      draw(G, p) {
        const R = [['Lokasi', 'Paru · ekstraparu (KGB, pleura, tulang, meningen, kulit, mulut)'], ['Riwayat pengobatan', 'Baru · kambuh · gagal · putus berobat'], ['Bukti diagnosis', 'Bakteriologis (TCM, BTA, biakan) · klinis'], ['Resistensi', 'Sensitif · RR · MDR (R+H) · pre-XDR (+FQ) · XDR'], ['Status HIV', 'TB-HIV → OAT dan ART terpadu'], ['Tahap infeksi', 'Laten (tanpa gejala, tidak menular) · sakit']];
        R.forEach((r, i) => { const a = seg(p, i * 0.08, i * 0.08 + 0.15); const hl = (i === 3 && p > 0.33 && p < 0.7); alpha(a, () => { panel(70, 136 + i * 60, 760, 52, { fill: hl ? '#2A1A24' : C.panel, stroke: hl ? C.maroon2 : C.border }); text(r[0], 90, 168 + i * 60, { size: 15, weight: 700, color: C.rose }); text(r[1], 290, 168 + i * 60, { size: 14 }); }); });
        alpha(seg(p, 0.7, 0.85), () => { panel(860, 136, 360, 350, { fill: '#2A1A24', stroke: C.maroon2 }); text('Pasien skenario', 880, 170, { size: 17, weight: 700, color: C.rose }); wrap('TB paru aktif + TB ekstraparu (lesi lidah) secara klinis. Status HIV perlu diperiksa.', 880, 186, 320, { size: 16, lh: 23 }); });
      }
    }
  ],
  quiz: [
    { q: 'M. tuberculosis disebut BTA karena…', o: ['Membentuk spora', 'Dinding selnya kaya asam mikolat', 'Hidup tanpa oksigen', 'Membelah setiap 20 menit', 'Tidak punya dinding sel'], a: 1, ex: ['M. tuberculosis tidak berspora.', 'Dinding sel kaya asam mikolat bikin kuman tahan asam (BTA merah pada Ziehl–Neelsen).', 'Kuman TB aerob obligat, justru butuh oksigen.', 'Kuman TB membelah lambat (±15–20 jam), makanya biakan 2–8 minggu.', 'Kuman TB punya dinding sel kaya asam mikolat; itu yang bikin tahan asam.'] },
    { q: 'Mekanisme kuman TB bertahan di dalam makrofag adalah…', o: ['Menghancurkan makrofag segera', 'Menghambat fusi fagosom dengan lisosom', 'Membentuk kapsul gula', 'Menghasilkan toksin kolera', 'Berubah menjadi virus'], a: 1, ex: ['Kuman justru bertahan dan tinggal di dalam makrofag, tidak menghancurkannya segera.', 'Kuman menghambat fusi fagosom–lisosom, jadi tidak dicerna dan bisa bertahan di makrofag.', 'Kapsul gula bukan mekanisme di materi; kuncinya fusi fagosom–lisosom dihambat.', 'Toksin kolera tidak terkait TB; mekanismenya fusi fagosom–lisosom dihambat.', 'Bakteri tidak bisa berubah jadi virus; M. tuberculosis tetap basil.'] },
    { q: 'Gambaran histopatologi khas TB adalah…', o: ['Sel Reed-Sternberg', 'Granuloma dengan nekrosis kaseosa dan sel datia Langhans', 'Sel koilosit', 'Badan Russell saja', 'Mitosis atipik dan keratin pearl'], a: 1, ex: ['Sel Reed-Sternberg (CD15, CD30) khas limfoma Hodgkin.', 'Granuloma nekrosis kaseosa, makrofag epiteloid, sel datia Langhans, limfosit di tepi.', 'Koilosit tidak disebut di materi TB; gambaran TB itu granuloma kaseosa.', 'Badan Russell tidak disebut sebagai gambaran TB di materi.', 'Mitosis atipik dan keratin pearl tidak disebut untuk TB; biopsi justru untuk menyingkirkan SCC.'] },
    { q: 'Lokasi tersering TB oral sekunder adalah…', o: ['Gingiva', 'Lidah', 'Bekas cabut', 'Lipatan mukobukal', 'Dasar mulut'], a: 1, ex: ['Gingiva lebih sering pada TB oral primer (jarang).', 'TB sekunder paling sering di lidah, lalu palatum dan bibir.', 'Bekas cabut lebih sering pada TB oral primer.', 'Lipatan mukobukal lebih sering pada TB oral primer.', 'Dasar mulut tidak disebut sebagai lokasi tersering; urutannya lidah > palatum > bibir.'] },
    { q: 'TB laten berarti…', o: ['Bergejala berat dan menular', 'Tanpa gejala dan tidak menular', 'Pasti MDR', 'Hanya terjadi pada anak', 'Sudah sembuh total'], a: 1, ex: ['Bergejala dan menular itu TB aktif.', 'TB laten: kuman dorman di granuloma; tanpa gejala, tidak menular, tes TST/IGRA positif.', 'Laten tidak berhubungan dengan resistensi obat (MDR).', 'TB laten tidak khusus anak; terapi pencegahan menyasar kontak serumah, ODHA, anak <5 tahun.', 'Belum sembuh: kuman masih ada dan bisa reaktivasi jadi TB aktif (±5–10% seumur hidup).'] },
    { q: 'MDR-TB adalah TB yang resisten terhadap…', o: ['Etambutol saja', 'Rifampisin dan isoniazid', 'Pirazinamid saja', 'Fluorokuinolon saja', 'Semua antibiotik'], a: 1, ex: ['Resisten etambutol saja bukan definisi MDR.', 'MDR = resisten rifampisin (R) dan isoniazid (H); pre-XDR bila ditambah resisten fluorokuinolon.', 'Resisten pirazinamid saja bukan definisi MDR.', 'Fluorokuinolon masuk definisi pre-XDR (MDR + fluorokuinolon), bukan MDR.', 'Bukan semua antibiotik; MDR spesifik R dan H.'] }
  ]
});
