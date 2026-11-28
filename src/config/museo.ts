/**
 * ✦ Configuración del museo ✦
 * Aquí se personaliza todo lo que tiene que ver con ella:
 * nombre, textos de bienvenida y los colores de su personaje.
 */

export const MUSEO = {
  /**
   * Nombre de la artista tal como aparecerá en las fichas y en la placa.
   * Déjalo vacío ('') y simplemente no se muestra.
   */
  artista: 'Gaby',

  /** Nombre completo (aparece en la placa "Acerca de la artista", debajo de "Gaby"). */
  nombreCompleto: 'Gabriela del Carmen Seañez Fernández',

  /** Firma corta (portada y vista previa). */
  firma: 'Gaby Seañez',

  /** Título grande de la portada. */
  titulo: 'Recuerdos del Alma',

  /** Frase corta debajo del título. */
  lema: 'Pinturas que guardan lo que las palabras no alcanzan a decir',

  /** Texto de la placa de bienvenida en el vestíbulo ("Acerca de la artista"). */
  biografia: [
    'Pintora de corazón, gamer de toda la vida y técnica dental de oficio.',
    'De día da forma a sonrisas nuevas, diente por diente, igualando tonos con ojo de pintora. ' +
      'De noche, y cuando la inspiración llega, toma los pinceles: gansos elegantes, toros, lunas, personajes que la acompañan desde siempre.',
    'Este museo es suyo y de nadie más: cada sala, cada marco y cada cuadro están aquí para celebrar lo que hace.',
  ],

  /** Dedicatoria opcional (aparece en la placa, en cursiva). Déjala vacía ('') si no la quieres. */
  dedicatoria: 'Gaby: hecho con mucho cariño, para que tu arte siempre tenga un lugar donde vivir.',
} as const;

/**
 * Colores del personaje (ella): cabello largo cobrizo, top naranja, short blanco.
 * Cambia los valores hex si quieres ajustar algo.
 */
export const AVATAR = {
  contorno: '#2b1d2e',
  pelo: '#9a4a2a',
  peloBrillo: '#c96f3e',
  piel: '#f5d5bd',
  pielSombra: '#e0b394',
  ojos: '#3a2418',
  mejillas: '#f0a090',
  /** Top */
  ropa: '#cc6a2f',
  ropaSombra: '#a24e1f',
  /** Short de mezclilla blanco */
  short: '#f1f2f4',
  shortSombra: '#c9ced8',
  /** Tenis */
  zapatos: '#b9a58f',
  /** Collar dorado */
  collar: '#e3c06a',
};
