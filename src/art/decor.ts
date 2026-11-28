import Phaser from 'phaser';
import { pintarGrid, type Paleta } from './pixel';

const PAL: Paleta = {
  o: '#0d0f1c',
  // topiario
  g: '#3f7a4e',
  G: '#2c5a39',
  l: '#6aa873',
  // oro
  a: '#c9a45a',
  A: '#7d6330',
  L: '#ecd28f',
  // terciopelo
  v: '#7a2338',
  V: '#5e1a2c',
  w: '#94304a',
  // mármol
  p: '#ece6da',
  P: '#c9c0b0',
  q: '#a39a8a',
  // velas
  f: '#ffe7a3',
  F: '#f5b54a',
  c: '#f4ecdc',
  // indicador
  d: '#ecd28f',
  D: '#c9a45a',
};

const TOPIARIO = [
  '.....oooooo.....',
  '...oolgglggoo...',
  '..olgggGggglgo..',
  '.olgGgggggGgggo.',
  '.oggggGglggggGo.',
  'ogglgggggGgglggo',
  'oGgggGlgggggGggo',
  'oggGggggGglgggGo',
  '.oGgglgGgggGggo.',
  '.ooGgggggGgggoo.',
  '...ooGGgGGGoo...',
  '.....ooaaoo.....',
  '......oAAo......',
  '...oooooooooo...',
  '..oLaaaaaaaaLo..',
  '..oaAaaaaaaAao..',
  '...oaaaaaaaao...',
  '....oAaaaaAo....',
  '.....oaaaao.....',
  '....oaaaaaao....',
  '...oAAAAAAAAo...',
  '...oooooooooo...',
];

const BANQUETA = [
  '................................',
  '..oooooooooooooooooooooooooooo..',
  '.owwwwwwwwwwwwwwwwwwwwwwwwwwwwo.',
  'owvvvvvvvvvvvvvvvvvvvvvvvvvvvvvo',
  'ovvVvvvvVvvvvVvvvvVvvvvVvvvvVvvo',
  'ovvvvvvvvvvvvvvvvvvvvvvvvvvvvvvo',
  'ovvvvVvvvvVvvvvVvvvvVvvvvVvvvvvo',
  'ovvvvvvvvvvvvvvvvvvvvvvvvvvvvvvo',
  'oVVVVVVVVVVVVVVVVVVVVVVVVVVVVVVo',
  '.oaaaaaaaaaaaaaaaaaaaaaaaaaaaao.',
  '..oooooooooooooooooooooooooooo..',
  '...oao....................oao...',
  '...oAo....................oAo...',
  '....o......................o....',
];

const PEDESTAL = [
  '..oooooooooooo..',
  '.oLaaaaaaaaaaao.',
  '.oaAAAAAAAAAAao.',
  '.oaAppppppppAao.',
  '.oaApqqqqqqpAao.',
  '.oaAppppppppAao.',
  '.oaApqqqqqppAao.',
  '.oaAppppppppAao.',
  '.oaAAAAAAAAAAao.',
  '..oooooooooooo..',
  '....oaaaaaao....',
  '.....oppPPo.....',
  '.....oppPPo.....',
  '.....opPpPo.....',
  '.....oppPPo.....',
  '.....oppPPo.....',
  '.....opPpPo.....',
  '....oaaaaaao....',
  '...oAAAAAAAAo...',
  '...oooooooooo...',
];

const CANDELABRO = [
  '...f....f....f..',
  '..fFf..fFf..fFf.',
  '...F....F....F..',
  '..oco..oco..oco.',
  '..oco..oco..oco.',
  '..oco..oco..oco.',
  '.oaaao.oao.oaaao',
  '..oaoooaaoooao..',
  '...oaaaLaaaao...',
  '.....ooaaoo.....',
  '.......aA.......',
  '.......aA.......',
  '......oLao......',
  '.......aA.......',
  '.......aA.......',
  '.......aA.......',
  '.......aA.......',
  '......oLao......',
  '.......aA.......',
  '.......aA.......',
  '.......aA.......',
  '.......aA.......',
  '.....oaaaao.....',
  '....oaLaaaAo....',
  '...oAAAAAAAAo...',
  '...oooooooooo...',
];

const LAMPARA = ['.oooooooooo.', 'oLaaaaaaaaao', '.oAAAAAAAAo.', '.....oo.....'];

const INDICADOR = [
  '....o....',
  '...odo...',
  '..odddo..',
  '.oddDDdo.',
  'oddDDDDdo',
  '.oDDDDDo.',
  '..oDDDo..',
  '...oDo...',
  '....o....',
];

function desdeGrid(scene: Phaser.Scene, clave: string, grid: string[]): void {
  if (scene.textures.exists(clave)) return;
  const tex = scene.textures.createCanvas(clave, grid[0].length, grid.length);
  if (!tex) return;
  pintarGrid(tex.getContext(), grid, PAL);
  tex.refresh();
}

/** Cono de luz elíptico que se desvanece hacia los lados y hacia abajo. */
function cono(scene: Phaser.Scene, clave: string, w: number, h: number, color: string, medio: string): void {
  if (scene.textures.exists(clave)) return;
  const tex = scene.textures.createCanvas(clave, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.save();
  ctx.scale(1, h / (w / 2));
  const g = ctx.createRadialGradient(w / 2, 0, 0, w / 2, 0, w / 2);
  g.addColorStop(0, color);
  g.addColorStop(0.55, medio);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, w / 2);
  ctx.restore();
  tex.refresh();
}

function halo(scene: Phaser.Scene, clave: string, d: number, color: string): void {
  if (scene.textures.exists(clave)) return;
  const tex = scene.textures.createCanvas(clave, d, d);
  if (!tex) return;
  const ctx = tex.getContext();
  const g = ctx.createRadialGradient(d / 2, d / 2, 0, d / 2, d / 2, d / 2);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, d, d);
  tex.refresh();
}

/** Haz de luna que entra por el ventanal y cae en el piso. */
function hazDeLuna(scene: Phaser.Scene): void {
  if (scene.textures.exists('luz-luna')) return;
  const w = 64;
  const h = 56;
  const tex = scene.textures.createCanvas('luz-luna', w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, 'rgba(150,180,255,0.30)');
  g.addColorStop(1, 'rgba(150,180,255,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(w * 0.22, 0);
  ctx.lineTo(w * 0.78, 0);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();
  tex.refresh();
}

function sombra(scene: Phaser.Scene): void {
  if (scene.textures.exists('sombra')) return;
  const tex = scene.textures.createCanvas('sombra', 12, 4);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.fillStyle = 'rgba(5,5,15,0.35)';
  ctx.fillRect(2, 0, 8, 4);
  ctx.fillRect(0, 1, 12, 2);
  tex.refresh();
}

/** Cordón de terciopelo entre dos postes de latón (48 x 18). */
function cordon(scene: Phaser.Scene): void {
  if (scene.textures.exists('cordon')) return;
  const w = 48;
  const h = 18;
  const tex = scene.textures.createCanvas('cordon', w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  const p = (x: number, y: number, ww: number, hh: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, ww, hh);
  };
  for (let x = 5; x < w - 5; x++) {
    const t = (x - 5) / (w - 10);
    const y = Math.round(5 + Math.sin(t * Math.PI) * 5);
    p(x, y, 1, 2, PAL.v);
    p(x, y + 2, 1, 1, PAL.V);
  }
  for (const x of [1, w - 6]) {
    p(x + 1, 0, 3, 3, PAL.a);
    p(x + 1, 0, 1, 1, PAL.L);
    p(x + 2, 3, 1, 12, PAL.a);
    p(x + 3, 3, 1, 12, PAL.A);
    p(x, 15, 5, 2, PAL.a);
    p(x, 17, 5, 1, PAL.A);
  }
  tex.refresh();
}

/** Ventanal con vista nocturna de París, cortinas de terciopelo y marco dorado (56 x 52). */
function ventanal(scene: Phaser.Scene): void {
  if (scene.textures.exists('ventanal')) return;
  const W = 56;
  const H = 52;
  const tex = scene.textures.createCanvas('ventanal', W, H);
  if (!tex) return;
  const ctx = tex.getContext();
  const p = (x: number, y: number, w: number, h: number, c: string) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  const cx = 28;
  const r = 19;
  const top = 5;
  const fondo = 47;
  const arcoY = top + r;
  const dentro = (x: number, y: number) =>
    x >= cx - r && x <= cx + r && y >= top && y <= fondo && (y >= arcoY || (x - cx) ** 2 + (y - arcoY) ** 2 <= r * r);

  // cielo
  for (let y = top; y <= fondo; y++) {
    const t = (y - top) / (fondo - top);
    const rr = Math.round(14 + t * 40);
    const gg = Math.round(22 + t * 26);
    const bb = Math.round(56 + t * 40);
    for (let x = cx - r; x <= cx + r; x++) if (dentro(x, y)) p(x, y, 1, 1, `rgb(${rr},${gg},${bb})`);
  }
  // estrellas
  for (const [x, y] of [
    [14, 15],
    [20, 10],
    [40, 13],
    [44, 21],
    [17, 23],
    [36, 8],
    [24, 18],
    [12, 29],
  ])
    if (dentro(x, y)) p(x, y, 1, 1, '#f6efd6');
  // luna creciente
  p(15, 13, 4, 4, '#f3e7c4');
  p(14, 14, 1, 2, '#f3e7c4');
  p(17, 12, 3, 4, 'rgb(18,26,62)');
  // Torre Eiffel (silueta con luces cálidas)
  const tx = 35;
  for (let y = 10; y <= 46; y++) {
    const hw = Math.round(((y - 10) * (y - 10)) / 150);
    const bajo = y >= 41 && hw >= 4;
    for (let x = tx - hw; x <= tx + hw; x++) {
      if (bajo && Math.abs(x - tx) < hw - 2) continue;
      p(x, y, 1, 1, '#141729');
    }
    if (y % 3 === 0) {
      p(tx - hw, y, 1, 1, '#e9b85a');
      p(tx + hw, y, 1, 1, '#e9b85a');
    }
  }
  p(tx, 7, 1, 3, '#141729');
  p(tx, 7, 1, 1, '#ffe7a3');
  p(tx - 3, 30, 7, 1, '#e9b85a');
  p(tx - 6, 39, 13, 1, '#e9b85a');
  // techos de París (mansardas, chimeneas y ventanitas encendidas)
  const techos: Array<[number, number, number]> = [
    [9, 37, 9],
    [17, 40, 7],
    [23, 36, 6],
    [42, 38, 8],
    [47, 41, 4],
  ];
  for (const [x0, y0, w0] of techos) {
    for (let y = y0; y <= fondo; y++) {
      const ins = y < y0 + 3 ? y0 + 3 - y : 0;
      for (let x = x0 + ins; x < x0 + w0 - ins; x++) if (dentro(x, y)) p(x, y, 1, 1, '#0c1022');
    }
    if (dentro(x0 + 2, y0 - 1)) p(x0 + 2, y0 - 2, 1, 2, '#0c1022');
    for (let k = 0; k < w0 - 3; k += 3) if (dentro(x0 + 2 + k, y0 + 6)) p(x0 + 2 + k, y0 + 6, 1, 1, '#f0c96a');
  }
  // marco dorado y travesaños
  for (let y = top - 1; y <= fondo + 1; y++) {
    for (let x = cx - r - 1; x <= cx + r + 1; x++) {
      if (dentro(x, y)) continue;
      const vecino = dentro(x + 1, y) || dentro(x - 1, y) || dentro(x, y + 1) || dentro(x, y - 1);
      if (vecino) p(x, y, 1, 1, '#c9a45a');
    }
  }
  for (let y = top; y <= fondo; y++) if (dentro(cx, y)) p(cx, y, 1, 1, '#a88a45');
  for (const yy of [arcoY, 36]) for (let x = cx - r; x <= cx + r; x++) if (dentro(x, yy)) p(x, yy, 1, 1, '#a88a45');
  // repisa
  p(cx - r - 3, fondo + 1, 2 * r + 7, 2, '#c9a45a');
  p(cx - r - 3, fondo + 1, 2 * r + 7, 1, '#ecd28f');
  p(cx - r - 3, fondo + 3, 2 * r + 7, 1, '#7d6330');
  // cortinas de terciopelo recogidas con cordón dorado
  for (const lado of [0, 1]) {
    const x0 = lado === 0 ? 0 : W - 9;
    for (let x = 0; x < 9; x++) {
      const col = x % 3 === 0 ? '#4e1424' : x % 3 === 1 ? '#7a2338' : '#94304a';
      const haciaVentana = lado === 0 ? x : 8 - x;
      for (let y = 0; y < H; y++) {
        if (y > 26 && y < 34 && haciaVentana > 5) continue;
        p(x0 + x, y, 1, 1, col);
      }
    }
    p(x0, 29, 9, 2, '#c9a45a');
    p(x0 + (lado === 0 ? 6 : 2), 31, 1, 3, '#ecd28f');
  }
  // cenefa con fleco
  p(0, 0, W, 4, '#5e1a2c');
  p(0, 0, W, 1, '#94304a');
  for (let x = 0; x < W; x += 2) p(x, 4, 1, 1, '#c9a45a');
  tex.refresh();
}

export function crearDecor(scene: Phaser.Scene): void {
  desdeGrid(scene, 'planta', TOPIARIO);
  desdeGrid(scene, 'banca', BANQUETA);
  desdeGrid(scene, 'pedestal', PEDESTAL);
  desdeGrid(scene, 'candelabro', CANDELABRO);
  desdeGrid(scene, 'lampara', LAMPARA);
  desdeGrid(scene, 'burbuja', INDICADOR);
  cono(scene, 'luz-cuadro', 64, 48, 'rgba(255,226,170,0.62)', 'rgba(255,214,150,0.22)');
  halo(scene, 'luz-vela', 48, 'rgba(255,200,120,0.38)');
  hazDeLuna(scene);
  cordon(scene);
  ventanal(scene);
  sombra(scene);
}
