import Phaser from 'phaser';
import { pintarGrid, type Paleta } from './pixel';

const PAL: Paleta = {
  o: '#2b1d2e',
  // planta
  g: '#4f9a5b',
  G: '#3a7a47',
  l: '#7cc47f',
  m: '#b5643c',
  M: '#8c4a2b',
  n: '#d98256',
  // banca
  w: '#9a6a44',
  W: '#7a4f30',
  v: '#c08a5c',
  k: '#3a2a2a',
  // pedestal / placa
  p: '#efe6d8',
  P: '#cdbfa9',
  q: '#a8987f',
  a: '#d9b25a',
  A: '#a9822f',
  // lámpara
  b: '#e3c06a',
  B: '#9c7c32',
  // burbuja
  x: '#ffffff',
  r: '#e8505b',
};

const PLANTA = [
  '.....o..o.......',
  '....olo.olo.o...',
  '..o.ogGolgo.olo.',
  '.olooggGoggoogo.',
  '.oggolgGgolgggo.',
  '..ogglgGGgggGo..',
  '.oolggGgGggggoo.',
  'olgggGlgGgGlggGo',
  'oggGgggGGggGgggo',
  '.ogGgGgggGgggGo.',
  '.oogGgGGgGgGgoo.',
  '...ooGgGGgGoo...',
  '....oooooooo....',
  '...onnnnnnnno...',
  '...ommmmmmmmo...',
  '...oMmmmmmmMo...',
  '....oMmmmmMo....',
  '....oMmmmmMo....',
  '....oMMmmMMo....',
  '.....oooooo.....',
];

const BANCA = [
  '................................',
  '.oooooooooooooooooooooooooooooo.',
  'ovvvvvvvvvvvvvvvvvvvvvvvvvvvvvvo',
  'owwwwwwwwwwwwwwwwwwwwwwwwwwwwwwo',
  'oWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWo',
  'ovvvvvvvvvvvvvvvvvvvvvvvvvvvvvvo',
  'owwwwwwwwwwwwwwwwwwwwwwwwwwwwwwo',
  'oWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWo',
  '.oooooooooooooooooooooooooooooo.',
  '..okko....................okko..',
  '..okko....................okko..',
  '..okko....................okko..',
  '...oo......................oo...',
];

const PEDESTAL = [
  '..oooooooooooo..',
  '.oaaaaaaaaaaaao.',
  '.oaAAAAAAAAAAao.',
  '.oaAppppppppAao.',
  '.oaApqqqqqqpAao.',
  '.oaAppppppppAao.',
  '.oaApqqqqqppAao.',
  '.oaAppppppppAao.',
  '.oaAAAAAAAAAAao.',
  '..oooooooooooo..',
  '.....oPPPPo.....',
  '.....oppPPo.....',
  '.....oppPPo.....',
  '.....oppPPo.....',
  '.....oppPPo.....',
  '.....oppPPo.....',
  '.....oppPPo.....',
  '....oppppPPo....',
  '...oPPPPPPPPo...',
  '...oooooooooo...',
];

const LAMPARA = ['.oooooooooo.', 'obbbbbbbbbbo', '.oBBBBBBBBo.', '.....oo.....'];

const BURBUJA = [
  '.ooooooo.',
  'oxxxxxxxo',
  'oxxxrxxxo',
  'oxxxrxxxo',
  'oxxxrxxxo',
  'oxxxxxxxo',
  'oxxxrxxxo',
  'oxxxxxxxo',
  '.oooxooo.',
  '....o....',
];

function desdeGrid(scene: Phaser.Scene, clave: string, grid: string[]): void {
  if (scene.textures.exists(clave)) return;
  const tex = scene.textures.createCanvas(clave, grid[0].length, grid.length);
  if (!tex) return;
  pintarGrid(tex.getContext(), grid, PAL);
  tex.refresh();
}

function brillo(scene: Phaser.Scene, clave: string, w: number, h: number, color: string): void {
  if (scene.textures.exists(clave)) return;
  const tex = scene.textures.createCanvas(clave, w, h);
  if (!tex) return;
  const ctx = tex.getContext();
  // cono de luz elíptico que se desvanece hacia los lados y hacia abajo
  ctx.save();
  ctx.scale(1, h / (w / 2));
  const g = ctx.createRadialGradient(w / 2, 0, 0, w / 2, 0, w / 2);
  g.addColorStop(0, color);
  g.addColorStop(0.55, color.replace(/[\d.]+\)$/, '0.22)'));
  g.addColorStop(1, 'rgba(255,240,200,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, w / 2);
  ctx.restore();
  tex.refresh();
}

function sombra(scene: Phaser.Scene): void {
  if (scene.textures.exists('sombra')) return;
  const tex = scene.textures.createCanvas('sombra', 12, 4);
  if (!tex) return;
  const ctx = tex.getContext();
  ctx.fillStyle = 'rgba(40,20,30,0.28)';
  ctx.fillRect(2, 0, 8, 4);
  ctx.fillRect(0, 1, 12, 2);
  tex.refresh();
}

export function crearDecor(scene: Phaser.Scene): void {
  desdeGrid(scene, 'planta', PLANTA);
  desdeGrid(scene, 'banca', BANCA);
  desdeGrid(scene, 'pedestal', PEDESTAL);
  desdeGrid(scene, 'lampara', LAMPARA);
  desdeGrid(scene, 'burbuja', BURBUJA);
  brillo(scene, 'luz-cuadro', 64, 48, 'rgba(255,236,190,0.55)');
  sombra(scene);
}
