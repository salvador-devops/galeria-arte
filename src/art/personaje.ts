import Phaser from 'phaser';
import { AVATAR } from '../config/museo';
import { pintarGrid, simetrico, type Paleta } from './pixel';

/**
 * Sprite del personaje: 16x20 px por cuadro.
 * Hoja: 3 filas (abajo, arriba, lado) x 3 columnas (quieta, paso A, paso B).
 * La dirección "derecha" es el lado volteado.
 */
export const PJ_W = 16;
export const PJ_H = 20;

const paleta = (): Paleta => ({
  o: AVATAR.contorno,
  h: AVATAR.pelo,
  H: AVATAR.peloBrillo,
  s: AVATAR.piel,
  S: AVATAR.pielSombra,
  e: AVATAR.ojos,
  c: AVATAR.mejillas,
  t: AVATAR.ropa,
  T: AVATAR.ropaSombra,
  p: AVATAR.pantalon,
  b: AVATAR.zapatos,
  // salpicaduras de pintura en la bata
  r: '#e8505b',
  y: '#f5c542',
  g: '#4fb3a9',
});

// --- Vista de frente (mirando abajo), mitad izquierda espejada ---
const FRENTE = simetrico([
  '....oooo',
  '..ooHHhh',
  '.oHhhhhh',
  '.ohhhhhh',
  'ohhhhhhh',
  'ohhhsssh',
  'ohhsssss',
  'ohsseess',
  'ohscssss',
  'ohhsssss',
  '.ohoSsss',
  '..ootttS',
  '..otttTT',
  '.ottottt',
  '.ottottt',
  '.osoTTTT',
  '..oppppp',
  '..oppppo',
  '..obbbbo',
  '...oooo.',
]);

// --- Vista de espalda (mirando arriba) ---
const ESPALDA = simetrico([
  '....oooo',
  '..ooHHhh',
  '.oHhhhhh',
  '.ohhhhhh',
  'ohhhhhhh',
  'ohhhhhhh',
  'ohhhhhhh',
  'ohhhhhhh',
  'ohhhhhhh',
  'ohhhhhhh',
  '.ohhhhhh',
  '..oottTT',
  '..otttTT',
  '.ottottt',
  '.ottottt',
  '.osoTTTT',
  '..oppppp',
  '..oppppo',
  '..obbbbo',
  '...oooo.',
]);

// --- Vista de lado (mirando a la izquierda) ---
const LADO = [
  '......oooooo....',
  '....ooHHhhhhoo..',
  '...oHhhhhhhhhho.',
  '..ohhhhhhhhhhho.',
  '..ohhhhhhhhhhhho',
  '.ohsshhhhhhhhhho',
  '.osssshhhhhhhhho',
  '.osessshhhhhhhho',
  '.osscsshhhhhhho.',
  '..ossssshhhhho..',
  '...ooSsshhoo....',
  '.....otSSto.....',
  '....otttttto....',
  '....otTTttto....',
  '....otTTtyto....',
  '....oTsoTTTo....',
  '....opppppo.....',
  '....oppppo......',
  '...obbbbo.......',
  '....oooo........',
];

const LADO_PASO = [
  ...LADO.slice(0, 16),
  '....opppppo.....',
  '...oppooppo.....',
  '..obbo..obbo....',
  '...oo....oo.....',
];

/** Levanta un pie (izquierdo o derecho) para el ciclo de caminata de frente/espalda. */
function conPaso(grid: string[], lado: 'izq' | 'der'): string[] {
  const g = [...grid];
  const levantar = (fila: string, nueva: string) =>
    lado === 'izq' ? nueva + fila.slice(8) : fila.slice(0, 8) + [...nueva].reverse().join('');
  g[17] = levantar(g[17], '..obbbbo');
  g[18] = levantar(g[18], '...oooo.');
  g[19] = levantar(g[19], '........');
  return g;
}

/** Agrega unas manchitas de pintura a la bata (vista de frente). */
function conManchas(grid: string[]): string[] {
  const g = [...grid];
  const set = (y: number, x: number, ch: string) => {
    g[y] = g[y].slice(0, x) + ch + g[y].slice(x + 1);
  };
  set(12, 5, 'r');
  set(13, 10, 'y');
  set(14, 6, 'g');
  return g;
}

export function crearTexturaPersonaje(scene: Phaser.Scene, clave = 'personaje'): void {
  if (scene.textures.exists(clave)) return;
  const tex = scene.textures.createCanvas(clave, PJ_W * 3, PJ_H * 3);
  if (!tex) throw new Error('No se pudo crear la textura del personaje');
  const ctx = tex.getContext();
  const pal = paleta();

  const frente = conManchas(FRENTE);
  const filas: string[][][] = [
    [frente, conPaso(frente, 'izq'), conPaso(frente, 'der')],
    [ESPALDA, conPaso(ESPALDA, 'izq'), conPaso(ESPALDA, 'der')],
    [LADO, LADO_PASO, LADO],
  ];

  let frame = 0;
  filas.forEach((cuadros, fy) => {
    cuadros.forEach((grid, fx) => {
      pintarGrid(ctx, grid, pal, fx * PJ_W, fy * PJ_H);
      tex.add(frame++, 0, fx * PJ_W, fy * PJ_H, PJ_W, PJ_H);
    });
  });
  tex.refresh();

  const anim = (key: string, frames: number[], rate = 8) =>
    scene.anims.create({
      key,
      frames: frames.map((f) => ({ key: clave, frame: f })),
      frameRate: rate,
      repeat: -1,
    });

  anim('caminar-abajo', [1, 0, 2, 0]);
  anim('caminar-arriba', [4, 3, 5, 3]);
  anim('caminar-lado', [7, 6, 7, 8], 7);
}

/** Cuadro estático para cada dirección cuando está quieta. */
export const QUIETA = { abajo: 0, arriba: 3, lado: 6 } as const;
