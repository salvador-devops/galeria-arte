/**
 * ✦ Configuración del museo ✦
 * Aquí se personaliza todo lo que tiene que ver con ella:
 * nombre, textos de bienvenida y los colores de su personaje.
 */

export const MUSEO = {
  /** Nombre de la artista tal como aparecerá en el museo. */
  artista: 'Su Nombre',

  /** Título grande de la portada. */
  titulo: 'Museo de Su Nombre',

  /** Frase corta debajo del título. */
  lema: 'Una colección de color, paciencia y manos que crean',

  /** Texto de la placa de bienvenida en el vestíbulo ("Acerca de la artista"). */
  biografia: [
    'Pintora de corazón, gamer de toda la vida y técnica dental de oficio.',
    'De día da forma a sonrisas nuevas, diente por diente, igualando tonos con ojo de pintora. ' +
      'De noche, y cuando la inspiración llega, toma los pinceles.',
    'Este museo es suyo y de nadie más: cada sala, cada marco y cada cuadro están aquí para celebrar lo que hace.',
  ],

  /** Dedicatoria opcional (aparece en la placa, en cursiva). Déjala vacía ('') si no la quieres. */
  dedicatoria: 'Hecho con mucho cariño, para que tu arte siempre tenga un lugar donde vivir.',
} as const;

/**
 * Colores del personaje (ella). Cambia los valores hex para que se parezca a ella:
 * color de pelo, tono de piel, ropa, etc.
 */
export const AVATAR = {
  contorno: '#2b1d2e',
  pelo: '#4a2c22',
  peloBrillo: '#7a4a35',
  piel: '#f3c9a5',
  pielSombra: '#d9a47f',
  ojos: '#2b1d2e',
  mejillas: '#ef8f8f',
  /** Bata de pintora */
  ropa: '#8a6ad1',
  ropaSombra: '#6a4fae',
  pantalon: '#3b4a6b',
  zapatos: '#3a2a2a',
};
