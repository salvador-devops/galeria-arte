import { T } from '../art/tiles';
import { MUROS, type Muro } from './mapa';
import type { Cuadro, Marco, Tamano } from './tipos';

/** Grosor del marco (px de juego) según el estilo. */
export const GROSOR_MARCO: Record<Marco, number> = { dorado: 3, madera: 3, negro: 2, blanco: 2 };

const ESCALA: Record<Tamano, { alto: number; anchoTiles: number }> = {
  grande: { alto: 1, anchoTiles: 5 },
  mediano: { alto: 0.82, anchoTiles: 3.5 },
  chico: { alto: 0.62, anchoTiles: 2.5 },
};

export interface Colocacion {
  muro: Muro;
  /** Rectángulo exterior del marco, en px de juego. */
  x: number;
  y: number;
  w: number;
  h: number;
  /** Tamaño interior (la pintura). */
  iw: number;
  ih: number;
  grosor: number;
  /** Fila de piso donde hay que pararse para verlo. */
  yPiso: number;
}

/** Calcula dónde y de qué tamaño se dibuja un cuadro respetando la proporción de la imagen. */
export function colocar(cuadro: Cuadro, proporcion: number): Colocacion | null {
  const muro = MUROS.find((m) => m.id === cuadro.muro);
  if (!muro) {
    console.warn(`Cuadro "${cuadro.titulo}": el muro "${cuadro.muro}" no existe.`);
    return null;
  }
  const grosor = GROSOR_MARCO[cuadro.marco];
  const zonaArriba = muro.filaCara * T + 6;
  const zonaAbajo = (muro.filaCara + muro.altoCara) * T - 10;
  const altoDisponible = zonaAbajo - zonaArriba;
  const esc = ESCALA[cuadro.tamano];

  const maxH = Math.floor(altoDisponible * esc.alto) - grosor * 2;
  const maxW = Math.floor(esc.anchoTiles * T) - grosor * 2;
  if (cuadro.forma === 'circulo') proporcion = 1;
  let ih = maxH;
  let iw = Math.round(ih * proporcion);
  if (iw > maxW) {
    iw = maxW;
    ih = Math.round(iw / proporcion);
  }
  const w = iw + grosor * 2;
  const h = ih + grosor * 2;
  const cx = (muro.x + cuadro.posicion) * T;
  const cy = Math.round((zonaArriba + zonaAbajo) / 2) - 1;
  return {
    muro,
    x: Math.round(cx - w / 2),
    y: Math.round(cy - h / 2),
    w,
    h,
    iw,
    ih,
    grosor,
    yPiso: (muro.filaCara + muro.altoCara) * T,
  };
}
