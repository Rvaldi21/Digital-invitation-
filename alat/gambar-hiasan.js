// =====================================================================
// alat/gambar-hiasan.js — MEMBUAT GAMBAR HIASAN TIMBUL (WebP TRANSPARAN)
//
// Dipakai template: bali, megamendung, batak, langit, deco, sakura, rustic, taman,
// islami, jawa, minang, pantai, bali, batak, pembaruan mega mendung, langit, deco, sakura,
// serta pembaruan klasik, modern, keraton.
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
const pilin = (cx, cy, R, mulai, putaran, arah) => Array.from({ length: 90 }, (_, i) => {
  const t = i / 89, a = mulai + arah * t * putaran * Math.PI * 2, r = R * (1 - t) ** 0.85 + 5;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
});
const sulur = (titik, w) => [[1, '#F6EFE2'], [0.72, '#B3202A'], [0.26, '#17110F']].map(([k, c], i) =>
  `<g filter='url(#${i ? 'u' : 't'})'><path d='${meruncing(titik, (t) => Math.max(3, w * k * (1 - t * 0.62)))}' fill='${c}'/></g>`).join('');
function gorga() {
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
  // Fase bulan (bukan bulan sabit + bintang, supaya tidak mirip hiasan Lebaran)
  'langit-pemisah': () => svg(200, 30, `<g transform='translate(0 15)'>${garis(200, '#E9CF93', '', 58)}</g><g fill='none' stroke='#E9CF93'>${[[58, 5], [77, 7], [100, 10], [123, 7], [142, 5]].map(([x, q]) => `<circle cx='${x}' cy='15' r='${q}'/>`).join('')}</g><circle cx='100' cy='15' r='7.500' fill='#FFF3CF'/><path d='M77 8a7 7 0 0 1 0 14zM123 8a7 7 0 0 0 0 14z' fill='#FFF3CF'/><path d='M58 10a5 5 0 0 1 0 10a8 8 0 0 0 0-10zM142 10a5 5 0 0 0 0 10a8 8 0 0 1 0-10z' fill='#FFF3CF'/>`),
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
  // Kaki gunung kembar Marapi & Singgalang saat senja (menyambung mendatar)
  'minang-gunung': () => {
    const kelapa = (x, y, k, c = 1) => `<g transform='translate(${x} ${y}) scale(${k * c} ${k})'><path d='M-3 0C2-50-4-90 14-150L20-149C6-90 10-50 6 0z'/>${[-160, -125, -80, -40, -5, 25, 160].map((a) => `<path transform='translate(17 -150) rotate(${a})' d='M0 0C18-16 48-14 66 8C46 0 22 2 0 0z'/>`).join('')}</g>`;
    return svg(1200, 500, `<path d='M0 330C110 300 190 210 262 120C280 98 296 112 312 108C330 104 344 92 362 116C430 214 500 262 600 286C680 250 740 170 806 100C826 78 846 78 864 100C930 180 1040 300 1200 330V500H0z' fill='#7B2230'/><path d='M262 120C280 98 296 112 312 108C330 104 344 92 362 116L340 150L322 134L300 158L284 138z M806 100C826 78 846 78 864 100L850 126L834 112L818 130z' fill='#A84238' opacity='.7'/>
<path d='M0 372C160 330 330 360 470 338C640 312 800 366 960 344C1060 330 1130 356 1200 372V500H0z' fill='#581522'/><g fill='#3B0D16'>${kelapa(80, 420, 0.85)}${kelapa(128, 424, 0.62, -1)}${kelapa(420, 412, 0.7)}${kelapa(760, 412, 0.72, -1)}${kelapa(1060, 420, 0.9)}${kelapa(1118, 424, 0.66, -1)}</g><path d='M0 420C200 396 400 410 600 400C800 410 1000 396 1200 420V500H0z' fill='#3B0D16'/>`);
  },
  // Danau Toba & Pulau Samosir (melebar, dipasang dengan background-size: cover)
  'batak-toba': () => svg(1600, 900, `<defs><linearGradient id='l' x2='0' y2='1'><stop stop-color='#6E93A0'/><stop offset='.6' stop-color='#C9D3C6'/><stop offset='1' stop-color='#F6DDB0'/></linearGradient><linearGradient id='d' x2='0' y2='1'><stop stop-color='#A9BEB6'/><stop offset='1' stop-color='#2F5563'/></linearGradient></defs><path d='M0 0H1600V900H0z' fill='url(#l)'/><path d='M0 380C130 330 220 300 330 336C450 280 560 300 700 350C850 300 960 290 1080 330C1240 270 1400 300 1600 356V560H0z' fill='#8FA9A6'/><path d='M0 440C160 380 300 400 420 430C560 396 660 430 800 452C1000 410 1160 380 1290 412C1420 380 1520 400 1600 430V560H0z' fill='#5E8284'/><path d='M0 520H1600V900H0z' fill='url(#d)'/><path d='M0 526C110 470 250 470 380 506C450 512 500 520 540 526zM1060 526C1180 480 1330 452 1460 480C1520 486 1570 500 1600 506V526z' fill='#355A55'/><g stroke='#F4E6C6' stroke-opacity='.4' stroke-width='3' stroke-linecap='round'>${[[120, 580, 190], [420, 610, 120], [250, 660, 240], [1080, 590, 160], [1300, 630, 210], [1160, 690, 260], [60, 730, 200], [1400, 740, 150]].map(([x, y, w]) => `<path d='M${x} ${y}h${w}'/>`).join('')}</g><path d='M0 900V800C140 760 300 780 430 830C500 860 560 880 600 900zM1600 900V790C1470 756 1300 776 1180 826C1100 860 1040 880 1000 900z' fill='#24413B'/>`),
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
const MAWAR = { w: ['#FFFFFF', '#F6EDDF', '#D8C6A6'], c: ['#FDEFE4', '#F1D3BF', '#D3A184'], p: ['#FBCDB6', '#F0A080', '#CF6A4C'], b: ['#F8CDD4', '#E795A4', '#BF5F74'], k: ['#FFF9EC', '#F6E2BF', '#D5B07A'] };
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
  return { w: D, h: D, lebar: 260, mutu: 0.7, isi: `<defs>${timbul('t', 3, 1.8, 0.22, 0.3)}${linear('hijau', ['#FBF6EB', '#EFE6D4'])}${linear('tua', ['#F3EBDB', '#E6DAC3'])}${linear('emas', ['#EAD6A4', '#CBAA66'])}</defs><rect width='${D}' height='${D}' fill='#D8C394'/>${a}` };
}

// ---------- ISLAMI: mihrab (lengkung runcing + tiang yang diulang) ----------
const LENGKUNG = 'M62 600V360C62 214 190 176 292 112C346 78 384 48 400 22C416 48 454 78 508 112C610 176 738 214 738 360V600';
const defsEmas = () => `${timbul('t', 5, 2.6, 0.45, 0.45)}${timbul('u', 3, 1.4, 0.4, 0.25)}${linear('emas', ['#F3D88E', '#C79A3E', '#E2BC63', '#A87B2B'])}`;
function mihrab() {
  const manik = Array.from({ length: 5 }, (_, i) => `<circle cx='62' cy='${380 + i * 48}' r='7'/><circle cx='738' cy='${380 + i * 48}' r='7'/>`).join('');
  return { w: 800, h: 580, lebar: 800, isi: `<defs>${defsEmas()}</defs>
<g filter='url(#t)'><path d='${LENGKUNG}' fill='none' stroke='#C79A3E' stroke-width='58' stroke-linejoin='round'/></g>
<g filter='url(#u)'><path d='${LENGKUNG}' fill='none' stroke='#FBF5E8' stroke-width='30' stroke-linejoin='round'/></g>
<g filter='url(#u)'><path d='${LENGKUNG}' fill='none' stroke='#D9B76C' stroke-width='11' stroke-linecap='round' stroke-dasharray='0 24'/></g>
<g filter='url(#t)'><path d='M400 5C422 20 428 40 400 72C372 40 378 20 400 5z' fill='url(#emas)'/></g>` };
}
function mihrabTiang() {
  const satu = (x) => `<g filter='url(#t)'><rect x='${x - 29}' y='-60' width='58' height='380' fill='#C79A3E'/></g><g filter='url(#u)'><rect x='${x - 15}' y='-60' width='30' height='380' fill='#FBF5E8'/></g><g filter='url(#u)' fill='#D9B76C'>${Array.from({ length: 14 }, (_, i) => `<circle cx='${x}' cy='${-28 + i * 24}' r='5.500'/>`).join('')}</g>`;
  return { w: 800, h: 240, lebar: 800, isi: `<defs>${defsEmas()}</defs>${satu(62)}${satu(738)}` };
}
// Relung kecil untuk foto mempelai (foto dipotong dengan islami-relung-topeng.svg)
const RELUNG = 'M24 396V176C24 104 82 84 118 60C136 48 146 36 150 24C154 36 164 48 182 60C218 84 276 104 276 176V396z';
function relung() {
  return { w: 300, h: 420, lebar: 320, isi: `<defs>${defsEmas()}</defs><g filter='url(#t)'><path d='${RELUNG}' fill='none' stroke='#C79A3E' stroke-width='20' stroke-linejoin='round'/></g>
<g filter='url(#u)'><path d='${RELUNG}' fill='none' stroke='#FBF5E8' stroke-width='8' stroke-linejoin='round'/></g>
<g filter='url(#t)'><path d='M8 392H292V412H8z' fill='url(#emas)'/></g><g filter='url(#t)'><path d='M150 2C162 14 164 24 150 40C136 24 138 14 150 2z' fill='url(#emas)'/></g>` };
}

// Sepasang cincin kawin
function cincin() {
  const c = (x, y, r) => `<g filter='url(#t)'><circle cx='${x}' cy='${y}' r='${r}' fill='none' stroke='#D9B25C' stroke-width='17'/></g>`;
  return { w: 330, h: 240, lebar: 260, isi: `<defs>${defsEmas()}</defs>${c(122, 146, 72)}${c(208, 146, 72)}<clipPath id='s'><rect x='120' y='60' width='90' height='82'/></clipPath><g clip-path='url(#s)'>${c(122, 146, 72)}</g>
<g filter='url(#t)'><path d='M182 62L196 76H220L234 62L222 46H194z' fill='#D9B25C'/></g><g filter='url(#u)'><path d='M184 34L196 20H220L232 34L208 64z' fill='#EAF4F6'/></g><path d='M184 34H232M196 20L202 34L208 64L214 34L220 20' stroke='#A9C6CE' stroke-width='2' fill='none'/>` };
}
// Rangkaian mawar putih, sage & emas untuk sudut mihrab
function mawarPutih() {
  benih = 19;
  const ranting = (x, y, r, k) => taruh(x, y, r, k, `<path d='M0 0Q110-22 230 6' stroke='#8FA38C' stroke-width='5' fill='none'/>`) + Array.from({ length: 9 }, (_, i) => { const t = 40 + i * 24, a = r * Math.PI / 180, px = x + Math.cos(a) * t * k, py = y + Math.sin(a) * t * k; return daunT(px, py, r + (i % 2 ? 48 : -48), k * (0.62 - i * 0.03), 'sg'); }).join('');
  const emas = (x, y, r, k) => taruh(x, y, r, k, `<g filter='url(#u)'><path d='M0 0C30-26 90-28 130 0C90 26 30 24 0 0z' fill='url(#em)'/></g>`);
  const b = [[92, 96, 0.92, 'w'], [212, 84, 0.66, 'c'], [84, 218, 0.68, 'c'], [186, 184, 0.6, 'w'], [300, 72, 0.46, 'w'], [70, 312, 0.46, 'w']];
  return { w: 540, h: 540, lebar: 440, isi: `<defs>${defsTaman()}${linear('sg', ['#C2CFB9', '#8FA58E'])}${linear('em', ['#F0DCA6', '#C79F52'])}</defs>
${[[250, 80, -4, 1.12], [240, 110, 16, 1], [80, 250, 94, 1.12], [110, 240, 74, 1], [170, 170, 45, 0.95]].map((a) => ranting(...a)).join('')}${[[230, 130, 30, 0.9], [130, 230, 60, 0.9], [310, 100, 10, 0.8], [100, 310, 82, 0.8]].map((a) => emas(...a)).join('')}
${b.map(([x, y, k, w]) => mawar(x, y, k, acak() * 360, w)).join('')}${[[262, 146], [146, 262], [356, 104], [104, 372], [236, 222]].map(([x, y]) => kecil(x, y, 0.8)).join('')}` };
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

// ---------- MINANG: kain songket timbul (bisa diulang) ----------
const wajik = (x, y, a, b, f) => `<path d='M${x} ${y - b}L${x + a} ${y}L${x} ${y + b}L${x - a} ${y}z' fill='${f}'/>`;
function songket() {
  const T = 120; let a = '';
  for (const [x, y] of [[0, 0], [120, 0], [0, 120], [120, 120], [60, 60]]) {
    a += wajik(x, y, 44, 44, 'url(#e)') + wajik(x, y, 36, 36, '#6E121C') + [[0, -19], [0, 19], [-19, 0], [19, 0]].map(([i, j]) => wajik(x + i, y + j, 9, 9, 'url(#e)')).join('') + wajik(x, y, 9, 9, 'url(#e)');
  }
  for (const [x, y] of [[60, 0], [0, 60], [120, 60], [60, 120]]) a += [[0, 0], [0, -10], [0, 10], [-10, 0], [10, 0]].map(([i, j]) => wajik(x + i, y + j, 4.5, 4.5, 'url(#e)')).join('');
  return { w: T, h: T, lebar: 240, mutu: 0.7, isi: `<defs>${timbul('t', 2, 0.9, 0.3, 0.35)}${linear('e', ['#F0CB72', '#B9852F'])}<pattern id='b' width='4' height='3' patternUnits='userSpaceOnUse'><path d='M0 .5H4' stroke='#2A0408' stroke-opacity='.3'/></pattern></defs><rect width='${T}' height='${T}' fill='#7A1520'/><g filter='url(#t)'>${a}</g><rect width='${T}' height='${T}' fill='url(#b)'/>` };
}
// Hiasan pelaminan: papan ukir + lidah-lidah bersulam (bisa diulang mendatar)
function pelaminan() {
  const W = 480, K = 80; let a = '';
  const lidah = (x, y, k, f, sulam) => `<g transform='translate(${x} ${y}) scale(${k})'><g filter='url(#t)'><path d='M-38 0H38V62Q38 92 0 118Q-38 92-38 62z' fill='url(#e)'/></g><path d='M-32 0H32V61Q32 87 0 110Q-32 87-32 61z' fill='${f}'/>
<g filter='url(#u)' fill='${sulam}'>${[0, 60, 120, 180, 240, 300].map((r) => `<path transform='translate(0 50) rotate(${r})' d='M0-4Q8-12 0-24Q-8-12 0-4z'/>`).join('')}<circle cy='50' r='4.500'/><path d='M0 78l7 9-7 9-7-9z'/><circle cx='-20' cy='14' r='3.500'/><circle cx='20' cy='14' r='3.500'/><circle cy='14' r='3.500'/></g><g filter='url(#u)'><circle cy='123' r='6' fill='#F0CB72'/></g></g>`;
  for (let i = -1; i <= 6; i++) a += lidah(i * K, 62, 1, ['#1F0D0D', '#C98A1E'][((i % 2) + 2) % 2], ['#EBC161', '#6E121C'][((i % 2) + 2) % 2]);
  for (let i = -1; i <= 6; i++) a += lidah(i * K + K / 2, 48, 0.86, '#9A1C29', '#F2CF7E');
  a += `<g filter='url(#t)'><rect x='-20' y='-10' width='${W + 40}' height='66' fill='#5B1119'/></g><g filter='url(#t)'><rect x='-20' y='50' width='${W + 40}' height='9' fill='url(#e)'/><rect x='-20' y='-4' width='${W + 40}' height='9' fill='url(#e)'/></g>`;
  // Ukiran sulur (akar) di papan
  for (let i = -1; i <= 6; i++) a += `<g filter='url(#u)'><g transform='translate(${i * K} 28) scale(1 ${i % 2 ? -1 : 1})'><path d='M0 0C14-24 44-20 44 0C44 13 26 14 25 3C25-4 33-5 34 1M44 0C48 14 66 18 80 0' fill='none' stroke='#EBC161' stroke-width='4.500' stroke-linecap='round'/><path d='M50 8C58-4 68-8 74-14C75-2 66 8 50 8z' fill='#F2CF7E'/></g></g>`;
  return { w: W, h: 192, lebar: 560, isi: `<defs>${timbul('t', 3.5, 1.8, 0.3, 0.4)}${timbul('u', 2.6, 1.1, 0.35, 0.3)}${linear('e', ['#F4D88C', '#BD8A34'])}</defs>${a}` };
}
// Marawa: umbul-umbul tiga warna di tiang bambu yang melengkung
function marawa() {
  const garis = bezier([[34, 690], [34, 380], [30, 130], [126, 24]], 60);
  const geser = (d, i0, i1) => garis.slice(i0, i1).map(([x, y], i) => { const j = i + i0, [ax, ay] = garis[Math.max(0, j - 1)], [bx, by] = garis[Math.min(60, j + 1)], p = Math.hypot(bx - ax, by - ay); return [x - (by - ay) / p * d, y + (bx - ax) / p * d]; });
  const lajur = (a, b, f) => `<g filter='url(#t)'><path d='M${[...geser(a, 18, 58), ...geser(b, 18, 58).reverse()].map(([x, y]) => `${n(x)} ${n(y)}`).join('L')}z' fill='${f}'/></g>`;
  return { w: 170, h: 700, lebar: 140, isi: `<defs>${timbul('t', 3.5, 2.4, 0.15, 0.35)}</defs>${lajur(5, 27, '#1D1010')}${lajur(26, 48, '#B3202E')}${lajur(47, 69, '#F0B93C')}
<g filter='url(#t)'><path d='${meruncing(garis, (t) => 11 - t * 6)}' fill='#C9A25A'/></g><g filter='url(#t)'><circle cx='128' cy='22' r='9' fill='#F2CF7E'/></g>` };
}
// Atap gonjong di atas papan mempelai
function gonjong() {
  const atap = (d) => `<g filter='url(#t)'><path d='${d}' fill='url(#a)'/></g>`;
  return { w: 800, h: 250, lebar: 700, isi: `<defs>${timbul('t', 5, 2.4, 0.2, 0.4)}${timbul('u', 3, 1.3, 0.4, 0.3)}${linear('a', ['#4A3B38', '#231817'])}${linear('e', ['#F4D88C', '#BD8A34'])}</defs>
${atap('M14 30C70 150 230 176 400 176C570 176 730 150 786 30C772 130 762 190 740 214H60C38 190 28 130 14 30z')}
${[70, 100, 130].map((y) => `<path d='M${30 + (y - 60) * 0.35} ${y + 28}C130 ${y + 86} 260 ${y + 92} 400 ${y + 92}C540 ${y + 92} 670 ${y + 86} ${770 - (y - 60) * 0.35} ${y + 28}' stroke='#0E0807' stroke-opacity='.45' stroke-width='4' fill='none'/>`).join('')}
${atap('M150 60C190 150 290 182 400 182C510 182 610 150 650 60C638 140 622 180 600 206H200C178 180 162 140 150 60z')}
<g filter='url(#u)' fill='none' stroke='url(#e)' stroke-width='8' stroke-linecap='round'><path d='M14 30C70 150 230 176 330 180M786 30C730 150 570 176 470 180M150 60C190 146 270 174 340 180M650 60C610 146 530 174 460 180'/></g>
<g filter='url(#t)'><path d='M400 20C410 100 450 160 520 214H280C350 160 390 100 400 20z' fill='#8E1B26'/></g><g filter='url(#u)'><path d='M400 24C410 102 450 160 516 212M400 24C390 102 350 160 284 212' fill='none' stroke='url(#e)' stroke-width='9' stroke-linecap='round'/></g>
<g filter='url(#u)' fill='#F2CF7E'>${[0, 45, 90, 135, 180, 225, 270, 315].map((g) => `<path transform='translate(400 168) rotate(${g})' d='M0-5Q10-14 0-30Q-10-14 0-5z'/>`).join('')}<circle cx='400' cy='168' r='6'/><path d='M400 104l8 12-8 12-8-12z'/></g>
<g filter='url(#t)'><rect x='26' y='208' width='748' height='30' fill='#8E1B26'/></g><g filter='url(#u)' fill='#F2CF7E'>${Array.from({ length: 23 }, (_, i) => `<path d='M${36 + i * 32} 232l16-20 16 20z' opacity='${i % 2 ? 1 : 0.7}'/>`).join('')}</g>
${[[14, 30], [786, 30], [150, 60], [650, 60], [400, 20]].map(([x, y]) => `<g filter='url(#u)'><path d='M${x} ${y - 20}l5 15-5 12-5-12z' fill='#F2CF7E'/></g>`).join('')}` };
}

// ---------- PANTAI: ombak kertas berlapis (bisa diulang mendatar) ----------
const defsLaut = () => `${lembut('t', 3, 3, '#0B3946', 0.4)}${lembut('u', 2.4, 1.6, '#6B3A2A', 0.3)}`;
function ombakKertas(warna, fase, buih = '#FFFFFF') {
  const W = 640;
  const tepi = (y, a, f) => Array.from({ length: 77 }, (_, i) => { const x = -60 + i * 10, t = x / W * Math.PI * 2; return `${x} ${n(y + a * Math.sin(2 * t + f) + a * 0.55 * Math.sin(3 * t + f * 1.7) - a * 0.25 * Math.cos(4 * t + 2 * f))}`; }).join('L');
  const lapis = (y, a, f, c) => `<g filter='url(#t)'><path d='M${tepi(y, a, f)}V260H-60z' fill='${c}'/></g>`;
  return { w: W, h: 200, lebar: 640, mutu: 0.75, isi: `<defs>${defsLaut()}</defs>${lapis(34, 15, fase, buih)}${warna.map((c, i) => lapis(45 + i * 27, 15 - i * 1.5, fase + i * 0.35, c)).join('')}` };
}
function pasir() {
  benih = 91;
  const W = 640, tepi = (y, f) => Array.from({ length: 77 }, (_, i) => { const x = -60 + i * 10, t = x / W * Math.PI * 2; return `${x} ${n(y + 9 * Math.sin(t + f) + 5 * Math.sin(3 * t + f))}`; }).join('L');
  return { w: W, h: 130, lebar: 640, mutu: 0.72, isi: `<defs>${defsLaut()}<filter id='b' x='0' y='0' width='100%' height='100%'><feTurbulence type='fractalNoise' baseFrequency='.6' numOctaves='2' seed='4'/><feColorMatrix values='0 0 0 0 .5  0 0 0 0 .33  0 0 0 0 .18  .5 0 0 0 -.16' result='n'/><feComposite in='n' in2='SourceAlpha' operator='in' result='n2'/><feMerge><feMergeNode in='SourceGraphic'/><feMergeNode in='n2'/></feMerge></filter></defs>
<g filter='url(#t)'><path d='M${tepi(20, 0.4)}V200H-60z' fill='#FFFDF6'/></g><g filter='url(#t)'><path d='M${tepi(33, 0.8)}V200H-60z' fill='#E3BF90'/></g><g filter='url(#b)'><path d='M${tepi(44, 1.1)}V200H-60z' fill='#F0D5AC'/></g>
${kerang(110, 88, 0.36, -18, '#F0907B')}${bintangLaut(188, 100, 0.34, 12, '#F2A65E')}${kerang(420, 96, 0.28, 22, '#FBE3D2')}${bintangLaut(520, 84, 0.26, 40, '#E9786B')}${[[60, 104], [250, 86], [300, 112], [470, 112], [590, 104]].map(([x, y]) => `<g filter='url(#u)'><ellipse cx='${x}' cy='${y}' rx='9' ry='6' fill='#D9C9B6'/></g>`).join('')}` };
}
const kerang = (x, y, k, r, c) => taruh(x, y, r, k, [-60, -40, -20, 0, 20, 40, 60].map((a) => `<g filter='url(#u)'><path transform='translate(0 44) rotate(${a})' d='M0 0C-15-40-18-78 0-98C18-78 15-40 0 0z' fill='${c}'/></g>`).join('') + `<g filter='url(#u)'><path d='M-24 34H24L14 58H-14z' fill='${c}'/></g>`);
const bintangLaut = (x, y, k, r, c) => taruh(x, y, r, k, `<g filter='url(#u)'><path d='${Array.from({ length: 5 }, (_, i) => { const p = (a, z) => `${n(Math.sin(a) * z)} ${n(-Math.cos(a) * z)}`, a = i * Math.PI * 0.4; return `${i ? 'L' : 'M'}${p(a - 0.62, 24)}Q${p(a - 0.24, 40)} ${p(a - 0.12, 66)}Q${p(a, 78)} ${p(a + 0.12, 66)}Q${p(a + 0.24, 40)} ${p(a + 0.62, 24)}`; }).join('')}z' fill='${c}'/></g>` + Array.from({ length: 5 }, (_, i) => [18, 32, 46].map((z) => `<circle cx='${n(Math.sin(i * Math.PI * 0.4) * z)}' cy='${n(-Math.cos(i * Math.PI * 0.4) * z)}' r='3.500' fill='#FFF1DA' opacity='.8'/>`).join('')).join(''));
// Perahu pinisi
function pinisi() {
  const layar = (d, c = '#FFF6E4') => `<g filter='url(#u)'><path d='${d}' fill='${c}'/></g>`;
  return { w: 420, h: 360, lebar: 300, isi: `<defs>${defsLaut()}</defs><path d='M150 292V34M262 292V20M20 250L150 60M400 262L262 40' stroke='#5B3A28' stroke-width='5' fill='none'/>
${layar('M144 66Q150 170 138 250Q90 262 62 246Q104 180 144 66z')}${layar('M118 96Q90 170 34 236Q58 236 66 226Q104 170 118 96z', '#F9DCC3')}${layar('M156 70Q214 120 226 246Q190 262 156 252z')}${layar('M268 56Q336 120 350 246Q310 264 268 254z')}${layar('M256 30Q254 60 240 84Q224 96 160 62Q216 60 256 30z', '#F9DCC3')}
<g filter='url(#t)'><path d='M26 262Q120 292 210 288Q320 286 396 250Q376 318 330 336H104Q54 316 26 262z' fill='#7A4630'/></g><path d='M44 284Q130 308 212 304Q310 302 382 276' stroke='#FBE9D2' stroke-width='6' fill='none'/>` };
}
function awanKertas() {
  const a = (d, c) => `<g filter='url(#t)'><path d='${d}' fill='${c}'/></g>`;
  return { w: 420, h: 170, lebar: 320, isi: `<defs>${lembut('t', 3, 4, '#C97A62', 0.3)}</defs>${a('M40 130C6 126 8 86 46 86C50 46 104 34 130 62C158 14 236 20 248 66C290 44 334 66 330 98C366 92 384 128 350 132z', '#FFF3E6')}${a('M96 148C66 146 70 112 102 114C112 84 158 82 172 104C196 78 244 86 250 112C284 104 304 144 270 148z', '#FFFDF8')}` };
}
// Bingkai tali tambang + kerang untuk foto mempelai
function tambang() {
  const R = 196;
  return { w: 500, h: 500, lebar: 360, isi: `<defs>${defsLaut()}</defs>${Array.from({ length: 54 }, (_, i) => { const a = i / 54 * 360; return `<g filter='url(#u)'><ellipse transform='translate(250 250) rotate(${n(a)}) translate(0 ${-R}) rotate(-34)' rx='17' ry='10' fill='${i % 2 ? '#E3C08C' : '#D3AB72'}'/></g>`; }).join('')}
${daunLaut(150, 418, 200, 1)}${daunLaut(330, 432, -10, 1)}${kerang(250, 432, 0.95, 0, '#F0907B')}${bintangLaut(166, 418, 0.72, -14, '#F2A65E')}${kerang(332, 420, 0.6, 20, '#FBE3D2')}<g filter='url(#u)'><circle cx='206' cy='462' r='11' fill='#FFFBF2'/><circle cx='296' cy='464' r='9' fill='#FFFBF2'/></g>` };
}
const daunLaut = (x, y, r, k) => taruh(x, y, r, k, [-34, 0, 34].map((a) => `<g filter='url(#u)'><path transform='rotate(${a})' d='M0 0C24-22 70-20 96 0C70 16 24 14 0 0z' fill='#4F9C8C'/></g>`).join(''));
// Dasar laut: karang & rumput laut (bisa diulang mendatar)
function karang() {
  benih = 37;
  const W = 760, H = 210; let s = '';
  const ulang = (x, f) => [x - W, x, x + W].filter((v) => v > -150 && v < W + 150).map(f).join('');
  const rumput = (x, t, c) => ulang(x, (v) => `<g filter='url(#t)'><path d='${meruncing(bezier([[v, H + 10], [v - 26, H - t * 0.4], [v + 30, H - t * 0.7], [v + 4, H - t]], 30), (q) => 17 * (1 - q) + 2)}' fill='${c}'/></g>`);
  const cabang = (x, y, a, p, l, c, d) => { const u = x + Math.cos(a) * p, w = y + Math.sin(a) * p; return `<path d='M${n(x)} ${n(y)}L${n(u)} ${n(w)}' stroke='${c}' stroke-width='${n(l)}' stroke-linecap='round'/>` + (d ? cabang(u, w, a - 0.45, p * 0.76, l * 0.76, c, d - 1) + cabang(u, w, a + 0.42, p * 0.78, l * 0.76, c, d - 1) : ''); };
  for (let i = 0; i < 17; i++) { const x = i * W / 17 + acak() * 26, t = 70 + acak() * 110, c = ['#1F6F74', '#2B8580', '#17595F'][i % 3]; s += rumput(x, t, c); }
  [[90, 1, '#E77F6C'], [330, 0.8, '#F2A65E'], [560, 1.1, '#D9655E']].forEach(([x, k, c]) => { s += ulang(x, (v) => `<g filter='url(#t)'>${cabang(v, H + 6, -Math.PI / 2, 46 * k, 17 * k, c, 4)}</g>`); });
  s += [[200, 0.55, '#FBE3D2'], [450, 0.62, '#F0907B'], [690, 0.5, '#FBE3D2']].map(([x, k, c]) => ulang(x, (v) => kerang(v, H - 16, k, (x % 40) - 20, c))).join('') + ulang(255, (v) => bintangLaut(v, H - 18, 0.5, 20, '#F2A65E'));
  return { w: W, h: H, lebar: 760, isi: `<defs>${defsLaut()}</defs>${s}` };
}

// ---------- BALI: meru, kain prada, tembok bata, penjor, tedung ----------
function meru() {
  const X = 250, atap = (y, b, a, t) => {
    const helai = Array.from({ length: 15 }, (_, i) => { const q = (i - 7) / 7.4; return `M${n(X + q * a)} ${n(y - t + 4)}Q${n(X + q * (a + b) * 0.44)} ${n(y - t * 0.4)} ${n(X + q * b)} ${y - 2}`; }).join('');
    return `<g filter='url(#t)'><path d='M${X - b} ${y - 6}Q${X - b * 0.6} ${y - t * 0.3} ${X - a} ${y - t}H${X + a}Q${X + b * 0.6} ${y - t * 0.3} ${X + b} ${y - 6}Q${X} ${y + 12} ${X - b} ${y - 6}z' fill='url(#ijuk)'/></g><path d='${helai}' stroke='#0F0A08' stroke-opacity='.5' stroke-width='2' fill='none'/>
<g filter='url(#u)'><path d='M${X - b} ${y - 6}Q${X} ${y + 12} ${X + b} ${y - 6}' stroke='#EBBB4E' stroke-width='6' fill='none' stroke-linecap='round'/>${[-1, 1].map((d) => `<path transform='translate(${X + d * b} ${y - 5}) scale(${d} 1)' d='M-6 0C8 2 16-6 12-20C22-8 20 10 2 9z' fill='#F1C861'/>`).join('')}</g>`;
  };
  let s = `<g filter='url(#t)' fill='url(#batu)'><rect x='70' y='900' width='360' height='60'/><rect x='92' y='862' width='316' height='42'/></g><g filter='url(#t)'><rect x='112' y='826' width='276' height='40' fill='url(#bata)'/></g><g filter='url(#t)' fill='url(#batu)'><rect x='104' y='818' width='292' height='13'/>${[0, 1, 2, 3].map((i) => `<rect x='${206 - i * 7}' y='${832 + i * 32}' width='${88 + i * 14}' height='32'/>`).join('')}</g>
<g filter='url(#u)' fill='#E3D5BB'>${[98, 146, 354, 402].map((x) => `<path d='M${x} 912l12 18-12 18-12-18z'/>`).join('')}</g>
<g filter='url(#t)'><rect x='142' y='716' width='216' height='104' fill='url(#bata)'/></g><g filter='url(#t)'><path d='M206 820V750Q206 730 250 722Q294 730 294 750V820z' fill='url(#emas)'/></g><path d='M220 820V756Q220 744 250 738Q280 744 280 756V820zM250 738V820' fill='#5A1E12' stroke='#EBBB4E' stroke-width='3'/>
<g filter='url(#u)' fill='url(#emas)'>${[150, 184, 306, 340].map((x) => `<rect x='${x}' y='722' width='10' height='98'/>`).join('')}</g>`;
  // Tujuh tumpang (jumlahnya selalu ganjil)
  let y = 722;
  for (let i = 0; i < 7; i++) {
    const b = 212 - i * 23, a = 88 - i * 10.5, t = 76 - i * 4;
    const atas = y - t, k = 20 - i;
    if (i < 6) s += `<g filter='url(#u)'><rect x='${n(X - a + 6)}' y='${n(atas - k)}' width='${n(a * 2 - 12)}' height='${k + 8}' fill='#A8452C'/></g><g filter='url(#u)' fill='#F1C861'>${[-0.7, -0.25, 0.25, 0.7].map((q) => `<rect x='${n(X + q * (a - 6) - 3)}' y='${n(atas - k)}' width='6' height='${k + 4}'/>`).join('')}</g>`;
    s += atap(y, b, a, t);
    y = atas - k + 6;
  }
  s += `<g filter='url(#t)'><path d='M250 ${n(y - 62)}C256 ${n(y - 40)} 272 ${n(y - 34)} 264 ${n(y - 16)}Q276 ${n(y - 6)} 268 ${n(y + 16)}H232Q224 ${n(y - 6)} 236 ${n(y - 16)}C228 ${n(y - 34)} 244 ${n(y - 40)} 250 ${n(y - 62)}z' fill='url(#emas)'/></g>`;
  return { w: 500, h: 970, lebar: 380, isi: `<defs>${timbul('t', 4.5, 2.4, 0.18, 0.4)}${timbul('u', 3, 1.3, 0.3, 0.3)}${linear('ijuk', ['#4B3A30', '#241914'])}${linear('bata', ['#C4633F', '#A34A2F'])}${linear('batu', ['#CDBFA8', '#9C8D77'])}${linear('emas', ['#F6D987', '#C28B2C'])}</defs>${s}` };
}
// Kain prada: hijau tua bersulur emas (bisa diulang)
function prada() {
  const T = 200, bunga = (x, y, k) => taruh(x, y, 0, k, `<g filter='url(#u)' fill='url(#e)'>${[0, 45, 90, 135, 180, 225, 270, 315].map((r) => `<path transform='rotate(${r})' d='M0-9Q${r % 90 ? '9-20 0-31Q-9-20' : '16-26 0-46Q-16-26'} 0-9z'/>`).join('')}<circle r='7'/></g>`);
  const patra = (x, y, r) => `<g filter='url(#u)'>${taruh(x, y, r, 1, `<path d='M0 0C20-28 56-22 52 2C49 18 30 16 32 4' fill='none' stroke='#E2B75C' stroke-width='5' stroke-linecap='round'/><path d='M14-12C16-26 28-34 40-34C36-24 28-14 14-12z' fill='#E2B75C'/>`)}</g>`;
  let a = '';
  for (const [x, y] of [[0, 0], [T, 0], [0, T], [T, T], [100, 100]]) a += [0, 90, 180, 270].map((r) => patra(x + (r === 0 ? 44 : r === 180 ? -44 : 0), y + (r === 90 ? 44 : r === 270 ? -44 : 0), r)).join('') + bunga(x, y, 0.9);
  for (const [x, y] of [[100, 0], [0, 100], [T, 100], [100, T]]) a += `<g filter='url(#u)'><path d='M${x} ${y - 12}l9 12-9 12-9-12z' fill='url(#e)'/></g>`;
  return { w: T, h: T, lebar: 300, mutu: 0.7, isi: `<defs>${timbul('u', 2, 0.9, 0.35, 0.35)}<linearGradient id='e' x2='0' y2='1'><stop stop-color='#F3D27C'/><stop offset='1' stop-color='#B9852F'/></linearGradient><pattern id='b' width='3' height='4' patternUnits='userSpaceOnUse'><path d='M.5 0V4' stroke='#062017' stroke-opacity='.35'/></pattern></defs><rect width='${T}' height='${T}' fill='#1E5140'/><rect width='${T}' height='${T}' fill='url(#b)'/>${a}` };
}
// Tembok bata berukir (bisa diulang)
function tembok() {
  benih = 53;
  const W = 240, H = 240; let a = '';
  for (let b = 0; b < 8; b++) for (let k = -1; k < 4; k++) a += `<rect x='${k * 80 + (b % 2) * 40 + 2}' y='${b * 30 + 2}' width='76' height='26' rx='2' fill='${['#A54C30', '#B5583A', '#9A4329'][(b * 5 + ((k + 3) % 3) * 2) % 3]}'/>`;
  const ukir = `<g filter='url(#t)'><path d='M120 50L190 120L120 190L50 120z' fill='#B9AA91'/></g><g filter='url(#u)' fill='#DCCDB2'>${[0, 45, 90, 135, 180, 225, 270, 315].map((r) => `<path transform='translate(120 120) rotate(${r})' d='M0-6Q12-24 0-44Q-12-24 0-6z'/>`).join('')}<circle cx='120' cy='120' r='8' fill='#EBBB4E'/></g>`;
  return { w: W, h: H, lebar: 300, mutu: 0.7, isi: `<defs>${timbul('t', 4, 2, 0.15, 0.4)}${timbul('u', 3, 1.3, 0.2, 0.3)}${timbul('v', 2, 1, 0.1, 0.25)}</defs><rect width='${W}' height='${H}' fill='#6B2A18'/><g filter='url(#v)'>${a}</g>${ukir}` };
}
// Penjor janur: bambu melengkung, daun janur, lamak & sampian
function penjorTimbul() {
  const g = bezier([[52, 900], [30, 470], [60, 70], [330, 96]], 70); let s = '';
  g.forEach(([x, y], i) => { if (i < 12 || i > 66 || i % 2) return; const [ax, ay] = g[i - 1], a = Math.atan2(y - ay, x - ax) * 180 / Math.PI, k = 0.75 + 0.35 * Math.sin(i / 70 * Math.PI);
    s += [[62, '#F0CC63'], [-128, '#DDB03F']].map(([d, c]) => taruh(x, y, a + d, k, `<g filter='url(#u)'><path d='M0 0C22-12 54-8 78 8C50 14 20 12 0 0z' fill='${c}'/></g>`)).join(''); });
  s += `<g filter='url(#t)'><path d='${meruncing(g, (t) => 15 - t * 10)}' fill='#C79A45'/></g>`;
  const x = 330, y = 98;
  s += `<path d='M${x} ${y}v40' stroke='#C79A45' stroke-width='4'/><g filter='url(#t)'><path d='M${x} ${y + 26}l34 26h-68z' fill='#A8452C'/><rect x='${x - 26}' y='${y + 52}' width='52' height='46' fill='#F6E3A8'/></g><g filter='url(#u)'><circle cx='${x}' cy='${y + 75}' r='12' fill='#A8452C'/><rect x='${x - 32}' y='${y + 96}' width='64' height='11' fill='#E4AE3A'/></g>
${[-26, -13, 0, 13, 26].map((d, i) => `<g filter='url(#u)'><path d='M${x + d - 6} ${y + 106}h12Q${x + d * 1.5 + 8} ${y + 170} ${x + d * 1.4} ${y + 236 - Math.abs(d) * 1.6}Q${x + d * 1.2 - 10} ${y + 170} ${x + d - 6} ${y + 106}z' fill='${i % 2 ? '#DDB03F' : '#F7E6AE'}'/></g>`).join('')}`;
  return { w: 460, h: 900, lebar: 300, isi: `<defs>${timbul('t', 4, 2, 0.25, 0.3)}${timbul('u', 2.6, 1.3, 0.2, 0.22)}</defs><g transform='translate(66 0)'>${s}</g>` };
}
// Tedung (payung upacara) kuning-putih, dipasang di atas foto mempelai
function tedung() {
  const juring = [-1, -0.62, -0.22, 0.22, 0.62, 1], X = 250; let s = `<path d='M250 60L46 146Q250 176 454 146z' fill='#8A2F1C'/>`;
  for (let i = 0; i < 5; i++) { const a = juring[i] * 212, b = juring[i + 1] * 212, m = (a + b) / 2; s += `<g filter='url(#t)'><path d='M${X} 46Q${X + a * 0.62} 66 ${X + a} 148Q${X + m} ${166} ${X + b} 148Q${X + b * 0.62} 66 ${X} 46z' fill='${i % 2 ? '#FFFBEF' : '#F3BE45'}'/></g>`; }
  for (let i = 0; i < 24; i++) { const q = -1 + (i + 0.5) / 12, x = X + q * 210, y = 150 + (1 - q * q) * 8; s += `<g filter='url(#u)'><path d='M${n(x - 8)} ${n(y)}h16v26l-8 14-8-14z' fill='${i % 2 ? '#B0432B' : '#F6D987'}'/></g>`; }
  s += `<g filter='url(#u)'><path d='M38 148Q250 172 462 148' stroke='#E4AE3A' stroke-width='9' fill='none' stroke-linecap='round'/></g><g filter='url(#t)'><path d='M250 2C255 16 264 20 259 32Q272 38 264 54H236Q228 38 241 32C236 20 245 16 250 2z' fill='#E9BC55'/></g>`;
  return { w: 500, h: 206, lebar: 420, isi: `<defs>${timbul('t', 4, 2.2, 0.15, 0.3)}${timbul('u', 2.6, 1.2, 0.25, 0.25)}</defs>${s}` };
}

// ---------- BATAK: rumah bolon, pita gorga, tenunan ulos ----------
const isiSvg = (x) => { const [, w, h] = x.match(/viewBox='0 0 ([\d.]+) ([\d.]+)'/); return { w: +w, h: +h, isi: x.replace(/^<svg[^>]*>|<\/svg>$/g, '') }; };
// Sulur berombak: naik dari pilin sebelumnya, lalu menggulung (R = jari-jari, jarak = antar pilin)
const ombakSulur = (x, y, R, jarak, d) => [...bezier([[x - jarak, y + d * R], [x - jarak * 0.52, y + d * R], [x - jarak * 0.52, y - d * R], [x, y - d * R]], 30), ...bezier([[x, y - d * R], [x + R * 0.55, y - d * R], [x + R, y - d * R * 0.55], [x + R, y]], 12).slice(1), ...pilin(x, y, R - 5, 0, 1.3, d).slice(1)];
function rumahBolon() {
  const X = 450, kembar = (titik, w) => sulur(titik, w) + sulur(titik.map(([x, y]) => [900 - x, y]), w);   // dicerminkan titiknya: cahaya tetap dari atas
  const papan = 'M450 96C500 250 610 400 742 486H158C290 400 400 250 450 96z';
  const kiri = [
    kembar([...bezier([[190, 470], [280, 476], [404, 470], [404, 408]], 40), ...pilin(345, 408, 54, 0, 1.5, -1).slice(1)], 32),
    kembar([...bezier([[214, 456], [236, 420], [268, 408], [280, 432]], 24), ...pilin(258, 434, 17, 0, 1, 1).slice(1)], 14),
    kembar([...bezier([[412, 466], [452, 420], [446, 350], [441, 304]], 40), ...pilin(407, 304, 29, 0, 1.4, -1).slice(1)], 22),
    kembar([...bezier([[444, 280], [452, 250], [448, 232], [445, 216]], 20), ...pilin(427, 216, 13, 0, 1, -1).slice(1)], 12),
  ].join('');
  // Boraspati: cicak, lambang kesuburan pada rumah Batak
  const cicak = (x, y, r) => `<g filter='url(#u)'>${taruh(x, y, r, 1, `<path d='M-24-20L-19-8L-4-6M24-20L19-8L4-6M-24 26L-18 13L-3 10M24 26L18 13L3 10M0 14C2 34 12 38 5 56' fill='none' stroke='#F6EFE2' stroke-width='5' stroke-linecap='round' stroke-linejoin='round'/><path d='M0-38C9-36 10-24 5-17C11-6 9 10 0 20C-9 10-11-6-5-17C-10-24-9-36 0-38z' fill='#F6EFE2'/>`)}</g>`;
  let s = `<g filter='url(#t)'><path d='M450 8C486 190 640 390 884 500L868 526H32L16 500C260 390 414 190 450 8z' fill='url(#ijuk)'/></g>
<clipPath id='atap'><path d='M450 8C486 190 640 390 884 500L868 526H32L16 500C260 390 414 190 450 8z'/></clipPath><path clip-path='url(#atap)' d='${Array.from({ length: 13 }, (_, i) => { const q = i / 13; return [-1, 1].map((d) => `M${n(X + d * (10 + 380 * q ** 1.25))} ${n(90 + 372 * q ** 0.8)}l${n(d * 34)} ${n(26 - q * 8)}`).join(''); }).join('')}' stroke='#090605' stroke-opacity='.6' stroke-width='3'/>
<g filter='url(#t)'><path d='${papan}' fill='#1A1210'/></g>${kiri}
<g filter='url(#u)'><path d='${papan}' fill='none' stroke='#F6EFE2' stroke-width='7'/><path d='M450 60C500 232 622 400 790 492M450 60C400 232 278 400 110 492' fill='none' stroke='#A81D28' stroke-width='14'/></g>
<g filter='url(#t)'><circle cx='450' cy='376' r='34' fill='#E0A53A'/></g><g filter='url(#u)'><circle cx='450' cy='376' r='22' fill='#A81D28'/>${[0, 45, 90, 135, 180, 225, 270, 315].map((r) => `<path transform='translate(450 376) rotate(${r})' d='M0 0Q7-10 0-20Q-7-10 0 0z' fill='#F6EFE2'/>`).join('')}</g>
<g filter='url(#t)'><path d='M450 0C462 26 484 30 480 52C476 66 460 62 462 52L450 74L438 52C440 62 424 66 420 52C416 30 438 26 450 0z' fill='#E0A53A'/></g>`;
  // Balok berukir tempat ulos digantung
  s += `<g filter='url(#t)'><rect x='6' y='490' width='888' height='92' rx='5' fill='#2A1713'/></g><g filter='url(#u)'><rect x='14' y='496' width='872' height='9' fill='#F6EFE2'/><rect x='14' y='567' width='872' height='9' fill='#A81D28'/></g>`;
  s += [[318, -1], [232, 1], [146, -1], [60, 1]].map(([x, d]) => kembar(ombakSulur(x + 12, 536, 27, 86, d), 15)).join('') + cicak(410, 536, 90) + cicak(490, 536, -90);
  return { w: 900, h: 590, lebar: 860, mutu: 0.78, isi: `<defs>${timbul('t', 5, 2.6, 0.2, 0.45)}${timbul('u', 2.6, 1.3, 0.22, 0.25)}${linear('ijuk', ['#5A4436', '#251914'])}</defs>${s}` };
}
// Dinding papan kayu berukir (bisa diulang)
function papanBatak() {
  benih = 29;
  const W = 320; let s = '';
  for (let i = 0; i < 4; i++) { s += `<g filter='url(#t)'><rect x='${i * 80 + 2}' y='-20' width='76' height='300' fill='${['#4A271D', '#532D21', '#45241B', '#4E2A1F'][i]}'/></g>`; for (let k = 0; k < 5; k++) { const x = i * 80 + 12 + k * 13 + acak() * 5, d = 3 + acak() * 5; s += `<path d='M${n(x)} 0C${n(x + d)} 80 ${n(x - d)} 160 ${n(x)} 240' stroke='#1E0E0A' stroke-opacity='.3' stroke-width='1.6' fill='none'/>`; } }
  return { w: W, h: 240, lebar: 400, mutu: 0.7, isi: `<defs>${timbul('t', 3, 1.8, 0.12, 0.4)}</defs><rect width='${W}' height='240' fill='#1E0E0A'/>${s}` };
}
// Pita gorga menerus (bisa diulang mendatar)
function pitaGorga() {
  const W = 240; let s = '';
  for (let i = 3; i >= -1; i--) { const x = i * 120, d = i % 2 ? -1 : 1; s += sulur(ombakSulur(x + 12, 48, 32, 120, d), 19) + `<g filter='url(#u)'><circle cx='${x - 34}' cy='${50 - d * 22}' r='5' fill='#E0A53A'/></g>`; }
  return { w: W, h: 96, lebar: 380, mutu: 0.75, isi: `<defs>${timbul('t', 3.5, 1.8, 0.22, 0.4)}${timbul('u', 2.4, 1.2, 0.2, 0.2)}</defs><rect width='${W}' height='96' fill='#1A1210'/>${s}<g filter='url(#u)'><rect x='-20' y='-4' width='280' height='11' fill='#F6EFE2'/><rect x='-20' y='89' width='280' height='11' fill='#A81D28'/></g>` };
}
// Jalur ulos dengan tekstur tenun timbul
function ulosTimbul() {
  const u = isiSvg(ulos());
  return { w: u.w, h: u.h, lebar: Math.round(u.w * 3), mutu: 0.8, isi: `<defs>${timbul('u', 1.2, 0.5, 0.18, 0.3)}<pattern id='b' width='1.600' height='1.600' patternUnits='userSpaceOnUse'><path d='M0 .4H1.600' stroke='#000' stroke-opacity='.28' stroke-width='.6'/></pattern></defs><g filter='url(#u)'>${[-u.w, 0, u.w].map((x) => `<g transform='translate(${x} 0)'>${u.isi}</g>`).join('')}</g><rect width='${u.w}' height='${u.h}' fill='url(#b)'/>` };
}
// Kain ulos penuh: lajur ikat di atas hitam kemerahan (bisa diulang)
function tenunBatak() {
  const W = 160, H = 240; let a = '';
  for (let x = 0; x <= W; x += 40) for (const y of [0, H]) a += wajik(x, y, 15, 19, '#B3202A') + wajik(x, y, 8, 11, '#F6EFE2');
  for (let x = 20; x <= W; x += 40) a += wajik(x, 0, 5, 7, '#E0A53A') + wajik(x, H, 5, 7, '#E0A53A');
  for (let x = 0; x <= W; x += 20) a += `<path d='M${x - 10} 44l10-13 10 13zM${x - 10} 196l10 13 10-13z' fill='#F6EFE2'/>` + wajik(x + 10, 120, 7, 9, x % 40 ? '#E0A53A' : '#B3202A');
  for (const y of [28, 47, 100, 140, 193, 212]) a += `<rect x='-10' y='${y - 1.5}' width='${W + 20}' height='3' fill='${y === 100 || y === 140 ? '#B3202A' : '#E0A53A'}'/>`;
  for (let x = 5; x < W; x += 10) a += `<path d='M${x} 58v30M${x} 152v30' stroke='#F6EFE2' stroke-opacity='.5' stroke-width='2' stroke-dasharray='${x % 20 === 5 ? '4 5' : '2 7'}'/>`;
  return { w: W, h: H, lebar: 280, mutu: 0.7, isi: `<defs>${timbul('u', 1.6, 0.7, 0.18, 0.3)}<pattern id='b' width='3' height='3' patternUnits='userSpaceOnUse'><path d='M0 .7H3' stroke='#000' stroke-opacity='.3'/></pattern></defs><rect width='${W}' height='${H}' fill='#2A1014'/><g filter='url(#u)'>${a}</g><rect width='${W}' height='${H}' fill='url(#b)'/>` };
}

// ---------- MEGA MENDUNG: kain batik, bingkai awan, burung paksi ----------
function kainAwan() {
  const W = 620, H = 400; let a = '';
  for (const [x, y, k, b, w] of [[150, 90, 0.42, 0], [460, 110, 0.4, 1], [300, 200, 0.44, 1, MERAH], [20, 215, 0.4, 0], [150, 320, 0.44, 1], [470, 310, 0.42, 0]]) for (const dy of [-H, 0, H]) for (const dx of [-W, 0, W]) if (x + dx > -200 && x + dx < W + 200 && y + dy > -90 && y + dy < H + 90) a += awan(x + dx, y + dy, k, b, w);
  return { w: W, h: H, lebar: 560, mutu: 0.72, isi: `<defs>${KERTAS}</defs><rect width='${W}' height='${H}' fill='#1B4A90'/>${a}` };
}
function bingkaiAwan() {
  const cincin = [['#FFFFFF', 214, 12], ['#CFE3F6', 205, 12], ['#9CC4EA', 196, 12], ['#5F9AD6', 187, 12], ['#2F6DB8', 178, 12]].map(([c, r, w]) => `<g filter='url(#k)'><circle cx='250' cy='240' r='${r}' fill='none' stroke='${c}' stroke-width='${w}'/></g>`).join('');
  return { w: 500, h: 500, lebar: 380, isi: `<defs>${KERTAS}</defs>${cincin}${awan(118, 398, 0.36, 0)}${awan(372, 412, 0.42, 1)}${awan(246, 440, 0.34, 0, MERAH)}` };
}
// Paksi: burung hias bergaya batik Cirebon, menghadap kanan
function paksi() {
  const bulu = (t, w, c1, c2, c3) => `<g filter='url(#t)'><path d='${meruncing(t, (q) => w * (0.35 * (1 - q) + 0.65 * Math.sin(Math.PI * q ** 0.9)) + 1)}' fill='${c1}'/></g><path d='${meruncing(t, (q) => w * 0.55 * (0.35 * (1 - q) + 0.65 * Math.sin(Math.PI * q ** 0.9)))}' fill='${c2}'/><path d='${meruncing(t, (q) => w * 0.2 * Math.sin(Math.PI * Math.min(1, q * 1.12)))}' fill='${c3}'/>`;
  const ekor = [[[236, 236], [150, 200], [96, 150], [30, 178]], [[232, 246], [150, 236], [90, 206], [14, 262]], [[234, 254], [160, 270], [100, 270], [34, 340]], [[240, 262], [190, 300], [140, 320], [92, 398]]]
    .map((b, i) => { const t = bezier(b), [x, y] = t[40]; return bulu(t, 34, '#CFE3F6', ['#2F6DB8', '#B23A34'][i % 2], '#F2C566') + `<g filter='url(#t)'><circle cx='${n(x)}' cy='${n(y)}' r='15' fill='#CFE3F6'/></g><circle cx='${n(x)}' cy='${n(y)}' r='10' fill='#B23A34'/><circle cx='${n(x)}' cy='${n(y)}' r='4.500' fill='#F2C566'/>`; }).join('');
  const sayap = [[150, 116], [168, 78], [200, 44], [240, 20], [286, 10]].map(([x, y], i) => bulu(bezier([[322 - i * 5, 214 - i * 3], [270 + i * 6, 178 - i * 10], [(x + 250) / 2, y + 30], [x, y]]), 40, '#FFFFFF', ['#1B4A90', '#5F9AD6'][i % 2], '#CFE3F6')).join('');
  const badan = bezier([[432, 118], [372, 96], [372, 250], [226, 250]], 60), L = (t) => 30 + 52 * Math.sin(Math.PI * Math.min(1, t * 1.02)) ** 1.4 * (t > 0.3 ? 1 : t / 0.3 * 0.75 + 0.25);
  return { w: 500, h: 420, lebar: 360, isi: `<defs>${lembut('t', 3, 1.8, '#081A3C', 0.4)}</defs>${ekor}<g filter='url(#t)'><path d='${meruncing(badan, L)}' fill='#FFFFFF'/></g><path d='${meruncing(badan, (t) => L(t) * 0.8)}' fill='#5F9AD6'/><path d='${meruncing(badan, (t) => L(t) * 0.55)}' fill='#1B4A90'/>
${sayap}<g filter='url(#t)'><path d='M414 104C404 70 384 62 372 68C388 74 396 88 402 106zM424 100C424 66 408 44 394 44C408 58 410 78 412 102zM434 102C444 74 436 50 426 42C430 60 424 80 422 102z' fill='#F2C566'/><circle cx='426' cy='120' r='25' fill='#FFFFFF'/><path d='M444 108C468 108 480 120 482 138C466 128 456 130 444 132z' fill='#F2A33C'/></g><circle cx='426' cy='120' r='18' fill='#1B4A90'/><circle cx='431' cy='116' r='6.500' fill='#fff'/><circle cx='432' cy='116' r='3.500' fill='#102F66'/>` };
}

// ---------- LANGIT: cincin fase bulan & lautan awan ----------
function fase() {
  const c = 330, pusat = (a, r) => [c + Math.sin(a) * r, c - Math.cos(a) * r]; let s = '';
  s += `<g filter='url(#t)'><circle cx='${c}' cy='${c}' r='312' fill='none' stroke='url(#e)' stroke-width='11'/></g><g filter='url(#t)'><circle cx='${c}' cy='${c}' r='240' fill='none' stroke='url(#e)' stroke-width='9'/></g><g filter='url(#u)'><path d='${Array.from({ length: 120 }, (_, i) => { const a = i / 120 * Math.PI * 2, [x, y] = pusat(a, 304), [u, v] = pusat(a, i % 5 ? 297 : 289); return `M${n(x)} ${n(y)}L${n(u)} ${n(v)}`; }).join('')}' stroke='#E9CF93' stroke-width='2.600'/></g>`;
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, [x, y] = pusat(a, 268);
    if (i % 2 === 0) { const f = [0, 0.33, 0.7, 1, 0.7, 0.33][i / 2], kiri = i / 2 > 3 ? -1 : 1; s += `<g filter='url(#t)'><circle cx='${n(x)}' cy='${n(y)}' r='20' fill='#2B2860'/></g><path d='M${n(x)} ${n(y - 17)}A17 17 0 0 ${kiri > 0 ? 1 : 0} ${n(x)} ${n(y + 17)}A${n(Math.abs(17 * (1 - 2 * f)) || 0.1)} 17 0 0 ${(f > 0.5) === (kiri > 0) ? 1 : 0} ${n(x)} ${n(y - 17)}z' fill='#FFF3D2'/><circle cx='${n(x)}' cy='${n(y)}' r='19' fill='none' stroke='#E9CF93' stroke-width='2.500'/>`; }
    else s += `<g filter='url(#u)'><path d='M${n(x)} ${n(y - 15)}q2.500 12.500 15 15q-12.500 2.500-15 15q-2.500-12.500-15-15q12.500-2.500 15-15z' fill='#F6E2AE'/></g>`;
  }
  return { w: 660, h: 660, lebar: 560, isi: `<defs>${timbul('t', 4, 2, 0.4, 0.45)}${timbul('u', 2.4, 1, 0.4, 0.3)}${linear('e', ['#F6E2AE', '#B98B45'])}</defs>${s}` };
}
function lautanAwan(b, warna, terang) {
  benih = b;
  const W = 900, H = 230; let s = '';
  warna.forEach((c, l) => { let d = '', x = 0; const y0 = 78 + l * 44; while (x < W) { const r = 34 + acak() * 44; for (const q of [x - W, x, x + W]) if (q > -160 && q < W + 160) d += `<circle cx='${n(q)}' cy='${n(y0 + 26 - r * 0.42)}' r='${n(r)}'/>`; x += r * 0.95; }
    s += `<g filter='url(#a${l})' fill='${c}'>${d}<rect x='-20' y='${y0 + 20}' width='${W + 40}' height='260'/></g>`; });
  return { w: W, h: H, lebar: 820, mutu: 0.76, isi: `<defs>${warna.map((_, l) => `<filter id='a${l}' x='-5%' y='-20%' width='110%' height='140%' color-interpolation-filters='sRGB'><feOffset in='SourceAlpha' dy='5' result='g'/><feGaussianBlur in='g' stdDeviation='3' result='g2'/><feComposite in='SourceAlpha' in2='g2' operator='out' result='tepi'/><feFlood flood-color='${terang}'/><feComposite in2='tepi' operator='in' result='sinar'/><feDropShadow in='SourceGraphic' dy='-3' stdDeviation='6' flood-color='#0B0A26' flood-opacity='.45' result='b'/><feMerge><feMergeNode in='b'/><feMergeNode in='sinar'/></feMerge></filter>`).join('')}</defs>${s}` };
}

// ---------- ART DECO: mahkota sinar (menggantung dari atas) & panel sisik ----------
function mahkota() {
  const cx = 400; let s = '';
  const baji = (a, w, r1, r2) => { const p = (q, r) => `${n(cx + Math.cos(q) * r)} ${n(-14 + Math.sin(q) * r)}`; return `M${p(a - w, r1)}L${p(a - w * 0.72, r2)}L${p(a, r2 + 20)}L${p(a + w * 0.72, r2)}L${p(a + w, r1)}z`; };
  const N = 15;
  for (let i = 0; i < N; i++) { const a = (i + 0.5) / N * Math.PI, z = [1, 0.74, 0.88, 0.7][Math.abs(i - 7) % 4]; s += `<g filter='url(#t)'><path d='${baji(a, 0.085, 104, 104 + 176 * z * (0.8 + 0.2 * Math.sin(a)))}' fill='url(#${Math.abs(i - 7) % 2 ? 'e2' : 'e1'})'/></g>`; }
  for (const [q, c] of [[104, 'e1'], [78, 'e2'], [50, 'e1']]) s += `<g filter='url(#t)'><circle cx='${cx}' cy='-14' r='${q}' fill='url(#${c})'/></g>`;
  s += [-1, 1].map((d) => [0, 1, 2].map((i) => `<g filter='url(#t)'><rect x='${d < 0 ? 20 + i * 34 : 520 - i * 0}' y='${10 + i * 15}' width='${260 - i * 34}' height='7' fill='url(#e1)'/></g>`).join('')).join('');
  return { w: 800, h: 330, lebar: 640, isi: `<defs>${timbul('t', 5, 2.4, 0.45, 0.4)}<radialGradient id='e1' gradientUnits='userSpaceOnUse' cx='400' cy='-14' r='320'><stop stop-color='#F9DCC2'/><stop offset='1' stop-color='#C98A62'/></radialGradient><radialGradient id='e2' gradientUnits='userSpaceOnUse' cx='400' cy='-14' r='320'><stop stop-color='#A8633F'/><stop offset='1' stop-color='#8A4C3A'/></radialGradient></defs>${s}` };
}
function sisikDeco() {
  const T = 120; let a = '';
  for (const [x, y] of [[60, 0], [0, 60], [120, 60], [60, 120], [0, 180], [120, 180]].sort((p, q) => p[1] - q[1])) a += `<g filter='url(#t)'><circle cx='${x}' cy='${y}' r='58' fill='#4A1D3D' stroke='#D9A27C' stroke-width='3'/></g><g fill='none' stroke='#D9A27C'><circle cx='${x}' cy='${y}' r='44' stroke-width='1.600'/><path d='${[-60, -40, -20, 0, 20, 40, 60].map((g) => { const q = g * Math.PI / 180; return `M${n(x + Math.sin(q) * 16)} ${n(y - Math.cos(q) * 16)}L${n(x + Math.sin(q) * 44)} ${n(y - Math.cos(q) * 44)}`; }).join('')}' stroke-width='1.800'/></g><circle cx='${x}' cy='${y}' r='14' fill='#D9A27C'/>`;
  return { w: T, h: T, lebar: 200, mutu: 0.74, isi: `<defs>${timbul('t', 3, 1.4, 0.2, 0.4)}</defs><rect width='${T}' height='${T}' fill='#3A1530'/>${a}` };
}

// ---------- SAKURA: Gunung Fuji, bangau, kipas uchiwa, ombak timbul ----------
const kuntum = (x, y, k, r, tua) => `<g filter='url(#p)'>${taruh(x, y, r, k, Array.from({ length: 5 }, (_, i) => `<path transform='rotate(${i * 72})' d='M0 0C-34-18-44-62-16-86L0-72L16-86C44-62 34-18 0 0z' fill='${tua ? '#F2A3B6' : '#FBD5DD'}'/>`).join(''))}</g>${taruh(x, y, r, k, `<circle r='13' fill='#D65A7C'/><g stroke='#B4455E' stroke-width='3'>${Array.from({ length: 5 }, (_, i) => `<path transform='rotate(${i * 72 + 36})' d='M0-8V-36'/><circle transform='rotate(${i * 72 + 36})' cy='-38' r='4.500' fill='#F2C25B' stroke='none'/>`).join('')}</g>`)}`;
function fuji() {
  const L = (d, c) => `<g filter='url(#t)'><path d='${d}' fill='${c}'/></g>`;
  return { w: 1200, h: 520, lebar: 1000, mutu: 0.8, isi: `<defs>${lembut('t', 3, 4, '#5B2F48', 0.35)}<linearGradient id='g' x2='0' y2='1'><stop stop-color='#6A5A7E'/><stop offset='1' stop-color='#B78FA8'/></linearGradient></defs>
${L('M-40 420C200 380 360 230 520 60C560 28 640 28 680 60C840 230 1000 380 1240 420V560H-40z', 'url(#g)')}${L('M520 60C560 28 640 28 680 60C716 98 750 136 786 172L744 162L722 206L682 168L648 226L606 172L566 222L532 166L488 202L462 160L414 172C450 136 486 98 520 60z', '#FFFBFA')}
${L('M-40 440C120 380 300 372 460 420C640 388 760 372 900 410C1040 372 1150 380 1240 400V560H-40z', '#D79BAE')}${L('M-40 480C160 440 340 430 560 470C760 432 960 440 1240 470V560H-40z', '#EBBFC9')}` };
}
function bangau() {
  const helai = (x0, y0, x, y, w, ujung) => { const t = bezier([[x0, y0], [x0 + (x - x0) * 0.35 - 10, y0 + (y - y0) * 0.6], [x + (x0 - x) * 0.15, y + 14], [x, y]]); return `<g filter='url(#u)'><path d='${meruncing(t, (q) => w * (0.6 + 0.4 * Math.sin(Math.PI * q)) * (q > 0.86 ? (1 - q) / 0.14 : 1) + 1)}' fill='#FFFFFF'/></g><path d='${meruncing(t.slice(26), (q) => w * 0.86 * (1 - q * 0.9))}' fill='${ujung}'/>`; };
  const jauh = [[330, 24], [366, 34], [398, 54], [420, 82]].map(([x, y]) => helai(262, 176, x, y, 24, '#5A4456')).join('');
  const dekat = [[90, 20], [124, 6], [160, 2], [196, 8], [228, 24]].reverse().map(([x, y], i) => helai(236 - i * 3, 184, x, y, 30, '#3C2A38')).join('');
  const leher = bezier([[236, 190], [330, 214], [372, 158], [462, 150]]);
  return { w: 520, h: 300, lebar: 360, isi: `<defs>${lembut('u', 2.6, 1.6, '#5B2F48', 0.35)}</defs>${jauh}<path d='M150 206L20 236M150 212L26 250' stroke='#5A4456' stroke-width='5' stroke-linecap='round'/><g filter='url(#u)'><path d='M120 214C160 160 250 152 300 190C270 236 180 244 120 214z' fill='#FFFFFF'/><path d='${meruncing(leher, (q) => 34 - q * 20)}' fill='#FFFFFF'/></g><path d='${meruncing(leher.slice(22, 37), () => 9)}' fill='#3C2A38'/><g filter='url(#u)'><path d='M120 214C96 206 84 214 74 226C92 232 108 230 130 224z' fill='#3C2A38'/><ellipse cx='462' cy='149' rx='15' ry='11' fill='#FFFFFF'/><path d='M474 145L516 154L473 155z' fill='#C9A25A'/></g><path d='M452 141Q462 132 473 142Q462 145 452 141z' fill='#D64A4A'/><circle cx='466' cy='148' r='2.500' fill='#3C2A38'/>${dekat}` };
}
// Kipas uchiwa: foto mempelai tampil di dalam lingkarannya
function uchiwa() {
  benih = 33;
  return { w: 500, h: 640, lebar: 360, isi: `<defs>${timbul('t', 4, 2.4, 0.2, 0.35)}${lembut('p', 3, 3, '#8A3A50', 0.3)}</defs><g filter='url(#t)'><path d='M236 440H264L270 622Q250 634 230 622z' fill='#A5705A'/></g><path d='M250 600C262 616 246 624 256 638' stroke='#B93A48' stroke-width='6' fill='none'/><g filter='url(#t)'><circle cx='250' cy='236' r='212' fill='none' stroke='#FFFBFA' stroke-width='26'/></g><g filter='url(#t)'><circle cx='250' cy='236' r='224' fill='none' stroke='#B93A48' stroke-width='8'/></g><g filter='url(#t)'><circle cx='250' cy='236' r='197' fill='none' stroke='#D9A9A0' stroke-width='5'/></g><g filter='url(#t)'><path d='M170 452Q250 424 330 452L318 474Q250 452 182 474z' fill='#B93A48'/></g>
${[[92, 356, 0.52], [160, 420, 0.6, 1], [60, 286, 0.36, 1], [236, 452, 0.46], [118, 440, 0.34], [408, 92, 0.46, 1], [448, 158, 0.34]].map(([x, y, k, t]) => kuntum(x, y, k, acak() * 72, t)).join('')}` };
}
function seigaiha() {
  const W = 120, H = 60; let a = '';
  for (const [x, y] of [[0, 0], [120, 0], [60, 30], [0, 60], [120, 60], [60, 90], [0, 120], [120, 120]]) a += `<g filter='url(#t)'><circle cx='${x}' cy='${y}' r='58' fill='#5A3F54'/></g>${[46, 33, 20, 8].map((r, i) => `<circle cx='${x}' cy='${y}' r='${r}' fill='${i % 2 ? '#5A3F54' : '#6E4F66'}' stroke='#D99AAA' stroke-width='1.500'/>`).join('')}`;
  return { w: W, h: H, lebar: 220, mutu: 0.74, isi: `<defs>${timbul('t', 2.6, 1.2, 0.15, 0.4)}</defs><rect width='${W}' height='${H}' fill='#5A3F54'/>${a}` };
}

// ---------- KLASIK & KERATON: kain batik kawung timbul (bisa diulang) ----------
const KELOPAK = 'M0-39C19-24 22 20 0 39C-22 20-19-24 0-39z';
const kelopakKawung = (x, y, r, k, f, biji, garis = '') => `<g filter='url(#t)'><path transform='translate(${n(x)} ${n(y)}) rotate(${r}) scale(${k})' d='${KELOPAK}' fill='${f}' ${garis}/></g><ellipse transform='translate(${n(x)} ${n(y)}) rotate(${r})' rx='${n(4 * k)}' ry='${n(11 * k)}' fill='${biji}'/>`;
function kainKawung(dasar, isi, biji, titik, garis = '', lebar = 168) {
  const T = 120; let a = '';
  for (let i = -1; i <= 2; i++) for (let j = -1; j <= 2; j++) a += kelopakKawung(i * 60 + 30, j * 60 + 30, (i + j) % 2 ? 45 : -45, 1, 'url(#e)', biji, garis);
  for (const [x, y] of [[60, 0], [0, 60], [120, 60], [60, 120]]) a += `<g filter='url(#t)'><path d='M${x - 8} ${y}L${x} ${y - 8}L${x + 8} ${y}L${x} ${y + 8}z' fill='${titik}'/></g>`;
  return { w: T, h: T, lebar, mutu: 0.74, isi: `<defs>${timbul('t', 2.6, 1.5, 0.25, 0.4)}${linear('e', isi)}<pattern id='b' width='3' height='3' patternUnits='userSpaceOnUse'><path d='M0 .5H3' stroke='#000' stroke-opacity='.1'/></pattern></defs><rect width='${T}' height='${T}' fill='${dasar}'/>${a}<rect width='${T}' height='${T}' fill='url(#b)'/>` };
}
// Medali bulat untuk foto: rantai kelopak kawung di antara dua cincin emas
function medali() {
  const c = 200, cincinM = (r, w) => `<g filter='url(#t)'><circle cx='${c}' cy='${c}' r='${r}' fill='none' stroke='#CFA250' stroke-width='${w}'/></g>`;
  let a = `<g filter='url(#t)'><circle cx='${c}' cy='${c}' r='166' fill='none' stroke='#1F2A44' stroke-width='42'/></g>`;
  for (let i = 0; i < 24; i++) { const q = i * 15 * Math.PI / 180; a += kelopakKawung(c + Math.sin(q) * 166, c - Math.cos(q) * 166, i * 15 + (i % 2 ? 45 : -45), 0.52, 'url(#emas)', '#1F2A44'); }
  a += cincinM(188, 9) + cincinM(145, 8);
  for (const [x, y] of [[200, 17], [383, 200], [200, 383], [17, 200]]) a += `<g filter='url(#p)'><path d='M${x} ${y - 16}L${x + 16} ${y}L${x} ${y + 16}L${x - 16} ${y}z' fill='#DDB663'/></g>`;
  return { w: 400, h: 400, lebar: 360, isi: `<defs>${defsEmas()}${timbul('p', 3, 1.6, 0.3, 0.3)}</defs>${a}` };
}
// Sudut kertas: dua bilah emas, kawung besar, dan sulur
function sudutKawung() {
  const bilah = (d, w) => `<g filter='url(#t)'><path d='${d}' fill='none' stroke='#CFA250' stroke-width='${w}' stroke-linecap='round'/></g>`;
  const lurus = (x, y, w, h) => `<g filter='url(#t)'><rect x='${x}' y='${y}' width='${w}' height='${h}' rx='3' fill='#CFA250'/></g>`;   // garis lurus harus rect: path tanpa tebal tidak kena filter
  let a = lurus(150, 26, 222, 8) + lurus(26, 150, 8, 222) + lurus(168, 45, 134, 5) + lurus(45, 168, 5, 134) + bilah('M150 92C196 84 214 120 190 138C172 150 156 132 170 120', 6) + bilah('M92 150C84 196 120 214 138 190C150 172 132 156 120 170', 6);
  for (const [x, y, r] of [[56, 56, -45], [124, 56, 45], [56, 124, 45], [124, 124, -45]]) a += kelopakKawung(x, y, r, 1.16, 'url(#emas)', '#1F2A44');
  for (const [x, y, k] of [[220, 78, 0.5], [256, 66, 0.4]]) a += kelopakKawung(x, y, 74, k, 'url(#emas)', '#1F2A44') + kelopakKawung(y, x, 16, k, 'url(#emas)', '#1F2A44');
  a += [[90, 90, 10], [378, 30, 9], [30, 378, 9], [306, 48, 6], [48, 306, 6]].map(([x, y, r]) => `<g filter='url(#t)'><circle cx='${x}' cy='${y}' r='${r}' fill='#E6C272'/></g>`).join('');
  return { w: 400, h: 400, lebar: 340, isi: `<defs>${defsEmas()}</defs>${a}` };
}

// ---------- MODERN: relief gips kala lili (putih & hitam) ----------
function relief(dasar, warna, gelap) {
  const lili = (x, y, r, k) => `<g filter='url(#g)'><path transform='translate(${x} ${y}) rotate(${r}) scale(${k})' d='M0 0C-14-40-56-78-60-124C-62-166-22-196 34-226C36-184 70-158 60-114C50-70 14-40 0 0z' fill='${warna}'/></g><g filter='url(#h)'><path transform='translate(${x} ${y}) rotate(${r}) scale(${k})' d='M-7-84C-10-110-4-140 6-168C18-166 18-120 9-82z' fill='${warna}'/></g><g filter='url(#g)'><path transform='translate(${x} ${y}) rotate(${r}) scale(${k})' d='M-60-124C-44-88 26-78 60-114C50-70 14-40 0 0C-14-40-56-78-60-124z' fill='${warna}'/></g>`;
  const tangkai = (p, w) => `<g filter='url(#h)'><path d='${meruncing(bezier(p), () => w)}' fill='${warna}'/></g>`;
  const daun = (x, y, r, k) => { const urat = Array.from({ length: 9 }, (_, i) => { const t = -46 - i * 34, w = 62 * Math.sin(Math.PI * Math.min(1, (i + 1.6) / 10.5)); return `M0 ${t}Q${n(w * 0.5)} ${t - 10} ${n(w)} ${t - 40}M0 ${t}Q${n(-w * 0.5)} ${t - 10} ${n(-w)} ${t - 40}`; }).join('');
    return `<g filter='url(#g)'><path transform='translate(${x} ${y}) rotate(${r}) scale(${k})' d='M0 0C-70-50-104-170-66-280C-46-336-16-372 6-404C26-366 56-330 72-276C102-168 70-50 0 0z' fill='${warna}'/></g><g filter='url(#h)'><path transform='translate(${x} ${y}) rotate(${r}) scale(${k})' d='M0-8L4-380${urat}' fill='none' stroke='${warna}' stroke-width='5' stroke-linecap='round'/></g>`; };
  const isi = daun(150, 1010, -24, 1.05) + daun(560, 1020, 22, 1.12) + daun(350, 1010, 2, 1.25) +
    tangkai([[330, 1010], [320, 800], [250, 620], [232, 470]], 15) + tangkai([[372, 1010], [380, 760], [450, 520], [452, 330]], 15) + tangkai([[420, 1010], [470, 860], [560, 740], [590, 640]], 14) + tangkai([[280, 1010], [230, 880], [130, 800], [104, 700]], 14) +
    lili(232, 474, -12, 1) + lili(452, 334, 8, 1.15) + lili(590, 644, 24, 0.86) + lili(104, 704, -26, 0.82);
  const cahaya = (id, t, h) => `<filter id='${id}' x='-30%' y='-30%' width='160%' height='160%' color-interpolation-filters='sRGB'><feGaussianBlur in='SourceAlpha' stdDeviation='${h}' result='a'/><feDiffuseLighting in='a' surfaceScale='${t}' diffuseConstant='1.2' lighting-color='#fff' result='d'><feDistantLight azimuth='225' elevation='56'/></feDiffuseLighting><feComposite in='SourceGraphic' in2='d' operator='arithmetic' k1='${gelap ? 1.5 : 0.72}' k2='${gelap ? -0.45 : 0.3}' result='c'/><feComposite in='c' in2='SourceAlpha' operator='in' result='f'/><feDropShadow in='f' dx='7' dy='9' stdDeviation='9' flood-color='${gelap ? '#000' : '#5A5650'}' flood-opacity='${gelap ? 0.7 : 0.34}'/></filter>`;
  return { w: 700, h: 1000, lebar: 700, mutu: 0.72, isi: `<defs>${cahaya('g', 11, 6)}${cahaya('h', 5, 2.4)}</defs><rect width='700' height='1000' fill='${dasar}'/>${isi}` };
}

// ---------- KERATON: gapura ukir emas dengan roncean melati ----------
const defsKeraton = () => `${defsEmas()}${timbul('m', 2.6, 1.6, 0.15, 0.4)}${linear('kayu', ['#2A1A0E', '#120B06'])}`;
// Untaian kuncup melati, ujungnya bunga kantil & mawar merah
function roncean(x, y, panjang, k = 1) {
  let a = '';
  for (let d = 0; d < panjang; d += 11 * k) a += [-1, 1].map((s) => `<ellipse transform='translate(${n(x + s * 4.6 * k)} ${n(y + d)}) rotate(${s * 32})' rx='${n(4.6 * k)}' ry='${n(8 * k)}' fill='${s < 0 ? '#FFFDF4' : '#F1EBD8'}'/>`).join('');
  const b = y + panjang;
  return `<g filter='url(#m)'>${a}</g><g filter='url(#m)'><circle cx='${x}' cy='${n(b + 4)}' r='${n(9.5 * k)}' fill='#A3202B'/></g><g filter='url(#m)'><path transform='translate(${x} ${n(b + 12 * k)}) scale(${k})' d='M0 0C10 8 9 26 0 40C-9 26-10 8 0 0z' fill='#F4E3A4'/></g>`;
}
function gapuraKeraton() {
  const W = 800, tepi = 'C796 250 742 196 664 168C590 142 548 146 498 122C452 100 424 84 400 48C376 84 348 100 302 122C252 146 210 142 136 168C58 196 4 250 0 352';
  const separuh = (isi) => isi + `<g transform='matrix(-1 0 0 1 ${W} 0)'>${isi}</g>`;
  const garis = (d, w) => `<path d='${d}' stroke-width='${w}'/>`;
  const daunU = (x, y, r, k) => `<path transform='translate(${x} ${y}) rotate(${r}) scale(${k})' d='M0 0C12-16 44-20 64 0C44 12 16 12 0 0z'/>`;
  // Cahaya harus dari kiri di kedua sisi: titik dicerminkan dulu, filter dipasang di luar
  const ukir = separuh(`<g fill='none' stroke='#D9B25C' stroke-linecap='round'>${garis('M18 250C20 150 70 92 150 92C206 92 214 40 168 36C134 34 128 74 156 72', 11)}${garis('M150 92C230 96 280 84 316 44', 9)}${garis('M34 130C30 80 62 46 98 52C126 58 120 92 96 86', 9)}${garis('M230 88C226 54 250 30 276 40C294 50 282 70 268 62', 7)}</g>
<g fill='#E6C272'>${[[44, 168, -70, 0.9], [66, 126, -20, 0.8], [110, 96, 40, 0.8], [196, 92, -60, 0.7], [204, 96, 24, 0.7], [290, 72, -50, 0.7], [318, 44, 20, 0.9], [22, 214, -130, 0.6], [26, 60, -40, 0.9], [60, 30, 10, 0.9]].map((d) => daunU(...d)).join('')}<circle cx='156' cy='56' r='10'/><circle cx='100' cy='70' r='9'/><circle cx='268' cy='52' r='7'/></g>`);
  const tali = [[16, 320, 96], [44, 262, 210], [74, 226, 150], [104, 202, 96], [136, 188, 54]].flatMap(([x, y, p]) => [roncean(x, y, p), roncean(W - x, y, p)]).join('');
  return { w: W, h: 540, lebar: 800, isi: `<defs>${defsKeraton()}</defs>${tali}
<g filter='url(#t)'><path d='M0-20H800V352${tepi}z' fill='url(#kayu)'/></g><g filter='url(#t)'>${ukir}</g>
<g filter='url(#t)'><path d='M800 352${tepi}' fill='none' stroke='#CFA250' stroke-width='13' stroke-linejoin='round'/></g><g filter='url(#u)'><path d='M800 352${tepi}' transform='translate(0 -15)' fill='none' stroke='#F0D493' stroke-width='7' stroke-linecap='round' stroke-dasharray='0 15'/></g>
<g filter='url(#t)'><rect x='-20' y='-12' width='840' height='26' fill='#CFA250'/></g>
<g filter='url(#t)'><path d='M400 2C424 26 436 52 400 92C364 52 376 26 400 2z' fill='url(#emas)'/><path d='M388 40C352 20 330 34 312 62C346 66 370 64 388 52zM412 40C448 20 470 34 488 62C454 66 430 64 412 52z' fill='#E6C272'/></g><circle cx='400' cy='46' r='8' fill='#A3202B'/>` };
}
// Atap joglo di atas kartu
function atapJoglo() {
  const sirap = (x0, x1, X0, X1, y0, y1, baris) => Array.from({ length: baris }, (_, i) => { const t = (i + 1) / baris, y = y0 + (y1 - y0) * t, a = x0 + (X0 - x0) * t, b = x1 + (X1 - x1) * t, m = Math.round((b - a) / 20); return Array.from({ length: m }, (_, j) => `<path d='M${n(a + (b - a) * j / m)} ${n(y - 9)}q${n((b - a) / m / 2)} 14 ${n((b - a) / m)} 0' stroke='#E0B868' stroke-opacity='.42' stroke-width='2' fill='none'/>`).join(''); }).join('');
  return { w: 800, h: 170, lebar: 760, isi: `<defs>${defsKeraton()}${linear('a', ['#5A3A1E', '#26170B'])}</defs>
<g filter='url(#t)'><path d='M250 78H550L792 146H8z' fill='url(#a)'/></g><clipPath id='c1'><path d='M250 78H550L792 146H8z'/></clipPath><g clip-path='url(#c1)'>${sirap(250, 550, 8, 792, 78, 146, 4)}</g>
<g filter='url(#t)'><path d='M318 18H482L560 84H240z' fill='url(#a)'/></g><clipPath id='c2'><path d='M318 18H482L560 84H240z'/></clipPath><g clip-path='url(#c2)'>${sirap(318, 482, 240, 560, 18, 84, 4)}</g>
<g filter='url(#u)' fill='none' stroke='#D9B25C' stroke-width='6' stroke-linecap='round'><path d='M318 18L240 84L8 146M482 18L560 84L792 146M240 84H560'/></g>
<g filter='url(#t)'><rect x='306' y='10' width='188' height='12' rx='5' fill='#D9B25C'/><path d='M400-4C410 4 410 12 400 20C390 12 390 4 400-4z' fill='#F0D493'/><rect x='2' y='144' width='796' height='17' rx='4' fill='#CFA250'/></g><path d='M14 152.500H786' stroke='#5A3A1E' stroke-width='5' stroke-dasharray='3 9'/>
<g filter='url(#t)' fill='#E6C272'><path d='M8 148C-4 132 2 116 16 112C10 124 16 134 26 140zM792 148C804 132 798 116 784 112C790 124 784 134 774 140z'/></g>` };
}
// Gunungan emas berukir: pohon hayat di atas gapura kecil
function gununganEmas() {
  const cabang = [-1, 1].map((d) => [[330, 74, 20], [282, 92, 34], [236, 84, 36], [192, 60, 34], [150, 34, 28]].map(([y, p, t]) => `<path d='M150 ${y}C${150 + d * p * 0.4} ${y - 4} ${150 + d * p} ${y - t * 0.3} ${150 + d * p} ${y - t}C${150 + d * p} ${y - t - 18} ${150 + d * (p - 20)} ${y - t - 14} ${150 + d * (p - 16)} ${y - t + 2}' stroke='#E6C272' stroke-width='6' fill='none' stroke-linecap='round'/><circle cx='${150 + d * p * 0.55}' cy='${y - 16}' r='6' fill='#F0D493'/>`).join('')).join('');
  return { w: 300, h: 420, lebar: 260, isi: `<defs>${defsKeraton()}</defs><g filter='url(#t)'><path d='${KAYON}' fill='url(#kayu)' stroke='#CFA250' stroke-width='16' stroke-linejoin='round'/></g><g filter='url(#t)'><path d='M145 372L147 96H153L155 372z' fill='#D9B25C'/>${cabang}</g>
<g filter='url(#t)'><path d='M96 392V352L74 346L112 318H188L226 346L204 352V392z' fill='#CFA250'/></g><path d='M132 392V362Q150 342 168 362V392z' fill='#1A1008'/><g filter='url(#t)'><path d='M150 0C162 18 162 34 150 52C138 34 138 18 150 0zM60 388H240V408H60z' fill='url(#emas)'/></g>` };
}

const GAMBAR = { 'bali-gerbang': gerbang, 'bali-kamboja': kamboja, 'megamendung-awan': mendung, 'megamendung-kecil': mendungKecil, 'batak-gorga': gorga, 'langit-bulan': bulan, 'deco-kipas': kipas, 'sakura-dahan': dahan,
  'rustic-kayu': kayu, 'rustic-kertas': kertas, 'rustic-jepit': jepit, 'taman-gapura': gapura, 'taman-tiang': tiang, 'taman-krans': krans, 'taman-padang': padang,
  'islami-zellige': zellige, 'islami-mihrab': mihrab, 'islami-tiang': mihrabTiang, 'islami-relung': relung, 'islami-cincin': cincin, 'islami-mawar': mawarPutih,
  'jawa-batik': parang, 'jawa-tirai': tirai, 'jawa-gedebog': gedebog, 'jawa-blencong': blencong, 'jawa-kayon': kayon,
  'minang-songket-timbul': songket, 'minang-pelaminan': pelaminan, 'minang-marawa-tiang': marawa, 'minang-atap': gonjong,
  'pantai-laut-1': () => ombakKertas(['#A9D8D2', '#8ECAC6', '#74BBBA'], 0.3), 'pantai-laut-2': () => ombakKertas(['#5FAFB2', '#4A9DA4', '#3B8C95'], 2.1), 'pantai-laut-3': () => ombakKertas(['#2F7F8A', '#246F7B', '#1C6570'], 4),
  'pantai-pasir': pasir, 'pantai-pinisi': pinisi, 'pantai-awan': awanKertas, 'pantai-tambang': tambang, 'pantai-karang': karang,
  'bali-meru': meru, 'bali-prada': prada, 'bali-tembok': tembok, 'bali-penjor-timbul': penjorTimbul, 'bali-tedung': tedung,
  'batak-rumah': rumahBolon, 'batak-papan': papanBatak, 'batak-pita': pitaGorga, 'batak-ulos-timbul': ulosTimbul, 'batak-tenun': tenunBatak,
  'megamendung-kain': kainAwan, 'megamendung-bingkai': bingkaiAwan, 'megamendung-paksi': paksi,
  'langit-fase': fase, 'langit-awan-1': () => lautanAwan(7, ['#6B5596', '#574684'], '#E6C6E0'), 'langit-awan-2': () => lautanAwan(23, ['#3F3673', '#2C2759'], '#B9A2DC'),
  'deco-mahkota': mahkota, 'deco-sisik': sisikDeco,
  'sakura-fuji': fuji, 'sakura-bangau': bangau, 'sakura-uchiwa': uchiwa, 'sakura-seigaiha': seigaiha,
  'klasik-kain-timbul': () => kainKawung('#1F2A44', ['#DDB96F', '#B58A45'], '#1F2A44', '#E6C98C'),
  'klasik-kain-nila': () => kainKawung('#1B2540', ['#2C3A5C', '#243150'], '#B08D57', '#B08D57', "stroke='#8F7549' stroke-width='1.4'"),
  'klasik-medali': medali, 'klasik-sudut-timbul': sudutKawung,
  'modern-relief': () => relief('#F4F3F1', '#F1F0ED', false), 'modern-relief-hitam': () => relief('#121212', '#2A2A2A', true),
  'keraton-gapura': gapuraKeraton, 'keraton-atap': atapJoglo, 'keraton-gunungan-emas': gununganEmas,
  'keraton-kain': () => kainKawung('#0F0B07', ['#2B2012', '#1C140B'], '#C99A4B', '#C99A4B', "stroke='#9A7638' stroke-width='1.4'") };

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
