// =====================================================================
// alat/gambar-pasangan.js — MEMBUAT ILUSTRASI PASANGAN UNTUK DEMO
//
// Hasil: web/assets/demo/<gaya>-<nama>.svg, dipakai undangan demo & katalog.
// Semua digambar oleh kode ini (tidak memakai gambar orang lain).
// Gaya: umum (jas & gaun), jawa (beskap & kebaya), islami (peci & hijab), minang (saluak & suntiang),
//       bali (udeng & mahkota bunga), batak (ulos & sortali).
// Cara pakai: node alat/gambar-pasangan.js
// =====================================================================

const fs = require('fs');
const path = require('path');
const OUT = path.join(__dirname, '..', 'web', 'assets', 'demo');

const KULIT = '#D9A47C', KULIT2 = '#E3B48D', RAMBUT = '#2B1D18', EMAS = '#D3A650';

const GAYA = {
  umum:   { jas: '#2C3850', jas2: '#222C40', kemeja: '#F7F2EA', gaun: '#F8F1E8', gaun2: '#E6D8C8', bunga: ['#D98C7A', '#F0C5B0', '#F7E3D3'] },
  jawa:   { jas: '#33231A', jas2: '#251811', kemeja: '#33231A', gaun: '#5B2230', gaun2: '#431722', bunga: ['#F6EFE0', '#E9D7A8', '#FFFFFF'] },
  minang: { jas: '#8E1B26', jas2: '#5E0E18', kemeja: '#8E1B26', gaun: '#8E1B26', gaun2: '#6B121C', bunga: ['#F6D98A', '#FFF3D6', '#D94B4B'] },
  bali:   { jas: '#F6EBD2', jas2: '#DCC79C', kemeja: '#F6EBD2', gaun: '#8C2F39', gaun2: '#6B1F2A', bunga: ['#FFFFFF', '#FBE7A8', '#F2B8A8'] },
  batak:  { jas: '#1D191A', jas2: '#0F0C0D', kemeja: '#F7F2EA', gaun: '#A51E2A', gaun2: '#7C141E', bunga: ['#FFFFFF', '#E9B84D', '#C93A3F'] },
  islami: { jas: '#EFE7D6', jas2: '#D8CCB4', kemeja: '#FFFFFF', gaun: '#DCE5DA', gaun2: '#BDCDBF', bunga: ['#FFFFFF', '#EAD9B0', '#B9CDB9'] },
};

// ---------- Bagian tubuh (titik 0,0 = tengah wajah) ----------

const wajah = (kulit) => `
<path d='M-17 34h34v44q-17 16-34 0z' fill='${kulit}'/><path d='M-17 50q17 16 34 0v10q-17 14-34 0z' fill='#000' opacity='.1'/>
<ellipse rx='43' ry='53' fill='${kulit}'/>
<g fill='none' stroke='${RAMBUT}' stroke-width='2.6' stroke-linecap='round'><path d='M-26 5q8 7 16 0M10 5q8 7 16 0'/><path d='M-27-10q8-5 17-2M10-12q9-3 17 2' opacity='.6'/><path d='M-9 25q9 8 18 0' stroke='#A5523F'/></g>
<circle cx='-26' cy='17' r='8' fill='#D9705A' opacity='.22'/><circle cx='26' cy='17' r='8' fill='#D9705A' opacity='.22'/>`;

function kembang(x, y, r, warna) {
  let s = '';
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    s += `<circle cx='${(x + Math.cos(a) * r * 0.55).toFixed(1)}' cy='${(y + Math.sin(a) * r * 0.55).toFixed(1)}' r='${(r * 0.52).toFixed(1)}'/>`;
  }
  return `<g fill='${warna}'>${s}</g><circle cx='${x}' cy='${y}' r='${(r * 0.34).toFixed(1)}' fill='#B9803F' opacity='.55'/>`;
}

const n = (v) => +v.toFixed(1);
const daun = (x, y, sudut, p, warna) =>
  `<path transform='translate(${x} ${y}) rotate(${sudut})' d='M0 0Q${p * 0.5}-${p * 0.32} ${p} 0Q${p * 0.5} ${p * 0.32} 0 0z' fill='${warna}'/>`;

function buket(x, y, k, warna) {
  const hijau = ['#6F8B70', '#8FA68A', '#59735C'];
  let s = '';
  for (let i = 0; i < 13; i++) s += daun(0, 0, 150 + i * 20, 62 + (i % 3) * 9, hijau[i % 3]);
  const titik = [[-30, -4, 20], [28, -6, 20], [0, -30, 21], [-22, -34, 15], [25, -34, 15], [-8, 8, 19], [18, 14, 16], [0, -8, 23]];
  titik.forEach(([a, b, r], i) => { s += kembang(a, b, r, warna[i % 3]); });
  return `<g transform='translate(${x} ${y}) scale(${k})'><path d='M-12 10L-7 92H7L12 10z' fill='#7D937A'/><path d='M-11 46H11L9 62H-9z' fill='#F3E7D3'/>${s}</g>`;
}

function pria(gaya) {
  const g = GAYA[gaya];
  let s = `<path d='M-28 66C-66 80-106 90-114 140L-128 720H128L114 140C106 90 66 80 28 66Q0 92-28 66z' fill='${g.jas}'/>
<path d='M-76 190L-84 470M76 190L84 470' stroke='${g.jas2}' stroke-width='4' fill='none'/>`;
  if (gaya === 'umum') {
    s += `<path d='M-25 68L0 250L25 68Q0 92-25 68z' fill='${g.kemeja}'/><path d='M-28 66L-56 116-36 128 0 258 0 230zM28 66L56 116 36 128 0 258 0 230z' fill='${g.jas2}'/>
<path d='M0 98L-22 86V112zM0 98L22 86V112z' fill='#7A2F36'/><circle cy='99' r='5' fill='#5F222A'/>${kembang(62, 164, 12, g.bunga[0])}`;
  } else if (gaya === 'jawa') {
    s += `<path d='M-28 66Q0 92 28 66L24 92Q0 108-24 92z' fill='${g.jas2}' stroke='${EMAS}' stroke-width='3'/>
<path d='M0 100V330' stroke='${EMAS}' stroke-width='3'/>${[128, 168, 208, 248].map((y) => `<circle cx='9' cy='${y}' r='5' fill='${EMAS}'/>`).join('')}
<path d='M-120 330H120L122 372H-122z' fill='${EMAS}'/><path d='M-124 372H124L128 720H-128z' fill='#7A5230'/>
<g stroke='#E8C98A' stroke-width='5' opacity='.6' fill='none'>${[-190, -140, -90, -40, 10, 60].map((x) => `<path d='M${x} 720Q${x + 80} 560 ${x + 120} 376'/>`).join('')}</g>
<path d='M30 110Q74 180 40 262' fill='none' stroke='#FFF8E8' stroke-width='9' stroke-dasharray='1 10' stroke-linecap='round'/>`;
  } else if (gaya === 'minang') {
    // Roki merah bersulam emas, sesamping songket
    s += `<path d='M-28 66Q0 92 28 66L52 150Q0 190-52 150z' fill='${g.jas2}' stroke='${EMAS}' stroke-width='4'/>
<path d='M-34 132Q0 164 34 132' stroke='#F6D98A' stroke-width='7' fill='none'/><path d='M0 150l12 14-12 14-12-14z' fill='#F6D98A'/>
<g fill='${EMAS}'>${[[-60, 210], [60, 210], [-30, 236], [30, 236], [-64, 276], [64, 276], [0, 206], [0, 276]].map(([x, y]) => `<path d='M${x} ${y - 9}l9 9-9 9-9-9z'/>`).join('')}</g>
<path d='M-120 318H120L124 376H-124z' fill='${EMAS}'/><path d='M-124 376H124L128 720H-128z' fill='#3A0C12'/>
<g fill='none' stroke='${EMAS}' stroke-width='4'>${[420, 490, 560, 630, 700].map((y) => [-90, -30, 30, 90].map((x) => `<path d='M${x} ${y - 26}l24 26-24 26-24-26z'/>`).join('')).join('')}</g>`;
  } else if (gaya === 'bali') {
    // Beskap gading, saput prada emas, kamen
    s += `<path d='M-28 66Q0 92 28 66L22 90Q0 104-22 90z' fill='${g.jas2}'/><path d='M0 98V300' stroke='${EMAS}' stroke-width='3'/>${[128, 168, 208, 248].map((y) => `<circle cx='9' cy='${y}' r='5' fill='${EMAS}'/>`).join('')}
<path d='M-120 296H120L128 720H-128z' fill='#D9A032'/><path d='M-120 296H120L122 330H-122z' fill='#8C2F39'/><g fill='#F8E2A0'>${[370, 440, 510, 580, 650].map((y, k) => [-90, -45, 0, 45, 90].map((x) => `<path transform='translate(${x + (k % 2) * 20} ${y})' d='M0-16Q10-6 16 0 10 6 0 16-10 6-16 0-10-6 0-16z'/>`).join('')).join('')}</g>`;
  } else if (gaya === 'batak') {
    // Jas hitam dengan ulos tersampir di bahu
    s += `<path d='M-25 68L0 230L25 68Q0 92-25 68z' fill='${g.kemeja}'/><path d='M-28 66L-54 116-34 128 0 240 34 128 54 116 28 66 4 214H-4z' fill='${g.jas2}'/><path d='M-7 92H7L10 190 0 208-10 190z' fill='#A51E2A'/>
<path d='M-100 96L-46 74 -30 720H-108z' fill='#8E1620'/><path d='M-104 96L-90 90-88 720H-108zM-56 78L-46 74-30 720H-44z' fill='#14100F'/><g fill='#F6EFE2'>${Array.from({ length: 13 }, (_, k) => `<path d='M${-72 + k * 0.6} ${120 + k * 48}l13 18-13 18-13-18z'/>`).join('')}</g><g fill='#E0A53A'>${Array.from({ length: 13 }, (_, k) => `<path d='M${-72 + k * 0.6} ${130 + k * 48}l6 8-6 8-6-8z'/>`).join('')}</g>`;
  } else {
    s += `<path d='M-28 66Q0 92 28 66L22 88Q0 102-22 88z' fill='${g.kemeja}'/><path d='M0 96V300' stroke='${EMAS}' stroke-width='3'/>
<path d='M-13 96H13V250H-13z' fill='none' stroke='${EMAS}' stroke-width='2.5'/>${[122, 158, 194, 230].map((y) => `<circle cy='${y}' r='4' fill='${EMAS}'/>`).join('')}`;
  }
  s += `<circle cx='-43' cy='4' r='9' fill='${KULIT}'/><circle cx='43' cy='4' r='9' fill='${KULIT}'/>${wajah(KULIT)}`;
  if (gaya === 'umum') {
    s += `<path d='M-47-2C-56-60-22-74 8-70 42-68 54-36 46-2 42-20 34-30 18-36-4-28-26-32-34-24-42-18-44-10-47-2z' fill='${RAMBUT}'/>`;
  } else if (gaya === 'jawa') {
    s += `<path d='M-48-12C-58-68-24-82 0-82 28-82 58-66 48-12 28-32-28-32-48-12z' fill='#5A3A20'/>
<g fill='none' stroke='#E0BE7C' stroke-width='3'><path d='M-47-20C-28-42 28-42 47-20'/><path d='M-40-52Q-14-34 0-32 14-34 40-52M-22-72Q-6-50 0-32 6-50 22-72'/></g>`;
  } else if (gaya === 'minang') {
    // Saluak: penutup kepala songket yang berlipat runcing
    s += `<path d='M-48-10L-54-50-36-66-26-94-8-80 8-108 20-82 40-88 42-64 56-46 48-10Q0-38-48-10z' fill='${EMAS}' stroke='#8C5F1C' stroke-width='2.5' stroke-linejoin='round'/>
<path d='M-50-26Q0-54 50-26M-36-66L-10-44M-8-80L6-46M20-82L18-46M42-64L30-42' stroke='#8E1B26' stroke-width='3.5' fill='none'/>`;
  } else if (gaya === 'bali') {
    // Udeng prada: simpul runcing di depan
    s += `<path d='M-48-10C-56-56-34-76-6-74L4-112 20-76C44-74 58-50 48-10 28-32-28-32-48-10z' fill='#D9A032' stroke='#9A6A1A' stroke-width='2.5' stroke-linejoin='round'/><path d='M-49-22C-26-44 26-44 49-22M-40-54Q0-36 6-72M44-56Q18-40 10-72' stroke='#FBE7A8' stroke-width='3' fill='none'/>${kembang(30, -48, 10, '#FFFFFF')}`;
  } else if (gaya === 'batak') {
    s += `<path d='M-47-2C-56-60-22-74 8-70 42-68 54-36 46-2 42-20 34-30 18-36-4-28-26-32-34-24-42-18-44-10-47-2z' fill='${RAMBUT}'/><path d='M-51-24Q0-62 51-24L49-44Q0-82-49-44z' fill='#A51E2A' stroke='#E0A53A' stroke-width='3'/><g fill='#F6EFE2'>${[-32, -16, 0, 16, 32].map((x) => `<path d='M${x} ${n(-61 + x * x * 0.016)}l6 8-6 8-6-8z'/>`).join('')}</g>`;
  } else {
    s += `<path d='M-46-14L-42-70Q0-86 42-70L46-14Q0-34-46-14z' fill='#1D1B1E'/><path d='M-45-26Q0-46 45-26' stroke='#4A464C' stroke-width='3' fill='none'/>`;
  }
  return s;
}

function wanita(gaya) {
  const g = GAYA[gaya];
  let belakang = '', atas = '';
  if (gaya === 'umum') belakang = `<path d='M-40-40C-96 40-128 260-146 640H146C128 260 96 40 40-40Q0-80-40-40z' fill='#FFF' opacity='.5'/>`;
  if (gaya === 'umum') belakang += `<circle cy='-58' r='30' fill='${RAMBUT}'/>`;
  if (gaya === 'jawa') belakang = `<ellipse cy='-44' rx='58' ry='38' fill='${RAMBUT}'/>${[-34, -17, 0, 17, 34].map((x) =>
    `<path d='M${x * 0.7}-62L${x * 1.5}-${112 - Math.abs(x) * 0.5}' stroke='${EMAS}' stroke-width='3'/>${kembang(x * 1.5, -(114 - Math.abs(x) * 0.5), 9, '#F0CF7F')}`).join('')}`;

  if (gaya === 'minang') {
    // Suntiang: mahkota kipas kembang goyang berlapis
    const lapis = [[112, 17, 9], [92, 15, 10], [72, 12, 10]];
    belakang = `<path d='M-92-14A92 96 0 0 1 92-14L50 6H-50z' fill='#B57C22'/>` + lapis.map(([r, n, b], k) =>
      Array.from({ length: n }, (_, i) => { const a = Math.PI * (1.04 - 1.08 * (i / (n - 1))); const x = Math.cos(a) * r, y = -Math.sin(a) * r - 14;
        return `<path d='M0-14L${x.toFixed(0)} ${y.toFixed(0)}' stroke='${EMAS}' stroke-width='1.6'/>` + kembang(+x.toFixed(1), +y.toFixed(1), b, ['#F6D98A', '#E8B544', '#FBE9B8'][k]); }).join('')).join('');
  }

  if (gaya === 'bali') {
    // Gelungan agung: kipas bunga emas bersusun
    belakang = `<path d='M-78-20A78 92 0 0 1 78-20L48 8H-48z' fill='#B57C22'/>` + [[100, 13, 12], [78, 11, 12], [56, 9, 11]].map(([r, jml, b], k) => Array.from({ length: jml }, (_, i) => { const a = Math.PI * (1 - i / (jml - 1)); return kembang(+(Math.cos(a) * r * 0.86).toFixed(1), +(-Math.sin(a) * r * 1.16 - 18).toFixed(1), b, ['#F2C14E', '#FFFFFF', '#F6D98A'][k]); }).join('')).join('');
  }
  if (gaya === 'batak') belakang = `<circle cx='0' cy='-56' r='34' fill='${RAMBUT}'/>`;

  let s = belakang + `<path d='M-24 66C-50 80-78 90-84 130-88 190-60 230-54 286-88 390-130 520-150 720H150C130 520 88 390 54 286 60 230 88 190 84 130 78 90 50 80 24 66Q0 96-24 66z' fill='${g.gaun}'/>
<path d='M-54 286Q0 304 54 286' stroke='${g.gaun2}' stroke-width='6' fill='none'/>
<path d='M-30 310Q-50 480-60 720M30 310Q50 480 60 720M0 312V720' stroke='${g.gaun2}' stroke-width='3' fill='none' opacity='.7'/>`;
  if (gaya === 'jawa') {
    s += `<path d='M-56 330H56Q96 460 120 720H-120Q-96 460-56 330z' fill='#7A5230'/><g stroke='#E8C98A' stroke-width='5' opacity='.6' fill='none'>${[-120, -70, -20, 30].map((x) => `<path d='M${x} 720Q${x + 60} 560 ${x + 70} 370'/>`).join('')}</g>
<path d='M-24 70L0 190 24 70M0 190V340' stroke='${EMAS}' stroke-width='5' fill='none'/><circle cy='150' r='9' fill='${EMAS}'/>`;
  } else if (gaya === 'minang') {
    s += `<path d='M-24 66Q0 96 24 66L58 150Q0 200-58 150z' fill='${EMAS}'/><path d='M-40 112Q0 146 40 112M-50 136Q0 176 50 136' stroke='#8E1B26' stroke-width='4' fill='none'/>
<path d='M-56 330H56Q96 460 120 720H-120Q-96 460-56 330z' fill='${EMAS}'/><g fill='none' stroke='#8E1B26' stroke-width='4'>${[400, 470, 540, 610, 680].map((y) => [-54, 0, 54].map((x) => `<path d='M${x} ${y - 28}l24 28-24 28-24-28z'/>`).join('')).join('')}</g>
<g fill='${EMAS}'>${[[-34, 220], [34, 220], [0, 236], [-44, 262], [44, 262]].map(([x, y]) => `<circle cx='${x}' cy='${y}' r='5'/>`).join('')}</g>`;
  } else if (gaya === 'bali') {
    s += `<path d='M-24 66Q0 96 24 66L56 132Q0 176-56 132z' fill='${EMAS}'/><path d='M-38 106Q0 138 38 106' stroke='#8C2F39' stroke-width='4' fill='none'/><path d='M-60 196H60L56 286Q0 304-56 286z' fill='#D9A032'/>
<path d='M-56 330H56Q96 460 120 720H-120Q-96 460-56 330z' fill='#D9A032'/><g fill='#F8E2A0'>${[380, 450, 520, 590, 660].map((y, k) => [-50, 0, 50].map((x) => `<path transform='translate(${x + (k % 2) * 16} ${y})' d='M0-15Q9-6 15 0 9 6 0 15-9 6-15 0-9-6 0-15z'/>`).join('')).join('')}</g>`;
  } else if (gaya === 'batak') {
    s += `<path d='M-24 68L0 180 24 68M0 180V300' stroke='${EMAS}' stroke-width='4' fill='none'/><path d='M44 78L88 96 104 700H40z' fill='#14100F'/><path d='M50 80L82 94 96 700H48z' fill='#8E1620'/><g fill='#F6EFE2'>${Array.from({ length: 12 }, (_, k) => `<path d='M${68 + k * 0.5} ${116 + k * 48}l11 17-11 17-11-17z'/>`).join('')}</g>
<path d='M-56 330H40V720H-120Q-96 460-56 330z' fill='#14100F'/><g fill='none' stroke='#E0A53A' stroke-width='3'>${[400, 470, 540, 610, 680].map((y) => [-60, -14].map((x) => `<path d='M${x} ${y - 24}l20 24-20 24-20-24z'/>`).join('')).join('')}</g>`;
  } else if (gaya === 'umum') {
    s += `<path d='M-24 66Q0 128 24 66Q0 96-24 66z' fill='${KULIT2}'/><path d='M-30 76Q0 136 30 76' stroke='${g.gaun2}' stroke-width='4' fill='none' stroke-dasharray='1 8' stroke-linecap='round'/>`;
  }
  // Lengan & tangan
  s += `<path d='M-70 128C-94 210-84 272-22 296M70 128C94 210 84 272 22 296' stroke='${g.gaun2}' stroke-width='36' fill='none' stroke-linecap='round'/>
<circle cx='-14' cy='298' r='16' fill='${KULIT2}'/><circle cx='14' cy='298' r='16' fill='${KULIT2}'/>${wajah(KULIT2)}`;

  if (gaya === 'umum') {
    atas = `<path d='M-47 12C-58-52-24-68 0-66 26-68 58-50 47 12 44-14 26-30 6-44-10-30-42-16-47 12z' fill='${RAMBUT}'/>
${kembang(-34, -46, 12, g.bunga[1])}${kembang(-14, -60, 13, g.bunga[2])}${kembang(9, -61, 12, g.bunga[0])}${kembang(31, -48, 11, g.bunga[2])}<circle cx='-44' cy='22' r='4' fill='#FFF'/><circle cx='44' cy='22' r='4' fill='#FFF'/>`;
  } else if (gaya === 'jawa') {
    // Paes (hiasan dahi) & untaian melati
    atas = `<path d='M-46 4C-56-50-26-62 0-62 26-62 56-50 46 4L41-12 31-20 26-8 16-26 0-12-16-26-26-8-31-20-41-12z' fill='${RAMBUT}'/>
<path d='M-46-34Q0-72 46-34' stroke='${EMAS}' stroke-width='7' fill='none'/><circle cy='-55' r='6' fill='#F7E2A6'/>
<path d='M48-30Q74 60 60 180' fill='none' stroke='#FFF8E8' stroke-width='11' stroke-dasharray='1 11' stroke-linecap='round'/><circle cx='-45' cy='24' r='5' fill='${EMAS}'/><circle cx='45' cy='24' r='5' fill='${EMAS}'/>`;
  } else if (gaya === 'minang') {
    atas = `<path d='M-46 6C-54-44-26-60 0-60 26-60 54-44 46 6 40-20 20-36 0-36-20-36-40-20-46 6z' fill='${RAMBUT}'/>
<path d='M-50-16Q0-74 50-16' stroke='#F6D98A' stroke-width='10' fill='none'/>${[-40, -24, -8, 8, 24, 40].map((x) => `<circle cx='${x}' cy='${(-46 + x * x * 0.014).toFixed(1)}' r='4.5' fill='#8E1B26'/>`).join('')}
<path d='M-50-12v58M50-12v58' stroke='${EMAS}' stroke-width='6' stroke-dasharray='1 9' stroke-linecap='round'/>`;
  } else if (gaya === 'bali') {
    atas = `<path d='M-46 6C-54-44-26-60 0-60 26-60 54-44 46 6 42-18 24-40 0-28-24-40-42-18-46 6z' fill='${RAMBUT}'/><path d='M-50-18Q0-76 50-18' stroke='#F2C14E' stroke-width='12' fill='none'/>${[-36, -18, 0, 18, 36].map((x) => `<circle cx='${x}' cy='${n(-48 + x * x * 0.016)}' r='4.5' fill='#8C2F39'/>`).join('')}<circle cx='-46' cy='26' r='7' fill='${EMAS}'/><circle cx='46' cy='26' r='7' fill='${EMAS}'/><circle cy='-18' r='3' fill='#FFF'/>`;
  } else if (gaya === 'batak') {
    // Sortali: ikat kepala merah-emas
    atas = `<path d='M-47 12C-58-52-24-68 0-66 26-68 58-50 47 12 44-14 26-30 6-44-10-30-42-16-47 12z' fill='${RAMBUT}'/><path d='M-52-20Q0-70 52-20L50-36Q0-86-50-36z' fill='#A51E2A' stroke='#E0A53A' stroke-width='3'/><g fill='#F2C14E'>${[-34, -17, 0, 17, 34].map((x) => `<circle cx='${x}' cy='${n(-60 + x * x * 0.017)}' r='5'/>`).join('')}</g><circle cx='-45' cy='24' r='5' fill='${EMAS}'/><circle cx='45' cy='24' r='5' fill='${EMAS}'/>`;
  } else {
    atas = `<path fill-rule='evenodd' d='M0-70C-50-70-62-26-56 20-54 70-92 110-88 170-40 210 40 210 88 170 92 110 54 70 56 20 62-26 50-70 0-70zM0-42C28-42 37-20 36 6 35 34 18 50 0 50-18 50-35 34-36 6-37-20-28-42 0-42z' fill='#F4EDDF'/>
<path d='M-42 52Q0 96 44 46M-60 104Q0 156 62 96' stroke='#D9CCB3' stroke-width='4' fill='none'/>
${kembang(-32, -54, 11, g.bunga[1])}${kembang(-12, -66, 12, g.bunga[0])}${kembang(11, -67, 12, g.bunga[2])}${kembang(32, -55, 11, g.bunga[1])}`;
  }
  return s + atas;
}

// ---------- Latar ----------

const grad = (id, w) => `<linearGradient id='${id}' x2='0' y2='1'>${w.map((c, i) => `<stop offset='${(i / (w.length - 1)).toFixed(2)}' stop-color='${c}'/>`).join('')}</linearGradient>`;

const LATAR = {
  senja: `<defs>${grad('l', ['#7D8AA3', '#D9A79A', '#F3CFA8', '#F6DFC0'])}</defs><path fill='url(#l)' d='M0 0h600v900H0z'/>
<circle cx='300' cy='330' r='150' fill='#FBE9C8' opacity='.75'/><path d='M0 520Q150 410 310 490T600 440V900H0z' fill='#A98C93'/><path d='M0 610Q190 520 360 590T600 560V900H0z' fill='#7C7384'/><path d='M0 720Q220 640 600 710V900H0z' fill='#565A6E'/>`,
  taman: `<defs>${grad('l', ['#DCE4DC', '#EFEBDD'])}</defs><path fill='url(#l)' d='M0 0h600v900H0z'/>
<path d='M90 900V330a210 210 0 0 1 420 0V900h-34V330a176 176 0 0 0-352 0V900z' fill='#FFF' opacity='.85'/>
${Array.from({ length: 25 }, (_, i) => { const a = Math.PI + (i / 24) * Math.PI; const x = 300 + Math.cos(a) * 193, y = 330 + Math.sin(a) * 193; const d = (a * 180) / Math.PI; return daun(x.toFixed(0), y.toFixed(0), (d + 55).toFixed(0), 54, '#7D9A7F') + daun(x.toFixed(0), y.toFixed(0), (d + 135).toFixed(0), 46, '#A3B89C') + (i % 3 === 0 ? kembang(+x.toFixed(0), +y.toFixed(0), 20, ['#E6A998', '#F6E3D4', '#F1CDBB'][i % 9 / 3]) : ''); }).join('')}
<path d='M0 760Q300 690 600 760V900H0z' fill='#9DB39A'/>`,
  malam: `<defs>${grad('l', ['#1B2136', '#3A3350', '#7C5560'])}</defs><path fill='url(#l)' d='M0 0h600v900H0z'/>
${[[60, 90], [150, 150], [250, 180], [350, 180], [450, 150], [540, 90]].map(([x, y]) => `<circle cx='${x}' cy='${y + 14}' r='38' fill='#F9D58A' opacity='.18'/><circle cx='${x}' cy='${y + 14}' r='11' fill='#FBE3AC'/>`).join('')}
<path d='M0 60Q300 290 600 60' stroke='#0F1322' stroke-width='3' fill='none'/><path d='M0 700Q300 620 600 700V900H0z' fill='#2A2438'/>`,
};
const POLOS = { umum: ['#C9D2D6', '#EFE3D6'], jawa: ['#8A6238', '#D9B77E'], islami: ['#5F8574', '#C6D6C4'], minang: ['#4A0F17', '#A83A3A'], bali: ['#B5563A', '#F3D9A0'], batak: ['#2A1C1B', '#A9453F'] };

// ---------- Susunan gambar ----------

const svg = (vb, isi) => `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${vb.join(' ')}' width='${vb[2]}' height='${vb[3]}'>${isi}</svg>`.replace(/\n/g, '');

function pasangan(gaya, latar, vb, balik) {
  const orang = `<g transform='translate(226 338) rotate(3) scale(1.12)'>${pria(gaya)}</g><g transform='translate(362 384) rotate(-4) scale(1.08)'>${wanita(gaya)}</g>${buket(362, 694, 1.15, GAYA[gaya].bunga)}`;
  return svg(vb, LATAR[latar] + (balik ? `<g transform='translate(600) scale(-1 1)'>${orang}</g>` : orang));
}

const potret = (gaya, siapa) => svg([0, 0, 500, 500],
  `<defs>${grad('l', POLOS[gaya])}</defs><path fill='url(#l)' d='M0 0h500v500H0z'/><circle cx='250' cy='220' r='170' fill='#FFF' opacity='.22'/><g transform='translate(250 205) scale(1.5)'>${siapa(gaya)}</g>`);

const cincin = svg([0, 0, 600, 600], `<defs>${grad('l', ['#EADCCB', '#D3B79C'])}</defs><path fill='url(#l)' d='M0 0h600v600H0z'/>
${daun(120, 470, -40, 190, '#8FA68A')}${daun(110, 480, -8, 210, '#6F8B70')}${daun(480, 130, 140, 190, '#8FA68A')}${daun(490, 120, 172, 200, '#6F8B70')}
${kembang(120, 480, 62, '#F6E3D4')}${kembang(486, 122, 56, '#E6A998')}
<g fill='none' stroke-width='22'><circle cx='255' cy='320' r='92' stroke='#B98A3E'/><circle cx='352' cy='290' r='92' stroke='#D9B264'/><path d='M255 228a92 92 0 0 1 92 92' stroke='#B98A3E'/></g>
<path d='M352 158l26 24-26 34-26-34z' fill='#FFF'/><path d='M326 182h52' stroke='#C9D2D6' stroke-width='3'/>`);

const rangkaian = (gaya) => svg([0, 0, 600, 600],
  `<defs>${grad('l', POLOS[gaya])}</defs><path fill='url(#l)' d='M0 0h600v600H0z'/>${buket(300, 260, 3, GAYA[gaya].bunga)}`);

fs.mkdirSync(OUT, { recursive: true });
const simpan = (nama, isi) => { fs.writeFileSync(path.join(OUT, nama + '.svg'), isi); console.log(nama, (isi.length / 1024).toFixed(1), 'KB'); };
for (const gaya of Object.keys(GAYA)) {
  simpan(`${gaya}-pasangan-1`, pasangan(gaya, 'senja', [0, 0, 600, 900]));
  simpan(`${gaya}-pasangan-2`, pasangan(gaya, 'taman', [0, 0, 600, 900], true));
  simpan(`${gaya}-pasangan-3`, pasangan(gaya, 'malam', [0, 60, 600, 840]));
  simpan(`${gaya}-pria`, potret(gaya, pria));
  simpan(`${gaya}-wanita`, potret(gaya, wanita));
  simpan(`${gaya}-buket`, rangkaian(gaya));
}
simpan('cincin', cincin);
