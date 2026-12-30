// =====================================================================
// alat/gambar-hiasan.js — MEMBUAT GAMBAR HIASAN TIMBUL (WebP TRANSPARAN)
//
// Dipakai template: bali, megamendung, batak, langit, deco, sakura, rustic, taman,
// islami, jawa.
// Semua digambar oleh kode ini: bentuknya SVG, efek timbulnya dari filter
// cahaya (feDiffuseLighting), lalu difoto Chrome dan disimpan jadi WebP.
// Hiasan kecil (pemisah, pola) disimpan sebagai SVG biasa.
// Hasil: web/assets/hiasan/<nama>.webp / .svg
//
// Cara pakai (butuh Google Chrome, lokasinya bisa diganti di CHROME):
//   1. Di folder "alat":  npm install playwright-core
//   2. node gambar-hiasan.js              (semua)
//      node gambar-hiasan.js bali-gerbang (satu gambar saja)
// =====================================================================

const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright-core');

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = process.env.HIASAN_OUT || path.join(__dirname, '..', 'web', 'assets', 'hiasan');

// ---------- Pembantu ----------

let benih = 7;
const acak = () => { benih = (benih * 16807) % 2147483647; return benih / 2147483647; };   // selalu sama tiap dijalankan
const n = (v) => +v.toFixed(1);

// Filter timbul: cahaya dari kiri atas. tinggi = kedalaman, halus = kelengkungan tepi
const timbul = (id, tinggi, halus, kilau = 0.35, bayang = 0.35) => `
<filter id='${id}' x='-20%' y='-20%' width='140%' height='140%' color-interpolation-filters='sRGB'>
  <feGaussianBlur in='SourceAlpha' stdDeviation='${halus}' result='a'/>
  <feDiffuseLighting in='a' surfaceScale='${tinggi}' diffuseConstant='1.25' lighting-color='#fff' result='d'><feDistantLight azimuth='235' elevation='52'/></feDiffuseLighting>
  <feComposite in='SourceGraphic' in2='d' operator='arithmetic' k1='1.05' k2='.02' result='c'/>
  <feSpecularLighting in='a' surfaceScale='${tinggi}' specularConstant='${kilau}' specularExponent='18' lighting-color='#fff' result='s'><feDistantLight azimuth='235' elevation='48'/></feSpecularLighting>
  <feComposite in='s' in2='SourceAlpha' operator='in' result='s2'/>
  <feComposite in='c' in2='s2' operator='arithmetic' k2='1' k3='1' result='e'/>
  <feComposite in='e' in2='SourceAlpha' operator='in' result='f'/>
  <feDropShadow in='f' dx='2' dy='4' stdDeviation='3.5' flood-color='#000' flood-opacity='${bayang}'/>
</filter>`;

const linear = (id, warna, arah = "x2='0' y2='1'") =>
  `<linearGradient id='${id}' ${arah}>${warna.map((c, i) => `<stop offset='${i / (warna.length - 1)}' stop-color='${c}'/>`).join('')}</linearGradient>`;
const radial = (id, stop, attr = '') =>
  `<radialGradient id='${id}' ${attr}>${stop.map(([o, c]) => `<stop offset='${o}' stop-color='${c}'/>`).join('')}</radialGradient>`;

// Garis yang menebal/menipis: daftar titik → bidang tertutup
function meruncing(titik, lebar) {
  const kiri = [], kanan = [];
  titik.forEach(([x, y], i) => {
    const [ax, ay] = titik[Math.max(0, i - 1)], [bx, by] = titik[Math.min(titik.length - 1, i + 1)];
    const p = Math.hypot(bx - ax, by - ay) || 1, w = lebar(i / (titik.length - 1)) / 2;
    const nx = -(by - ay) / p * w, ny = (bx - ax) / p * w;
    kiri.push(`${n(x + nx)} ${n(y + ny)}`); kanan.unshift(`${n(x - nx)} ${n(y - ny)}`);
  });
  return `M${kiri.join('L')}L${kanan.join('L')}z`;
}
const bezier = (p, k = 40) => Array.from({ length: k + 1 }, (_, i) => {
  const t = i / k, u = 1 - t;
  return [0, 1].map((d) => u ** 3 * p[0][d] + 3 * u * u * t * p[1][d] + 3 * u * t * t * p[2][d] + t ** 3 * p[3][d]);
});
const taruh = (x, y, putar, skala, isi) => `<g transform='translate(${n(x)} ${n(y)}) rotate(${n(putar)}) scale(${skala})'>${isi}</g>`;

// ---------- BALI: separuh candi bentar (kiri); separuh kanan = dicerminkan CSS ----------
function gerbang() {
  const X = 440, tingkat = [[250, 392], [122, 336], [106, 288], [92, 242], [80, 198], [68, 154], [56, 112], [46, 74]];
  let y = 1000, s = '';
  tingkat.forEach(([h, w], i) => {
    const x = X - w, atas = y - h, b = Math.max(9, h * 0.13);
    // Badan bata merah
    s += `<g filter='url(#t)'><rect x='${x + 16}' y='${n(atas + b)}' width='${w - 16}' height='${n(h - b)}' fill='url(#bata)'/></g>
<rect x='${x + 16}' y='${n(atas + b)}' width='${w - 16}' height='${n(h - b)}' fill='url(#susun)'/>`;
    // Panel batu berukir di tengah
    if (w > 105) {
      const pw = w * 0.42, ph = (h - b * 2.6) * 0.72, px = X - w * 0.5 + 6, py = atas + b + (h - b) / 2;
      s += `<g filter='url(#t)'><rect x='${n(px - pw / 2)}' y='${n(py - ph / 2)}' width='${n(pw)}' height='${n(ph)}' fill='url(#batu)'/></g>`;
      const r = Math.min(ph * 0.4, pw * 0.4);
      s += `<g filter='url(#u)' fill='#D8C9AE'>` + Array.from({ length: 8 }, (_, k) => `<path transform='translate(${n(px)} ${n(py)}) rotate(${k * 45})' d='M0 0Q${n(r * 0.34)} ${n(-r * 0.55)} 0 ${n(-r)}Q${n(-r * 0.34)} ${n(-r * 0.55)} 0 0z'/>`).join('') + `<circle cx='${n(px)}' cy='${n(py)}' r='${n(r * 0.24)}' fill='#E9C46A'/></g>`;
      if (pw > r * 4) s += [-1, 1].map((d) => `<g filter='url(#u)'><path transform='translate(${n(px + d * pw * 0.36)} ${n(py)}) scale(${d} 1)' d='M0 ${n(r * 0.8)}Q${n(-r * 0.9)} 0 0 ${n(-r * 0.8)}Q${n(-r * 0.2)} 0 0 ${n(r * 0.8)}z' fill='#D8C9AE'/></g>`).join('');
    }
    // Pelipit (lis batu) atas dan bawah
    s += `<g filter='url(#t)' fill='url(#batu)'><rect x='${x + 6}' y='${n(y - b * 0.8)}' width='${w - 6}' height='${n(b * 0.8)}'/><rect x='${x + 8}' y='${n(atas + b * 0.7)}' width='${w - 8}' height='${n(b * 0.75)}'/></g>
<g filter='url(#t)' fill='url(#batu)'><rect x='${x - 4}' y='${n(atas)}' width='${w + 4}' height='${n(b * 0.9)}'/></g>`;
    // Simbar: ukiran melengkung di ujung tiap tingkat
    const g = 26 + h * 0.3;
    s += `<g filter='url(#t)'><path transform='translate(${x - 6} ${n(atas + 3)})' d='M0 0C${n(-g * 0.55)} ${n(-g * 0.25)} ${n(-g * 0.5)} ${n(-g)} ${n(g * 0.12)} ${n(-g * 1.2)}C${n(-g * 0.08)} ${n(-g * 0.82)} ${n(g * 0.36)} ${n(-g * 0.66)} ${n(g * 0.62)} 0z' fill='url(#batu)'/></g>
<g filter='url(#u)'><circle cx='${n(x + g * 0.06)}' cy='${n(atas - g * 0.34)}' r='${n(g * 0.15)}' fill='#E9C46A'/></g>`;
    y = atas;
  });
  // Mahkota
  s += `<g filter='url(#t)' fill='url(#batu)'><path d='M${X} ${y - 96}Q${X - 14} ${y - 60} ${X - 34} ${y - 44}Q${X - 50} ${y - 24} ${X - 44} ${y}H${X}z'/></g>`;
  // Sisi dalam gerbang (tebal tembok)
  s += `<rect x='${X - 9}' y='${n(y)}' width='9' height='${n(1000 - y)}' fill='#2A120B' opacity='.35'/>`;
  return { w: 470, h: 1010, lebar: 420, isi: `<defs>${timbul('t', 5, 2.4, 0.18, 0.4)}${timbul('u', 4, 1.6, 0.3, 0.3)}
${linear('bata', ['#C4633F', '#A34A2F'])}${linear('batu', ['#C9BBA3', '#9C8D77'])}
<pattern id='susun' width='44' height='22' patternUnits='userSpaceOnUse'><path d='M0 .7H44M0 11.7H44M10 0V11M32 11V22' stroke='#5E2413' stroke-opacity='.42' stroke-width='1.5' fill='none'/></pattern></defs>${s}` };
}

// ---------- BALI: rangkaian kamboja (jepun) untuk sudut ----------
function kamboja() {
  const bunga = (x, y, k, r, isi) => taruh(x, y, r, k, Array.from({ length: 5 }, (_, i) =>
    `<g transform='rotate(${i * 72})' filter='url(#t)'><path d='M0 0C-30-14-50-70-20-104C14-116 46-78 36-32Q26-6 0 0z' fill='url(#${isi})'/></g>`).join('') +
    `<circle r='7' fill='#C9781C' opacity='.7'/>`);
  const daun = (x, y, r, k) => taruh(x, y, r, k, `<g filter='url(#t)'><path d='M0 0C40-52 150-56 236 0C150 52 40 50 0 0z' fill='url(#daun)'/></g><path d='M6 0H222M50 0l26-26M50 0l26 26M94 0l28-30M94 0l28 30M138 0l26-26M138 0l26 26' stroke='#C8D79A' stroke-opacity='.5' stroke-width='3' fill='none'/>`);
  const d = [[60, 70, 8, 1.35], [70, 60, 82, 1.35], [60, 60, 44, 1.5], [150, 60, -8, 1.1], [60, 150, 98, 1.1], [250, 110, 22, 0.9], [110, 250, 66, 0.9]];
  const b = [[395, 62, 0.62, 10, 'p2'], [62, 395, 0.62, 40, 'p2'], [285, 78, 0.85, 30, 'p'], [78, 285, 0.85, 62, 'p'], [225, 205, 0.8, 5, 'p2'], [105, 105, 1.2, 20, 'p'], [330, 190, 0.5, 50, 'p'], [190, 330, 0.5, 15, 'p']];
  return { w: 560, h: 560, lebar: 460, isi: `<defs>${timbul('t', 6, 5, 0.2, 0.32)}${linear('daun', ['#5F8A4A', '#2F5A35'])}
${radial('p', [[0, '#F2A421'], [0.34, '#FBD672'], [0.66, '#FFF8E6'], [1, '#FFFFFF']], "gradientUnits='userSpaceOnUse' cx='0' cy='0' r='112'")}
${radial('p2', [[0, '#F2A421'], [0.3, '#F9C76A'], [0.62, '#F6B7A6'], [1, '#EE8E86']], "gradientUnits='userSpaceOnUse' cx='0' cy='0' r='112'")}</defs>${d.map((a) => daun(...a)).join('')}${b.map((a) => bunga(...a)).join('')}` };
}

// ---------- MEGA MENDUNG: awan bertingkat ----------
const AWAN = 'M-330 44C-262 48-250 4-204 2C-222-56-140-88-104-44C-98-122 22-128 36-58C68-104 150-80 134-22C180-44 232-14 212 26C250 40 290 34 344 54C262 80 176 74 124 58C96 100 22 98 2 62C-34 98-112 92-124 52C-184 78-268 66-330 44z';
const BIRU = ['#FFFFFF', '#CFE3F6', '#9CC4EA', '#5F9AD6', '#2F6DB8', '#1B4A90', '#102F66'];
const MERAH = ['#FFFFFF', '#FBD9CF', '#F3AE9E', '#E57C6D', '#CC4A44', '#A62B30', '#7C1A24'];
const awan = (x, y, k, balik, warna = BIRU) => {
  const lapis = [96, 78, 60, 43, 27, 12, 0];
  return `<g transform='translate(${x} ${y}) scale(${balik ? -k : k} ${k})'>` + lapis.map((w, i) =>
    `<g filter='url(#k)'><path d='${AWAN}' fill='${warna[i]}' stroke='${warna[i]}' stroke-width='${w}' stroke-linejoin='round'/></g>`).join('') +
    `<g fill='none' stroke='${warna[1]}' stroke-width='7' stroke-linecap='round'><path d='M-150 26C-176 0-132-34-110-8C-96 12-128 26-132 8'/><path d='M-6 6C-40-26 6-72 34-38C52-10 12 10 4-14'/><path d='M150 34C128 8 164-14 182 8C192 24 170 34 166 20'/></g></g>`;
};
const KERTAS = `<filter id='k' x='-20%' y='-30%' width='140%' height='160%'><feDropShadow dx='0' dy='4' stdDeviation='4' flood-color='#081A3C' flood-opacity='.34'/></filter>`;
function mendung() {
  // Awan di tepi digambar dua kali supaya gambar bisa diulang mendatar tanpa sambungan
  const a = [[250, 250, 0.8, 0], [820, 215, 0.95, 1], [1330, 260, 0.8, 0], [540, 330, 0.9, 1, MERAH], [1120, 345, 0.8, 0], [60, 400, 0.95, 1], [860, 430, 1.1, 0], [1420, 440, 1, 1], [400, 470, 1.1, 0]];
  return { w: 1500, h: 520, lebar: 1300, mutu: 0.84, isi: `<defs>${KERTAS}</defs>${a.map(([x, ...r]) => [x - 1500, x, x + 1500].filter((q) => q > -520 && q < 2020).map((q) => awan(q, ...r)).join('')).join('')}<path d='M0 508H1500V520H0z' fill='#102F66'/>` };
}
const mendungKecil = () => ({ w: 860, h: 330, lebar: 460, isi: `<defs>${KERTAS}</defs>${awan(425, 180, 1, 0)}` });

// ---------- BATAK: ukiran gorga (sulur melingkar merah-hitam-putih) untuk sudut ----------
function gorga() {
  const pilin = (cx, cy, R, mulai, putaran, arah) => Array.from({ length: 90 }, (_, i) => {
    const t = i / 89, a = mulai + arah * t * putaran * Math.PI * 2, r = R * (1 - t) ** 0.85 + 5;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  });
  const sulur = (titik, w) => [[1, '#F6EFE2'], [0.72, '#B3202A'], [0.26, '#17110F']].map(([k, c], i) =>
    `<g filter='url(#${i ? 'u' : 't'})'><path d='${meruncing(titik, (t) => Math.max(3, w * k * (1 - t * 0.62)))}' fill='${c}'/></g>`).join('');
  const s = [
    sulur([...bezier([[0, 40], [170, 10], [392, 60], [392, 168]], 40), ...pilin(300, 168, 92, 0, 1.6, 1).slice(1)], 46),
    sulur([...bezier([[40, 0], [10, 170], [60, 392], [168, 392]], 40), ...pilin(168, 300, 92, Math.PI / 2, 1.6, -1).slice(1)], 46),
    sulur([...bezier([[0, 0], [70, 60], [154, 72], [190, 120]], 30), ...pilin(150, 150, 50, -0.64, 1.3, 1).slice(1)], 38),
    sulur([...bezier([[300, 60], [400, 10], [520, 20], [520, 78]], 30), ...pilin(476, 78, 44, 0, 1.3, 1).slice(1)], 28),
    sulur([...bezier([[60, 300], [10, 400], [20, 520], [78, 520]], 30), ...pilin(78, 476, 44, Math.PI / 2, 1.3, -1).slice(1)], 28),
  ].join('');
  const titik = [[250, 60], [60, 250], [232, 232], [400, 80], [80, 400]].map(([x, y]) => `<g filter='url(#u)'><circle cx='${x}' cy='${y}' r='9' fill='#E0A53A'/></g>`).join('');
  return { w: 560, h: 560, lebar: 440, isi: `<defs>${timbul('t', 6, 3.4, 0.25, 0.45)}${timbul('u', 3, 2, 0.2, 0.15)}</defs>${s}${titik}` };
}

// ---------- LANGIT MALAM: bulan purnama ----------
function bulan() {
  let kawah = '';
  for (let i = 0; i < 46; i++) {
    const a = acak() * 7, d = Math.sqrt(acak()) * 260, r = 5 + acak() ** 3 * 44;
    kawah += `<ellipse cx='${n(320 + Math.cos(a) * d)}' cy='${n(320 + Math.sin(a) * d)}' rx='${n(r)}' ry='${n(r * 0.92)}' fill='#8F8674' opacity='${n(0.12 + acak() * 0.2) || 0.1}'/>`;
  }
  return { w: 640, h: 640, lebar: 520, isi: `<defs>
<filter id='tekstur' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='.011 .012' numOctaves='6' seed='11' result='g'/>
<feColorMatrix in='g' values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  1.5 0 0 0 -.18' result='h'/><feDiffuseLighting in='h' surfaceScale='6' diffuseConstant='1.2' lighting-color='#FFF6E0'><feDistantLight azimuth='225' elevation='54'/></feDiffuseLighting></filter>
<filter id='noda' x='0' y='0' width='100%' height='100%' color-interpolation-filters='sRGB'><feTurbulence type='fractalNoise' baseFrequency='.006' numOctaves='3' seed='4'/><feColorMatrix values='0 0 0 0 .36  0 0 0 0 .33  0 0 0 0 .34  4.2 0 0 0 -1.85'/></filter>
<filter id='h' x='-20%' y='-20%' width='140%' height='140%'><feGaussianBlur stdDeviation='4'/></filter>
${radial('sisi', [[0, 'rgba(255,250,235,.22)'], [0.62, 'rgba(255,240,210,0)'], [0.9, 'rgba(70,56,80,.34)'], [1, 'rgba(40,30,60,.6)']], "cx='.42' cy='.4' r='.62'")}
<clipPath id='b'><circle cx='320' cy='320' r='300'/></clipPath></defs>
<g clip-path='url(#b)'><rect width='640' height='640' filter='url(#tekstur)'/><rect width='640' height='640' filter='url(#noda)' opacity='.85'/><g filter='url(#h)'>${kawah}</g><rect width='640' height='640' fill='url(#sisi)'/></g>` };
}

// ---------- ART DECO: kipas emas ----------
function kipas() {
  let s = '';
  const cx = 400, cy = 420, baji = (a, b, r1, r2) => { const p = (q, r) => `${n(cx + Math.cos(q) * r)} ${n(cy - Math.sin(q) * r)}`; const m = (a + b) / 2;
    return `M${p(a, r1)}L${p(a, r2)}Q${p(m, r2 * 1.13)} ${p(b, r2)}L${p(b, r1)}z`; };
  [[9, 96, 380, 'e1'], [9, 96, 268, 'e2'], [9, 84, 160, 'e1']].forEach(([jml, r1, r2, w], l) => {
    const N = jml + (l % 2), langkah = Math.PI / N;
    for (let i = 0; i < N; i++) s += `<g filter='url(#t)'><path d='${baji(i * langkah + 0.018, (i + 1) * langkah - 0.018, r1, r2 * (l === 0 ? 1 - Math.abs(i - (N - 1) / 2) * 0.035 : 1))}' fill='url(#${w})'/></g>`;
  });
  s += `<g filter='url(#t)'><path d='M${cx - 84} ${cy}a84 84 0 0 1 168 0z' fill='url(#e2)'/></g><g filter='url(#t)'><path d='M${cx - 54} ${cy}a54 54 0 0 1 108 0z' fill='url(#e1)'/></g><g filter='url(#t)'><path d='M${cx - 24} ${cy}a24 24 0 0 1 48 0z' fill='#4A1D38'/></g>`;
  s += [0, 1, 2].map((i) => `<g filter='url(#t)'><rect x='${cx - 390 + i * 60}' y='${cy + 6 + i * 13}' width='${780 - i * 120}' height='8' fill='url(#e1)'/></g>`).join('');
  return { w: 800, h: 470, lebar: 640, isi: `<defs>${timbul('t', 5, 2.6, 0.45, 0.4)}${linear('e1', ['#F6D3B4', '#C98A62'])}${linear('e2', ['#B87651', '#7E4433'])}</defs>${s}` };
}

// ---------- SAKURA: dahan berbunga dari sudut kiri atas ----------
function dahan() {
  benih = 21;
  const cabang = [
    [bezier([[-20, 120], [160, 60], [360, 150], [640, 96]]), 34, 7], [bezier([[250, 112], [330, 190], [360, 280], [470, 330]]), 17, 4],
    [bezier([[90, 92], [110, 220], [190, 330], [180, 470]]), 20, 4], [bezier([[150, 285], [230, 330], [260, 400], [330, 440]]), 11, 3], [bezier([[440, 118], [500, 80], [560, 40], [610, 24]]), 11, 3],
  ];
  const kayu = cabang.map(([t, a, b]) => { const r = t.map(([x, y], i) => [x, y + Math.sin(i * 1.3) * 2.2]); return `<g filter='url(#t)'><path d='${meruncing(r, (k) => a + (b - a) * k)}' fill='url(#kayu)'/></g>`; }).join('');
  const bunga = (x, y, k, r, w) => taruh(x, y, r, k, Array.from({ length: 5 }, (_, i) => `<g transform='rotate(${i * 72})' filter='url(#p)'><path d='M0 0C-34-18-44-62-16-86L0-72L16-86C44-62 34-18 0 0z' fill='url(#${w})'/></g>`).join('') +
    `<g stroke='#B4455E' stroke-width='2.4'>${Array.from({ length: 10 }, (_, i) => { const a = i * 0.628, q = 24 + (i % 2) * 9; return `<path d='M0 0L${n(Math.cos(a) * q)} ${n(Math.sin(a) * q)}'/><circle cx='${n(Math.cos(a) * q)}' cy='${n(Math.sin(a) * q)}' r='3.4' fill='#F2C25B' stroke='none'/>`; }).join('')}</g>`);
  const kuncup = (x, y, r) => taruh(x, y, r, 0.5, `<path d='M0 0V-34' stroke='#7A4B45' stroke-width='6'/><g filter='url(#p)'><path d='M0-26C-26-40-22-78 0-92C22-78 26-40 0-26z' fill='#E88AA0'/></g>`);
  const letak = [[80, 80, .82], [150, 150, .7], [40, 170, .62], [205, 70, .66], [290, 128, .8], [360, 90, .55], [345, 205, .66], [430, 140, .66], [405, 300, .6], [480, 340, .66], [520, 90, .55], [610, 100, .52], [600, 28, .42], [150, 270, .7], [215, 330, .56], [180, 400, .66], [330, 440, .52], [185, 480, .5], [110, 210, .55], [265, 185, .5]];
  const b = letak.map(([x, y, k], i) => bunga(x, y, k, acak() * 72, i % 3 === 1 ? 's2' : 's')).join('');
  const c = [[560, 70, -40], [660, 90, 60], [455, 290, 100], [300, 400, -20], [240, 450, 120], [140, 440, -80], [390, 170, 150]].map((a) => kuncup(...a)).join('');
  return { w: 700, h: 560, lebar: 580, isi: `<defs>${timbul('t', 5, 3, 0.15, 0.3)}${timbul('p', 4.5, 5, 0.12, 0.22)}${linear('kayu', ['#8A6259', '#4E332F'])}
${radial('s', [[0, '#E77E98'], [0.35, '#F8C3CF'], [1, '#FFF1F3']], "gradientUnits='userSpaceOnUse' cx='0' cy='0' r='90'")}${radial('s2', [[0, '#D65A7C'], [0.4, '#F2A3B6'], [1, '#FAD3DB']], "gradientUnits='userSpaceOnUse' cx='0' cy='0' r='90'")}</defs>${kayu}${c}${b}` };
}

// ---------- HIASAN KECIL (SVG biasa) ----------
const svg = (w, h, isi, x = '') => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${w} ${h}' width='${w}' height='${h}'${x}>${isi}</svg>`.replace(/\n/g, '');
const putar = (jml, isi) => Array.from({ length: jml }, (_, i) => `<g transform='rotate(${n(i * 360 / jml)})'>${isi}</g>`).join('');

// Penjor: bambu melengkung dengan janur menjuntai (sudut kiri atas; kanan dicerminkan)
function penjor() {
  const b = bezier([[14, 520], [6, 220], [40, 40], [190, 70]], 60);
  let s = `<path d='${meruncing(b, (t) => 9 - t * 6)}' fill='#C9972F'/>`;
  for (let i = 12; i < 60; i += 3) {
    const [x, y] = b[i], p = 26 + (i % 2) * 10;
    s += `<path d='M${n(x)} ${n(y)}q${n(p * 0.5)} ${n(p * 0.2)} ${n(p * 0.55)} ${p}q${n(-p * 0.5)} ${n(-p * 0.35)} ${n(-p * 0.55)} ${-p}z' fill='${i % 2 ? '#F4DD8E' : '#DDB54A'}'/>`;
  }
  s += `<path d='M190 70V104' stroke='#C9972F' stroke-width='2'/><g transform='translate(190 104)'>` +
    `<path d='M-15 0H15L20 26 0 40-20 26z' fill='#F4DD8E'/><path d='M-15 0H15L17 9H-17z' fill='#B5452F'/><circle cy='21' r='6' fill='#B5452F'/>` +
    [-14, -7, 0, 7, 14].map((x) => `<path d='M${x} 32q${x * 0.4} 30 ${n(x * 0.2)} ${64 - Math.abs(x)}' stroke='#DDB54A' stroke-width='4' fill='none' stroke-linecap='round'/>`).join('') + '</g>';
  return svg(230, 520, s);
}
const jepun = `${putar(5, "<path d='M0 0C-5-3-8-12-3-17C3-19 8-12 6-5Q4-1 0 0z' fill='#FFFDF4' stroke='#D9A441' stroke-width='.8'/>")}<circle r='4' fill='#F4B63A'/>`;
const garis = (w, warna, isi, jarak = 26) => `<path d='M8 0H${w / 2 - jarak}M${w / 2 + jarak} 0H${w - 8}' stroke='${warna}' stroke-width='1.4'/>${isi}`;
// Bintang delapan & garis rasi untuk latar langit malam
function bintang() {
  benih = 99; let s = '';
  for (let i = 0; i < 90; i++) s += `<circle cx='${n(acak() * 400)}' cy='${n(acak() * 400)}' r='${n(0.4 + acak() ** 3 * 1.3)}' fill='#FFF' opacity='${n(0.3 + acak() * 0.6)}'/>`;
  return svg(400, 400, s);
}
function rasi() {
  const t = [[16, 60], [70, 28], [128, 52], [166, 104], [226, 92], [262, 142], [214, 178]], u = [[128, 52], [140, 6]];
  const g = (a) => `<polyline points='${a.map((x) => x.join(' ')).join(' ')}' fill='none' stroke='#F3DDA6' stroke-opacity='.5' stroke-width='1'/>`;
  return svg(280, 200, g(t) + g(u) + [...t, u[1]].map(([x, y], i) => `<path transform='translate(${x} ${y}) scale(${i % 3 ? 0.7 : 1.1})' d='M0-8Q1-1 8 0 1 1 0 8-1 1-8 0-1-1 0-8z' fill='#FFF3CF'/>`).join(''));
}
function bukit() {
  benih = 5; let p = '';
  for (let x = 6; x < 900; x += 11 + acak() * 16) { const h = 20 + acak() * 44, y = 172 - Math.sin(x / 140) * 22; p += `<path d='M${n(x)} ${n(y - h)}l${n(h * 0.17)} ${n(h * 0.42)}h${n(-h * 0.07)}l${n(h * 0.16)} ${n(h * 0.62)}h${n(-h * 0.52)}l${n(h * 0.16)} ${n(-h * 0.62)}h${n(-h * 0.07)}z'/>`; }
  return svg(900, 240, `<path d='M0 120Q120 40 260 104T520 84T900 96V240H0z' fill='#3A3468'/><path d='M0 160Q160 92 340 146T700 124T900 150V240H0z' fill='#241F4C'/><g fill='#120F2C'>${p}<path d='M0 178Q110 138 225 172T450 176T675 168T900 178V240H0z'/></g>`, " preserveAspectRatio='xMidYMax slice'");
}
// Kain ulos: jalur tenun bermotif (diulang mendatar)
function ulos() {
  const wajik = (y, w, a, b) => [0, 40].map((x) => `<path d='M${x + 20} ${y - w}l16 ${w}-16 ${w}-16-${w}z' fill='${a}'/><path d='M${x + 20} ${y - w * 0.5}l8 ${w * 0.5}-8 ${w * 0.5}-8-${w * 0.5}z' fill='${b}'/>`).join('');
  const gigi = (y, h, c) => `<path d='M0 ${y}L10 ${y - h}L20 ${y}L30 ${y - h}L40 ${y}L50 ${y - h}L60 ${y}L70 ${y - h}L80 ${y}z' fill='${c}'/>`;
  return svg(80, 120, `<path d='M0 0H80V120H0z' fill='#8E1620'/><path d='M0 0H80V10H0zM0 110H80V120H0z' fill='#14100F'/><path d='M0 10H80V13H0zM0 107H80V110H0z' fill='#E0A53A'/>${gigi(28, 14, '#F6EFE2')}<path d='M0 28H80V32H0zM0 88H80V92H0z' fill='#14100F'/><path d='M0 36H80V84H0z' fill='#14100F'/>${wajik(60, 20, '#F6EFE2', '#8E1620')}<g transform='translate(0 120) scale(1 -1)'>${gigi(28, 14, '#F6EFE2')}</g>${Array.from({ length: 20 }, (_, i) => `<path d='M${i * 4} 0V120' stroke='#000' stroke-opacity='.13'/>`).join('')}`);
}
const rambu = () => svg(24, 60, `<path d='M0 0H24V5H0z' fill='#E0A53A'/>${[[4, '#8E1620'], [12, '#F6EFE2'], [20, '#14100F']].map(([x, c]) => `<path d='M${x - 3} 5H${x + 3}L${x + 1.5} 20H${x - 1.5}z' fill='${c}'/><circle cx='${x}' cy='21' r='3' fill='${c}'/><path d='M${x - 2} 23L${x - 3} 58M${x} 23V60M${x + 2} 23L${x + 3} 57' stroke='${c}' stroke-width='1.5'/>`).join('')}`);
const ombakJepang = () => svg(60, 30, [[0, 30], [60, 30], [30, 15], [0, 0], [60, 0], [30, -15]].sort((a, b) => a[1] - b[1]).map(([x, y]) => [28, 20, 12, 5].map((r) => `<circle cx='${x}' cy='${y + 15}' r='${r}' fill='#FDF3F1' stroke='#D8899A' stroke-width='1.3'/>`).join('')).join(''));
const SVG = {
  'bali-penjor': penjor,
  'bali-pemisah': () => svg(200, 40, `<g transform='translate(0 20)'>${garis(200, '#C9921E', '', 32)}</g><g transform='translate(100 20)'>${jepun}</g><g transform='translate(72 22) scale(.5)'>${jepun}</g><g transform='translate(128 22) scale(.5)'>${jepun}</g>`),
  'megamendung-pemisah': () => svg(200, 44, `<g transform='translate(100 24) scale(.165)'>${[[70, BIRU[2]], [36, BIRU[4]], [0, BIRU[6]]].map(([w, c]) => `<path d='${AWAN}' fill='${c}' stroke='${c}' stroke-width='${w}' stroke-linejoin='round'/>`).join('')}</g>`),
  'batak-ulos': ulos, 'batak-rambu': rambu,
  'batak-pemisah': () => svg(200, 34, `<g fill='none' stroke='#8E1620' stroke-width='4' stroke-linecap='round'><path d='M100 28C70 28 62 6 42 8C26 10 28 28 42 26C50 24 48 16 42 18'/><path d='M100 28C130 28 138 6 158 8C174 10 172 28 158 26C150 24 152 16 158 18'/></g><path d='M100 2l9 12-9 12-9-12z' fill='#17110F'/><path d='M100 8l4.500 6-4.500 6-4.500-6z' fill='#E0A53A'/>`),
  'langit-bintang': bintang, 'langit-rasi': rasi, 'langit-bukit': bukit,
  'langit-pemisah': () => svg(200, 30, `<g transform='translate(0 15)'>${garis(200, '#E9CF93', '', 34)}</g><path d='M104 4a11 11 0 1 0 7 19 9 9 0 0 1-7-19z' fill='#F3DDA6'/><path transform='translate(114 11)' d='M0-6Q.8-.8 6 0 .8.800 0 6-.8.800-6 0-.8-.8 0-6z' fill='#FFF3CF'/>`),
  'deco-pola': () => svg(80, 80, `<g fill='none' stroke='#E8B48F' stroke-width='1.1'>${[[40, 80], [0, 40], [80, 40]].map(([x, y]) => [38, 29, 20, 11].map((r) => `<path d='M${x - r} ${y}a${r} ${r} 0 0 1 ${2 * r} 0'/>`).join('')).join('')}</g>`),
  'deco-bingkai': () => svg(120, 120, `<g fill='none' stroke='#E8B48F'><path d='M40 4H80V14H96V24H106V40H116V80H106V96H96V106H80V116H40V106H24V96H14V80H4V40H14V24H24V14H40z' stroke-width='2.500'/><path d='M43 10H77V20H90V30H100V43H110V77H100V90H90V100H77V110H43V100H30V90H20V77H10V43H20V30H30V20H43z' stroke-width='1' opacity='.7'/></g>`),
  'deco-pemisah': () => svg(200, 32, `<g transform='translate(100 30)' fill='none' stroke='#A8633F' stroke-width='1.6'><path d='M-92 0H92M-70-5H-34M70-5H34'/><path d='M-26 0a26 26 0 0 1 52 0M-15 0a15 15 0 0 1 30 0'/>${[30, 60, 90, 120, 150].map((a) => `<path d='M${n(Math.cos(a * Math.PI / 180) * 15)} ${n(-Math.sin(a * Math.PI / 180) * 15)}L${n(Math.cos(a * Math.PI / 180) * 26)} ${n(-Math.sin(a * Math.PI / 180) * 26)}'/>`).join('')}</g>`),
  // Bukit & pohon berkabut di belakang taman (menyambung mendatar)
  'taman-bukit': () => {
    const W = 1200, bukit = (y, a, k, f, c) => `<path d='M0 500V${n(y + a * Math.sin(f))}${Array.from({ length: 60 }, (_, i) => { const x = (i + 1) * 20, t = x / W * Math.PI * 2; return `L${x} ${n(y + a * Math.sin(k * t + f) + a * 0.4 * Math.sin((k + 1) * t + f * 2) - a * 0.4 * Math.sin(f * 2))}`; }).join('')}V500z' fill='${c}'/>`;
    const pohon = (x, y, k) => `<g transform='translate(${x} ${y}) scale(${k})'><path d='M-4 0V-60H4V0z' fill='#9DB3AE'/><path d='M0-190C34-150 40-80 24-44Q0-30-24-44C-40-80-34-150 0-190z' fill='#B4CAC0'/></g>`;
    return svg(W, 500, bukit(150, 46, 2, 0.6, '#E3EAEA') + bukit(235, 34, 1, 2.4, '#D3E0DD') + [[90, 330, 0.9], [150, 345, 0.65], [420, 320, 0.8], [700, 335, 1], [765, 345, 0.7], [1040, 330, 0.85]].map((p) => pohon(...p)).join('') + bukit(330, 18, 2, 1.2, '#C3D6CC'));
  },
  'rustic-tali': () => svg(60, 14, `<path d='M0 7H60' stroke='#A9855A' stroke-width='5'/><path d='${Array.from({ length: 8 }, (_, i) => `M${i * 7.5} 9.500l5-5`).join('')}' stroke='#F0D9B4' stroke-width='1.800'/>`),
  // Topeng (mask): bagian hitam = yang terlihat
  'islami-topeng': () => svg(800, 580, `<path d='${LENGKUNG}z'/>`),
  'islami-relung-topeng': () => svg(300, 420, `<path d='${RELUNG}'/>`),
  'jawa-kayon-topeng': () => svg(300, 420, `<path d='${KAYON}'/>`),
  'islami-sabit': () => svg(100, 100, `<path d='M62 8A42 42 0 1 0 92 66A34 34 0 1 1 62 8z' fill='#F6E3A8'/>`),
  'sakura-ombak': ombakJepang,
  'sakura-kelopak': () => svg(40, 40, `<path d='M20 38C4 28 2 10 13 3L20 10L27 3C38 10 36 28 20 38z' fill='#F3A9BA'/>`),
  'sakura-pemisah': () => svg(200, 36, `<g transform='translate(100 18)'>${putar(5, "<path d='M0 0C-6-3-8-11-3-15L0-12L3-15C8-11 6-3 0 0z' fill='#EE9DB1'/>")}<circle r='3' fill='#B4455E'/></g><path d='M10 18Q45 8 74 18M126 18Q155 28 190 18' stroke='#7A4B45' stroke-width='1.500' fill='none'/>`),
};

// ---------- RUSTIC: papan kayu (bisa diulang ke segala arah) ----------
function kayu() {
  const W = 900, T = 150, warna = ['#6B4A31', '#5E402A', '#735036', '#644530'];
  let defs = '', s = '';
  warna.forEach((c, i) => {
    const y = i * T;
    defs += `<filter id='k${i}' filterUnits='userSpaceOnUse' x='0' y='${y}' width='${W}' height='${T}' color-interpolation-filters='sRGB'>
<feTurbulence type='fractalNoise' baseFrequency='.0045 .1' numOctaves='4' seed='${i * 7 + 3}' stitchTiles='stitch' result='n'/>
<feColorMatrix in='n' values='0 0 0 0 .13  0 0 0 0 .07  0 0 0 0 .03  1.900 0 0 0 -.72' result='g'/><feMerge><feMergeNode in='SourceGraphic'/><feMergeNode in='g'/></feMerge></filter>`;
    s += `<rect x='0' y='${y}' width='${W}' height='${T}' fill='${c}' filter='url(#k${i})'/>
<rect y='${y}' width='${W}' height='3' fill='#1C0F07' opacity='.75'/><rect y='${y + 3}' width='${W}' height='2' fill='#E8C49A' opacity='.22'/><rect y='${y + T - 5}' width='${W}' height='5' fill='#1C0F07' opacity='.28'/>`;
    const x = [210, 640, 400, 800][i];   // sambungan papan + paku
    s += `<rect x='${x}' y='${y}' width='3' height='${T}' fill='#1C0F07' opacity='.6'/>` + [-16, 19].flatMap((d) => [28, T - 28].map((v) => `<circle cx='${x + d}' cy='${y + v}' r='4' fill='#24160D'/><circle cx='${x + d - 1}' cy='${y + v - 1}' r='1.500' fill='#A98C70'/>`)).join('');
  });
  return { w: W, h: T * 4, lebar: 900, mutu: 0.5, isi: `<defs>${defs}</defs>${s}` };
}

// ---------- RUSTIC: kertas bertepi sobek (latar sampul, ditarik seukuran kertasnya) ----------
function kertas() {
  return { w: 500, h: 500, lebar: 500, mutu: 0.7, isi: `<defs><filter id='s' x='-5%' y='-5%' width='110%' height='110%' color-interpolation-filters='sRGB'>
<feTurbulence type='fractalNoise' baseFrequency='.045' numOctaves='4' seed='5' result='n'/><feDisplacementMap in='SourceGraphic' in2='n' scale='13' result='p'/>
<feTurbulence type='fractalNoise' baseFrequency='.5' numOctaves='2' seed='8' result='b'/><feColorMatrix in='b' values='0 0 0 0 .45  0 0 0 0 .32  0 0 0 0 .18  .25 0 0 0 -.09' result='b2'/><feComposite in='b2' in2='p' operator='in' result='b3'/>
<feMerge result='m'><feMergeNode in='p'/><feMergeNode in='b3'/></feMerge><feDropShadow in='m' dx='3' dy='7' stdDeviation='7' flood-color='#1C0F07' flood-opacity='.5'/></filter></defs>
<g filter='url(#s)'><rect x='22' y='20' width='456' height='456' fill='#E3D0B2'/><rect x='27' y='25' width='446' height='446' fill='#FBF4E6'/></g>` };
}

// ---------- RUSTIC: jepitan kayu ----------
function jepit() {
  return { w: 70, h: 170, lebar: 70, isi: `<defs>${timbul('t', 4, 2.2, 0.25, 0.4)}${linear('k', ['#D9AE78', '#B98650'], "x2='1' y2='0'")}</defs>
<g filter='url(#t)'><path d='M18 8Q30 4 33 12V150Q30 160 22 156L16 90L20 74L16 60z' fill='url(#k)'/></g><g filter='url(#t)'><path d='M52 8Q40 4 37 12V150Q40 160 48 156L54 90L50 74L54 60z' fill='url(#k)'/></g>
<g filter='url(#t)'><rect x='13' y='62' width='44' height='7' rx='3.500' fill='#A7A9AC'/><rect x='15' y='73' width='40' height='6' rx='3' fill='#8E9195'/></g>` };
}

// ---------- TAMAN: mawar, daun, bunga kecil ----------
const MAWAR = { p: ['#FBCDB6', '#F0A080', '#CF6A4C'], b: ['#F8CDD4', '#E795A4', '#BF5F74'], k: ['#FFF9EC', '#F6E2BF', '#D5B07A'] };
// Timbul lembut: bayangan berwarna, tanpa garis hitam di sela kelopak
const lembut = (id, tinggi, halus, warna, bayang) => timbul(id, tinggi, halus, 0.06, bayang).replace("k1='1.05' k2='.02'", "k1='.62' k2='.42'").replace("flood-color='#000'", `flood-color='${warna}'`);
const defsTaman = () => `${lembut('t', 3, 4, '#9C4A45', 0.38)}${lembut('u', 2, 1.6, '#2E4A45', 0.3)}${linear('dn', ['#8FB09A', '#4E7A68'])}${linear('dn2', ['#A9C2A0', '#66907A'])}${linear('putih', ['#FFFFFF', '#DDE6E8'], "x2='1' y2='0'")}
${Object.entries(MAWAR).map(([k, w]) => radial('m' + k, [[0, w[2]], [0.45, w[1]], [1, w[0]]], "gradientUnits='userSpaceOnUse' cx='0' cy='0' r='100'")).join('')}`;
const mawar = (x, y, k, r, w) => taruh(x, y, r, k, [[7, 1, 0], [6, 0.76, 25], [5, 0.54, 10], [4, 0.34, 40]].map(([j, z, g]) =>
  Array.from({ length: j }, (_, i) => `<g filter='url(#t)'><path transform='rotate(${n(g + i * 360 / j)}) scale(${z})' d='M0 8C-34 0-62-40-44-76Q-26-102 0-94Q30-104 46-74C60-40 34 0 0 8z' fill='url(#m${w})'/></g>`).join('')).join('') +
  `<g filter='url(#u)'><circle r='17' fill='${MAWAR[w][1]}'/></g><path d='M-9 3A10 10 0 1 1 8 6A7 7 0 1 1-4-2' fill='none' stroke='${MAWAR[w][2]}' stroke-width='3.500' stroke-linecap='round'/>`);
const daunT = (x, y, r, k, w = 'dn') => taruh(x, y, r, k, `<g filter='url(#u)'><path d='M0 0C24-34 76-38 112 0C76 34 24 32 0 0z' fill='url(#${w})'/></g><path d='M6 0H100' stroke='#EAF2E6' stroke-opacity='.55' stroke-width='2.500'/>`);
const kecil = (x, y, k, c = '#FFFDF8') => taruh(x, y, acak() * 70, k, `<g filter='url(#u)'>${Array.from({ length: 5 }, (_, i) => `<ellipse transform='rotate(${i * 72})' cy='-15' rx='10' ry='14' fill='${c}'/>`).join('')}</g><circle r='6' fill='#E8B65A'/>`);
// Bunga & daun di sepanjang garis: titik(t) → [x, y, arah keluar]
function rambat(titik, jumlah, besar, lebar) {
  let d = '', b = '', c = '';
  for (let i = 0; i < jumlah; i++) {
    const t = (i + 0.5) / jumlah, [x, y, a] = titik(t), z = besar(t), g = (acak() - 0.5) * lebar;
    const px = x + Math.cos(a) * g, py = y + Math.sin(a) * g, der = a * 180 / Math.PI;
    for (let j = 0; j < 5; j++) d += daunT(px, py, der + j * 72 + acak() * 40, z * (1.15 + acak() * 0.45), j % 2 ? 'dn' : 'dn2');
    if (i % 3 !== 2) b += mawar(px, py, z * (0.62 + acak() * 0.3), acak() * 360, 'pbkpb'[i % 5]);
    c += kecil(px + (acak() - 0.5) * 110 * z, py + (acak() - 0.5) * 110 * z, z * 0.8);
  }
  return d + c + b;
}

// Lengkung atas gapura (lebar 800, tinggi 520: setengah lingkaran + awal tiang)
const TIANG = 74;   // jarak sumbu tiang dari tepi
function gapura() {
  benih = 11;
  const R = 400 - TIANG, cy = 440;
  const busur = (r, w) => `<path d='M${400 - r} 520V${cy}A${r} ${r} 0 0 1 ${400 + r} ${cy}V520' fill='none' stroke='url(#putih)' stroke-width='${w}'/>`;
  const jeruji = Array.from({ length: 19 }, (_, i) => { const a = Math.PI * i / 18; return `<path d='M${n(400 - Math.cos(a) * (R - 26))} ${n(cy - Math.sin(a) * (R - 26))}L${n(400 - Math.cos(a) * (R + 26))} ${n(cy - Math.sin(a) * (R + 26))}' stroke='#EDF2F2' stroke-width='6'/>`; }).join('');
  const bunga = rambat((t) => { const a = Math.PI * (0.03 + t * 0.94); return [400 - Math.cos(a) * R, cy - Math.sin(a) * R, -a]; }, 21, (t) => 0.5 + Math.sin(Math.PI * t) * 0.16 + (Math.abs(t - 0.3) < 0.12 ? 0.12 : 0), 34);
  return { w: 800, h: 520, lebar: 800, mutu: 0.78, isi: `<defs>${defsTaman()}</defs><g filter='url(#u)'>${busur(R - 26, 9)}</g><g filter='url(#u)'>${busur(R + 26, 9)}</g><g filter='url(#u)'>${jeruji}</g>${bunga}` };
}
// Tiang (diulang ke bawah): tepinya persis menyambung dengan gapura
function tiang() {
  benih = 29;
  const H = 420, satu = (x0) => {
    let s = `<g filter='url(#u)'><path d='M${x0 - 26}-40V${H + 40}M${x0 + 26}-40V${H + 40}' stroke='url(#putih)' stroke-width='9'/></g>`.replace("url(#putih)", '#F4F8F8');
    s += `<g filter='url(#u)'>${Array.from({ length: 8 }, (_, i) => `<path d='M${x0 - 26} ${i * 60 - 30}L${x0 + 26} ${i * 60 + 30}M${x0 + 26} ${i * 60 - 30}L${x0 - 26} ${i * 60 + 30}' stroke='#EDF2F2' stroke-width='5'/>`).join('')}</g>`;
    let d = '', b = '';
    [[60, 0], [150, 1], [245, 0], [345, 1]].forEach(([y, i], j) => {
      const x = x0 + (j % 2 ? 14 : -14);
      for (let q = 0; q < 5; q++) d += daunT(x, y, q * 72 + acak() * 40, 0.42 + acak() * 0.15, q % 2 ? 'dn' : 'dn2');
      b += i ? mawar(x, y, 0.3, acak() * 360, 'pkb'[Math.floor(acak() * 3)]) : kecil(x, y, 0.7) + kecil(x + 20, y + 22, 0.55);
    });
    return s + d + b;
  };
  return { w: 800, h: H, lebar: 800, mutu: 0.75, isi: `<defs>${defsTaman()}</defs>${satu(TIANG)}${satu(800 - TIANG)}` };
}
// Rangkaian bunga melingkar untuk bingkai foto mempelai
function krans() {
  benih = 53;
  return { w: 500, h: 500, lebar: 360, isi: `<defs>${defsTaman()}</defs>${rambat((t) => { const a = Math.PI * 2 * t; return [250 + Math.cos(a) * 192, 250 + Math.sin(a) * 192, a]; }, 17, (t) => 0.3 + Math.max(0, Math.cos((t - 0.3) * Math.PI * 2)) * 0.2, 16)}` };
}
// Padang bunga (bisa diulang mendatar)
function padang() {
  benih = 71;
  const W = 900, H = 230; let s = '';
  const ulang = (x, buat) => [x - W, x, x + W].filter((v) => v > -160 && v < W + 160).map(buat).join('');
  for (let i = 0; i < 46; i++) { const x = acak() * W, r = -90 + (acak() - 0.5) * 50, k = 0.8 + acak() * 0.75, w = acak() < 0.5 ? 'dn' : 'dn2'; s += ulang(x, (v) => daunT(v, H + 8, r, k, w)); }
  for (let i = 0; i < 24; i++) { const x = (i + acak() * 0.8) * W / 24, y = 70 + acak() * 70, c = ['#FFFDF8', '#F6C9B4', '#CFE0E8'][i % 3], k = 0.65 + acak() * 0.4, b = benih; s += ulang(x, (v) => { benih = b; return `<path d='M${n(v)} ${n(y)}Q${n(v + 8)} ${n(y + 60)} ${n(v)} ${H}' stroke='#5F8A74' stroke-width='3' fill='none'/>` + kecil(v, y, k, c); }); }
  for (let i = 0; i < 13; i++) { const x = (i + acak() * 0.5) * W / 13, y = 150 + acak() * 50, k = 0.42 + acak() * 0.22, r = acak() * 360; s += ulang(x, (v) => daunT(v, y, 200, k * 1.3) + daunT(v, y, -20, k * 1.3, 'dn2') + mawar(v, y, k, r, 'pbkbp'[i % 5])); }
  return { w: W, h: H, lebar: 900, mutu: 0.75, isi: `<defs>${defsTaman()}</defs>${s}` };
}

// ---------- ISLAMI: dinding keramik zellige (bintang delapan & salib, bisa diulang) ----------
function zellige() {
  const D = 200, q = [[100, 0], [70.7, 29.3], [29.3, 29.3], [29.3, 70.7]];   // tepi seperempat bintang
  const seperempat = (sx, sy) => q.map(([x, y]) => [x * sx, y * sy]);
  const salib = [...seperempat(1, 1), [0, 100], ...seperempat(-1, 1).reverse().slice(0, 3), [-100, 0], ...seperempat(-1, -1).slice(1), [0, -100], ...seperempat(1, -1).reverse().slice(0, 3)];
  const bintang8 = (r) => Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8, z = i % 2 ? r * 0.7654 : r; return [Math.cos(a) * z, Math.sin(a) * z]; });
  const poli = (t, k, f, extra = '') => `<polygon points='${t.map(([x, y]) => `${n(x * k)},${n(y * k)}`).join(' ')}' fill='${f}' ${extra}/>`;
  let a = '';
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    a += `<g transform='translate(${i * D + D} ${j * D + D})' filter='url(#t)'>${poli(salib, 0.945, 'url(#hijau)')}</g>`;
    a += `<g transform='translate(${i * D + 100} ${j * D + 100})'><g filter='url(#t)'>${poli(bintang8(100), 0.95, 'url(#tua)')}</g><g filter='url(#t)'>${poli(bintang8(58), 1, 'url(#emas)')}</g><g filter='url(#t)'>${poli(bintang8(49), 1, 'url(#hijau)')}</g>
<g filter='url(#t)' fill='url(#emas)'>${Array.from({ length: 8 }, (_, k) => `<path transform='rotate(${k * 45})' d='M0-6Q9-18 0-34Q-9-18 0-6z'/>`).join('')}<circle r='6'/></g></g>`;
  }
  return { w: D, h: D, lebar: 260, mutu: 0.7, isi: `<defs>${timbul('t', 3, 1.8, 0.22, 0.3)}${linear('hijau', ['#1E7A61', '#125444'])}${linear('tua', ['#0F4A3C', '#0B382E'])}${linear('emas', ['#EBCB7C', '#B98A33'])}</defs><rect width='${D}' height='${D}' fill='#8F6F2C'/>${a}` };
}

// ---------- ISLAMI: mihrab (lengkung runcing + tiang yang diulang) ----------
const LENGKUNG = 'M62 600V360C62 214 190 176 292 112C346 78 384 48 400 22C416 48 454 78 508 112C610 176 738 214 738 360V600';
const defsEmas = () => `${timbul('t', 5, 2.6, 0.45, 0.45)}${timbul('u', 3, 1.4, 0.4, 0.25)}${linear('emas', ['#F3D88E', '#C79A3E', '#E2BC63', '#A87B2B'])}`;
function mihrab() {
  const manik = Array.from({ length: 5 }, (_, i) => `<circle cx='62' cy='${380 + i * 48}' r='7'/><circle cx='738' cy='${380 + i * 48}' r='7'/>`).join('');
  return { w: 800, h: 580, lebar: 800, isi: `<defs>${defsEmas()}</defs>
<g filter='url(#t)'><path d='${LENGKUNG}' fill='none' stroke='#C79A3E' stroke-width='58' stroke-linejoin='round'/></g>
<g filter='url(#u)'><path d='${LENGKUNG}' fill='none' stroke='#0E4536' stroke-width='30' stroke-linejoin='round'/></g>
<g filter='url(#u)'><path d='${LENGKUNG}' fill='none' stroke='#EBCB7C' stroke-width='13' stroke-linecap='round' stroke-dasharray='0 24'/></g>
<g filter='url(#t)'><path d='M400 5C422 20 428 40 400 72C372 40 378 20 400 5z' fill='url(#emas)'/></g>` };
}
function mihrabTiang() {
  const satu = (x) => `<g filter='url(#t)'><rect x='${x - 29}' y='-60' width='58' height='380' fill='#C79A3E'/></g><g filter='url(#u)'><rect x='${x - 15}' y='-60' width='30' height='380' fill='#0E4536'/></g><g filter='url(#u)' fill='#EBCB7C'>${Array.from({ length: 14 }, (_, i) => `<circle cx='${x}' cy='${-28 + i * 24}' r='6.500'/>`).join('')}</g>`;
  return { w: 800, h: 240, lebar: 800, isi: `<defs>${defsEmas()}</defs>${satu(62)}${satu(738)}` };
}
// Relung kecil untuk foto mempelai (foto dipotong dengan islami-relung-topeng.svg)
const RELUNG = 'M24 396V176C24 104 82 84 118 60C136 48 146 36 150 24C154 36 164 48 182 60C218 84 276 104 276 176V396z';
function relung() {
  return { w: 300, h: 420, lebar: 320, isi: `<defs>${defsEmas()}</defs><g filter='url(#t)'><path d='${RELUNG}' fill='none' stroke='#C79A3E' stroke-width='20' stroke-linejoin='round'/></g>
<g filter='url(#u)'><path d='${RELUNG}' fill='none' stroke='#0E4536' stroke-width='8' stroke-linejoin='round'/></g>
<g filter='url(#t)'><path d='M8 392H292V412H8z' fill='url(#emas)'/></g><g filter='url(#t)'><path d='M150 2C162 14 164 24 150 40C136 24 138 14 150 2z' fill='url(#emas)'/></g>` };
}

// ---------- JAWA: batik parang timbul (bisa diulang) ----------
function parang() {
  const T = 120, L = T * Math.SQRT2, B = L / 2, P = L / 4; let a = '';
  for (let j = -2; j <= 3; j++) {
    for (let i = -5; i <= 9; i++) a += `<path transform='translate(${n(i * P)} ${n(j * B)})' d='M-20 34C-24 16-10 12-7 0C-5-10-14-16-3-36C-1-26 16-24 14-8C12 6 0 6 2 18C4 28-6 26-20 34z' fill='url(#prada)'/><circle cx='${n(i * P + 16)}' cy='${n(j * B + 19)}' r='4.500' fill='#D9AE62'/>`;
    a += `<path d='M${-6 * P} ${n(j * B + B / 2)}H${10 * P}' stroke='#8A5B2C' stroke-width='3'/>` + Array.from({ length: 30 }, (_, i) => `<path transform='translate(${n((i - 10) * P / 2)} ${n(j * B + B / 2)})' d='M-7 0L0-4.500L7 0L0 4.500z' fill='#E6C27C'/>`).join('');
  }
  return { w: T, h: T, lebar: 240, mutu: 0.7, isi: `<defs>${timbul('t', 2.4, 1.2, 0.25, 0.35)}${linear('prada', ['#DDB06A', '#A87434'])}</defs><rect width='${T}' height='${T}' fill='#3D2718'/><g transform='rotate(45)' filter='url(#t)'>${a}</g>` };
}

// ---------- JAWA: tirai batik berumbai di atas kelir (bisa diulang mendatar) ----------
function tirai() {
  const W = 600, k = 200; let s = '';
  for (let i = -1; i <= 3; i++) {
    const x = i * k;
    s += `<g filter='url(#t)'><path d='M${x} 0V96Q${x + 100} 176 ${x + k} 96V0z' fill='url(#kain)'/></g>`;
    s += [24, 52, 80].map((d) => `<path d='M${x + 100 - d * 1.15} 34Q${x + 100 - d * 0.9} 90 ${x + 100 - d * 0.42} ${136 - d * 0.42}M${x + 100 + d * 1.15} 34Q${x + 100 + d * 0.9} 90 ${x + 100 + d * 0.42} ${136 - d * 0.42}' stroke='#2A0D0C' stroke-opacity='.38' stroke-width='5' fill='none' filter='url(#b)'/>`).join('');
    s += `<g filter='url(#u)'><path d='M${x} 96Q${x + 100} 176 ${x + k} 96' stroke='#D9AE4E' stroke-width='8' fill='none'/></g>`;
    s += Array.from({ length: 23 }, (_, j) => { const t = (j + 0.5) / 23, y = (1 - t) * (1 - t) * 96 + 2 * t * (1 - t) * 176 + t * t * 96; return `<path d='M${n(x + t * k)} ${n(y + 4)}v17' stroke='${j % 2 ? '#F0D08A' : '#C4933A'}' stroke-width='4' stroke-linecap='round'/>`; }).join('');
  }
  for (let i = 0; i <= 3; i++) s += `<g filter='url(#t)'><path d='M${i * k - 9} 92h18l6 46q-15 9-30 0z' fill='url(#emas)'/><circle cx='${i * k}' cy='90' r='12' fill='url(#emas)'/></g>`;
  s += `<g filter='url(#t)'><rect x='-20' y='-10' width='${W + 40}' height='40' fill='#3D2718'/></g><path d='M0 27H${W}M0 4H${W}' stroke='#D9AE4E' stroke-width='3'/>` +
    Array.from({ length: 20 }, (_, i) => `<g filter='url(#u)'><path transform='translate(${i * 30 + 15} 16)' d='M0-9L10 0L0 9L-10 0z' fill='url(#emas)'/></g>`).join('');
  return { w: W, h: 180, lebar: 600, isi: `<defs>${defsEmas()}<filter id='b'><feGaussianBlur stdDeviation='3'/></filter>${linear('kain', ['#481413', '#6E211D', '#521816'])}</defs>${s}` };
}
// Gedebog (batang pisang) tempat gunungan ditancapkan
function gedebog() {
  const W = 600;
  const pelepah = [0, 190, 400].map((x, i) => `<path d='M${x} ${i % 2 ? 26 : 20}Q${x + 90} ${i % 2 ? 60 : 46} ${x + 30} 104' stroke='#4E6B33' stroke-opacity='.55' stroke-width='4' fill='none'/>`).join('');
  return { w: W, h: 100, lebar: 600, mutu: 0.7, isi: `<defs>${linear('g', ['#C9D49A', '#A9BD74', '#7E9A52', '#56733A'])}<filter id='s' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.005 .16' numOctaves='3' seed='6' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .2  0 0 0 0 .28  0 0 0 0 .1  1.300 0 0 0 -.48'/></filter></defs>
<rect y='14' width='${W}' height='86' fill='url(#g)'/><rect y='14' width='${W}' height='86' filter='url(#s)'/>${pelepah}<rect y='14' width='${W}' height='4' fill='#F1F5D2' opacity='.7'/>` };
}
// Blencong: lampu minyak perunggu yang menerangi kelir
function blencong() {
  return { w: 260, h: 300, lebar: 200, isi: `<defs>${defsEmas()}${radial('api', [[0, '#FFFBE6'], [0.4, '#FFD45E'], [1, '#EE7A1C']], "cx='50%' cy='70%' r='70%'")}</defs>
<g filter='url(#u)' stroke='#C79A3E' stroke-width='5' fill='none' stroke-dasharray='9 4'><path d='M130 0V70M130 70L62 176M130 70L198 176'/></g><g filter='url(#t)'><circle cx='130' cy='72' r='11' fill='url(#emas)'/></g>
<g filter='url(#t)'><path d='M58 176C10 160-2 128 24 104C24 128 44 138 76 150zM202 176C250 160 262 128 236 104C236 128 216 138 184 150z' fill='url(#emas)'/></g>
<g filter='url(#t)'><path d='M42 170H218Q212 232 156 240L150 258H110L104 240Q48 232 42 170z' fill='url(#emas)'/><path d='M130 262Q142 276 130 292Q118 276 130 262z' fill='url(#emas)'/></g><g filter='url(#u)'><rect x='36' y='164' width='188' height='13' rx='6' fill='#EBCB7C'/></g>
<path d='M130 86C158 122 156 146 146 164H114C104 146 104 122 130 86z' fill='url(#api)'/>` };
}
// Bingkai foto berbentuk gunungan/kayon (foto dipotong dengan jawa-kayon-topeng.svg)
const KAYON = 'M150 26C172 92 276 158 276 262C276 318 236 338 226 392H74C64 338 24 318 24 262C24 158 128 92 150 26z';
function kayon() {
  const daun = [[62, 196, -52], [48, 262, -90], [238, 196, 52], [252, 262, 90], [104, 134, -40], [196, 134, 40]].map(([x, y, a]) => `<g filter='url(#u)'><path transform='translate(${x} ${y}) rotate(${a})' d='M0 0C-13-10-10-28 0-36C10-28 13-10 0 0z' fill='url(#emas)'/></g>`).join('');
  return { w: 300, h: 420, lebar: 320, isi: `<defs>${defsEmas()}</defs><g filter='url(#t)'><path d='${KAYON}' fill='none' stroke='#C79A3E' stroke-width='18' stroke-linejoin='round'/></g><g filter='url(#u)'><path d='${KAYON}' fill='none' stroke='#5E1C1A' stroke-width='6' stroke-linejoin='round'/></g>${daun}
<g filter='url(#t)'><path d='M150 0C162 18 162 34 150 52C138 34 138 18 150 0zM60 388H240V408H60z' fill='url(#emas)'/></g>` };
}

const GAMBAR = { 'bali-gerbang': gerbang, 'bali-kamboja': kamboja, 'megamendung-awan': mendung, 'megamendung-kecil': mendungKecil, 'batak-gorga': gorga, 'langit-bulan': bulan, 'deco-kipas': kipas, 'sakura-dahan': dahan,
  'rustic-kayu': kayu, 'rustic-kertas': kertas, 'rustic-jepit': jepit, 'taman-gapura': gapura, 'taman-tiang': tiang, 'taman-krans': krans, 'taman-padang': padang,
  'islami-zellige': zellige, 'islami-mihrab': mihrab, 'islami-tiang': mihrabTiang, 'islami-relung': relung,
  'jawa-batik': parang, 'jawa-tirai': tirai, 'jawa-gedebog': gedebog, 'jawa-blencong': blencong, 'jawa-kayon': kayon };

(async () => {
  for (const [nama, buat] of Object.entries(SVG)) fs.writeFileSync(path.join(OUT, `${nama}.svg`), buat());
  const pilih = process.argv[2] ? process.argv[2].split(',') : Object.keys(GAMBAR);
  const browser = await chromium.launch({ executablePath: CHROME });
  await Promise.all(pilih.map(async (nama) => {
    const g = GAMBAR[nama](), k = g.lebar / g.w, w = g.lebar, h = Math.round(g.h * k);
    const page = await browser.newPage({ viewport: { width: w, height: h } });
    await page.setContent(`<body style='margin:0;background:none'><svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${g.w} ${g.h}' style='display:block'>${g.isi}</svg>`);
    const png = (await page.screenshot({ omitBackground: true })).toString('base64');
    const webp = await page.evaluate(async ([d, q]) => {
      const i = new Image(); i.src = 'data:image/png;base64,' + d; await i.decode();
      const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; c.getContext('2d').drawImage(i, 0, 0);
      return c.toDataURL('image/webp', q).split(',')[1];
    }, [png, g.mutu || 0.82]);
    const file = path.join(OUT, `${nama}.webp`);
    fs.writeFileSync(file, Buffer.from(webp, 'base64'));
    console.log(nama, `${w}×${h}`, (fs.statSync(file).size / 1024).toFixed(0), 'KB');
  }));
  await browser.close();
})();
