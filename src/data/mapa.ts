/**
 * Plano del museo. Cada carácter es un tile de 16x16:
 *   W = muro (vista desde arriba)     F = cara del muro (donde cuelgan cuadros)
 *   . = piso de duela                 c = alfombra
 *   D = tapete de entrada             L / R = puertas de entrada
 *   # = exterior (no se puede pasar)
 */
export const PLANO: string[] = [
  'WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW', // 0
  'WFFFFFFFFFFFFFFFFFFFFFFFFFFFFWFFFFFFFFFFFFFFFFFFFFFW', // 1
  'WFFFFFFFFFFFFFFFFFFFFFFFFFFFFWFFFFFFFFFFFFFFFFFFFFFW', // 2
  'WFFFFFFFFFFFFFFFFFFFFFFFFFFFFWFFFFFFFFFFFFFFFFFFFFFW', // 3
  'WFFFFFFFFFFFFFFFFFFFFFFFFFFFFWFFFFFFFFFFFFFFFFFFFFFW', // 4
  'W............................W.....................W', // 5
  'W............................W.....................W', // 6
  'W....cccccccccccccccccccccccccccccccccccccccccc....W', // 7
  'W....cccccccccccccccccccccccccccccccccccccccccc....W', // 8 (pasillo hacia la Sala de los Gansos)
  'W....cccccccccccccccccccccccccccccccccccccccccc....W', // 9
  'W............cccc............W.....................W', // 10
  'W............cccc............W.....................W', // 11
  'WWWWWWWWWWWW.cccc.WWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWW', // 12 (puerta Vestíbulo ↔ Sala Principal)
  'WFFFFFFFFFFF.cccc.FFFFFFFFFFFW######################', // 13
  'WFFFFFFFFFFF.cccc.FFFFFFFFFFFW######################', // 14
  'WFFFFFFFFFFF.cccc.FFFFFFFFFFFW######################', // 15
  'WFFFFFFFFFFF.cccc.FFFFFFFFFFFW######################', // 16
  'W............cccc............W######################', // 17
  'W............cccc............W######################', // 18
  'W............cccc............W######################', // 19
  'W............cccc............W######################', // 20
  'W............cccc............W######################', // 21
  'W............cccc............W######################', // 22
  'W............DDDD............W######################', // 23
  'WWWWWWWWWWWWWLRLRWWWWWWWWWWWWW######################', // 24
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
  { id: 'vestibulo-izq', sala: 'Le Vestibule', x: 1, ancho: 11, filaCara: 13, altoCara: 4 },
  { id: 'vestibulo-der', sala: 'Le Vestibule', x: 18, ancho: 11, filaCara: 13, altoCara: 4 },
  { id: 'principal', sala: 'La Grande Galerie', x: 1, ancho: 28, filaCara: 1, altoCara: 4 },
  { id: 'gansos', sala: 'Salle des Oies', x: 30, ancho: 21, filaCara: 1, altoCara: 4 },
];

export interface Sala {
  /** Nombre en francés (el que se luce). */
  nombre: string;
  /** Traducción al español. */
  sub: string;
  /** Rectángulo en tiles (inclusive). */
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

export const SALAS: Sala[] = [
  { nombre: 'La Grande Galerie', sub: 'Sala Principal', x0: 0, x1: 29, y0: 0, y1: 12 },
  { nombre: 'Salle des Oies', sub: 'Sala de los Gansos', x0: 30, x1: 51, y0: 0, y1: 12 },
  { nombre: 'Le Vestibule', sub: 'Vestíbulo', x0: 0, x1: 29, y0: 13, y1: 24 },
];

export type TipoDecor = 'planta' | 'banca' | 'pedestal' | 'candelabro' | 'cordon';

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
  { tipo: 'candelabro', x: 11, y: 11 },
  { tipo: 'candelabro', x: 18, y: 11 },
  { tipo: 'cordon', x: 13.5, y: 5 },
  { tipo: 'banca', x: 7, y: 8 },
  { tipo: 'banca', x: 21, y: 8 },
  // Sala de los Gansos
  { tipo: 'planta', x: 30, y: 5 },
  { tipo: 'planta', x: 50, y: 5 },
  { tipo: 'planta', x: 30, y: 11 },
  { tipo: 'planta', x: 50, y: 11 },
  { tipo: 'banca', x: 39, y: 8 },
  { tipo: 'cordon', x: 38.42, y: 5 },
  // Vestíbulo
  { tipo: 'planta', x: 1, y: 17 },
  { tipo: 'planta', x: 28, y: 17 },
  { tipo: 'candelabro', x: 12, y: 23 },
  { tipo: 'candelabro', x: 17, y: 23 },
  { tipo: 'banca', x: 4, y: 21 },
  { tipo: 'banca', x: 24, y: 21 },
  { tipo: 'pedestal', x: 10, y: 20 },
];

/** Ventanales con vista a París (centro a lo largo del muro, en tiles, igual que los cuadros). */
export const VENTANAS: Array<{ muro: string; posicion: number }> = [
  { muro: 'principal', posicion: 14 },
  { muro: 'gansos', posicion: 9.92 },
];

/** Donde aparece ella al entrar. */
export const INICIO = { x: 15, y: 22.5 };
