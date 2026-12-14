const { C, ctx, ui, text, wrap, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, person } = G;

function arm(x, y, fistula, warn) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#B07A6A'; rr(0, -40, 460, 80, 40); ctx.fill();
  circle(470, 0, 46, '#B07A6A');
  if (fistula) { ctx.strokeStyle = '#7C3AED'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(80, -10); ctx.bezierCurveTo(160, -30, 240, 10, 320, -12); ctx.stroke(); ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(80, 14); ctx.lineTo(320, 14); ctx.stroke(); circle(300, 0, 10, '#A855F7'); const t = performance.now() / 120; ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t); circle(300, 0, 18, null, '#C084FC', 2); ctx.globalAlpha = 1; }
  if (warn) { ctx.strokeStyle = C.bad; ctx.lineWidth = 4; rr(-10, -54, 540, 108, 50); ctx.stroke(); }
  ctx.restore();
}

defineModule({
  code: 'SK9-D', sk: 9, skName: 'Ginjal',
  title: 'Pasien dialisis di kursi gigi: heparin, fistula, obat',
  scenes: [
    {
      title: 'Tiga terapi pengganti ginjal', dur: 13,
      caps: [
        'Hemodialisis: 3× seminggu, 3–4 jam. Darah dialirkan ke mesin lewat akses vaskular (fistula AV). Masalah: hipertensi, anemia, elektrolit, tulang, jantung.',
        'Dialisis peritoneal: selaput peritoneum perut dipakai sebagai filter. Fleksibel, bisa di rumah; risiko peritonitis.',
        'Transplantasi: donor hidup atau jenazah, kecocokan HLA; donor hidup lebih baik. Butuh imunosupresan, risiko penolakan dan infeksi.'
      ],
      ask: 'Berapa kali seminggu dan berapa lama satu sesi hemodialisis?',
      draw(G, p) {
        const k = Math.min(2, Math.floor(p * 3 * 0.999)); const t = performance.now() / 1000;
        const T = [['Hemodialisis', '3× seminggu, 3–4 jam; akses fistula AV'], ['Dialisis peritoneal', 'Peritoneum sebagai filter; di rumah; risiko peritonitis'], ['Transplantasi', 'Donor hidup/jenazah; HLA; imunosupresan']];
        T.forEach((x, i) => { const on = i === k; panel(70 + i * 390, 140, 370, 90, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border }); text(x[0], 90 + i * 390, 174, { size: 18, weight: 700, color: on ? C.rose : C.sub }); text(x[1], 90 + i * 390, 204, { size: 13, color: on ? C.text : C.dim }); });
        if (k === 0) {
          person(250, 470, 1.6, { color: '#64748B' });
          rr(760, 270, 160, 220, 16); ctx.fillStyle = '#334155'; ctx.fill(); text('mesin', 840, 300, { size: 14, align: 'center', color: C.sub }); rr(790, 320, 100, 120, 10); ctx.fillStyle = rgba('#38BDF8', 0.25); ctx.fill(); text('dialiser', 840, 386, { size: 13, align: 'center' });
          ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(300, 380); ctx.bezierCurveTo(450, 300, 600, 300, 790, 340); ctx.stroke();
          ctx.strokeStyle = '#F87171'; ctx.beginPath(); ctx.moveTo(790, 420); ctx.bezierCurveTo(600, 460, 450, 460, 300, 400); ctx.stroke();
          for (let i = 0; i < 6; i++) { const ph = (t * 0.3 + i / 6) % 1; circle(lerp(300, 790, ph), 380 - Math.sin(ph * Math.PI) * 60, 5, '#7F1D1D'); circle(lerp(790, 300, ph), 420 + Math.sin(ph * Math.PI) * 50, 5, '#FCA5A5'); }
          text('darah kotor →', 520, 300, { size: 13, color: '#F87171' }); text('← darah bersih', 520, 490, { size: 13, color: '#FCA5A5' });
        } else if (k === 1) {
          ellipse(640, 380, 220, 120, 0, rgba('#FDE68A', 0.12), '#FDE68A', 3); text('rongga peritoneum (cairan dialisat)', 640, 380, { size: 16, align: 'center', color: '#FDE68A' });
          for (let i = 0; i < 12; i++) { const ph = (t * 0.3 + i / 12) % 1; circle(460 + (i * 37) % 360, 300 + ph * 160, 3, rgba('#F87171', 1 - ph)); }
        } else {
          ctx.save(); ctx.translate(640, 380); ctx.beginPath(); ctx.ellipse(0, 0, 60, 90, 0, 0, Math.PI * 2); ctx.fillStyle = '#9F1239'; ctx.fill(); ctx.restore(); text('ginjal donor', 640, 500, { size: 14, align: 'center', color: C.sub });
          alpha(seg((p * 3) % 1, 0.3, 0.6), () => { text('imunosupresan → risiko infeksi, kandidiasis, pembesaran gingiva (siklosporin)', 640, 280, { size: 15, align: 'center', color: C.rose }); });
        }
      }
    },
    {
      title: 'Coba sendiri: hari terbaik untuk tindakan', dur: 4, interactive: true,
      caps: 'Pasien hemodialisis Senin–Rabu–Jumat. Klik hari untuk melihat kadar efek heparin, kondisi pasien, dan apakah tindakan invasif layak dijadwalkan.',
      init(S) { S.d = 1; },
      draw(G, p, t, S) {
        const D = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];
        const dial = [1, 0, 1, 0, 1, 0, 0];
        D.forEach((d, i) => { if (ui.button('d' + i, 70 + i * 160, 140, 148, 56, d + (dial[i] ? ' · HD' : ''), { active: S.d === i, size: 15, fill: dial[i] ? '#3B1A24' : C.panel })) S.d = i; });
        // heparin curve
        const x0 = 70, w = 1120, y0 = 230, h = 110;
        ctx.beginPath(); for (let i = 0; i <= 280; i++) { const day = i / 40; let v = 0; [0, 2, 4].forEach(dd => { const dt = day - dd - 0.3; if (dt >= 0) v += Math.exp(-dt * 5); }); const X = x0 + day / 7 * w, Y = y0 + h - clamp(v, 0, 1) * h; i ? ctx.lineTo(X, Y) : ctx.moveTo(X, Y); } ctx.strokeStyle = C.warn; ctx.lineWidth = 3; ctx.stroke();
        text('efek heparin', x0, y0 - 6, { size: 13, color: C.warn });
        const cx = x0 + (S.d + 0.5) / 7 * w; line(cx, y0, cx, y0 + h, C.rose, 2, [4, 4]);
        const isHD = dial[S.d], after = dial[(S.d + 6) % 7] && !isHD;
        const v = isHD ? ['Hari dialisis', 'Heparin aktif, pasien lelah. Jangan tindakan invasif.', C.bad] : after ? ['Sehari setelah hemodialisis', 'Efek heparin hilang, kondisi paling baik. Jadwalkan tindakan invasif di sini.', C.ok] : ['Hari biasa', 'Bukan hari yang dianjurkan materi. Jadwalkan tindakan invasif sehari setelah hemodialisis.', C.warn];
        panel(70, 370, 1150, 130, { fill: C.panel, stroke: v[2] });
        text(v[0], 94, 408, { size: 22, weight: 800, color: v[2] }); wrap(v[1], 94, 424, 1090, { size: 17, lh: 24 });
      }
    },
    {
      title: 'Lindungi lengan fistula', dur: 11,
      caps: [
        'Fistula AV adalah sambungan arteri dan vena di lengan untuk akses dialisis. Ini "jalur hidup" pasien.',
        'Identifikasi dan catat lengan fistula. Jangan ukur tekanan darah, jangan injeksi, jangan ambil darah atau infus di lengan itu, hindari tekanan pada lengan.',
        'Memakai vena lengan fistula secara salah termasuk kegawatdaruratan pada pasien ginjal.'
      ],
      ask: 'Sebutkan tiga hal yang tidak boleh dilakukan pada lengan fistula.',
      draw(G, p) {
        arm(120, 300, true, p > 0.4);
        text('fistula AV: arteri + vena disambung', 340, 230, { size: 15, weight: 700, color: '#C084FC', align: 'center' });
        const N = ['Ukur tekanan darah', 'Injeksi', 'Ambil darah / infus', 'Tekanan pada lengan'];
        N.forEach((n, i) => alpha(seg(p, 0.4 + i * 0.08, 0.5 + i * 0.08), () => { panel(760, 160 + i * 74, 460, 60, { fill: '#2A1218', stroke: C.bad }); text('✕', 790, 199 + i * 74, { size: 22, weight: 800, color: C.bad, align: 'center' }); text(n, 820, 197 + i * 74, { size: 18 }); }));
        alpha(seg(p, 0.8, 0.95), () => pill('Ukur tensi di lengan lain', 340, 420, { align: 'center', size: 14, fill: '#123326', stroke: C.ok }));
      }
    },
    {
      title: 'Coba sendiri: resep untuk pasien gagal ginjal', dur: 4, interactive: true,
      caps: 'Klik tiap obat untuk menilainya. Prinsip: sesuaikan dosis dengan GFR dan konsul nefrolog sebelum meresepkan.',
      init(S) { S.o = -1; },
      draw(G, p, t, S) {
        const O = [['NSAID', 'bad', 'Hindari: nefrotoksik.'], ['Aminoglikosida', 'bad', 'Hindari: nefrotoksik.'], ['Tetrasiklin', 'bad', 'Hindari, kecuali doksisiklin.'], ['Aspirin', 'bad', 'Hindari (toksisitas dan perdarahan).'], ['Amoksisilin', 'adj', 'Sesuaikan: perpanjang interval dosis.'], ['Sefalosporin', 'adj', 'Sesuaikan: perpanjang interval dosis.'], ['Parasetamol', 'ok', 'Relatif aman dalam dosis wajar.'], ['Anestesi lokal amida', 'ok', 'Relatif aman, dosis standar.'], ['Klorheksidin kumur', 'ok', 'Relatif aman.']];
        const col = { bad: C.bad, adj: C.warn, ok: C.ok }, lab = { bad: 'HINDARI', adj: 'SESUAIKAN DOSIS', ok: 'RELATIF AMAN' };
        O.forEach((o, i) => { const X = 70 + (i % 3) * 250, Y = 140 + Math.floor(i / 3) * 80; const rev = S.o === i || (S.rev && S.rev[i]); if (ui.button('o' + i, X, Y, 236, 66, o[0], { active: S.o === i, size: 15, stroke: rev ? col[o[1]] : null })) { S.o = i; S.rev = S.rev || {}; S.rev[i] = 1; } });
        panel(840, 140, 380, 226, { fill: C.panel, stroke: S.o >= 0 ? col[O[S.o][1]] : C.border });
        if (S.o >= 0) { const o = O[S.o]; text(o[0], 864, 180, { size: 20, weight: 700 }); text(lab[o[1]], 864, 216, { size: 22, weight: 800, color: col[o[1]] }); wrap(o[2], 864, 236, 330, { size: 16, lh: 22 }); }
        else text('Klik salah satu obat', 1030, 260, { size: 16, align: 'center', color: C.dim });
        panel(70, 400, 1150, 100, { fill: '#2A1A24', stroke: C.maroon2 });
        wrap('Toksisitas obat terjadi karena obat menumpuk dan asidosis. Pakai anestesi amida; hindari aspirin, NSAID, tetrasiklin; turunkan dosis sesuai GFR; konsul nefrolog.', 94, 418, 1100, { size: 16, lh: 23 });
      }
    },
    {
      title: 'Sebelum, selama, sesudah perawatan', dur: 15,
      caps: [
        'Sebelum: rawat sehari setelah hemodialisis; konsul nefrolog (lab terbaru, profilaksis); identifikasi lengan akses; cek tekanan darah; siapkan hemostatik (DDAVP, estrogen terkonjugasi); serologi HBV, HCV, HIV; radiografi tahunan.',
        'Selama: pemeriksaan klinis menyeluruh, eliminasi sumber infeksi untuk cegah bakteremia, hemostatik tambahan pada bedah, posisi nyaman, boleh berdiri/jalan sesekali.',
        'Sesudah: hemostatik pasca bedah, edukasi OH, terapi xerostomia, antibiotik pasca tindakan traumatik bila uremik, hati-hati depresan napas bila anemia berat, kontrol rutin.',
        'Transplantasi: tunda sampai dokter bedah transplantasi mengizinkan, hindari nefrotoksik, pertimbangkan suplemen kortikosteroid, waspadai hiperplasia gingiva siklosporin, tekankan OH.'
      ],
      ask: 'Hemostatik sistemik apa yang bisa disiapkan sebelum bedah pada pasien gagal ginjal?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const lp = (p * 4) % 1;
        const pulse = 0.65 + 0.35 * Math.sin(performance.now() / 240);
        const P = [['Sebelum', ['Sehari setelah HD', 'Konsul nefrolog, lab terbaru', 'Identifikasi lengan akses; cek TD', 'DDAVP, estrogen terkonjugasi', 'Serologi HBV, HCV, HIV']], ['Selama', ['Pemeriksaan klinis menyeluruh', 'Eliminasi sumber infeksi', 'Hemostatik tambahan saat bedah', 'Posisi nyaman; boleh jalan sesekali']], ['Sesudah', ['Hemostatik pasca bedah', 'Edukasi OH; terapi xerostomia', 'Antibiotik pasca traumatik bila uremik', 'Hati-hati depresan napas (anemia)', 'Sesuaikan dosis; kontrol rutin']], ['Transplantasi', ['Tunda sampai bedah transplan izinkan', 'Hindari nefrotoksik', 'Pertimbangkan suplemen steroid', 'Waspada hiperplasia gingiva (siklosporin)', 'Profilaksis antibiotik; tekankan OH']]];
        P.forEach((x, i) => {
          const on = i === k, seen = i <= k;
          const lift = on ? (1 - seg(lp, 0, 0.2)) * 12 : 0;
          const X = 70 + i * 290;
          if (i < 3) arrow(X + 272, 320, X + 288, 320, { p: i < k ? 1 : 0, color: C.maroon2, head: 7 });
          alpha(seen ? 1 : 0.35, () => {
            panel(X, 140 + lift, 270, 360, { fill: on ? '#2A1A24' : C.panel, stroke: on ? rgba(C.maroon2, 0.7 + 0.3 * pulse) : C.border });
            text(x[0], X + 18, 176 + lift, { size: 19, weight: 700, color: on ? C.rose : C.sub });
            let y = 196 + lift;
            x[1].forEach((l, j) => {
              const ba = on ? seg(lp, j * 0.1, j * 0.1 + 0.2) : 1;
              alpha(ba, () => { circle(X + 24, y + 9, 4, on ? C.maroon2 : C.dim); y += wrap(l, X + 36, y, 220, { size: 14, lh: 18 }) + 14; });
            });
          });
        });
      }
    },
    {
      title: 'Kegawatdaruratan pada pasien ginjal', dur: 14,
      caps: [
        'Perdarahan (disfungsi trombosit, heparin dialisis, hepatitis): rawat sehari pasca dialisis, cek aPTT/INR; tampon, vitamin K, etamsilat, protamin, DDAVP, kriopresipitat.',
        'Infeksi berat (imunodefisiensi, imunosupresan): profilaksis penisilin/sefalosporin; eritromisin/kloksasilin aman. Krisis hipertensi: hentikan, duduk, rujuk. Hipotensi: supine, angkat tungkai.',
        'Hiperkalemia (bedah besar, ginjal tidak membuang K⁺): koreksi elektrolit, pantau aritmia, rujuk darurat. Fistula AV: jangan gunakan lengan fistula.'
      ],
      ask: 'Obat apa yang bisa menetralkan efek heparin bila terjadi perdarahan?',
      draw(G, p) {
        const E = [['Perdarahan', 'Trombosit, heparin, hepatitis', 'Sehari pasca HD; aPTT/INR; tampon, vit K, etamsilat, protamin, DDAVP, kriopresipitat', 0], ['Infeksi berat', 'Imunodefisiensi, imunosupresan', 'Profilaksis penisilin/sefalosporin; eritromisin/kloksasilin aman', 0.33], ['Hiper/hipotensi', 'Stres, katekolamin, volume turun', 'Hipertensi: hentikan, duduk, rujuk; hipotensi: supine, angkat tungkai', 0.4], ['Toksisitas obat', 'Obat menumpuk; asidosis', 'Anestesi amida; hindari aspirin, NSAID, tetrasiklin', 0.45], ['Hiperkalemia', 'Bedah besar; K⁺ tidak terbuang', 'Koreksi elektrolit, pantau aritmia, rujuk darurat', 0.66], ['Fistula AV', 'Vena lengan salah dipakai', 'Jangan gunakan lengan fistula', 0.72]];
        E.forEach((e, i) => { const a = seg(p, e[3], e[3] + 0.1); const X = 70 + (i % 2) * 580, Y = 140 + Math.floor(i / 2) * 120; alpha(a, () => { panel(X, Y, 560, 108, { fill: C.panel }); text(e[0], X + 18, Y + 30, { size: 17, weight: 700, color: C.rose }); text(e[1], X + 200, Y + 30, { size: 13, color: C.sub }); wrap(e[2], X + 18, Y + 46, 520, { size: 14, lh: 19 }); }); });
      }
    }
  ],
  quiz: [
    { q: 'Tindakan invasif pada pasien hemodialisis sebaiknya dijadwalkan…', o: ['Tepat saat dialisis', 'Sehari setelah hemodialisis', 'Sesaat sebelum dialisis', 'Kapan saja', 'Seminggu tanpa dialisis'], a: 1, ex: ['Saat dialisis heparin masih aktif dan pasien lelah, jadi risiko perdarahan tinggi.', 'Sehari setelah hemodialisis efek heparin sudah hilang dan kondisi pasien paling baik untuk tindakan invasif.', 'Sebelum dialisis bukan waktu yang dianjurkan materi; jadwal yang benar sehari setelah hemodialisis.', 'Tidak bisa kapan saja: hari dialisis heparin aktif, jadi tindakan invasif dijadwalkan sehari setelahnya.', 'Seminggu tanpa dialisis bukan jadwal di materi; HD rutin 3× seminggu dan perawatan gigi sehari setelahnya.'] },
    { q: 'Yang tidak boleh dilakukan pada lengan fistula AV adalah…', o: ['Mengukur tekanan darah', 'Melihat lengan', 'Mencatat lengan mana', 'Edukasi pasien', 'Menyuruh pasien santai'], a: 0, ex: ['Lengan fistula AV jangan dipakai untuk tensi, injeksi, ambil darah, atau infus supaya akses dialisis tidak rusak.', 'Melihat lengan justru perlu untuk mengidentifikasi lengan akses vaskular; ini tidak membebani fistula.', 'Mencatat lengan fistula justru langkah wajib di materi (identifikasi dan catat lengan) agar tidak salah pakai.', 'Edukasi pasien boleh dan dianjurkan, materi menyebut edukasi kebersihan mulut pada pasien dengan fistula AV.', 'Membuat pasien santai boleh; materi malah menyarankan kendalikan cemas untuk cegah krisis hipertensi.'] },
    { q: 'Obat yang harus dihindari pada pasien gagal ginjal adalah…', o: ['Parasetamol dosis wajar', 'NSAID', 'Klorheksidin kumur', 'Anestesi lokal dosis standar', 'Amoksisilin dengan interval diperpanjang'], a: 1, ex: ['Parasetamol dosis wajar masuk kelompok relatif aman pada pasien gagal ginjal.', 'NSAID nefrotoksik, makin merusak ginjal; termasuk obat yang dihindari bersama aminoglikosida dan tetrasiklin.', 'Obat kumur klorheksidin masuk kelompok relatif aman, jadi tidak perlu dihindari.', 'Anestesi lokal dosis standar masuk kelompok relatif aman pada pasien gagal ginjal.', 'Amoksisilin boleh asal intervalnya diperpanjang sesuai GFR, jadi bukan obat yang dihindari.'] },
    { q: 'Penyesuaian amoksisilin pada gagal ginjal adalah…', o: ['Dosis digandakan', 'Interval diperpanjang', 'Dihentikan total', 'Diberi IV saja', 'Tidak perlu disesuaikan'], a: 1, ex: ['Menggandakan dosis malah bikin obat menumpuk karena ginjal lambat membuang; arahnya justru dikurangi lewat interval.', 'Amoksisilin dan sefalosporin: interval diperpanjang sesuai GFR, dan konsul nefrolog sebelum meresepkan.', 'Tidak perlu dihentikan; amoksisilin tetap bisa dipakai dengan interval yang diperpanjang.', 'Materi tidak mengubah rute jadi IV; yang disesuaikan adalah interval dosis sesuai GFR.', 'Perlu disesuaikan: obat yang dibuang ginjal menumpuk pada gagal ginjal, jadi dosis diatur sesuai GFR.'] },
    { q: 'Hemodialisis dilakukan…', o: ['1× sebulan', '3× seminggu, 3–4 jam', 'Tiap hari 12 jam', 'Sekali seumur hidup', '1× setahun'], a: 1, ex: ['Sebulan sekali terlalu jarang; jadwal hemodialisis di materi 3× seminggu.', 'Hemodialisis rutin 3× seminggu, tiap sesi 3–4 jam, lewat akses vaskular fistula AV.', 'Bukan tiap hari 12 jam; jadwal di materi 3× seminggu, 3–4 jam per sesi.', 'Hemodialisis bukan sekali saja; dilakukan rutin 3× seminggu selama ginjal tidak berfungsi.', 'Setahun sekali jauh terlalu jarang; jadwal di materi 3× seminggu.'] },
    { q: 'Efek samping siklosporin pada pasien transplantasi ginjal di mulut adalah…', o: ['Hiperplasia/pembesaran gingiva', 'Gigi supernumerari', 'Amelogenesis imperfekta', 'Fluorosis', 'Hipersalivasi'], a: 0, ex: ['Siklosporin memicu pembesaran gingiva dan oral hairy leukoplakia pada pasien transplantasi ginjal.', 'Gigi supernumerari bukan efek siklosporin; efek oral yang disebut materi pembesaran gingiva dan OHL.', 'Amelogenesis imperfekta bukan efek siklosporin; di materi efeknya pembesaran gingiva.', 'Fluorosis bukan efek siklosporin; efek oral siklosporin di materi adalah pembesaran gingiva dan OHL.', 'Siklosporin tidak disebut bikin hipersalivasi; pasien ginjal malah cenderung xerostomia.'] },
    { q: 'Obat untuk menetralkan heparin bila perdarahan adalah…', o: ['Protamin', 'Aspirin', 'Warfarin', 'Klopidogrel', 'Ibuprofen'], a: 0, ex: ['Protamin termasuk tatalaksana perdarahan pasien dialisis, bersama vit K, etamsilat, DDAVP, kriopresipitat.', 'Aspirin justru dihindari pada pasien ginjal karena memperberat perdarahan.', 'Warfarin antikoagulan, malah menambah risiko perdarahan, bukan penetral heparin.', 'Klopidogrel antiplatelet, malah mengganggu pembekuan, bukan penetral heparin.', 'Ibuprofen termasuk NSAID yang dihindari pada pasien ginjal karena nefrotoksik.'] }
  ]
});
