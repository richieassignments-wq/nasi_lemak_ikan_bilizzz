const { C, ctx, ui, text, wrap, wrapLines, panel, pill, circle, ellipse, line, arrow, alpha, seg, lerp, clamp, rgba, rr, mix, mouth, person } = G;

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
function virus(x, y, r, t) {
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + t * 0.6; line(x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * r * 1.4, y + Math.sin(a) * r * 1.4, '#FDA4AF', 1.5); }
  circle(x, y, r, '#7F1D1D', '#FDA4AF', 1.5);
}
function ring(cx, cy, r, v, col, big, small) {
  ctx.lineWidth = 14; ctx.strokeStyle = '#334155'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = col; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * clamp(v, 0, 1)); ctx.stroke(); ctx.lineCap = 'butt';
  text(big, cx, cy + 8, { size: 24, weight: 800, align: 'center' });
  if (small) wrap(small, cx - 95, cy + r + 18, 190, { size: 13, lh: 17, color: C.sub, align: 'center' });
}
/* kepala tampak depan untuk pemeriksaan ekstraoral */
function head(cx, cy, o) {
  o = o || {}; const hol = o.hollow || 0, par = o.parotid || 0;
  rr(cx - 46, cy + 90, 92, 120, 20); ctx.fillStyle = '#B98A78'; ctx.fill();
  ellipse(cx - 118, cy - 10, 16, 30, 0, '#C49A86'); ellipse(cx + 118, cy - 10, 16, 30, 0, '#C49A86');
  ellipse(cx, cy, 112, 140, 0, '#C9A08C');
  if (par > 0) { ellipse(cx - 100, cy + 20, 26 * par, 40 * par, 0, rgba('#F87171', 0.55)); ellipse(cx + 100, cy + 20, 26 * par, 40 * par, 0, rgba('#F87171', 0.55)); }
  if (hol > 0) { ellipse(cx - 62, cy + 30, 26, 36, 0.2, rgba('#3B2A25', 0.5 * hol)); ellipse(cx + 62, cy + 30, 26, 36, -0.2, rgba('#3B2A25', 0.5 * hol)); }
  ellipse(cx - 40, cy - 30, 14, 8, 0, '#F8FAFC'); ellipse(cx + 40, cy - 30, 14, 8, 0, '#F8FAFC');
  circle(cx - 40, cy - 30, 5, '#1E293B'); circle(cx + 40, cy - 30, 5, '#1E293B');
  line(cx - 58, cy - 52, cx - 22, cy - 54, '#5B4036', 4); line(cx + 22, cy - 54, cx + 58, cy - 52, '#5B4036', 4);
  line(cx, cy - 20, cx - 8, cy + 24, '#A67C6A', 2); line(cx - 8, cy + 24, cx + 6, cy + 26, '#A67C6A', 2);
  ellipse(cx, cy + 66, 32, 9, 0, '#A0525B');
  if (o.lip) { circle(cx - 32, cy + 66, 6, null, '#DC2626', 3); }
  return { sub: [[cx - 62, cy + 120], [cx + 62, cy + 120]], serv: [[cx - 52, cy + 170], [cx + 52, cy + 170], [cx - 50, cy + 200], [cx + 50, cy + 200]], retro: [[cx - 138, cy + 10], [cx + 138, cy + 10]] };
}

const ROUTES = [
  ['Jarum suntik bersama', 'Jarum atau alat suntik yang terkontaminasi darah penderita HIV.', 'jarum / alat suntik'],
  ['Hubungan seksual', 'Seks tanpa pengaman dengan orang terinfeksi HIV, anal maupun vaginal.', 'seks tanpa pengaman'],
  ['Ibu ke anak', 'Selama kehamilan, persalinan, atau lewat pemberian ASI.', 'hamil · lahir · ASI'],
  ['Transfusi dan transplantasi', 'Darah, faktor pembekuan darah, atau organ yang terkontaminasi HIV.', 'darah · faktor pembekuan · organ'],
  ['Paparan di layanan kesehatan', 'Tertusuk jarum/benda tajam berdarah HIV, atau darah kena luka terbuka dan membran mukosa.', 'jarum, benda tajam, luka, mukosa']
];

const SUBJ = [
  ['Keluhan utama & RPS', ['Demam, lelah, nyeri otot, diare, ruam, nyeri tenggorok, kelenjar bengkak', 'Kapan mulai? Fase akut sering 2–4 minggu setelah paparan', 'Frekuensi, progresivitas, tingkat keparahan', 'Keluhan mulut: nyeri/terbakar, bercak putih/merah, ulser berulang, gusi berdarah, gigi goyang, xerostomia, sulit menelan'], '"Sejak kapan demamnya, dan makin berat?"'],
  ['Riwayat penyakit dahulu', ['Infeksi berulang (kulit, paru, saluran cerna)', 'Kandidiasis, herpes zoster berulang, TBC, infeksi oportunistik lain', 'Penyakit kronis yang memperberat: diabetes, hepatitis'], '"Pernah sariawan jamur atau TBC sebelumnya?"'],
  ['Perilaku berisiko', ['Seksual: jumlah pasangan, jenis aktivitas, kondom, riwayat PMS, status HIV pasangan', 'Obat: jenis zat, cara pakai (oral, merokok, suntik), berbagi jarum/alat', 'Transfusi darah atau prosedur medis berisiko'], '"Pernah berbagi jarum atau alat suntik?"'],
  ['Imunisasi', ['Untuk menentukan kebutuhan vaksin', 'Pneumokokus', 'Hepatitis B: risiko sirosis dan karsinoma hepatoseluler (kanker hati) meningkat'], '"Sudah pernah vaksin hepatitis B?"'],
  ['Kesehatan mental', ['Depresi, kecemasan, penyalahgunaan zat, masalah psikososial', 'Penting: bisa mengganggu kepatuhan terapi ARV (ART)'], '"Akhir-akhir ini sering merasa sedih atau cemas?"'],
  ['Sosial & dukungan', ['Tempat tinggal, dukungan keluarga, pekerjaan, ekonomi', 'Akses ke layanan kesehatan', 'Pengalaman stigma, strategi coping, riwayat kekerasan seksual/fisik'], '"Ada keluarga yang mendukung pengobatanmu?"']
];

const ORAL = {
  pseudo: { n: 'Kandidiasis pseudomembran', g: 'Kandidiasis oral', d: 'Plak putih pseudomembran yang DAPAT dihapus (dikerok). Coba tombol "Kerok".', scrape: true },
  eritem: { n: 'Kandidiasis eritematosa', g: 'Kandidiasis oral', d: 'Bercak kemerahan, misalnya di palatum.' },
  angular: { n: 'Angular cheilitis', g: 'Kandidiasis oral', d: 'Merah dan pecah di sudut bibir; termasuk bentuk kandidiasis oral.' },
  ohl: { n: 'Hairy leukoplakia (EBV)', g: 'Lesi putih', d: 'Putih, berbulu (bergaris) di lateral lidah; tidak bisa dihapus. Disebabkan virus Epstein–Barr (EBV).', scrape: true },
  ulser: { n: 'Ulserasi mukosa', g: 'Ulserasi', d: 'Bisa herpes simplex rekuren, ulkus aftosa besar, ulser akibat CMV (cytomegalovirus), atau ulserasi HIV idiopatik (tanpa sebab jelas).' },
  perio: { n: 'Periodontal terkait HIV', g: 'Periodontal', d: 'Linear gingival erythema (garis merah tepi gusi), NUG, NUP (nekrosis gusi/periodonsium), dan rapid attachment loss (perlekatan gigi cepat hilang).' },
  xero: { n: 'Xerostomia', g: 'Kelenjar ludah', d: 'Mulut kering, akibat infeksi kelenjar ludah atau efek obat ART.' }
};

const TESTS = ['ELISA', 'Western blot', 'ELISA saliva', 'Ag/Ab combo', 'PCR viral load', 'CD4+/CD8+'];
const CASES = [
  ['Skrining awal antibodi HIV pakai darah', 0, 'ELISA = tes skrining antibodi HIV. Sensitivitas 90%, tapi positif palsunya cukup tinggi.'],
  ['ELISA sudah positif dua kali, perlu konfirmasi', 1, 'Western blot mengonfirmasi ELISA. Kombinasi ELISA + Western blot akurasinya > 99%.'],
  ['Alternatif skrining antibodi pakai sampel air liur', 2, 'ELISA saliva: alternatif, sensitivitas 98% mendeteksi antibodi HIV.'],
  ['Curiga fase akut, antibodi belum terbentuk', 3, 'Ag/Ab combo mendeteksi antigen p24 dan antibodi sekaligus, jadi tetap bisa menangkap fase akut.'],
  ['Menilai derajat viremia dan respons terapi', 4, 'PCR RNA HIV: kadar viral load, derajat viremia, dan respons terapi. Deteksi 40 sampai > 750.000 kopi/mL.'],
  ['Memantau imun: saat diagnosis lalu tiap 3–4 bulan', 5, 'Hitung CD4+ dan CD8+ dilakukan saat diagnosis dan diulang tiap 3–4 bulan.']
];

const FLOW = [
  ['Pemeriksaan subjektif', 'anamnesis: keluhan, riwayat, risiko, psikososial'],
  ['Objektif: umum', 'nutrisi, BB, demam, keringat malam, lelah'],
  ['Objektif: ekstraoral', 'KGB, wajah, parotis'],
  ['Objektif: intraoral', 'kandidiasis, OHL, ulser, periodontal, xerostomia'],
  ['Pasien bersedia tes HIV', 'langkah 1 alur diagnosis'],
  ['Tes antibodi A1', 'nonreaktif → A1 nonreaktif; reaktif → A2'],
  ['Tes antibodi A2', 'reaktif → A3; nonreaktif → ulang A1 dan A2'],
  ['Tes antibodi A3 → interpretasi', 'positif / indeterminate / berisiko']
];

defineModule({
  code: 'SK11-E', sk: 11, skName: 'Imunodefisiensi (HIV)',
  title: 'Memeriksa pasien HIV: epidemiologi, anamnesis, klinis, penunjang',
  scenes: [
    {
      title: 'Lima jalur transmisi HIV dan pencegahan ABC', dur: 20,
      caps: [
        'Jarum suntik bersama: jarum atau alat suntik terkontaminasi darah penderita. Hubungan seksual: tanpa pengaman dengan orang terinfeksi HIV, baik anal maupun vaginal.',
        'Ibu ke anak bisa terjadi saat kehamilan, persalinan, atau lewat ASI. Transfusi dan transplantasi: lewat darah, faktor pembekuan darah, atau organ yang terkontaminasi HIV.',
        'Paparan di layanan kesehatan: tertusuk jarum atau benda tajam berdarah HIV, atau darah kena luka terbuka dan membran mukosa.',
        'Pencegahan transmisi lewat seks: A (abstinence, menghindari hubungan seksual), B (be faithful, setia pada satu pasangan), C (condom always, kondom secara konsisten).'
      ],
      ask: 'Pada tiga saat apa HIV bisa menular dari ibu ke anak?',
      draw(G, p) {
        const t = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const act = k === 0 ? [0, 1] : k === 1 ? [2, 3] : k === 2 ? [4] : [];
        ROUTES.forEach((r, i) => {
          const on = act.includes(i), seen = i <= [1, 3, 4, 4][k];
          alpha(seen ? 1 : 0.3, () => {
            panel(60, 132 + i * 80, 560, 70, { fill: on ? '#2A1A24' : C.panel, stroke: on ? C.maroon2 : C.border });
            circle(88, 167 + i * 80, 14, on ? C.maroon2 : '#334155'); text(String(i + 1), 88, 172 + i * 80, { size: 13, weight: 700, align: 'center' });
            text(r[0], 114, 158 + i * 80, { size: 16, weight: 700, color: on ? C.rose : C.sub });
            wrap(r[1], 114, 166 + i * 80, 490, { size: 13, lh: 16, color: on ? C.text : C.dim });
          });
        });
        if (k < 3) {
          const cur = act[Math.floor(t / 2.5) % act.length];
          panel(650, 132, 570, 390, { fill: C.panel });
          text('Jalur: ' + ROUTES[cur][0], 935, 166, { size: 17, weight: 700, color: C.rose, align: 'center' });
          if (cur === 2) { person(760, 380, 1.4, { color: '#9F1239' }); person(1110, 400, 0.9, { color: '#475569' }); text('ibu', 760, 440, { size: 14, color: C.sub, align: 'center' }); text('anak', 1110, 440, { size: 14, color: C.sub, align: 'center' }); }
          else { person(760, 380, 1.3, { color: '#9F1239' }); person(1110, 380, 1.3, { color: '#475569' }); text('terinfeksi HIV', 760, 440, { size: 14, color: C.sub, align: 'center' }); text(cur === 4 ? 'petugas kesehatan' : cur === 3 ? 'penerima' : 'orang lain', 1110, 440, { size: 14, color: C.sub, align: 'center' }); }
          for (let j = 0; j < 4; j++) { const q = (t * 0.35 + j / 4) % 1; const x = lerp(800, 1070, q), y = 350 - Math.sin(q * Math.PI) * 70; virus(x, y, 9, t); }
          pill(ROUTES[cur][2], 935, 184, { align: 'center', size: 14, fill: '#3B0D0D', stroke: C.maroon2 });
          if (cur === 2) ['kehamilan', 'persalinan', 'ASI'].forEach((s, j) => pill(s, 820 + j * 120, 470, { size: 13, fill: j === Math.floor(t) % 3 ? C.maroon : C.panel2, stroke: C.border }));
          if (cur === 4) text('darah → luka terbuka / membran mukosa', 935, 488, { size: 14, color: C.warn, align: 'center' });
        } else {
          const L = [['A', 'Abstinence', 'menghindari hubungan seksual'], ['B', 'Be faithful', 'setia pada satu pasangan'], ['C', 'Condom always', 'kondom secara konsisten']];
          L.forEach((l, i) => alpha(seg(p, 0.76 + i * 0.05, 0.82 + i * 0.05), () => {
            panel(650, 132 + i * 130, 570, 118, { fill: '#052E1A', stroke: C.ok });
            text(l[0], 700, 210 + i * 130, { size: 56, weight: 800, color: C.ok, align: 'center' });
            text(l[1], 760, 180 + i * 130, { size: 20, weight: 700 }); text(l[2], 760, 210 + i * 130, { size: 16, color: C.sub });
          }));
        }
      }
    },
    {
      title: 'Profil HIV: dunia dan Indonesia', dur: 22,
      caps: [
        'Dunia, 2025: sekitar 41,0 juta orang hidup dengan HIV, 1,2 juta orang baru tertular, dan 570.000 meninggal karena sebab terkait HIV.',
        'Rinciannya: dewasa 39,7 juta (perempuan 21,0 juta, laki-laki 18,8 juta) dan anak 0–14 tahun 1,3 juta. Infeksi baru laki-laki (650.000) lebih banyak dari perempuan (500.000).',
        'Indonesia 2025: sekitar 564.000 ODHIV (orang dengan HIV). Peringkat ke-14 dunia untuk jumlah ODHIV dan ke-9 untuk infeksi baru. 76% kasus ada di 11 provinsi prioritas.',
        'Tahapan layanannya bocor: baru 63% ODHIV tahu statusnya, 67% dari yang tahu sudah minum ARV, dan hanya 55% yang viral load-nya tersupresi (tertekan).'
      ],
      ask: 'Berapa persen ODHIV di Indonesia (2025) yang sudah tahu status HIV-nya?',
      draw(G, p) {
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        if (k === 0) {
          const N = [['41,0 juta', 'hidup dengan HIV', '#60A5FA', 41], ['1,2 juta', 'infeksi baru', C.warn, 1.2], ['570.000', 'meninggal terkait HIV', C.bad, 0.57]];
          N.forEach((n, i) => alpha(seg(p, 0.01 + i * 0.03, 0.06 + i * 0.03), () => {
            const X = 70 + i * 390; panel(X, 150, 360, 340, { fill: C.panel, stroke: n[2] });
            text(n[0], X + 180, 220, { size: 38, weight: 800, color: n[2], align: 'center' }); text(n[1], X + 180, 252, { size: 16, color: C.sub, align: 'center' });
            const dots = Math.max(1, Math.round(n[3] * 3)); for (let d = 0; d < Math.min(dots, 123); d++) circle(X + 30 + (d % 15) * 20, 290 + Math.floor(d / 15) * 20, 6, rgba(n[2], 0.8));
          }));
          text('dunia, 2025 · 1 titik ≈ sepertiga juta', 640, 520, { size: 13, color: C.dim, align: 'center' });
        }
        if (k === 1) {
          const R = [['Total', 41.0, 1.2, 570, '41,0 jt', '1,2 jt', '570 rb'], ['Dewasa ≥15 th', 39.7, 1.1, 510, '39,7 jt', '1,1 jt', '510 rb'], ['Perempuan ≥15', 21.0, 0.5, 220, '21,0 jt', '500 rb', '220 rb'], ['Laki-laki ≥15', 18.8, 0.65, 290, '18,8 jt', '650 rb', '290 rb'], ['Anak 0–14 th', 1.3, 0.093, 61, '1,3 jt', '93 rb', '61 rb']];
          const cols = [['Hidup dengan HIV', '#60A5FA', 41], ['Infeksi baru', C.warn, 1.2], ['Meninggal', C.bad, 570]];
          cols.forEach((c, j) => text(c[0], 330 + j * 300, 150, { size: 15, weight: 700, color: c[1] }));
          R.forEach((r, i) => {
            const y = 172 + i * 66; panel(60, y, 1160, 56, { fill: i === 0 ? '#1F2A3D' : C.panel, shadow: false });
            text(r[0], 80, y + 34, { size: 15, weight: 700, color: i === 0 ? C.rose : C.text });
            cols.forEach((c, j) => { const w = 200 * r[1 + j] / c[2] * seg(p, 0.27, 0.4); rr(330 + j * 300, y + 18, Math.max(2, w), 20, 6); ctx.fillStyle = c[1]; ctx.fill(); text(r[4 + j], 330 + j * 300 + Math.max(2, w) + 8, y + 33, { size: 13 }); });
          });
        }
        if (k >= 2) {
          panel(60, 132, 440, 390, { fill: C.panel, stroke: k === 2 ? C.maroon2 : C.border });
          text('Indonesia 2025', 280, 168, { size: 20, weight: 800, color: C.rose, align: 'center' });
          text('± 564.000', 280, 226, { size: 40, weight: 800, align: 'center' }); text('ODHIV (orang dengan HIV)', 280, 252, { size: 14, color: C.sub, align: 'center' });
          pill('#14 dunia · jumlah ODHIV', 280, 280, { align: 'center', size: 14, fill: '#3B0D0D', stroke: C.maroon2 });
          pill('#9 dunia · infeksi baru', 280, 318, { align: 'center', size: 14, fill: '#3B0D0D', stroke: C.maroon2 });
          ring(280, 430, 48, 0.76 * seg(p, 0.5, 0.62), C.warn, '76%', null);
          text('kasus di 11 provinsi prioritas', 280, 506, { size: 13, color: C.sub, align: 'center' });
        }
        if (k === 2) {
          panel(530, 132, 690, 390, { fill: '#2A1A24', stroke: C.maroon2 });
          text('Dari tiap 100 kasus HIV di Indonesia', 875, 168, { size: 17, weight: 700, color: C.rose, align: 'center' });
          const n76 = Math.round(76 * seg(p, 0.52, 0.66));
          for (let i = 0; i < 100; i++) { const x = 620 + (i % 20) * 26, y = 200 + Math.floor(i / 20) * 34; rr(x, y, 20, 26, 5); ctx.fillStyle = i < n76 ? C.warn : rgba('#64748B', 0.45); ctx.fill(); }
          rr(620, 390, 20, 16, 4); ctx.fillStyle = C.warn; ctx.fill(); text('= di 11 provinsi prioritas (76)', 650, 403, { size: 14 });
          rr(620, 418, 20, 16, 4); ctx.fillStyle = rgba('#64748B', 0.45); ctx.fill(); text('= provinsi lain (24)', 650, 431, { size: 14 });
          text('Indonesia: #14 dunia untuk jumlah ODHIV, #9 untuk infeksi baru.', 875, 488, { size: 15, weight: 700, color: C.warn, align: 'center' });
        }
        if (k === 3) {
          const F = [[0.63, '63%', 'ODHIV tahu status HIV-nya', '#60A5FA'], [0.67, '67%', 'dari yang tahu, sudah terapi ARV', C.warn], [0.55, '55%', 'mencapai viral load tersupresi', C.ok]];
          panel(530, 132, 690, 390, { fill: '#2A1A24', stroke: C.maroon2 });
          text('Cascade: dari tes sampai virus tertekan', 875, 168, { size: 17, weight: 700, color: C.rose, align: 'center' });
          F.forEach((f, i) => { const cx = 640 + i * 230; ring(cx, 290, 66, f[0] * seg(p, 0.77 + i * 0.05, 0.85 + i * 0.05), f[3], f[1], f[2]); if (i < 2) arrow(cx + 82, 290, cx + 146, 290, { color: C.sub }); });
          text('Tiap tahap ada yang "bocor": belum tes, belum ARV, belum tersupresi.', 875, 490, { size: 14, color: C.warn, align: 'center' });
        }
      }
    },
    {
      title: 'Pemeriksaan subjektif: apa yang ditanyakan', dur: 24,
      caps: [
        'Tujuan anamnesis: menemukan gejala, faktor risiko penularan, riwayat kesehatan, dan kondisi psikososial yang memengaruhi perjalanan penyakit serta kepatuhan terapi.',
        'Keluhan utama dan riwayat penyakit sekarang (RPS): gejala apa, kapan mulai (fase akut sering 2–4 minggu setelah paparan), seberapa sering, makin berat atau tidak.',
        'Riwayat penyakit dahulu: infeksi berulang, kandidiasis, herpes zoster berulang, TBC, infeksi oportunistik lain, dan penyakit kronis (diabetes, hepatitis) yang memperburuk.',
        'Perilaku berisiko ditanyakan secara nonjudgmental (tanpa menghakimi): riwayat seksual, penggunaan obat dan berbagi jarum, transfusi atau prosedur medis berisiko.',
        'Imunisasi (pneumokokus, hepatitis B), kesehatan mental (depresi dan cemas bisa ganggu kepatuhan ART), serta sosial: keluarga, ekonomi, akses layanan, stigma, coping.'
      ],
      ask: 'Kenapa kesehatan mental pasien HIV perlu ditanyakan saat anamnesis?',
      draw(G, p) {
        const k = Math.min(4, Math.floor(p * 5 * 0.999));
        const t = performance.now() / 1000;
        const cur = k === 0 ? -1 : k === 1 ? 0 : k === 2 ? 1 : k === 3 ? 2 : 3 + Math.floor(t / 2.6) % 3;
        // dialog
        panel(60, 132, 380, 390, { fill: C.panel });
        person(140, 450, 1.2, { color: '#60A5FA' }); person(360, 450, 1.2, { color: '#94A3B8' });
        text('dokter gigi', 140, 492, { size: 13, color: C.sub, align: 'center' }); text('pasien', 360, 492, { size: 13, color: C.sub, align: 'center' });
        const q = cur < 0 ? '"Boleh saya tanya beberapa hal tentang kesehatan Anda?"' : SUBJ[cur][2];
        panel(80, 150, 340, 120, { fill: '#0F172A', stroke: '#60A5FA', r: 16 });
        ctx.beginPath(); ctx.moveTo(130, 270); ctx.lineTo(150, 300); ctx.lineTo(160, 270); ctx.fillStyle = '#0F172A'; ctx.fill();
        wrap(q, 98, 170, 304, { size: 16, lh: 22 });
        text('nada netral, tanpa menghakimi', 250, 330, { size: 13, color: C.ok, align: 'center' });
        // kategori
        SUBJ.forEach((s, i) => {
          const on = i === cur, X = 470 + (i % 3) * 252, Y = 132 + Math.floor(i / 3) * 46;
          panel(X, Y, 240, 38, { fill: on ? C.maroon : C.panel, stroke: on ? C.rose : C.border, r: 10, shadow: false });
          text(s[0], X + 120, Y + 24, { size: 14, weight: 700, align: 'center', color: on ? C.text : C.sub });
        });
        panel(470, 236, 750, 286, { fill: cur < 0 ? C.panel : '#2A1A24', stroke: cur < 0 ? C.border : C.maroon2 });
        if (cur < 0) {
          text('Tujuan pemeriksaan subjektif', 494, 272, { size: 18, weight: 700, color: C.rose });
          const T = ['Gejala', 'Faktor risiko penularan', 'Riwayat kesehatan', 'Kondisi psikososial'];
          T.forEach((s, i) => alpha(seg(p, 0.01 + i * 0.015, 0.04 + i * 0.015), () => { panel(494 + i * 178, 300, 166, 70, { fill: C.panel2, shadow: false }); wrap(s, 504 + i * 178, 316, 146, { size: 15, lh: 19, align: 'center' }); }));
          arrow(845, 384, 845, 420, { color: C.sub });
          text('memengaruhi perjalanan penyakit + kepatuhan terapi', 845, 448, { size: 16, weight: 700, color: C.warn, align: 'center' });
        } else {
          text(SUBJ[cur][0], 494, 272, { size: 18, weight: 700, color: C.rose });
          bullets(SUBJ[cur][1], 494, 290, 700, { size: 15, lh: 20, gap: 9 });
        }
      }
    },
    {
      title: 'Pemeriksaan objektif: umum dan ekstraoral', dur: 20,
      caps: [
        'Objektif = mencari tanda HIV sesuai tahap perjalanan penyakit, plus infeksi oportunistik atau komplikasi. Umum: status nutrisi dan penurunan BB, demam atau keringat malam, kelelahan berat.',
        'Ekstraoral, kelenjar getah bening (KGB): limfadenopati generalisata umum pada HIV kronik. Raba nyeri tekan, pembesaran, konsistensi lunak/keras di submandibula, servikal, dan retroaurikular.',
        'Wajah: wasting syndrome (tubuh menyusut) tampak kurus dengan pipi cekung. Parotis membesar menandakan HIV-related salivary gland disease (penyakit kelenjar ludah terkait HIV).'
      ],
      ask: 'Sebutkan tiga area KGB penting yang diraba pada pasien HIV.',
      draw(G, p) {
        const t = performance.now() / 1000;
        const k = Math.min(2, Math.floor(p * 3 * 0.999));
        const H = head(330, 270, { hollow: k === 2 ? seg(p, 0.7, 0.8) : 0, parotid: k === 2 ? seg(p, 0.82, 0.9) : 0 });
        if (k === 0) {
          // termometer + timbangan
          rr(140, 160, 16, 90, 8); ctx.fillStyle = '#E2E8F0'; ctx.fill(); circle(148, 256, 14, C.bad); rr(144, 200 - 30 * Math.sin(t * 2) * 0.3, 8, 56, 4); ctx.fillStyle = C.bad; ctx.fill();
          text('demam', 148, 290, { size: 13, color: C.sub, align: 'center' });
          for (let i = 0; i < 4; i++) { const yy = 180 + ((t * 30 + i * 25) % 90); ellipse(520, yy, 4, 6, 0, rgba('#60A5FA', 0.8)); }
          text('keringat malam', 520, 290, { size: 13, color: C.sub, align: 'center' });
        }
        if (k === 1) {
          const pts = [...H.sub.map(q => [q, 'submandibula']), ...H.serv.map(q => [q, 'servikal']), ...H.retro.map(q => [q, 'retroaurikular'])];
          pts.forEach((q, i) => { const r = 9 + 3 * Math.sin(t * 3 + i); circle(q[0][0], q[0][1], r, rgba('#F59E0B', 0.85), '#FDE68A', 1.5); });
          const fi = Math.floor(t * 1.2) % pts.length; const f = pts[fi][0];
          circle(f[0], f[1], 20, null, C.ok, 3);
          text('meraba: ' + pts[fi][1], 330, 520, { size: 15, weight: 700, color: C.ok, align: 'center' });
        }
        if (k === 2) {
          alpha(seg(p, 0.7, 0.8), () => { arrow(190, 330, 262, 300, { color: C.sub }); text('pipi cekung', 150, 346, { size: 14, color: C.sub, align: 'center' }); });
          alpha(seg(p, 0.82, 0.9), () => { arrow(540, 230, 445, 285, { color: C.bad }); text('parotis membesar', 560, 220, { size: 14, color: C.bad, align: 'center' }); });
        }
        const P = [
          ['Pemeriksaan umum', ['Status nutrisi, penurunan berat badan', 'Demam atau keringat malam', 'Kelelahan berat', 'Tujuan: tanda HIV sesuai tahap penyakit + infeksi oportunistik / komplikasi']],
          ['Ekstraoral: KGB', ['Limfadenopati generalisata → umum pada HIV kronik', 'Nilai: nyeri tekan, membesar, konsistensi lunak/keras', 'Area penting: submandibula, servikal, retroaurikular (belakang telinga)']],
          ['Ekstraoral: wajah', ['Wasting syndrome → tampak kurus, pipi cekung', 'Parotis membesar → HIV-related salivary gland disease', 'Bibir juga dilihat: herpes labialis, keilitis angularis']]
        ];
        panel(660, 140, 560, 380, { fill: '#2A1A24', stroke: C.maroon2 });
        text(P[k][0], 684, 178, { size: 20, weight: 700, color: C.rose });
        bullets(P[k][1], 684, 200, 512, { size: 16, lh: 22, gap: 14 });
      }
    },
    {
      title: 'Coba sendiri: periksa intraoral', dur: 6, interactive: true,
      caps: 'Klik tiap temuan untuk melihat letaknya di mulut. Untuk plak putih, tekan "Kerok": pseudomembran kandidiasis dapat dihapus, hairy leukoplakia tidak. Centang semua temuan sebagai checklist pemeriksaan.',
      ask: 'Plak putih mana yang dapat dihapus, dan mana yang tidak bisa dihapus?',
      init(S) { S.o = 'pseudo'; S.seen = { pseudo: true }; S.scr = 0; S.scrOn = false; },
      draw(G, p, t, S) {
        if (!S.seen) { S.o = 'pseudo'; S.seen = { pseudo: true }; S.scr = 0; }
        const keys = Object.keys(ORAL);
        keys.forEach((k, i) => {
          if (ui.button('o' + k, 60, 132 + i * 50, 300, 42, (S.seen[k] ? '✓ ' : '') + ORAL[k].n, { active: S.o === k, size: 13 })) { S.o = k; S.seen[k] = true; S.scr = 0; S.scrOn = false; }
        });
        const n = Object.keys(S.seen).length;
        text('Checklist: ' + n + ' / ' + keys.length + ' temuan dilihat', 60, 512, { size: 14, weight: 700, color: n === keys.length ? C.ok : C.sub });
        const P = mouth(760, 280, 0.9, { tongue: S.o === 'xero' ? '#B4707A' : '#C9636E' });
        const tt = performance.now() / 1000; const pulse = 0.75 + 0.25 * Math.sin(tt * 4);
        if (S.scrOn) S.scr = Math.min(1, S.scr + 0.02);
        const o = S.o;
        alpha(pulse, () => {
          if (o === 'pseudo') for (let i = 0; i < 8; i++) { const sx = P.tongue[0] - 70 + (i * 23) % 90, sy = P.tongue[1] - 14 + (i * 13) % 30; ellipse(sx + S.scr * (i % 2 ? 30 : -30), sy + S.scr * 20, 11, 7, i, rgba('#F8FAFC', 1 - S.scr)); }
          if (o === 'eritem') ellipse(P.palate[0], P.palate[1] + 8, 66, 16, 0, rgba('#DC2626', 0.75));
          if (o === 'angular') { circle(P.corner[0] + 6, P.corner[1], 13, null, '#DC2626', 4); circle(P.cornerR[0] - 6, P.cornerR[1], 13, null, '#DC2626', 4); }
          if (o === 'ohl') for (let i = 0; i < 5; i++) line(P.tongueL[0] + 4, P.tongueL[1] - 18 + i * 9, P.tongueL[0] + 30, P.tongueL[1] - 16 + i * 9, '#F1F5F9', 3);
          if (o === 'ulser') { ellipse(P.buccal[0] + 4, P.buccal[1] + 10, 11, 8, 0, '#FEF3C7', '#DC2626', 3); ellipse(P.lipL[0] + 40, P.lipL[1] - 20, 9, 6, 0, '#FEF3C7', '#DC2626', 3); }
          if (o === 'perio') { ctx.strokeStyle = '#DC2626'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(760, 280 - 50 * 0.9, 120, 8, 0, 0, Math.PI); ctx.stroke(); for (let i = 0; i < 5; i++) { const x = 700 + i * 26, y = P.gingL[1] - 4; ctx.fillStyle = '#E7E5E4'; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 12, y); ctx.lineTo(x + 6, y - 10); ctx.closePath(); ctx.fill(); } }
          if (o === 'xero') { for (let i = 0; i < 6; i++) line(P.tongue[0] - 60 + i * 22, P.tongue[1] - 10, P.tongue[0] - 50 + i * 22, P.tongue[1] + 14, '#7F1D1D', 2); }
        });
        const L = ORAL[o];
        if (L.scrape) {
          if (ui.button('scr', 1080, 132, 140, 40, 'Kerok', { active: S.scrOn, size: 14 })) { S.scrOn = true; }
          if (S.scrOn && S.scr > 0.6) text(o === 'pseudo' ? 'Terhapus → kandidiasis' : 'Tidak terhapus → hairy leukoplakia', 1150, 196, { size: 14, weight: 700, color: o === 'pseudo' ? C.ok : C.warn, align: 'center' });
        }
        panel(400, 420, 820, 100, { fill: '#2A1A24', stroke: C.maroon2 });
        text(L.n, 420, 448, { size: 16, weight: 700, color: C.rose }); pill(L.g, 1200, 432, { align: 'right', size: 12, fill: C.panel2, stroke: C.border });
        wrap(L.d, 420, 460, 780, { size: 14, lh: 19 });
      }
    },
    {
      title: 'Pemeriksaan penunjang: empat kelompok tes', dur: 26,
      caps: [
        'Imunologi dasar: hitung CD4+ dan CD8+ saat diagnosis, ulang tiap 3–4 bulan. HIV lanjut/AIDS umumnya menunjukkan rasio CD4+/CD8+ berubah, limfosit total turun, trombositopenia dan anemia.',
        'ELISA = tes skrining antibodi HIV, sensitivitas 90% tapi false-positive (positif palsu) cukup tinggi. Jadi: ELISA pertama positif → ELISA kedua → hasil positif dikonfirmasi Western blot.',
        'ELISA + Western blot akurasinya > 99%. Western blot positif = pernah terpapar HIV, bukan status atau keparahan penyakit. Indeterminate: infeksi HIV biasanya sangat jarang. ELISA saliva: sensitivitas 98%.',
        'Ag/Ab combo mendeteksi antigen p24 dan antibodi sekaligus: penting di fase akut saat antibodi belum terbentuk. PCR RNA HIV mengukur viral load, derajat viremia, dan respons terapi.'
      ],
      ask: 'Apa arti hasil Western blot yang positif?',
      draw(G, p) {
        const t = performance.now() / 1000;
        const k = Math.min(3, Math.floor(p * 4 * 0.999));
        const tabs = ['1 Imunologi dasar', '2 ELISA → Western blot', '3 Western blot & saliva', '4 Ag/Ab combo & PCR'];
        tabs.forEach((s, i) => { panel(60 + i * 292, 128, 280, 36, { fill: i === k ? C.maroon : C.panel, stroke: i === k ? C.rose : C.border, r: 10, shadow: false }); text(s, 200 + i * 292, 151, { size: 14, weight: 700, align: 'center', color: i === k ? C.text : C.sub }); });
        if (k === 0) {
          panel(60, 178, 520, 344, { fill: C.panel });
          text('CD4+ dan CD8+ cell count', 84, 210, { size: 17, weight: 700, color: C.rose });
          const lo = seg(p, 0.08, 0.2);
          for (let i = 0; i < 24; i++) { const x = 100 + (i % 8) * 56, y = 250 + Math.floor(i / 8) * 56; const isCD4 = i % 2 === 0; const gone = isCD4 && (i / 24) < lo * 0.8; circle(x, y, 18, gone ? rgba('#334155', 0.5) : isCD4 ? '#60A5FA' : '#A78BFA'); text(isCD4 ? '4' : '8', x, y + 5, { size: 12, weight: 700, align: 'center', color: gone ? C.dim : '#0F172A' }); }
          text('biru = CD4+, ungu = CD8+ → rasio berubah', 84, 436, { size: 13, color: C.sub });
          pill('saat diagnosis, lalu ulang tiap 3–4 bulan', 84, 456, { size: 13, fill: '#052E1A', stroke: C.ok });
          card(600, 178, 620, 344, 'HIV lanjut / AIDS umumnya menunjukkan:', null, { on: true, ts: 17 });
          bullets(['Rasio CD4+/CD8+ yang berubah', 'Penurunan total limfosit', 'Trombositopenia (trombosit rendah) dan anemia', 'Gangguan sistem imun humoral (antibodi)', 'Penurunan respons alergi kulit (cutaneous anergy)'], 624, 226, 570, { size: 16, lh: 22, gap: 16 });
        }
        if (k === 1) {
          const st = [['Sampel darah', 130], ['ELISA 1', 400], ['ELISA 2', 670], ['Western blot', 940]];
          st.forEach((s, i) => { panel(s[1] - 100, 220, 200, 80, { fill: C.panel, stroke: C.border }); text(s[0], s[1], 268, { size: 16, weight: 700, align: 'center' }); if (i < 3) { arrow(s[1] + 104, 260, s[1] + 166, 260, { color: C.maroon2 }); text('jika +', s[1] + 135, 248, { size: 12, color: C.warn, align: 'center' }); } });
          const q = (t * 0.25) % 1; const x = lerp(130, 1040, q); rr(x - 8, 318, 16, 34, 6); ctx.fillStyle = '#B91C3C'; ctx.fill();
          panel(60, 380, 560, 140, { fill: '#2A1A24', stroke: C.maroon2 });
          text('ELISA (Enzyme-Linked Immunosorbent Assay)', 80, 410, { size: 15, weight: 700, color: C.rose });
          bullets(['Skrining antibodi HIV', 'Sensitivitas 90%', 'False-positive cukup tinggi → wajib diulang dan dikonfirmasi'], 80, 426, 520, { size: 14, lh: 18, gap: 8 });
          panel(650, 380, 570, 140, { fill: '#052E1A', stroke: C.ok });
          text('Kenapa berlapis?', 670, 410, { size: 15, weight: 700, color: C.ok });
          wrap('Satu ELISA positif belum cukup karena positif palsunya tinggi. ELISA kedua lalu Western blot menyaring hasil palsu itu.', 670, 424, 530, { size: 14, lh: 19 });
        }
        if (k === 2) {
          panel(60, 178, 560, 344, { fill: C.panel });
          text('Western blot (konfirmasi)', 84, 210, { size: 17, weight: 700, color: C.rose });
          for (let s = 0; s < 3; s++) { const X = 110 + s * 90; rr(X, 230, 40, 200, 6); ctx.fillStyle = '#E2E8F0'; ctx.fill(); const nb = s === 0 ? 4 : s === 1 ? 1 : 0; for (let b = 0; b < nb; b++) { rr(X + 4, 260 + b * 40, 32, 7, 2); ctx.fillStyle = '#4C1D95'; ctx.fill(); } text(['positif', 'indeterm.', 'negatif'][s], X + 20, 452, { size: 12, color: C.sub, align: 'center' }); }
          text('(ilustrasi pita)', 220, 480, { size: 12, color: C.dim, align: 'center' });
          bullets(['ELISA + WB: akurasi > 99%', 'Positif = paparan HIV, BUKAN status/keparahan penyakit', 'Indeterminate: infeksi HIV biasanya sangat jarang ada'], 390, 240, 215, { size: 14, lh: 18, gap: 12 });
          panel(650, 178, 570, 344, { fill: '#2A1A24', stroke: C.maroon2 });
          text('ELISA saliva', 674, 210, { size: 17, weight: 700, color: C.rose });
          ring(935, 330, 70, 0.98 * seg(p, 0.55, 0.68), C.ok, '98%', null);
          text('sensitivitas mendeteksi antibodi HIV', 935, 440, { size: 15, color: C.sub, align: 'center' });
          text('pilihan alternatif (sampel air liur)', 935, 470, { size: 15, weight: 700, align: 'center' });
        }
        if (k === 3) {
          panel(60, 178, 640, 344, { fill: C.panel });
          text('Fase akut: antibodi belum terbentuk', 84, 210, { size: 16, weight: 700, color: C.rose });
          const X0 = 100, X1 = 670, Y0 = 470, Y1 = 250; line(X0, Y0, X1, Y0, C.border, 2); line(X0, Y0, X0, Y1, C.border, 2); text('waktu sejak infeksi', X1, Y0 + 22, { size: 12, color: C.sub, align: 'right' });
          ctx.fillStyle = rgba('#F59E0B', 0.12); ctx.fillRect(X0, Y1, 180, Y0 - Y1); text('fase akut', X0 + 90, Y1 + 16, { size: 12, color: C.warn, align: 'center' });
          const pr = seg(p, 0.76, 0.92);
          const plot = (f, col) => { ctx.beginPath(); for (let i = 0; i <= 100 * pr; i++) { const x = i / 100; const px = X0 + x * (X1 - X0), py = Y0 - f(x) * (Y0 - Y1); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke(); };
          plot(x => x < 0.32 ? 0 : Math.min(0.85, (x - 0.32) * 3), '#60A5FA');
          for (let i = 0; i < 7; i++) virus(X0 + 30 + (i % 4) * 40, 330 + Math.floor(i / 4) * 50 + Math.sin(t * 2 + i) * 6, 9, t);
          text('virus + antigen p24 sudah ada', X0 + 90, 300, { size: 12, weight: 700, color: '#F43F5E', align: 'center' });
          text('antibodi belum ada', X0 + 90, 456, { size: 12, color: '#60A5FA', align: 'center' });
          text('antibodi', 560, 300, { size: 13, weight: 700, color: '#60A5FA' });
          text('Ag/Ab combo menangkap keduanya → fase akut tidak lolos', 380, 506, { size: 13, color: C.ok, align: 'center' });
          panel(720, 178, 500, 344, { fill: '#2A1A24', stroke: C.maroon2 });
          text('PCR RNA HIV (viral load)', 744, 210, { size: 17, weight: 700, color: C.rose });
          bullets(['Kadar viral load dalam darah', 'Derajat viremia (virus di darah)', 'Monitoring respons terapi', 'Deteksi 40 sampai > 750.000 kopi/mL', 'Tertinggi di 3 bulan pertama dan tahap akhir penyakit', 'Lebih baik dari deteksi antigen serum, tapi lebih mahal'], 744, 228, 456, { size: 15, lh: 20, gap: 10 });
        }
      }
    },
    {
      title: 'Coba sendiri: pilih tes penunjang yang tepat', dur: 6, interactive: true,
      caps: 'Pilih satu situasi di kiri, lalu klik tes yang paling tepat di kanan. Ingat: ELISA untuk skrining, Western blot untuk konfirmasi, Ag/Ab combo untuk fase akut, PCR dan CD4+/CD8+ untuk pemantauan.',
      ask: 'Tes apa yang penting di fase akut, saat antibodi HIV belum terbentuk?',
      init(S) { S.c = 3; S.pick = null; S.done = {}; },
      draw(G, p, t, S) {
        if (S.c == null) { S.c = 3; S.done = {}; }
        text('Situasi klinis', 60, 146, { size: 15, weight: 700, color: C.rose });
        CASES.forEach((c, i) => { if (ui.button('c' + i, 60, 158 + i * 56, 480, 48, (S.done[i] ? '✓ ' : '') + c[0], { active: S.c === i, size: 14, stroke: S.done[i] ? C.ok : null })) { S.c = i; S.pick = null; } });
        text('Tes', 580, 146, { size: 15, weight: 700, color: C.rose });
        TESTS.forEach((ts, i) => {
          const x = 580 + (i % 3) * 216, y = 158 + Math.floor(i / 3) * 60;
          const right = S.pick === i && i === CASES[S.c][1], wrong = S.pick === i && !right;
          if (ui.button('t' + i, x, y, 204, 50, ts, { size: 15, fill: right ? rgba(C.ok, 0.25) : wrong ? rgba(C.bad, 0.25) : null, stroke: right ? C.ok : wrong ? C.bad : null })) { S.pick = i; if (i === CASES[S.c][1]) S.done[S.c] = true; }
        });
        const c = CASES[S.c];
        panel(580, 300, 640, 220, { fill: S.pick == null ? C.panel : S.pick === c[1] ? '#052E1A' : '#3B0D0D', stroke: S.pick == null ? C.border : S.pick === c[1] ? C.ok : C.bad });
        text('Situasi: ' + c[0], 600, 330, { size: 15, weight: 700, color: C.rose });
        if (S.pick == null) wrap('Pilih tes di atas.', 600, 348, 600, { size: 16, lh: 22, color: C.sub });
        else if (S.pick === c[1]) { text('Tepat: ' + TESTS[c[1]], 600, 370, { size: 20, weight: 800, color: C.ok }); wrap(c[2], 600, 388, 600, { size: 16, lh: 22 }); }
        else { text('Belum tepat: ' + TESTS[S.pick], 600, 370, { size: 20, weight: 800, color: C.bad }); wrap('Coba lagi. Pikirkan: tes ini untuk skrining, konfirmasi, fase akut, atau pemantauan?', 600, 388, 600, { size: 16, lh: 22 }); }
        const n = Object.keys(S.done).length;
        text('Benar: ' + n + ' / ' + CASES.length, 60, 512, { size: 14, weight: 700, color: n === CASES.length ? C.ok : C.sub });
      }
    },
    {
      title: 'Coba sendiri: susun alur pemeriksaan sampai diagnosis', dur: 6, interactive: true,
      caps: 'Klik kotak sesuai urutan: subjektif → objektif (umum, ekstraoral, intraoral) → alur diagnosis. Alur dimulai dengan pasien bersedia tes HIV, baru tes A1, A2, A3 (detail A1–A3 ada di modul SK11-B).',
      ask: 'Apa langkah pertama alur diagnosis HIV, sebelum tes antibodi A1?',
      init(S) { S.ord = [5, 2, 7, 0, 4, 3, 6, 1]; S.got = 1; S.err = -1; S.errT = 0; },
      draw(G, p, t, S) {
        if (!S.ord) { S.ord = [5, 2, 7, 0, 4, 3, 6, 1]; S.got = 1; S.err = -1; }
        const now = performance.now();
        text('Acak (klik yang berikutnya)', 60, 146, { size: 15, weight: 700, color: C.rose });
        S.ord.forEach((idx, j) => {
          if (idx < S.got) return;
          const x = 60 + (j % 2) * 250, y = 158 + Math.floor(j / 2) * 66;
          const shake = S.err === idx && now - S.errT < 400 ? Math.sin(now / 30) * 5 : 0;
          if (ui.button('f' + idx, x + shake, y, 238, 56, FLOW[idx][0], { size: 14, stroke: S.err === idx && now - S.errT < 800 ? C.bad : null })) {
            if (idx === S.got) { S.got++; S.err = -1; } else { S.err = idx; S.errT = now; }
          }
        });
        if (S.err >= 0 && now - S.errT < 1500) text('Belum. Langkah sebelumnya dulu.', 60, 446, { size: 14, color: C.bad });
        if (ui.button('reset', 60, 470, 160, 40, 'Ulangi urutan', { size: 13 })) { S.got = 0; S.err = -1; }
        panel(580, 132, 640, 390, { fill: C.panel });
        text('Urutan yang benar', 600, 160, { size: 15, weight: 700, color: C.rose });
        FLOW.forEach((f, i) => {
          const y = 172 + i * 43; const ok = i < S.got;
          const diag = i >= 4;
          panel(600, y, 600, 37, { fill: ok ? (diag ? '#2A1A24' : '#052E1A') : C.panel2, stroke: ok ? (diag ? C.maroon2 : C.ok) : C.border, r: 8, shadow: false });
          text((i + 1) + '.', 616, y + 24, { size: 14, weight: 700, color: ok ? C.text : C.dim });
          if (ok) { text(f[0], 644, y + 24, { size: 14, weight: 700 }); text(f[1], 1188, y + 24, { size: 12, color: C.sub, align: 'right' }); }
        });
        if (S.got >= FLOW.length) pill('Lengkap: HIV positif hanya bila A1, A2, A3 semua reaktif', 900, 490, { align: 'center', size: 13, fill: '#052E1A', stroke: C.ok });
      }
    }
  ],
  quiz: [
    { q: 'HIV dapat menular dari ibu ke anak pada saat…', o: ['Kehamilan, persalinan, dan pemberian ASI', 'Hanya saat persalinan', 'Hanya lewat ASI', 'Lewat pelukan dan ciuman pipi', 'Hanya bila ibu sudah AIDS'], a: 0, ex: ['Benar: materi menyebut tiga saat, yaitu kehamilan, persalinan, dan pemberian ASI.', 'Persalinan memang salah satunya, tapi kehamilan dan ASI juga jalur penularan.', 'ASI salah satunya saja; kehamilan dan persalinan juga.', 'Pelukan dan ciuman pipi tidak termasuk jalur transmisi di materi.', 'Materi tidak membatasi pada ibu dengan AIDS; transmisi ibu ke anak bisa terjadi selama kehamilan, persalinan, ASI.'] },
    { q: 'Pada pencegahan transmisi HIV, huruf "B" dalam ABC berarti…', o: ['Be faithful: setia pada satu pasangan', 'Blood test rutin', 'Barrier: sarung tangan', 'Booster vaksin', 'Breastfeeding dihentikan'], a: 0, ex: ['Benar: A = abstinence, B = be faithful, C = condom always.', 'Tes darah penting, tapi bukan arti huruf B di ABC.', 'Sarung tangan adalah kontrol infeksi di klinik, bukan B pada ABC.', 'Tidak ada vaksin HIV di materi; B = be faithful.', 'ASI memang jalur ibu ke anak, tapi B di ABC adalah be faithful.'] },
    { q: 'Menurut data 2025, berapa persen ODHIV di Indonesia yang sudah mengetahui status HIV-nya?', o: ['76%', '67%', '63%', '55%', '14%'], a: 2, ex: ['76% adalah porsi kasus yang terkonsentrasi di 11 provinsi prioritas.', '67% adalah ODHIV yang tahu statusnya dan sudah menjalani ARV.', 'Benar: baru 63% ODHIV yang tahu status HIV-nya.', '55% adalah yang sudah mencapai viral load tersupresi.', '14 adalah peringkat Indonesia di dunia untuk jumlah ODHIV, bukan persen.'] },
    { q: 'Mengapa riwayat kesehatan mental ditanyakan saat anamnesis pasien HIV?', o: ['Untuk menentukan dosis anestesi', 'Depresi dan cemas dapat mengganggu kepatuhan terapi ARV', 'Untuk menegakkan diagnosis HIV', 'Supaya bisa menolak perawatan', 'Karena HIV langsung menyebabkan skizofrenia'], a: 1, ex: ['Dosis anestesi tidak dikaitkan dengan riwayat mental di materi ini.', 'Benar: depresi, kecemasan, penyalahgunaan zat, dan masalah psikososial bisa mengganggu kepatuhan ART.', 'Diagnosis HIV ditegakkan lewat tes (A1, A2, A3), bukan riwayat mental.', 'Anamnesis tidak dipakai untuk menolak pasien; tujuannya mendukung terapi.', 'Materi tidak menyebut skizofrenia; yang dinilai depresi, cemas, zat, psikososial.'] },
    { q: 'Area kelenjar getah bening yang penting diraba pada pasien HIV adalah…', o: ['Aksila, inguinal, poplitea', 'Submandibula, servikal, retroaurikular', 'Hanya submental', 'Supraklavikula dan femoral', 'Parotis dan sublingual'], a: 1, ex: ['Aksila, inguinal, poplitea tidak disebut sebagai area penting di materi ekstraoral.', 'Benar: submandibula, servikal, dan retroaurikular (belakang telinga).', 'Submental tidak disebut; area pentingnya submandibula, servikal, retroaurikular.', 'Supraklavikula dan femoral tidak disebut di materi ini.', 'Parotis dan sublingual itu kelenjar ludah, bukan KGB; parotis membesar dinilai di wajah.'] },
    { q: 'Plak putih yang DAPAT dihapus saat pemeriksaan intraoral pasien HIV adalah…', o: ['Hairy leukoplakia', 'Linear gingival erythema', 'Kandidiasis pseudomembran', 'Ulkus aftosa besar', 'Xerostomia'], a: 2, ex: ['Hairy leukoplakia putih berbulu di lateral lidah dan tidak bisa dihapus; penyebabnya EBV.', 'Linear gingival erythema berupa garis merah di tepi gusi, bukan plak putih.', 'Benar: pseudomembran putih kandidiasis dapat dihapus (dikerok).', 'Ulkus aftosa besar adalah ulserasi, bukan plak putih yang bisa dihapus.', 'Xerostomia adalah mulut kering akibat infeksi kelenjar ludah atau obat ART.'] },
    { q: 'Hasil Western blot yang positif menunjukkan…', o: ['Pasien sudah AIDS', 'Tingkat keparahan penyakit', 'Paparan HIV, bukan status atau keparahan penyakit', 'Viral load tinggi', 'Hasil palsu yang harus diabaikan'], a: 2, ex: ['Western blot tidak menentukan AIDS; AIDS dinilai lewat CD4+ dan kondisi klinis.', 'Materi tegas: positif bukan penanda tingkat keparahan.', 'Benar: Western blot positif berarti ada paparan HIV, bukan status atau keparahan penyakit.', 'Viral load diukur dengan PCR RNA HIV, bukan Western blot.', 'Western blot justru dipakai mengonfirmasi ELISA; ELISA + WB akurasinya > 99%.'] },
    { q: 'ELISA hasilnya harus diulang dan dikonfirmasi karena…', o: ['Sensitivitasnya hanya 10%', 'Tingkat false-positive cukup tinggi', 'Tidak bisa mendeteksi antibodi', 'Mengukur viral load', 'Hanya bisa memakai air liur'], a: 1, ex: ['Sensitivitas ELISA di materi 90%, bukan 10%.', 'Benar: sensitivitas 90% tapi false-positive cukup tinggi, jadi ELISA kedua lalu Western blot.', 'ELISA justru tes skrining untuk mendeteksi antibodi HIV.', 'Viral load diukur dengan PCR, bukan ELISA.', 'ELISA darah standar; ELISA saliva hanya alternatif (sensitivitas 98%).'] },
    { q: 'Tes yang penting untuk diagnosis HIV fase akut, saat antibodi belum terbentuk, adalah…', o: ['ELISA saliva', 'Western blot', 'Ag/Ab combo (antigen p24 + antibodi)', 'Hitung CD8+', 'Tes antibodi A1 saja'], a: 2, ex: ['ELISA saliva mendeteksi antibodi; kalau antibodi belum terbentuk, belum tertangkap.', 'Western blot juga berbasis antibodi, jadi tidak membantu bila antibodi belum ada.', 'Benar: Ag/Ab combo mendeteksi antigen p24 dan antibodi sekaligus, penting di fase akut.', 'CD8+ bagian imunologi dasar, bukan tes diagnosis fase akut.', 'A1 adalah tes antibodi; di fase akut antibodi belum terbentuk.'] },
    { q: 'Langkah pertama alur diagnosis HIV, sebelum tes antibodi A1, adalah…', o: ['Tes antibodi A3', 'Mengulang A1 dan A2', 'Pasien bersedia menjalankan tes HIV', 'Langsung memberi ARV', 'Hitung viral load'], a: 2, ex: ['A3 adalah tes terakhir, setelah A1 dan A2 reaktif.', 'Ulang A1 dan A2 hanya bila A1 reaktif tapi A2 nonreaktif.', 'Benar: alur dimulai dengan pasien bersedia menjalankan tes HIV, baru tes A1.', 'ARV diberikan setelah diagnosis, bukan langkah pertama alur tes.', 'Viral load untuk pemantauan, bukan langkah pertama alur diagnosis.'] }
  ]
});
