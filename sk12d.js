const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, cellBlob, tooth } = G;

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
/* saluran cerna sederhana; hl = daftar bagian yang disorot */
function tract(cx, cy, s, hl, o) {
  o = o || {}; hl = hl || [];
  const base = '#7A4552', on = o.on || '#F87171';
  const col = k => hl.includes(k) ? on : base;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const tube = (pts, k, w) => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.strokeStyle = col(k); ctx.lineWidth = w || 14; ctx.stroke(); };
  circle(0, -205, 20, col('mouth'));
  tube([[0, -185], [0, -95]], 'eso', 12);
  ctx.save(); ctx.translate(30, -62); ctx.rotate(-0.35); ellipse(0, 0, 62, 36, 0, col('stomach')); ctx.restore();
  tube([[86, -50], [104, -20], [96, 14], [66, 24]], 'duo', 13);
  ctx.beginPath(); ctx.moveTo(66, 24); for (let i = 0; i < 6; i++) { ctx.quadraticCurveTo(70 - i * 22, i % 2 ? 40 : 100, 50 - i * 22, 70 + (i % 2) * 10); } ctx.strokeStyle = col('small'); ctx.lineWidth = 11; ctx.stroke();
  tube([[-82, 78], [-96, 104], [-112, 112]], 'ileum', 11);
  tube([[-112, 130], [-112, -6], [122, -6], [122, 120], [60, 150], [30, 140]], 'colon', 18);
  tube([[30, 140], [30, 185]], 'rectum', 16);
  circle(30, 194, 6, col('anus'));
  ctx.restore();
}
function bact(x, y, a, col, len) { ctx.save(); ctx.translate(x, y); ctx.rotate(a); rr(-len / 2, -4, len, 8, 4); ctx.fillStyle = col; ctx.fill(); ctx.restore(); }

defineModule({
  code: 'SK12-D', sk: 12, skName: 'Hepar dan gastrointestinal',
  title: 'GERD, ulkus peptikum, dan kolitis karena antibiotik',
  scenes: [
    {
      title: 'Kelainan gastrointestinal: dari mulut sampai anus', dur: 19,
      caps: [
        'Gastrointestinal = gaster (lambung) + intestinal (usus). Kelainannya bisa di sepanjang saluran cerna, dari mulut sampai anus, dan mengganggu pencernaan serta penyerapan nutrisi.',
        'Fungsional: organ tampak normal tapi tidak bergerak baik (konstipasi, IBS, kembung, diare). Struktural: tampak abnormal dan tidak berfungsi baik (striktur, hemoroid, polip, kanker kolon, IBD).',
        'Penyebab: infeksi (H. pylori, E. coli, Salmonella, rotavirus, norovirus, Giardia, Entamoeba), imun dan genetik, disbiosis (flora usus tidak seimbang), mekanis (hernia, striktur, tumor), obat (NSAID → ulkus, antibiotik → diare), gaya hidup.',
        'Di modul ini dan berikutnya: saluran cerna atas (GERD, ulkus peptikum lambung dan duodenum) dan saluran cerna bawah (IBD: kolitis ulseratif dan penyakit Crohn), plus kolitis pseudomembranosa.'
      ],
      ask: 'Apa beda kelainan GI fungsional dan struktural?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const all = ['mouth', 'eso', 'stomach', 'duo', 'small', 'ileum', 'colon', 'rectum', 'anus'];
        const n = Math.round(seg(p, 0.02, 0.2) * all.length);
        const hl = k === 0 ? all.slice(0, n) : k === 3 ? (Math.floor(performance.now() / 1500) % 2 ? ['eso', 'stomach', 'duo'] : ['small', 'ileum', 'colon', 'rectum']) : [];
        tract(260, 330, 1.0, hl);
        if (k === 0) {
          const L = [['mulut', -205], ['esofagus', -140], ['lambung', -62], ['usus halus', 60], ['kolon (usus besar)', -6], ['rektum, anus', 185]];
          L.forEach((l, i) => alpha(seg(p, 0.03 + i * 0.03, 0.08 + i * 0.03), () => text(l[0], 420, 330 + l[1] + 5, { size: 14, color: C.sub })));
          panel(640, 160, 580, 300, { fill: C.panel });
          text('Gaster + intestinal', 664, 200, { size: 22, weight: 800, color: C.rose });
          bullets(['Kelainan sistem pencernaan dari mulut hingga anus', 'Mengganggu pencernaan dan penyerapan nutrisi', 'Bentuk: inflamasi, infeksi, gangguan motilitas, neoplasma, obstruksi, malabsorpsi'], 664, 226, 532, { size: 17, lh: 23, gap: 14 });
        }
        if (k === 1) {
          card(560, 140, 660, 180, 'Fungsional', 'Organ tampak normal, tapi tidak bergerak dengan baik.', { on: true, col: '#60A5FA', ts: 20, bs: 16 });
          ['Konstipasi', 'IBS', 'Kembung', 'Diare'].forEach((s, i) => pill(s, 580 + i * 140, 260, { size: 14, fill: '#172554', stroke: '#60A5FA' }));
          card(560, 340, 660, 190, 'Struktural', 'Organ tampak abnormal dan tidak berfungsi dengan baik.', { on: true, col: C.bad, ts: 20, bs: 16 });
          ['Striktur', 'Hemoroid', 'Polip', 'Kanker kolon', 'IBD'].forEach((s, i) => pill(s, 580 + i * 124, 460, { size: 14, fill: '#3B0D0D', stroke: C.bad }));
        }
        if (k === 2) {
          const E = [['Infeksi', 'H. pylori, E. coli, Salmonella; rotavirus, norovirus; Giardia, Entamoeba'], ['Imun & genetik', 'Disregulasi imun terhadap flora usus (IBD); predisposisi kanker kolorektal, Crohn'], ['Disbiosis', 'Flora normal tidak seimbang'], ['Mekanis & fungsional', 'Hernia, striktur, adhesi, tumor → obstruksi; refluks asam → GERD; IBS: stres'], ['Obat', 'NSAID → ulkus; antibiotik → diare; antasida Ca/Al, zat besi, narkotika'], ['Gaya hidup', 'Rendah serat, alkohol, rokok, stres, kurang olahraga']];
          E.forEach((e, i) => alpha(seg(p, 0.5 + i * 0.02, 0.56 + i * 0.02), () => card(500 + (i % 2) * 365, 140 + Math.floor(i / 2) * 130, 350, 118, e[0], e[1], { bs: 14 })));
        }
        if (k === 3) {
          const up = Math.floor(performance.now() / 1500) % 2 === 0;
          card(560, 150, 660, 170, 'Saluran cerna atas', 'GERD · Peptic ulcer disease (ulkus gastrikum di lambung, ulkus duodenum di usus dua belas jari)', { on: !up, col: C.bad, ts: 20, bs: 16 });
          card(560, 340, 660, 170, 'Saluran cerna bawah', 'Inflammatory bowel disease (IBD): kolitis ulseratif dan penyakit Crohn. Ditambah kolitis pseudomembranosa.', { on: up, col: C.bad, ts: 20, bs: 16 });
        }
      }
    },
    {
      title: 'Coba sendiri: ulkus peptikum, agresif vs protektif', dur: 6, interactive: true,
      caps: 'Geser faktor agresif dan protektif, nyalakan H. pylori atau NSAID. Ulkus terjadi bila faktor agresif lebih besar dari faktor protektif sehingga mukosa rusak sampai submukosa. Ulkus kronis berisiko limfoma dan karsinoma.',
      init(S) { S.hp = false; S.ns = false; ui.set('agr', 3); ui.set('pro', 7); },
      draw(G, p, t, S) {
        const tt = performance.now() / 1000;
        panel(40, 130, 330, 406, { fill: C.panel });
        const ag = ui.slider('agr', 64, 150, 280, 0, 10, 3, { step: 1, label: 'Agresif: asam, enzim peptik', fmt: v => String(v) });
        const pr = ui.slider('pro', 64, 214, 280, 0, 10, 7, { step: 1, label: 'Protektif: mukus, bikarbonat', fmt: v => String(v) });
        if (ui.button('hp', 64, 280, 280, 40, S.hp ? 'H. pylori: ON' : 'H. pylori: OFF', { active: S.hp, size: 14 })) S.hp = !S.hp;
        wrap('Di antrum memicu gastrin → asam lambung berlebih', 64, 326, 280, { size: 12, lh: 16, color: C.sub });
        if (ui.button('ns', 64, 366, 280, 40, S.ns ? 'NSAID / aspirin: ON' : 'NSAID / aspirin: OFF', { active: S.ns, size: 14 })) S.ns = !S.ns;
        wrap('Merusak mekanisme pertahanan mukosa', 64, 412, 280, { size: 12, lh: 16, color: C.sub });
        const A = ag + (S.hp ? 3 : 0), P = Math.max(0, pr - (S.ns ? 3 : 0));
        const net = A - P;
        const depth = clamp(net / 6, 0, 1);
        // bars
        text('Agresif', 64, 456, { size: 13, color: C.sub }); rr(130, 446, 210, 12, 6); ctx.fillStyle = C.border; ctx.fill(); rr(130, 446, 210 * clamp(A / 13, 0, 1), 12, 6); ctx.fillStyle = '#EF4444'; ctx.fill();
        text('Protektif', 64, 486, { size: 13, color: C.sub }); rr(130, 476, 210, 12, 6); ctx.fillStyle = C.border; ctx.fill(); rr(130, 476, 210 * clamp(P / 10, 0, 1), 12, 6); ctx.fillStyle = '#3B82F6'; ctx.fill();
        // tissue
        const X0 = 390, X1 = 1240;
        const L = [['Lumen lambung', 130, 236, '#2B2433'], ['Mukus', 236, 254, '#A3C47A'], ['Mukosa', 254, 340, '#E8A1A1'], ['Muskularis mukosa', 340, 356, '#C9706F'], ['Submukosa', 356, 456, '#E9C2B3'], ['Muskularis propria', 456, 536, '#B85450']];
        L.forEach((l, i) => { ctx.fillStyle = l[3]; ctx.fillRect(X0, l[1], X1 - X0, l[2] - l[1]); });
        const mt = clamp(P / 10, 0.15, 1); ctx.fillStyle = '#A3C47A'; ctx.fillRect(X0, 254 - 18 * mt, X1 - X0, 18 * mt);
        for (let x = X0 + 10; x < X1; x += 30) { rr(x, 258, 18, 78, 9); ctx.fillStyle = '#F4BDBD'; ctx.fill(); }
        for (let i = 0; i < 18; i++) { const x = X0 + 30 + ((i * 97 + tt * 30) % (X1 - X0 - 60)); circle(x, 150 + (i * 37) % 70, 5, i % 3 === 2 ? '#A855F7' : '#EF4444'); }
        for (let i = 0; i < 16; i++) circle(X0 + 20 + i * 52, 244, 3.5, '#3B82F6');
        if (S.hp) for (let i = 0; i < 6; i++) { const x = X0 + 120 + i * 120 + Math.sin(tt * 2 + i) * 8; ctx.save(); ctx.translate(x, 246); ctx.rotate(Math.sin(tt + i)); ctx.beginPath(); for (let j = 0; j <= 12; j++) ctx.lineTo(-14 + j * 2.4, Math.sin(j + tt * 6) * 3); ctx.strokeStyle = '#FDE047'; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
        if (depth > 0) {
          const cx = (X0 + X1) / 2 + 40, dy = lerp(240, 430, depth), w = lerp(40, 180, depth);
          ctx.beginPath(); ctx.moveTo(cx - w, 236); ctx.quadraticCurveTo(cx - w * 0.6, dy, cx, dy); ctx.quadraticCurveTo(cx + w * 0.6, dy, cx + w, 236); ctx.closePath();
          ctx.fillStyle = '#2B2433'; ctx.fill();
          ctx.beginPath(); ctx.moveTo(cx - w * 0.8, dy - 8); ctx.quadraticCurveTo(cx, dy + 10, cx + w * 0.8, dy - 8); ctx.strokeStyle = '#F5F5DC'; ctx.lineWidth = 5; ctx.stroke();
        }
        L.forEach(l => { const lw = G.measure(l[0], 12, 700) + 16; rr(X0 + 8, (l[1] + l[2]) / 2 - 10, lw, 20, 10); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fill(); text(l[0], X0 + 16, (l[1] + l[2]) / 2 + 4, { size: 12, weight: 700, color: '#0B1120' }); });
        const st = depth === 0 ? ['Seimbang: mukosa utuh', C.ok] : depth < 0.6 ? ['Agresif > protektif: mukosa mulai rusak', C.warn] : ['Rusak hingga submukosa = ULKUS', C.bad];
        panel(860, 140, 370, 48, { fill: '#0B1120', stroke: st[1] });
        text(st[0], 1045, 170, { size: 15, weight: 800, color: st[1], align: 'center' });
      }
    },
    {
      title: 'Ulkus lambung vs ulkus duodenum', dur: 20,
      caps: [
        'Ulkus peptikum = luka jinak di saluran cerna atas yang menembus mukosa sampai submukosa atau lebih dalam, dasarnya jaringan nekrotik berisi pus dan fibrin. Sekitar 6% pasien di praktik dokter gigi punya riwayat tukak peptik.',
        'Ulkus duodenum (80–85% kasus, pria:wanita 4:1) karena asam berlebih: H. pylori di antrum memicu gastrin. Nyeri ulu hati perih saat perut kosong, mereda beberapa menit setelah makan, minum susu, atau antasida.',
        'Ulkus lambung (pria:wanita 3:1, sering usia > 50 tahun) karena pertahanan mukosa turun; asam normal atau malah rendah. Nyeri ulu hati menjalar ke punggung, makin parah oleh makanan. Sekitar 3–8% ulkus lambung ternyata ganas.',
        '10–20% pasien mengalami komplikasi yang mengancam jiwa: perdarahan (hematemesis seperti bubuk kopi, melena = feses hitam), perforasi, atau obstruksi karena jaringan parut. Perdarahan kronis menyebabkan anemia defisiensi besi.'
      ],
      ask: 'Ulkus mana yang nyerinya mereda setelah makan?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        // stomach + duodenum
        ctx.save(); ctx.translate(300, 320);
        ctx.beginPath(); ctx.moveTo(-40, -170); ctx.lineTo(-20, -110); ctx.bezierCurveTo(-140, -90, -170, 60, -40, 110); ctx.bezierCurveTo(60, 150, 140, 80, 150, 20); ctx.lineTo(190, 30); ctx.bezierCurveTo(230, 60, 220, 140, 170, 160);
        ctx.strokeStyle = '#B4536A'; ctx.lineWidth = 36; ctx.lineCap = 'round'; ctx.stroke();
        ctx.restore();
        text('lambung', 230, 330, { size: 15, color: C.sub, align: 'center' });
        text('duodenum', 545, 470, { size: 15, color: C.sub, align: 'center' });
        const blink = 0.6 + 0.4 * Math.sin(tt * 4);
        if (k === 1 || k === 0) { circle(518, 380, 13, rgba('#F5F5DC', k === 1 ? blink : 0.8), '#7F1D1D', 3); }
        if (k === 2 || k === 0) { circle(185, 405, 13, rgba('#F5F5DC', k === 2 ? blink : 0.8), '#7F1D1D', 3); }
        const graph = (X, Y, rise, col, label) => {
          panel(X, Y, 600, 150, { fill: C.panel2, shadow: false });
          text(label, X + 16, Y + 26, { size: 15, weight: 700, color: col });
          line(X + 40, Y + 130, X + 580, Y + 130, C.sub, 1.5);
          const mx = X + 310; rr(mx - 30, Y + 134, 60, 14, 4); ctx.fillStyle = '#334155'; ctx.fill(); text('makan', mx, Y + 145, { size: 11, align: 'center', color: C.text });
          line(mx, Y + 40, mx, Y + 130, C.warn, 1.5, [4, 4]);
          const a = seg(p, k * 0.25 + 0.03, k * 0.25 + 0.18);
          ctx.beginPath();
          for (let x = 0; x <= 540 * a; x += 4) { const before = x < 270; const v = rise ? (before ? 0.2 : 0.2 + 0.6 * (1 - Math.exp(-(x - 270) / 50))) : (before ? 0.8 : 0.2 + 0.6 * Math.exp(-(x - 270) / 40)); const yy = Y + 130 - v * 80; x ? ctx.lineTo(X + 40 + x, yy) : ctx.moveTo(X + 40 + x, yy); }
          ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.stroke();
          text('nyeri', X + 36, Y + 46, { size: 11, color: C.sub, align: 'right' });
        };
        if (k === 0) {
          card(640, 140, 580, 170, 'Ulkus peptikum (PUD)', 'Ulserasi jinak lapisan epitel saluran cerna atas, menembus mukosa sampai submukosa atau lebih dalam. Dasarnya jaringan nekrotik berisi pus dan fibrin.', { on: true, bs: 15 });
          card(640, 326, 280, 200, 'Prevalensi', 'Seumur hidup: 11–14% pria, 8–11% wanita. ±6% pasien praktik dokter gigi punya riwayat tukak peptik.', { bs: 14 });
          card(940, 326, 280, 200, 'Penyebab utama', 'H. pylori: 90–100% ulkus duodenum, 70–90% ulkus lambung. Kedua: NSAID & aspirin.', { bs: 14 });
        }
        if (k === 1) {
          graph(620, 140, false, '#60A5FA', 'Ulkus duodenum: nyeri saat perut kosong, mereda setelah makan');
          card(620, 306, 600, 224, 'Ulkus duodenum', 'Hipersekresi asam: H. pylori di antrum memicu gastrin berlebih → sel parietal memproduksi asam berlebih. Faktor lain: merokok, penyakit ginjal kronis, alkoholisme, stres, glukokortikoid, sindrom Zollinger-Ellison. 80–85% kasus PUD; pria:wanita 4:1; di bagian pertama duodenum (duodenal bulb).', { on: true, col: '#60A5FA', bs: 15 });
        }
        if (k === 2) {
          graph(620, 140, true, C.warn, 'Ulkus lambung: nyeri makin parah oleh makanan');
          card(620, 306, 600, 224, 'Ulkus lambung', 'Pertahanan mukosa lambung turun; kadar asam normal atau menurun. Frekuensi 1/10–1/4 ulkus duodenum; usia > 50 tahun, sosioekonomi rendah; pria:wanita 3:1. Nyeri epigastrium menjalar ke punggung. 3–8% ternyata ganas; H. pylori menaikkan risiko limfoma MALT.', { on: true, col: C.warn, bs: 15 });
        }
        if (k === 3) {
          const R = [['Perdarahan', 'Hematemesis (muntah darah seperti bubuk kopi), melena (feses hitam)'], ['Perforasi', 'Dinding saluran cerna tembus'], ['Obstruksi', 'Karena jaringan parut'], ['Anemia defisiensi besi', 'Akibat perdarahan kronis']];
          text('10–20% pasien: komplikasi mengancam jiwa', 920, 160, { size: 17, weight: 800, color: C.bad, align: 'center' });
          R.forEach((r, i) => alpha(seg(p, 0.77 + i * 0.03, 0.83 + i * 0.03), () => card(640, 178 + i * 88, 580, 78, r[0], r[1], { on: true, col: C.bad, bs: 14 })));
          for (let i = 0; i < 5; i++) { const ph = (tt * 0.7 + i / 5) % 1; circle(240 + i * 8, 360 + ph * 90, 5, rgba('#7F1D1D', 1 - ph)); }
        }
      }
    },
    {
      title: 'GERD: asam naik, gigi ikut terkikis', dur: 20,
      caps: [
        'GER (refluks) bisa normal, misalnya saat sendawa. Disebut GERD bila refluks menimbulkan gejala yang mengganggu dan/atau komplikasi. Penyebabnya barier gastroesofageal gagal: LES (otot cincin bawah esofagus) tidak menutup rapat.',
        'Pemicu: tekanan perut naik (obesitas, hamil, makan porsi besar), berbaring terlalu cepat setelah makan, skleroderma, bedah, obat (antikolinergik, nikotin, kontrasepsi estrogen-progesteron). Saliva yang tertelan jadi penyangga asam.',
        'Spektrum: nonerosif (mukosa tampak normal), erosif (esofagitis, ulkus, striktur, displasia), Barrett esophagus (epitel skuamosa diganti kolumnar, risiko adenokarsinoma hingga 10%), ekstraesofageal (laringitis, batuk kronis, suara serak, asma).',
        'Di mulut: erosi gigi, khas di permukaan palatal dan lingual, bisa sampai dentin sensitif dan pulpitis ireversibel. Juga eritema mukosa, dysgeusia (rasa asam/tidak enak), halitosis, lidah terasa terbakar.'
      ],
      ask: 'Permukaan gigi mana yang khas tererosi pada GERD?',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        if (k <= 1) {
          rr(270, 140, 60, 250, 24); ctx.fillStyle = '#B4536A'; ctx.fill();
          ellipse(330, 450, 140, 76, -0.2, '#9F4A54');
          const open = 0.5 + 0.5 * Math.sin(tt * 1.5);
          ctx.fillStyle = '#7F1D1D'; rr(262, 376, 26 - open * 12, 22, 6); ctx.fill(); rr(312 + open * 12, 376, 26 - open * 12, 22, 6); ctx.fill();
          text('LES', 360, 394, { size: 14, weight: 700, color: C.warn });
          for (let i = 0; i < 12; i++) { const ph = (tt * 0.4 + i / 12) % 1; const up = i % 2 === 0 && open > 0.5; const y = up ? lerp(440, 180, ph) : 430 + Math.sin(i + tt) * 20; circle(300 + Math.sin(i * 3) * (up ? 14 : 80), y, 6, '#A3E635'); }
          text('esofagus', 230, 200, { size: 14, color: C.sub, align: 'right' }); text('lambung', 330, 535, { size: 14, color: C.sub, align: 'center' });
          pill('● asam lambung', 70, 140, { size: 12, fill: '#1A2E05', stroke: '#A3E635', color: '#D9F99D' });
        }
        if (k === 0) {
          card(560, 150, 660, 150, 'GER', 'Aliran balik isi lambung ke esofagus yang bisa terjadi pada orang tanpa gejala, misalnya saat sendawa dalam posisi tegak.', { col: C.ok, bs: 15 });
          card(560, 320, 660, 190, 'GERD', 'Refluks yang menyebabkan gejala yang mengganggu dan/atau komplikasi. Mekanisme: barier gastroesophageal junction gagal (LES tidak kompeten, tekanan diafragma).', { on: true, col: C.bad, bs: 15 });
        }
        if (k === 1) {
          const T = ['Obesitas, hamil, makan porsi besar (tekanan perut naik)', 'Berbaring terlalu cepat setelah makan', 'Skleroderma, tindakan bedah', 'Obat: antikolinergik, vasokonstriktor jantung, nikotin, kontrasepsi kombinasi'];
          text('Pemicu', 560, 160, { size: 18, weight: 700, color: C.rose });
          bullets(T, 560, 176, 660, { size: 16, lh: 21, gap: 10 });
          card(560, 380, 660, 140, 'Keparahan bergantung pada', 'Kadar asam refluksat, kecepatan pembersihan esofagus, dan saliva yang tertelan sebagai penyangga (berkurang pada perokok, radioterapi kepala-leher, sindrom Sjögren).', { bs: 14 });
        }
        if (k === 2) {
          const S = [['Nonerosif', 'Gejala ringan sampai mengganggu, mukosa esofagus tampak normal', C.ok], ['Erosif', 'Esofagitis, ulserasi esofagus, striktur, displasia (terlihat di endoskopi)', C.warn], ['Barrett esophagus', 'Epitel skuamosa normal diganti epitel kolumnar (metaplasia). Premaligna: risiko adenokarsinoma esofagus hingga 10%', C.bad], ['Ekstraesofageal (LPR)', 'Mikroaspirasi ke saluran napas dan mulut: laringitis, batuk kronis, suara serak, asma', '#A78BFA']];
          S.forEach((s, i) => alpha(seg(p, 0.5 + i * 0.03, 0.56 + i * 0.03), () => card(70 + (i % 2) * 585, 140 + Math.floor(i / 2) * 196, 565, 180, s[0], s[1], { on: true, col: s[2], ts: 19, bs: 16 })));
        }
        if (k === 3) {
          panel(70, 140, 560, 390, { fill: C.panel2 });
          const er = seg(p, 0.77, 0.9);
          [180, 330, 480].forEach((x, i) => {
            tooth(x, 300, 90, 170, {});
            ctx.save(); ctx.beginPath(); ctx.moveTo(x - 45, 300); ctx.quadraticCurveTo(x - 45, 300 - 170 * 0.45, x - 31, 300 - 85); ctx.lineTo(x - 31 + 30 * er, 300 - 85); ctx.quadraticCurveTo(x - 20 + 10 * er, 300 - 30, x - 45 + 18 * er, 300); ctx.closePath(); ctx.fillStyle = rgba('#FDE68A', 0.9 * er); ctx.fill(); ctx.restore();
          });
          text('permukaan palatal / lingual terkikis', 330, 440, { size: 16, weight: 700, color: '#FDE68A', align: 'center' });
          wrap('Erosi gigi = larutnya enamel secara kimiawi karena asam kronis. Bisa sampai dentin terbuka (hipersensitif termal) hingga pulpitis ireversibel.', 96, 462, 510, { size: 14, lh: 18, color: C.sub });
          card(660, 140, 560, 390, 'Manifestasi oral lain', '', { on: true });
          bullets(['Eritema dan atrofi mukosa ringan', 'Dysgeusia: rasa tidak enak/asam', 'Halitosis (bau mulut)', 'Sensasi terbakar atau sensitif di lidah', 'Simetidin menurunkan kadar antijamur azol sistemik (ketokonazol): pakai antijamur topikal', 'Striktur esofagus bisa menyulitkan intubasi anestesi umum'], 684, 186, 512, { size: 16, lh: 21, gap: 10 });
        }
      }
    },
    {
      title: 'Kolitis pseudomembranosa: efek samping antibiotik', dur: 22,
      caps: [
        'Normalnya flora komensal (bakteri baik) di kolon jumlahnya banyak dan menahan pertumbuhan C. difficile.',
        'Antibiotik membunuh flora normal sehingga C. difficile tumbuh berlebih. Semua antibiotik bisa memicu, tersering klindamisin, ampisilin, sefalosporin, amoksisilin. Risiko lebih tinggi bila antibiotik diberikan oral.',
        'C. difficile melepas toksin A (enterotoksin) dan toksin B (sitotoksin). Neutrofil datang dan terbentuk pseudomembran: plak kuning seperti membran. Gejala: diare (bisa tiap 15–20 menit), demam, kehilangan cairan, elektrolit, protein.',
        'Terapi: vankomisin oral 125–500 mg 4× sehari 10–14 hari, atau metronidazol 250–500 mg 3× sehari. FMT (transplantasi mikrobiota feses) untuk kasus berulang, sembuh > 90%. Dokter gigi: kenali gejalanya, hentikan antibiotik penyebab, rujuk segera.'
      ],
      ask: 'Sebutkan antibiotik yang paling sering memicu kolitis pseudomembranosa.',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const X0 = 40, X1 = 1240;
        ctx.fillStyle = '#2B2433'; ctx.fillRect(X0, 130, X1 - X0, 270);
        ctx.fillStyle = '#E8A1A1'; ctx.fillRect(X0, 400, X1 - X0, 60);
        for (let x = X0; x < X1; x += 44) { rr(x + 2, 402, 40, 56, 6); ctx.fillStyle = '#F4BDBD'; ctx.fill(); circle(x + 22, 432, 5, '#7F1D1D'); }
        ctx.fillStyle = '#F2D4CC'; ctx.fillRect(X0, 460, X1 - X0, 46); ctx.fillStyle = '#C9706F'; ctx.fillRect(X0, 506, X1 - X0, 40);
        text('Lumen kolon', 60, 154, { size: 13, weight: 700, color: C.sub });
        text('Epitel kolon', 60, 476, { size: 12, weight: 700, color: '#7F1D1D' });
        const kill = k >= 1 ? seg(p, 0.27, 0.42) : 0;
        const flora = Math.round(lerp(70, 8, kill)), cd = Math.round(lerp(4, 46, k >= 1 ? seg(p, 0.33, 0.5) : 0));
        for (let i = 0; i < 70; i++) { if (i >= flora) break; const x = 120 + (i * 137) % 1060 + Math.sin(tt + i) * 6, y = 180 + (i * 71) % 200; bact(x, y, i + tt * 0.3, ['#3B82F6', '#22C55E', '#14B8A6'][i % 3], 18); }
        for (let i = 0; i < cd; i++) { const x = 140 + (i * 211) % 1020 + Math.cos(tt + i) * 6, y = 190 + (i * 53) % 190; bact(x, y, i * 2 + tt * 0.2, '#F59E0B', 24); }
        panel(960, 140, 260, 62, { fill: 'rgba(11,17,32,0.85)' });
        text('Flora komensal: ' + flora, 980, 166, { size: 14, weight: 700, color: '#93C5FD' });
        text('C. difficile: ' + cd, 980, 190, { size: 14, weight: 700, color: '#FBBF24' });
        if (k === 0) pill('Flora normal menahan C. difficile', 640, 140, { align: 'center', size: 15, fill: '#065F46', stroke: C.ok });
        if (k === 1) {
          pill('Antibiotik → flora normal hilang → C. difficile tumbuh berlebih', 560, 140, { align: 'center', size: 14, fill: C.maroon });
          for (let i = 0; i < 5; i++) { const ph = (tt * 0.5 + i / 5) % 1; rr(200 + i * 180, 170 + ph * 200, 34, 14, 7); ctx.fillStyle = '#F8FAFC'; ctx.fill(); rr(200 + i * 180, 170 + ph * 200, 17, 14, 7); ctx.fillStyle = '#EF4444'; ctx.fill(); }
          panel(70, 210, 300, 150, { fill: 'rgba(11,17,32,0.88)', stroke: C.bad });
          text('Paling sering', 90, 238, { size: 14, weight: 700, color: C.bad });
          ['Klindamisin', 'Ampisilin', 'Sefalosporin', 'Amoksisilin'].forEach((s, i) => text('• ' + s, 90, 264 + i * 22, { size: 15 }));
        }
        if (k >= 2) {
          for (let i = 0; i < 16; i++) { const ph = (tt * 0.5 + i / 16) % 1; const x = 160 + (i * 73) % 1000; const y = lerp(250, 396, ph); if (i % 2) circle(x, y, 5, '#FACC15'); else { ctx.fillStyle = '#DC2626'; ctx.fillRect(x - 5, y - 5, 10, 10); } }
          const pm = seg(p, 0.55, 0.7);
          for (let i = 0; i < 6; i++) { const x = 160 + i * 190; ellipse(x, 398, 60 * pm, 14 * pm, 0, rgba('#FDE68A', 0.9)); }
          for (let i = 0; i < 5; i++) circle(250 + i * 200 + Math.sin(tt * 2 + i) * 10, 430, 12, null, '#E9D5FF', 2.5);
          pill('● toksin A (enterotoksin)   ■ toksin B (sitotoksin)   ○ neutrofil   ▬ pseudomembran', 560, 140, { align: 'center', size: 13, fill: '#1E293B', stroke: C.border });
        }
        if (k === 3) {
          panel(70, 196, 520, 190, { fill: 'rgba(11,17,32,0.92)', stroke: C.ok });
          text('Terapi', 90, 224, { size: 15, weight: 700, color: C.ok });
          bullets(['Vankomisin oral 125–500 mg 4× sehari, 10–14 hari', 'Metronidazol 250–500 mg 3× sehari', 'FMT untuk kasus berulang: sembuh > 90%'], 90, 238, 480, { size: 15, gap: 8, dot: C.ok });
          panel(620, 220, 600, 166, { fill: 'rgba(11,17,32,0.92)', stroke: C.warn });
          text('Peran dokter gigi', 640, 248, { size: 15, weight: 700, color: C.warn });
          bullets(['Kenali tanda diare terkait antibiotik / kolitis pseudomembranosa', 'Hentikan antibiotik penyebab', 'Segera rujuk ke dokter'], 640, 262, 560, { size: 15, gap: 8, dot: C.warn });
        }
      }
    },
    {
      title: 'Diagnosis dan terapi GERD serta ulkus peptikum', dur: 20,
      caps: [
        'GERD: endoskopi untuk melihat kerusakan mukosa esofagus: esofagitis, ulkus, striktur, displasia, Barrett esophagus. Disarankan untuk skrining Barrett pada GERD kronis dengan beberapa faktor risiko kanker esofagus.',
        'Ulkus peptikum: endoskopi fiberoptik + biopsi tepi ulkus, rapid urease test, pemeriksaan mikroskopik, kultur. Tanpa endoskopi: urea breath test (urea berlabel ¹³C/¹⁴C), tes serologi antibodi H. pylori, tes antigen feses.',
        'Terapi GERD: turunkan berat badan, berhenti merokok, hindari porsi besar dan berbaring setelah makan, tinggikan kepala saat tidur. Obat: H2RA (antagonis reseptor H2) atau PPI (penghambat pompa proton) yang lebih efektif menyembuhkan esofagitis erosif.',
        'Infeksi H. pylori, lini pertama: PPI 2× sehari + 3 antimikroba (klaritromisin, metronidazol atau tinidazol, amoksisilin). Alternatif: terapi kuadrupel PPI + bismut + metronidazol + tetrasiklin.'
      ],
      ask: 'Sebutkan tes H. pylori yang tidak memerlukan endoskopi.',
      draw(G, p) {
        const tt = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        if (k === 0) {
          tract(230, 330, 1.0, ['eso']);
          const d = seg(p, 0.03, 0.15);
          ctx.beginPath(); ctx.moveTo(230, 120); ctx.lineTo(230, lerp(120, 240, d)); ctx.strokeStyle = '#E2E8F0'; ctx.lineWidth = 4; ctx.stroke(); circle(230, lerp(120, 240, d), 7, '#FDE047');
          text('endoskopi', 250, 124, { size: 13, color: '#FDE047' });
          card(460, 140, 380, 390, 'Yang dicari', '', { on: true });
          bullets(['Esofagitis', 'Ulserasi esofagus', 'Striktur esofagus', 'Displasia', "Barrett's esophagus (epitel skuamosa → kolumnar)"], 480, 180, 340, { size: 16, lh: 21, gap: 12 });
          card(860, 140, 360, 390, 'Faktor risiko (skrining Barrett)', '', { col: C.warn });
          bullets(['GERD kronis', 'Hernia hiatal', 'Usia lanjut', 'Laki-laki', 'Ras kulit putih', 'Merokok', 'Obesitas (lemak perut)'], 880, 180, 320, { size: 16, lh: 21, gap: 10, dot: C.warn });
        }
        if (k === 1) {
          card(70, 140, 560, 390, 'Dengan endoskopi', '', { on: true });
          bullets(['Endoskopi fiberoptik', 'Biopsi dari mukosa di tepi ulkus', 'Rapid urease test: deteksi enzim urease H. pylori pada biopsi', 'Mikroskopik: pewarnaan Giemsa, acridine orange, Warthin-Starry', 'Kultur'], 92, 184, 516, { size: 16, lh: 21, gap: 12 });
          card(660, 140, 560, 390, 'Tanpa endoskopi', '', { on: true, col: C.ok });
          bullets(['Urea breath test (UBT): noninvasif, sensitivitas tinggi, urea berlabel ¹³C atau ¹⁴C', 'Tes serologi: antibodi H. pylori (infeksi sekarang atau dulu)', 'Tes antigen feses H. pylori', 'Pencitraan saluran cerna atas'], 682, 184, 516, { size: 16, lh: 21, gap: 12, dot: C.ok });
        }
        if (k === 2) {
          card(70, 140, 560, 390, 'Modifikasi gaya hidup', '', { on: true });
          bullets(['Turunkan berat badan', 'Berhenti merokok', 'Ubah pola makan; hindari porsi besar', 'Jangan berbaring setelah makan', 'Tinggikan kepala saat tidur'], 92, 184, 516, { size: 17, lh: 22, gap: 14 });
          panel(660, 140, 560, 390, { fill: C.panel });
          text('Obat', 682, 170, { size: 16, weight: 700, color: C.rose });
          [['H2RA', 0.55, 'Kurangi heartburn & regurgitasi; bantu sembuhkan esofagitis ringan–sedang', '#60A5FA'], ['PPI', 0.9, 'Lebih efektif dari H2RA menyembuhkan esofagitis erosif, termasuk ulkus', C.ok]].forEach((b, i) => {
            const Y = 200 + i * 160; text(b[0], 682, Y + 20, { size: 22, weight: 800, color: b[3] });
            rr(682, Y + 34, 500, 18, 9); ctx.fillStyle = C.border; ctx.fill(); rr(682, Y + 34, 500 * b[1] * seg(p, 0.55 + i * 0.04, 0.65 + i * 0.04), 18, 9); ctx.fillStyle = b[3]; ctx.fill();
            wrap(b[2], 682, Y + 64, 510, { size: 15, lh: 20 });
          });
        }
        if (k === 3) {
          panel(70, 140, 1150, 220, { fill: C.panel, stroke: C.maroon2 });
          text('Lini pertama H. pylori', 94, 172, { size: 17, weight: 700, color: C.rose });
          const P = [['PPI', '2× sehari', '#60A5FA'], ['Klaritromisin', '500 mg 2× sehari', '#F9A8D4'], ['Metronidazol / tinidazol', '500 mg 2× sehari', '#FBBF24'], ['Amoksisilin', '1000 mg 2× sehari', C.ok]];
          P.forEach((d, i) => alpha(seg(p, 0.77 + i * 0.03, 0.83 + i * 0.03), () => { const X = 100 + i * 280; rr(X, 200, 240, 64, 32); ctx.fillStyle = rgba(d[2], 0.25); ctx.fill(); ctx.strokeStyle = d[2]; ctx.lineWidth = 2; ctx.stroke(); text(d[0], X + 120, 238, { size: 15, weight: 700, align: 'center' }); text(d[1], X + 120, 290, { size: 13, color: C.sub, align: 'center' }); if (i < 3) text('+', X + 260, 240, { size: 22, weight: 800, color: C.rose, align: 'center' }); }));
          card(70, 380, 1150, 140, 'Alternatif: terapi kuadrupel', 'PPI 2× sehari + bismut subsalisilat/subsitrat 120 mg 4× sehari + metronidazol 500 mg 2× sehari + tetrasiklin 500 mg 4× sehari.', { bs: 16 });
        }
      }
    }
  ],
  quiz: [
    { q: 'Contoh kelainan gastrointestinal fungsional adalah…', o: ['IBS', 'Polip', 'Kanker kolon', 'Striktur', 'Hemoroid'], a: 0, ex: ['IBS: organ tampak normal tapi tidak bergerak baik, jadi termasuk fungsional.', 'Polip tampak abnormal secara struktur, jadi kelainan struktural.', 'Kanker kolon kelainan struktural (tampak abnormal).', 'Striktur penyempitan yang tampak abnormal: struktural.', 'Hemoroid termasuk contoh kelainan struktural di materi.'] },
    { q: 'Ulkus peptikum terjadi bila…', o: ['Faktor protektif lebih besar dari agresif', 'Faktor agresif lebih besar dari protektif sehingga mukosa rusak sampai submukosa', 'Mukus bertambah tebal', 'Bikarbonat meningkat', 'Tidak ada asam lambung'], a: 1, ex: ['Kalau protektif lebih besar, mukosa justru utuh.', 'Agresif > protektif → mukosa rusak hingga submukosa → ulkus.', 'Mukus termasuk faktor protektif; makin tebal makin terlindung.', 'Bikarbonat faktor protektif, menetralkan asam.', 'Asam lambung faktor agresif utama; tanpa asam tidak ada ketidakseimbangan ini.'] },
    { q: 'Ulkus yang nyerinya mereda beberapa menit setelah makan atau minum susu adalah…', o: ['Ulkus lambung', 'Ulkus duodenum', 'Barrett esophagus', 'Kolitis pseudomembranosa', 'GERD nonerosif'], a: 1, ex: ['Nyeri ulkus lambung justru makin parah oleh makanan.', 'Ulkus duodenum: perih saat perut kosong, mereda setelah makan, susu, atau antasida.', 'Barrett adalah komplikasi GERD (metaplasia), bukan ulkus dengan pola nyeri ini.', 'Kolitis pseudomembranosa bermanifestasi diare setelah antibiotik.', 'GERD nonerosif bukan ulkus; mukosanya tampak normal.'] },
    { q: 'Persentase ulkus lambung yang ternyata ganas adalah…', o: ['Kurang dari 1%', '3–8%', '20–25%', '50%', '90%'], a: 1, ex: ['Terlalu kecil; materi menyebut 3–8%.', 'Sekitar 3–8% ulkus lambung merupakan ulserasi ganas, jadi perlu kewaspadaan tinggi.', '20–25% adalah angka mortalitas HEV pada ibu hamil, bukan keganasan ulkus.', '50% jauh di atas angka materi.', '90% mendekati angka H. pylori pada ulkus duodenum, bukan keganasan.'] },
    { q: 'Erosi gigi pada GERD paling khas mengenai permukaan…', o: ['Bukal dan labial', 'Palatal dan lingual', 'Oklusal gigi susu saja', 'Servikal karena sikat gigi', 'Proksimal'], a: 1, ex: ['Bukal/labial tidak disebut sebagai lokasi khas erosi GERD.', 'Asam refluks paling khas mengikis permukaan palatal dan lingual.', 'Materi tidak membatasi pada oklusal gigi susu.', 'Lesi servikal karena sikat gigi bukan erosi kimiawi GERD.', 'Proksimal tidak disebut sebagai lokasi khas.'] },
    { q: 'Barrett esophagus adalah…', o: ['Epitel skuamosa esofagus diganti epitel kolumnar', 'Infeksi H. pylori di esofagus', 'Varises esofagus pecah', 'Striktur karena Crohn', 'Refluks normal saat sendawa'], a: 0, ex: ['Barrett: metaplasia skuamosa → kolumnar; risiko adenokarsinoma esofagus hingga 10%.', 'H. pylori dibahas pada ulkus peptikum, bukan definisi Barrett.', 'Varises esofagus pecah adalah komplikasi penyakit hati.', 'Striktur Crohn terjadi di usus, bukan definisi Barrett.', 'Refluks normal saat sendawa adalah GER, bukan Barrett.'] },
    { q: 'Antibiotik yang paling sering memicu kolitis pseudomembranosa adalah…', o: ['Klindamisin', 'Vankomisin oral', 'Ribavirin', 'Lamivudin', 'Metronidazol oral'], a: 0, ex: ['Klindamisin (juga ampisilin, sefalosporin, amoksisilin) tersering memicu kolitis pseudomembranosa.', 'Vankomisin oral justru terapinya.', 'Ribavirin obat hepatitis C, bukan antibiotik pemicu.', 'Lamivudin obat hepatitis B, bukan pemicu kolitis.', 'Metronidazol termasuk terapi kolitis pseudomembranosa.'] },
    { q: 'Bila pasien mengalami diare setelah diberi antibiotik, peran dokter gigi adalah…', o: ['Menambah dosis antibiotik', 'Mengenali tanda, menghentikan antibiotik penyebab, dan merujuk segera', 'Memberi NSAID', 'Menunggu 1 bulan', 'Mengganti dengan klindamisin'], a: 1, ex: ['Menambah dosis memperburuk; antibiotik penyebab justru dihentikan.', 'Kenali diare terkait antibiotik, hentikan antibiotiknya, rujuk segera ke dokter.', 'NSAID tidak mengatasi kolitis dan tidak disebut di tatalaksana.', 'Menunda berbahaya karena bisa berkembang jadi penyakit berat.', 'Klindamisin malah pemicu tersering kolitis pseudomembranosa.'] },
    { q: 'Tes H. pylori yang tidak memerlukan endoskopi adalah…', o: ['Rapid urease test pada biopsi', 'Urea breath test', 'Kultur jaringan biopsi', 'Pewarnaan Giemsa biopsi', 'Biopsi tepi ulkus'], a: 1, ex: ['Rapid urease test dilakukan pada spesimen biopsi, jadi butuh endoskopi.', 'UBT noninvasif memakai urea berlabel ¹³C/¹⁴C; tes serologi dan antigen feses juga tanpa endoskopi.', 'Kultur butuh jaringan dari endoskopi.', 'Pewarnaan Giemsa dilakukan pada jaringan biopsi.', 'Biopsi tepi ulkus diambil lewat endoskopi.'] }
  ]
});
