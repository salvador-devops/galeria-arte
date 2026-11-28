import Phaser from 'phaser';
import { px, rng } from './pixel';

export const T = 16;

/** Índices del tileset generado. */
export const TILE = {
  VACIO: 0,
  MURO_TOPE: 1,
  MURO_ALTO: 2, // franja superior del muro (cornisa dorada)
  MURO_MEDIO: 3,
  MURO_BAJO: 4, // lambrín de nogal con filete dorado
  PISO_A: 5,
  PISO_B: 6,
  PUERTA_IZQ: 7,
  PUERTA_DER: 8,
  TAPETE_ENTRADA: 9,
  /** 16 variantes de alfombra: ALFOMBRA + bits (1 arriba, 2 derecha, 4 abajo, 8 izquierda = vecino también alfombra) */
  ALFOMBRA: 10,
} as const;

export const TOTAL_TILES = TILE.ALFOMBRA + 16;

/** Paleta "Nuit à Paris": azul medianoche, oro, nogal y terciopelo. */
export const C = {
  vacio: '#0b0e1a',
  topeOscuro: '#0e1222',
  tope: '#171d33',
  topeLuz: '#263052',
  pared: '#1f2846',
  paredSombra: '#19203a',
  paredDibujo: '#29345c',
  oro: '#c9a45a',
  oroLuz: '#ecd28f',
  oroSombra: '#7d6330',
  nogal: '#4a2e20',
  nogalLuz: '#5f3c2a',
  nogalSombra: '#33201a',
  piso: ['#6f4429', '#7b4c2f', '#664026'],
  pisoLinea: '#4a2c1a',
  pisoLuz: '#946043',
  alfombra: '#5e1a2c',
  alfombraLuz: '#6e2236',
  alfombraBorde: '#c9a45a',
  alfombraBordeOsc: '#7d6330',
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
      for (let k = 0; k < 4; k++) p(Math.floor(r() * 15), 2 + Math.floor(r() * 12), 1, 1, C.topeOscuro);
      break;

    case TILE.MURO_ALTO:
    case TILE.MURO_MEDIO: {
      p(0, 0, T, T, C.pared);
      // papel tapiz con flor de lis discreta
      for (let y = 3; y < T; y += 8) {
        const x = (y / 8) % 2 < 1 ? 4 : 12;
        p(x, y, 1, 3, C.paredDibujo);
        p(x - 1, y + 1, 3, 1, C.paredDibujo);
        p(x - 2, y, 1, 1, C.paredDibujo);
        p(x + 2, y, 1, 1, C.paredDibujo);
      }
      if (i === TILE.MURO_ALTO) {
        // cornisa dorada
        p(0, 0, T, 5, C.oroSombra);
        p(0, 0, T, 1, C.oroLuz);
        p(0, 1, T, 2, C.oro);
        for (let x = 1; x < T; x += 4) p(x, 3, 2, 1, C.oro);
        p(0, 5, T, 1, C.paredSombra);
      }
      break;
    }

    case TILE.MURO_BAJO:
      p(0, 0, T, T, C.pared);
      p(0, 4, T, 12, C.nogal);
      p(0, 4, T, 1, C.oroLuz);
      p(0, 5, T, 1, C.oro);
      p(0, 6, T, 1, C.oroSombra);
      // paneles con filete dorado
      p(2, 8, 12, 6, C.nogalSombra);
      p(3, 9, 10, 4, C.nogalLuz);
      p(2, 8, 12, 1, C.oroSombra);
      p(0, T - 1, T, 1, C.nogalSombra);
      break;

    case TILE.PISO_A:
    case TILE.PISO_B: {
      // parquet "point de Hongrie" (chevrón) de nogal
      const desfase = i === TILE.PISO_A ? 0 : 2;
      for (let y = 0; y < T; y++) {
        for (let x = 0; x < T; x++) {
          const col = Math.floor(x / 8);
          const xi = x % 8;
          const off = col % 2 === 0 ? xi : 7 - xi;
          const v = y + off + desfase;
          const tabla = Math.floor(v / 5);
          let color = C.piso[(tabla + col) % 3];
          if (v % 5 === 4) color = C.pisoLinea;
          if (xi === 0 && col % 2 === 0) color = C.pisoLinea;
          ctx.fillStyle = color;
          ctx.fillRect(ox + x, y, 1, 1);
        }
      }
      for (let k = 0; k < 2; k++) p(1 + Math.floor(r() * 14), Math.floor(r() * 16), 1, 1, C.pisoLuz);
      break;
    }

    case TILE.PUERTA_IZQ:
    case TILE.PUERTA_DER: {
      const izq = i === TILE.PUERTA_IZQ;
      p(0, 0, T, T, C.tope);
      p(0, 0, T, 1, C.topeLuz);
      p(izq ? 2 : 0, 1, 14, 15, C.oroSombra);
      p(izq ? 3 : 0, 2, 12, 14, C.oro);
      p(izq ? 4 : 1, 3, 10, 12, '#22305a');
      p(izq ? 5 : 2, 4, 3, 4, '#3d5288');
      p(izq ? 4 : 1, 8, 10, 1, C.oro);
      p(izq ? 13 : 2, 9, 1, 3, C.oroLuz);
      break;
    }

    case TILE.TAPETE_ENTRADA:
      p(0, 0, T, T, '#2a1b24');
      p(0, 1, T, 1, C.oroSombra);
      p(0, T - 2, T, 1, C.oroSombra);
      for (let x = 2; x < T; x += 4) p(x, 7, 2, 2, '#3a2632');
      break;

    default: {
      // alfombra de terciopelo con bordes según vecinos
      const bits = i - TILE.ALFOMBRA;
      const arriba = bits & 1,
        der = bits & 2,
        abajo = bits & 4,
        izq = bits & 8;
      p(0, 0, T, T, C.alfombra);
      for (let y = 1; y < T; y += 4) for (let x = (y / 4) % 2 < 1 ? 1 : 3; x < T; x += 4) p(x, y, 1, 1, C.alfombraLuz);
      const borde = (x: number, y: number, w: number, h: number) => p(x, y, w, h, C.alfombraBorde);
      if (!arriba) {
        borde(0, 0, T, 1);
        p(0, 1, T, 1, C.alfombraBordeOsc);
        borde(0, 3, T, 1);
      }
      if (!abajo) {
        borde(0, T - 1, T, 1);
        p(0, T - 2, T, 1, C.alfombraBordeOsc);
        borde(0, T - 4, T, 1);
      }
      if (!izq) {
        borde(0, 0, 1, T);
        p(1, 0, 1, T, C.alfombraBordeOsc);
        p(3, arriba ? 0 : 3, 1, T - (arriba ? 0 : 3) - (abajo ? 0 : 3), C.alfombraBorde);
      }
      if (!der) {
        borde(T - 1, 0, 1, T);
        p(T - 2, 0, 1, T, C.alfombraBordeOsc);
        p(T - 4, arriba ? 0 : 3, 1, T - (arriba ? 0 : 3) - (abajo ? 0 : 3), C.alfombraBorde);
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
