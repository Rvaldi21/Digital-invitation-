// =====================================================================
// alat/gambar-hiasan.js — MEMBUAT GAMBAR HIASAN TIMBUL (WebP TRANSPARAN)
//
// Dipakai template: bali, megamendung, batak, langit, deco, sakura.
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
  'sakura-ombak': ombakJepang,
  'sakura-kelopak': () => svg(40, 40, `<path d='M20 38C4 28 2 10 13 3L20 10L27 3C38 10 36 28 20 38z' fill='#F3A9BA'/>`),
  'sakura-pemisah': () => svg(200, 36, `<g transform='translate(100 18)'>${putar(5, "<path d='M0 0C-6-3-8-11-3-15L0-12L3-15C8-11 6-3 0 0z' fill='#EE9DB1'/>")}<circle r='3' fill='#B4455E'/></g><path d='M10 18Q45 8 74 18M126 18Q155 28 190 18' stroke='#7A4B45' stroke-width='1.500' fill='none'/>`),
};

const GAMBAR = { 'bali-gerbang': gerbang, 'bali-kamboja': kamboja, 'megamendung-awan': mendung, 'megamendung-kecil': mendungKecil, 'batak-gorga': gorga, 'langit-bulan': bulan, 'deco-kipas': kipas, 'sakura-dahan': dahan };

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
