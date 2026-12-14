const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, person } = G;

function chair(x, y, ang, col) {
  // ang: 0 = upright, 90 = supine
  const r = ang * Math.PI / 180;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#334155'; rr(-90, 0, 200, 22, 8); ctx.fill(); ctx.fillRect(0, 22, 20, 60); rr(-50, 80, 120, 12, 6); ctx.fill();
  ctx.save(); ctx.translate(-80, 0); ctx.rotate(-Math.PI / 2 + r);
  rr(0, -22, 170, 22, 8); ctx.fillStyle = '#475569'; ctx.fill();
  circle(190, -30, 20, col || '#94A3B8');
  rr(10, -46, 150, 26, 12); ctx.fillStyle = col || '#94A3B8'; ctx.fill();
  ctx.restore();
  rr(-80, -30, 190, 22, 10); ctx.fillStyle = col || '#94A3B8'; ctx.fill();
  ctx.restore();
}

function aerosolCloud(x, y, amt, t) { for (let i = 0; i < Math.round(60 * amt); i++) { const a = i * 2.4 + t * 0.3, r = ((i * 13 + t * 40) % 160); circle(x + Math.cos(a) * r, y + Math.sin(a) * r * 0.7, 2.5, rgba('#BAE6FD', 0.7 * (1 - r / 160))); } }

defineModule({
  code: 'SK8-D', sk: 8, skName: 'Penyakit pernapasan',
  title: 'Klinik aman: TB, aerosol, APD, posisi pasien',
  scenes: [
    {
      title: 'Bagaimana TB menyebar di ruangan', dur: 11,
      caps: [
        'TB menular lewat droplet nuclei di udara saat batuk, bersin, bicara. Partikel ini sangat kecil dan bisa melayang lama.',
        'Risiko paling tinggi di ruang sempit dengan ventilasi buruk dan kontak lama dan dekat, persis seperti kamar kontrakan 3×4 m pasien skenario.',
        'Ventilasi yang baik dan sirkulasi udara mengencerkan dan mengeluarkan partikel. Masker bedah pada pasien menahan sumbernya.'
      ],
      ask: 'Sebutkan dua kondisi ruangan yang menaikkan risiko penularan TB.',
      draw(G, p) {
        const t = performance.now() / 1000;
        const vent = seg(p, 0.65, 0.85);
        panel(70, 140, 520, 360, { fill: '#111827', stroke: C.border }); text('Ventilasi buruk', 330, 170, { size: 15, weight: 700, align: 'center', color: C.bad });
        panel(690, 140, 520, 360, { fill: '#111827', stroke: vent > 0 ? C.ok : C.border }); text('Ventilasi baik + masker pasien', 950, 170, { size: 15, weight: 700, align: 'center', color: C.ok, alpha: Math.max(0.3, vent) });
        person(180, 420, 1.2, { color: '#64748B' }); person(450, 420, 1.2, { color: '#475569' });
        for (let i = 0; i < 50; i++) { const ph = (t * 0.15 + i / 50) % 1; const x = 200 + ((i * 47) % 360) * ph + 20, y = 300 + Math.sin(t + i) * 80 * ph; circle(Math.min(570, x), y, 3, rgba('#F43F5E', 0.7)); }
        alpha(Math.max(0.3, vent), () => {
          person(800, 420, 1.2, { color: '#64748B' }); rr(782, 312, 36, 18, 6); ctx.fillStyle = '#7DD3FC'; ctx.fill(); person(1080, 420, 1.2, { color: '#475569' });
          ctx.fillStyle = '#0EA5E9'; ctx.fillRect(1206, 220, 6, 120); ctx.fillRect(692, 220, 6, 120);
          for (let i = 0; i < 8; i++) { const ph = (t * 0.4 + i / 8) % 1; arrow(700 + ph * 500, 240 + (i % 4) * 25, 730 + ph * 500, 240 + (i % 4) * 25, { color: rgba('#38BDF8', 0.6), head: 8 }); }
          for (let i = 0; i < 6; i++) { const ph = (t * 0.4 + i / 6) % 1; circle(820 + ph * 380, 300 + (i % 3) * 20, 3, rgba('#F43F5E', 0.6 * (1 - ph))); }
        });
        ui.tip(330, 200, 'Droplet nuclei: sisa droplet yang mengering, sangat kecil, bisa melayang lama di udara dan terhirup sampai alveolus.');
      }
    },
    {
      title: 'Skrining di pintu klinik', dur: 12,
      caps: [
        'Tanyakan: batuk > 2 minggu, hemoptisis, keringat malam, berat badan turun, demam; kontak TB, tinggal padat, HIV, diabetes; ulkus mulut kronis yang tidak sembuh.',
        'Bila curiga TB aktif: pasang masker bedah pada pasien, tunda elektif. Darurat saja dengan APD N95.',
        'Rujuk untuk TCM, rontgen toraks, dokter paru. Catat dan laporkan sesuai prosedur.'
      ],
      ask: 'Apa yang dilakukan bila pasien dicurigai TB aktif saat datang ke klinik gigi?',
      draw(G, p) {
        const Q = ['Batuk > 2 minggu, hemoptisis', 'Keringat malam, BB turun, demam', 'Kontak TB, rumah padat, HIV, DM', 'Ulkus mulut kronis tidak sembuh'];
        Q.forEach((q, i) => { const a = seg(p, 0.05 + i * 0.07, 0.15 + i * 0.07); alpha(a, () => { panel(70, 140 + i * 66, 470, 56, { fill: C.panel }); rr(86, 156 + i * 66, 24, 24, 6); ctx.fillStyle = a > 0.9 ? C.maroon2 : C.border; ctx.fill(); if (a > 0.9) text('✓', 98, 174 + i * 66, { size: 16, weight: 700, align: 'center' }); text(q, 124, 174 + i * 66, { size: 16 }); }); });
        arrow(550, 280, 640, 280, { p: seg(p, 0.35, 0.45), color: C.maroon2, lw: 3 });
        const S = [['Masker bedah pada pasien', 0.4], ['Tunda elektif; darurat saja dengan N95', 0.48], ['Rujuk: TCM, rontgen toraks, dokter paru', 0.7], ['Catat dan lapor', 0.78]];
        S.forEach((s, i) => alpha(seg(p, s[1], s[1] + 0.1), () => { panel(650, 140 + i * 82, 570, 70, { fill: '#2A1A24', stroke: C.maroon2 }); circle(680, 175 + i * 82, 16, C.maroon); text(String(i + 1), 680, 181 + i * 82, { size: 14, weight: 700, align: 'center' }); text(s[0], 710, 181 + i * 82, { size: 17, weight: 600 }); }));
      }
    },
    {
      title: 'Standar precaution dan APD', dur: 13,
      caps: [
        'Kebersihan tangan: sabun dan air bila tampak kotor, handrub alkohol bila tidak; sebelum dan sesudah tiap pasien, sebelum pakai dan setelah lepas sarung tangan. Bedah: scrub bedah.',
        'APD: sarung tangan satu pasang per pasien, pakaian pelindung, masker, pelindung mata dan wajah saat ada percikan. Lepas APD sebelum keluar area kerja.',
        'Etika batuk: tanda di pintu masuk, tisu, tempat sampah tanpa sentuhan, hand hygiene di ruang tunggu, masker untuk pasien batuk, pisahkan pasien bergejala.'
      ],
      ask: 'Kapan saja tangan harus dibersihkan dalam satu kunjungan pasien?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999)); const lp = (p * 3) % 1;
        // operator figure with PPE layering
        const cx = 330, hy = 210;
        rr(cx - 70, hy + 50, 140, 220, 30); ctx.fillStyle = '#64748B'; ctx.fill();
        ctx.strokeStyle = '#64748B'; ctx.lineWidth = 26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - 60, hy + 80); ctx.lineTo(cx - 110, hy + 200); ctx.moveTo(cx + 60, hy + 80); ctx.lineTo(cx + 110, hy + 200); ctx.stroke(); ctx.lineCap = 'butt';
        circle(cx, hy, 42, '#94A3B8');
        const ppe = k >= 1 ? seg(k === 1 ? lp : 1, 0, 0.8) : 0;
        const st = i => clamp(ppe * 4 - i, 0, 1);
        if (ppe > 0) {
          alpha(st(0), () => { rr(cx - 76, hy + 46, 152, 228, 30); ctx.fillStyle = rgba('#0EA5E9', 0.75); ctx.fill(); text('gown', cx, hy + 170, { size: 14, weight: 700, align: 'center' }); });
          alpha(st(1), () => { rr(cx - 30, hy + 4, 60, 30, 8); ctx.fillStyle = '#E2E8F0'; ctx.fill(); text('masker', cx + 60, hy + 26, { size: 13, color: C.sub }); });
          alpha(st(2), () => { rr(cx - 52, hy - 50, 104, 100, 14); ctx.fillStyle = rgba('#BAE6FD', 0.18); ctx.fill(); ctx.strokeStyle = '#BAE6FD'; ctx.lineWidth = 3; ctx.stroke(); text('pelindung wajah', cx - 200, hy - 30, { size: 13, color: C.sub }); });
          alpha(st(3), () => { circle(cx - 112, hy + 204, 18, '#A78BFA'); circle(cx + 112, hy + 204, 18, '#A78BFA'); text('sarung tangan', cx + 140, hy + 240, { size: 13, color: C.sub }); });
        }
        if (k === 0) { const t = performance.now() / 300; for (let i = 0; i < 12; i++) { circle(cx - 112 + Math.sin(t + i) * 16, hy + 204 + Math.cos(t + i * 2) * 12, 4, rgba('#E0F2FE', 0.85)); circle(cx + 112 + Math.cos(t + i) * 16, hy + 204 + Math.sin(t + i * 2) * 12, 4, rgba('#E0F2FE', 0.85)); } }
        const B = [['Kebersihan tangan', ['Sabun + air bila kotor; handrub bila tidak', 'Sebelum & sesudah tiap pasien', 'Sebelum pakai & setelah lepas sarung tangan', 'Bedah: scrub bedah']], ['APD', ['Sarung tangan: 1 pasang per pasien', 'Pakaian pelindung', 'Masker, pelindung mata & wajah bila percikan', 'Lepas APD sebelum keluar area kerja']], ['Etika batuk', ['Tanda di pintu masuk', 'Tisu, tempat sampah tanpa sentuhan, handrub', 'Masker untuk pasien batuk', 'Pisahkan pasien bergejala']]];
        const b = B[k]; panel(620, 150, 600, 330, { fill: C.panel, stroke: C.maroon2 }); text(b[0], 644, 190, { size: 22, weight: 700, color: C.rose });
        b[1].forEach((l, i) => { circle(654, 232 + i * 56, 6, C.maroon2); text(l, 672, 238 + i * 56, { size: 17 }); });
        B.forEach((x, i) => pill(x[0], 620 + i * 200, 506, { fill: i === k ? C.maroon : C.panel, stroke: C.border, size: 12 }));
      }
    },
    {
      title: 'Cabut gigi: AGP atau non-AGP?', dur: 14,
      caps: [
        'AGP = aerosol generating procedure. Non-AGP: hanya forceps dan elevator, posisi semi-reclining, APD standar, kumur povidone iodine 0,5–1%, suction volume rendah–sedang tanpa semprotan air.',
        'AGP: pemotongan mahkota/akar dengan high-speed, osteotomi. Kriteria: gigi fraktur saat dicabut, akar melengkung/ankilosis, perlu flap.',
        'Pada AGP: N95/FFP2, face shield, gown tahan cairan, ventilasi/HEPA, HVE < 2 cm dari bur, irigasi minimal dengan syringe.'
      ],
      ask: 'Sebutkan tiga kriteria pencabutan yang berubah menjadi AGP.',
      draw(G, p) {
        const t = performance.now() / 1000;
        panel(70, 140, 560, 360, { fill: C.panel, stroke: C.ok }); text('Non-AGP', 350, 174, { size: 20, weight: 800, align: 'center', color: C.ok });
        panel(650, 140, 570, 360, { fill: '#2A1A24', stroke: C.bad }); text('AGP', 935, 174, { size: 20, weight: 800, align: 'center', color: C.bad });
        // forceps
        ctx.save(); ctx.translate(200, 270); ctx.rotate(0.4); ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(100, -10); ctx.moveTo(0, 10); ctx.lineTo(100, 20); ctx.stroke(); ctx.restore();
        text('forceps + elevator', 230, 340, { size: 13, color: C.sub, align: 'center' });
        aerosolCloud(820, 280, seg(p, 0.35, 0.55), t);
        ctx.save(); ctx.translate(820, 280); ctx.strokeStyle = '#CBD5E1'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(-120, -60); ctx.lineTo(-10, -5); ctx.stroke(); circle(0, 0, 6, '#F59E0B'); ctx.restore();
        text('high-speed / osteotomi', 820, 380, { size: 13, color: C.sub, align: 'center' });
        alpha(seg(p, 0.75, 0.9), () => { ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(900, 370); ctx.lineTo(838, 296); ctx.stroke(); text('HVE < 2 cm', 900, 392, { size: 13, weight: 700, color: C.warn }); });
        const nL = ['Semi-reclining, APD standar', 'Kumur povidone iodine 0,5–1%', 'Suction sedang, tanpa semprot air', 'Kasa tekan, instruksi pasca bedah'];
        nL.forEach((l, i) => alpha(seg(p, 0.05 + i * 0.05, 0.15 + i * 0.05), () => text('• ' + l, 310, 220 + i * 30, { size: 13 })));
        alpha(seg(p, 0.38, 0.55), () => { text('Kriteria: fraktur saat cabut, akar melengkung/ankilosis, perlu flap', 935, 430, { size: 13, align: 'center', color: C.rose }); });
        alpha(seg(p, 0.7, 0.85), () => { ['N95/FFP2 + face shield', 'Gown tahan cairan', 'Ventilasi / HEPA', 'Irigasi minimal (syringe)'].forEach((l, i) => text('• ' + l, 990, 220 + i * 30, { size: 14 })); });
      }
    },
    {
      title: 'Coba sendiri: atur posisi pasien', dur: 4, interactive: true,
      caps: 'Pilih kondisi pasien, lalu geser sandaran kursi. Kursi berubah hijau bila posisinya sesuai materi.',
      init(S) { S.c = 0; },
      draw(G, p, t, S) {
        const K = [['Obstruksi pulmonary disease (PPOK)', 0, 50, 'Semi-supine atau tegak; hindari terlentang (cegah ortopnea).'], ['Asma', 0, 25, 'Tegak atau hampir tegak.'], ['Hiperventilasi', 25, 55, 'Hentikan prosedur, semi-tegak, tenangkan, napas di kantong kertas. Jangan beri oksigen.'], ['Aspirasi benda asing (sadar)', 0, 10, 'Berdiri atau duduk condong ke depan; batuk. Sumbatan total: Heimlich.'], ['Alergi ringan', 35, 60, 'Semi-reclined.'], ['Henti napas / tidak sadar', 80, 90, 'Terlentang, buka jalan napas, BLS; Heimlich bila sumbatan.']];
        K.forEach((k, i) => { if (ui.button('k' + i, 70, 140 + i * 56, 330, 46, k[0], { active: S.c === i, size: 13 })) S.c = i; });
        const ang = ui.slider('ang', 470, 150, 420, 0, 90, 45, { step: 1, label: 'Sandaran (0° tegak → 90° terlentang)', fmt: v => Math.round(v) + '°' });
        const k = K[S.c]; const ok = ang >= k[1] && ang <= k[2];
        chair(700, 380, ang, ok ? C.ok : '#94A3B8');
        panel(940, 220, 280, 260, { fill: C.panel, stroke: ok ? C.ok : C.border });
        text(ok ? 'Posisi tepat' : 'Belum tepat', 960, 256, { size: 20, weight: 800, color: ok ? C.ok : C.warn });
        wrap(k[3], 960, 276, 240, { size: 15, lh: 21 });
      }
    },
    {
      title: 'Kegawatdaruratan napas di kursi gigi', dur: 15,
      caps: [
        'Serangan asma: posisi tegak, inhaler bronkodilator (albuterol), oksigen bila perlu. Berat: epinefrin 0,3 mL (1:1000) SC/IM. Panggil bantuan bila tidak membaik.',
        'Hiperventilasi: hentikan prosedur, semi-duduk, tenangkan, bernapas di kantong kertas, jangan beri oksigen. Reschedule dengan anxiolitik/sedasi. ' + 'Obstruksi pulmonary disease (PPOK): hindari terlentang dan oksigen aliran tinggi; apnea → stop O₂, BLS.',
        'Aspirasi benda asing: sebagian → batuk, O₂, rujuk laringoskopi/bronkoskopi. Total + sadar → Heimlich. Total + tidak sadar → Heimlich terlentang, finger sweep, BLS. Gagal → krikotirotomi darurat.',
        'Aspirasi isi lambung: kepala lebih rendah dan miring, suction, oksigen, panggil bantuan, IV kristaloid, rujuk RS. Cegah: puasa 8 jam sebelum sedasi.'
      ],
      ask: 'Berapa dosis dan rute epinefrin untuk serangan asma berat?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const lp = (p * 4) % 1;
        const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 220);
        const E = [['Serangan asma', ['Posisi tegak', 'Inhaler bronkodilator (albuterol)', 'O₂ bila perlu', 'Berat: epinefrin 0,3 mL (1:1000) SC/IM', 'Panggil bantuan']], ['Hiperventilasi & obstruksi pulmonary disease (PPOK)', ['Hiperventilasi: stop, semi-duduk, kantong kertas, JANGAN O₂', 'Reschedule dengan anxiolitik/sedasi', 'Obstruksi pulmonary disease (PPOK): hindari terlentang & O₂ aliran tinggi', 'Apnea pada obstruksi pulmonary disease (PPOK): stop O₂, BLS']], ['Aspirasi benda asing', ['Sebagian: batuk, O₂, rujuk bronkoskopi', 'Total + sadar: Heimlich', 'Total + tidak sadar: Heimlich terlentang, finger sweep, BLS', 'Gagal: krikotirotomi darurat']], ['Aspirasi isi lambung', ['Kepala lebih rendah, miring', 'Suction, oksigen', 'Panggil bantuan, IV kristaloid', 'Rujuk RS segera', 'Cegah: puasa 8 jam sebelum sedasi']]];
        E.forEach((e, i) => {
          const on = i === k, seen = i <= k;
          const lift = on ? (1 - seg(lp, 0, 0.2)) * 12 : 0;
          const X = 70 + i * 290;
          alpha(seen ? 1 : 0.35, () => {
            panel(X, 140 + lift, 270, 360, { fill: on ? '#2A1A24' : C.panel, stroke: on ? rgba(C.maroon2, 0.7 + 0.3 * pulse) : C.border });
            if (on) circle(X + 248, 162 + lift, 5, rgba(C.bad, pulse));
            const th = wrap(e[0], X + 16, 157 + lift, 232, { size: 16, weight: 700, color: C.rose, lh: 20 });
            let y = 157 + lift + th + 13;
            e[1].forEach((l, j) => {
              const ba = on ? seg(lp, j * 0.1, j * 0.1 + 0.18) : 1;
              alpha(ba, () => {
                circle(X + 22, y + 9, 4, on ? C.maroon2 : C.dim);
                y += wrap(l, X + 34, y, 224, { size: 13, lh: 17 }) + 10;
              });
            });
          });
        });
      }
    }
  ],
  quiz: [
    { q: 'Pasien dicurigai TB aktif datang untuk scaling rutin. Sikap yang tepat?', o: ['Lanjut scaling dengan ultrasonik', 'Masker bedah pada pasien, tunda elektif, rujuk', 'Beri antibiotik lalu lanjut', 'Scaling di ruang tertutup tanpa ventilasi', 'Abaikan karena tidak menular'], a: 1, ex: ['Scaling ultrasonik menghasilkan aerosol; pada curiga TB aktif elektif justru ditunda.', 'Curiga TB aktif: masker bedah pada pasien, tunda elektif (darurat saja dengan N95), rujuk TCM, rontgen, dokter paru.', 'Memberi antibiotik lalu lanjut scaling bukan prosedur materi; pasien dirujuk untuk konfirmasi TB dulu.', 'Ruang tertutup tanpa ventilasi justru menaikkan penularan; materi minta ventilasi baik dan minim aerosol.', 'TB menular lewat droplet nuclei di udara, jadi tidak boleh diabaikan.'] },
    { q: 'Pencabutan berubah menjadi AGP bila…', o: ['Hanya pakai forceps', 'Butuh high-speed untuk memotong akar atau osteotomi', 'Pasien berkumur povidone iodine', 'Pakai kasa tekan', 'Posisi semi-reclining'], a: 1, ex: ['Pencabutan hanya dengan forceps dan elevator termasuk non-AGP.', 'Jadi AGP bila perlu high-speed untuk potong mahkota/akar atau osteotomi (misal fraktur saat cabut, akar melengkung, perlu flap).', 'Kumur povidone iodine 0,5–1% bagian dari protokol non-AGP, bukan pemicu aerosol.', 'Kasa tekan bagian dari instruksi non-AGP, tidak menghasilkan aerosol.', 'Posisi semi-reclining bagian dari protokol non-AGP.'] },
    { q: 'Jarak HVE dari bur pada AGP adalah…', o: ['< 2 cm', '10 cm', '30 cm', 'Tidak perlu HVE', '1 meter'], a: 0, ex: ['HVE <2 cm dari bur menangkap aerosol langsung di sumbernya pada AGP.', '10 cm terlalu jauh dari bur; materi menyebut HVE <2 cm.', '30 cm terlalu jauh sehingga aerosol lolos; batasnya <2 cm.', 'HVE wajib pada AGP, ditambah N95/FFP2, face shield, gown, dan ventilasi/HEPA.', '1 meter jelas terlalu jauh; HVE harus <2 cm dari bur.'] },
    { q: 'Penanganan hiperventilasi yang benar adalah…', o: ['Beri oksigen aliran tinggi', 'Hentikan prosedur, semi-duduk, tenangkan, kantong kertas', 'Terlentangkan dan beri epinefrin', 'Heimlich', 'Lanjutkan prosedur lebih cepat'], a: 1, ex: ['Pada hiperventilasi justru jangan beri oksigen.', 'Hentikan prosedur, posisi semi-duduk, tenangkan, napas di kantong kertas; reschedule dengan anxiolitik.', 'Terlentang dan epinefrin bukan penanganan hiperventilasi; epinefrin untuk asma berat.', 'Heimlich untuk sumbatan jalan napas total, bukan hiperventilasi.', 'Prosedur harus dihentikan dulu, bukan dipercepat.'] },
    { q: 'Dosis epinefrin pada serangan asma berat adalah…', o: ['0,3 mL (1:1000) SC/IM', '3 mL IV bolus', '0,03 mL oral', '10 mL inhalasi', 'Tidak diberikan'], a: 0, ex: ['Serangan asma berat: epinefrin 0,3 mL (1:1000) SC/IM, plus posisi tegak, inhaler, oksigen.', '3 mL IV bolus tidak sesuai materi; dosisnya 0,3 mL 1:1000 SC/IM.', 'Epinefrin di materi tidak diberikan oral; rutenya SC/IM.', '10 mL inhalasi tidak sesuai materi; yang lewat inhaler adalah bronkodilator (albuterol).', 'Pada serangan berat epinefrin justru diberikan; panggil bantuan bila tidak membaik.'] },
    { q: 'Pasien sumbatan jalan napas total dan masih sadar ditangani dengan…', o: ['Finger sweep buta', 'Heimlich', 'Krikotirotomi langsung', 'Terlentang dan oksigen', 'Menunggu'], a: 1, ex: ['Finger sweep dipakai pada sumbatan total yang tidak sadar, bersama Heimlich terlentang dan BLS.', 'Sumbatan total + sadar: Heimlich; bila sebagian, pasien batuk, beri O₂, rujuk.', 'Krikotirotomi darurat baru dilakukan bila Heimlich gagal.', 'Terlentang dan oksigen tidak membuka sumbatan total; pasien sadar ditangani Heimlich.', 'Menunggu pada sumbatan total berbahaya; langsung Heimlich.'] },
    { q: 'Puasa yang dianjurkan sebelum sedasi untuk mencegah aspirasi isi lambung adalah…', o: ['1 jam', '8 jam', '24 jam', '3 hari', 'Tidak perlu'], a: 1, ex: ['1 jam terlalu singkat; materi menyebut puasa 8 jam sebelum sedasi.', 'Puasa 8 jam sebelum sedasi mencegah aspirasi isi lambung.', '24 jam tidak diminta materi; cukup 8 jam.', '3 hari jauh berlebihan dan tidak ada di materi; cukup puasa 8 jam.', 'Perlu puasa: tanpa puasa isi lambung bisa teraspirasi saat sedasi.'] }
  ]
});
