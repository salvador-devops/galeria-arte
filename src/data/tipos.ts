export type Marco = 'dorado' | 'madera' | 'negro' | 'blanco';
export type Tamano = 'chico' | 'mediano' | 'grande';
export type Forma = 'rectangulo' | 'circulo';

export interface Cuadro {
  id: string;
  titulo: string;
  /** URL o ruta de la imagen (en local: "cuadros/archivo.jpg" dentro de /public). */
  imagen: string;
  fecha?: string;
  tecnica?: string;
  medidas?: string;
  descripcion?: string;
  marco: Marco;
  /** Lienzo redondo o rectangular (por defecto rectangular). */
  forma?: Forma;
  /** Muro donde cuelga (ver MUROS en mapa.ts). */
  muro: string;
  /** Centro del cuadro a lo largo del muro, en tiles desde el borde izquierdo del muro. */
  posicion: number;
  tamano: Tamano;
}

/**
 * De dónde salen los cuadros. Hoy es un archivo local;
 * en la Fase 2 habrá una versión con Supabase para que ella pueda subir y acomodar.
 */
export interface GaleriaStore {
  cargarCuadros(): Promise<Cuadro[]>;
}
