import Phaser from 'phaser';
import { px, rng } from './pixel';

export const T = 16;

/** Índices del tileset generado. */
export const TILE = {
  VACIO: 0,
  MURO_TOPE: 1,
  MURO_ALTO: 2, // franja superior del muro (moldura)
  MURO_MEDIO: 3,
  MURO_BAJO: 4, // lambrín de madera
  PISO_A: 5,
  PISO_B: 6,
  PUERTA_IZQ: 7,
  PUERTA_DER: 8,
  TAPETE_ENTRADA: 9,
  /** 16 variantes de alfombra: ALFOMBRA + bits (1 arriba, 2 derecha, 4 abajo, 8 izquierda = vecino también alfombra) */
  ALFOMBRA: 10,
} as const;

export const TOTAL_TILES = TILE.ALFOMBRA + 16;

const C = {
  vacio: '#1b1424',
  topeOscuro: '#2f2130',
  tope: '#4a3446',
  topeLuz: '#6b4d63',
  pared: '#efe2cc',
  paredSombra: '#e3d2b8',
  paredDibujo: '#e6d6bd',
  moldura: '#c9a978',
  molduraLuz: '#e6cc9c',
  molduraSombra: '#9c7c52',
  madera: '#8a5a3b',
  maderaLuz: '#a8714b',
  maderaSombra: '#6b432b',
  piso1: '#c99463',
  piso2: '#c28c5b',
  piso3: '#cd9a69',
  pisoLinea: '#a97750',
  pisoVeta: '#bb8554',
  pisoLuz: '#d9a876',
  alfombra: '#8e2f45',
  alfombraLuz: '#a23a52',
  alfombraBorde: '#d4a24c',
  alfombraBordeOsc: '#a97b30',
};

function dibujarTile(ctx: CanvasRenderingContext2D, i: number, ox: number): void {
  const r = rng(i * 97 + 13);
  const p = (x: number, y: number, w: number, h: number, c: string) => px(ctx, ox + x, y, w, h, c);

  switch (i) {
    case TILE.VACIO:
      p(0, 0, T, T, C.vacio);
      break;

    case TILE.MURO_TOPE:
      p(0, 0, T, T, C.tope);
      p(0, 0, T, 1, C.topeLuz);
      p(0, T - 1, T, 1, C.topeOscuro);
      for (let k = 0; k < 6; k++) p(Math.floor(r() * 15), 2 + Math.floor(r() * 12), 1, 1, C.topeOscuro);
      break;

    case TILE.MURO_ALTO:
    case TILE.MURO_MEDIO:
      p(0, 0, T, T, C.pared);
      // papel tapiz: rombitos discretos
      for (let y = 2; y < T; y += 8) {
        for (let x = (y / 8) % 2 === 0 ? 3 : 11; x < T; x += 16) {
          p(x, y, 1, 1, C.paredDibujo);
          p(x - 1, y + 1, 3, 1, C.paredDibujo);
          p(x, y + 2, 1, 1, C.paredDibujo);
        }
      }
      if (i === TILE.MURO_ALTO) {
        p(0, 0, T, 4, C.moldura);
        p(0, 0, T, 1, C.molduraLuz);
        p(0, 3, T, 1, C.molduraSombra);
        p(0, 4, T, 1, C.paredSombra);
      }
      break;

    case TILE.MURO_BAJO:
      p(0, 0, T, T, C.pared);
      p(0, 4, T, 12, C.madera);
      p(0, 4, T, 1, C.molduraLuz);
      p(0, 5, T, 1, C.moldura);
      p(2, 8, 12, 6, C.maderaSombra);
      p(3, 9, 10, 4, C.maderaLuz);
      p(0, T - 2, T, 2, C.maderaSombra);
      break;

    case TILE.PISO_A:
    case TILE.PISO_B: {
      // duela de madera: tablones horizontales largos con vetas suaves
      const tonos = [C.piso1, C.piso2, C.piso3];
      const desfase = i === TILE.PISO_A ? 0 : 1;
      const cortes = i === TILE.PISO_A ? [6, 14, 2, 10] : [11, 3, 13, 7];
      for (let fila = 0; fila < 4; fila++) {
        const y = fila * 4;
        p(0, y, T, 4, tonos[(fila + desfase) % 3]);
        p(0, y + 3, T, 1, C.pisoLinea);
        if (fila % 2 === desfase) p(cortes[fila], y, 1, 3, C.pisoLinea);
        // veta
        const vx = Math.floor(r() * 12);
        p(vx, y + 1, 3 + Math.floor(r() * 3), 1, C.pisoVeta);
      }
      p(Math.floor(r() * 14), Math.floor(r() * 4) * 4, 2, 1, C.pisoLuz);
      break;
    }

    case TILE.PUERTA_IZQ:
    case TILE.PUERTA_DER: {
      const izq = i === TILE.PUERTA_IZQ;
      p(0, 0, T, T, C.tope);
      p(0, 0, T, 1, C.topeLuz);
      p(izq ? 2 : 0, 2, 14, 14, '#5d3a2a');
      p(izq ? 3 : 1, 3, 12, 6, '#9fd3e0');
      p(izq ? 4 : 2, 4, 3, 2, '#d8f0f5');
      p(izq ? 13 : 2, 10, 1, 3, '#e3c06a');
      break;
    }

    case TILE.TAPETE_ENTRADA:
      p(0, 0, T, T, C.piso1);
      p(0, 0, T, T, '#5a6b52');
      for (let y = 1; y < T; y += 3) p(0, y, T, 1, '#4b5a44');
      break;

    default: {
      // alfombra con bordes según vecinos
      const bits = i - TILE.ALFOMBRA;
      const arriba = bits & 1,
        der = bits & 2,
        abajo = bits & 4,
        izq = bits & 8;
      p(0, 0, T, T, C.alfombra);
      // patrón interior
      for (let y = 0; y < T; y += 4) for (let x = (y / 4) % 2 ? 2 : 0; x < T; x += 4) p(x, y, 1, 1, C.alfombraLuz);
      const borde = (x: number, y: number, w: number, h: number) => p(x, y, w, h, C.alfombraBorde);
      if (!arriba) {
        borde(0, 0, T, 2);
        p(0, 2, T, 1, C.alfombraBordeOsc);
      }
      if (!abajo) {
        borde(0, T - 2, T, 2);
        p(0, T - 3, T, 1, C.alfombraBordeOsc);
      }
      if (!izq) {
        borde(0, 0, 2, T);
        p(2, arriba ? 0 : 2, 1, T - (arriba ? 0 : 2) - (abajo ? 0 : 2), C.alfombraBordeOsc);
      }
      if (!der) {
        borde(T - 2, 0, 2, T);
        p(T - 3, arriba ? 0 : 2, 1, T - (arriba ? 0 : 2) - (abajo ? 0 : 2), C.alfombraBordeOsc);
      }
      break;
    }
  }
}

export function crearTileset(scene: Phaser.Scene, clave = 'tileset'): void {
  if (scene.textures.exists(clave)) return;
  const tex = scene.textures.createCanvas(clave, T * TOTAL_TILES, T);
  if (!tex) throw new Error('No se pudo crear el tileset');
  const ctx = tex.getContext();
  for (let i = 0; i < TOTAL_TILES; i++) dibujarTile(ctx, i, i * T);
  tex.refresh();
}
