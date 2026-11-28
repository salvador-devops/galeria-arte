/**
 * Plano del museo. Cada carácter es un tile de 16x16:
 *   W = muro (vista desde arriba)     F = cara del muro (donde cuelgan cuadros)
 *   . = piso de duela                 c = alfombra
 *   D = tapete de entrada             L / R = puertas de entrada
 */
export const PLANO: string[] = [
  'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWW', // 0
  'WFFFFFFFFFFFFFFFFFFFFFFFFFFFFW', // 1
  'WFFFFFFFFFFFFFFFFFFFFFFFFFFFFW', // 2
  'WFFFFFFFFFFFFFFFFFFFFFFFFFFFFW', // 3
  'WFFFFFFFFFFFFFFFFFFFFFFFFFFFFW', // 4
  'W............................W', // 5
  'W............................W', // 6
  'W....cccccccccccccccccccc....W', // 7
  'W....cccccccccccccccccccc....W', // 8
  'W....cccccccccccccccccccc....W', // 9
  'W............cccc............W', // 10
  'W............cccc............W', // 11
  'WWWWWWWWWWWW.cccc.WWWWWWWWWWWW', // 12 (puerta entre salas)
  'WFFFFFFFFFFF.cccc.FFFFFFFFFFFW', // 13
  'WFFFFFFFFFFF.cccc.FFFFFFFFFFFW', // 14
  'WFFFFFFFFFFF.cccc.FFFFFFFFFFFW', // 15
  'W............cccc............W', // 16
  'W............cccc............W', // 17
  'W............cccc............W', // 18
  'W............cccc............W', // 19
  'W............cccc............W', // 20
  'W............cccc............W', // 21
  'W............DDDD............W', // 22
  'WWWWWWWWWWWWWLRLRWWWWWWWWWWWWW', // 23
];

export interface Muro {
  id: string;
  sala: string;
  /** Primer tile (x) del muro. */
  x: number;
  /** Ancho en tiles. */
  ancho: number;
  /** Fila superior de la cara del muro. */
  filaCara: number;
  /** Alto de la cara en tiles. */
  altoCara: number;
}

export const MUROS: Muro[] = [
  { id: 'principal', sala: 'Sala Principal', x: 1, ancho: 28, filaCara: 1, altoCara: 4 },
  { id: 'vestibulo-izq', sala: 'Vestíbulo', x: 1, ancho: 11, filaCara: 13, altoCara: 3 },
  { id: 'vestibulo-der', sala: 'Vestíbulo', x: 18, ancho: 11, filaCara: 13, altoCara: 3 },
];

export interface Sala {
  nombre: string;
  /** Rango de filas (inclusive) que ocupa la sala. */
  desde: number;
  hasta: number;
}

export const SALAS: Sala[] = [
  { nombre: 'Sala Principal', desde: 0, hasta: 12 },
  { nombre: 'Vestíbulo', desde: 13, hasta: 23 },
];

export type TipoDecor = 'planta' | 'banca' | 'pedestal';

/** Decoración. x, y en tiles = esquina superior izquierda de la base (la parte que choca). */
export interface Decor {
  tipo: TipoDecor;
  x: number;
  y: number;
}

export const DECOR: Decor[] = [
  // Sala Principal
  { tipo: 'planta', x: 1, y: 5 },
  { tipo: 'planta', x: 28, y: 5 },
  { tipo: 'planta', x: 11, y: 11 },
  { tipo: 'planta', x: 18, y: 11 },
  { tipo: 'banca', x: 7, y: 8 },
  { tipo: 'banca', x: 21, y: 8 },
  // Vestíbulo
  { tipo: 'planta', x: 1, y: 16 },
  { tipo: 'planta', x: 28, y: 16 },
  { tipo: 'planta', x: 12, y: 22 },
  { tipo: 'planta', x: 17, y: 22 },
  { tipo: 'banca', x: 4, y: 20 },
  { tipo: 'banca', x: 24, y: 20 },
  { tipo: 'pedestal', x: 10, y: 19 },
];

/** Donde aparece ella al entrar. */
export const INICIO = { x: 15, y: 21.5 };
