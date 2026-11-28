/** Utilidades para "pintar" pixel art a partir de cuadrículas de texto. */

export type Paleta = Record<string, string>;

/** Dibuja una cuadrícula de caracteres en un contexto 2D. '.' = transparente. */
export function pintarGrid(
  ctx: CanvasRenderingContext2D,
  grid: string[],
  paleta: Paleta,
  ox = 0,
  oy = 0,
  espejo = false,
): void {
  const ancho = grid[0].length;
  grid.forEach((fila, y) => {
    if (fila.length !== ancho) {
      throw new Error(`Fila ${y} mide ${fila.length}, se esperaba ${ancho}: "${fila}"`);
    }
    for (let x = 0; x < ancho; x++) {
      const ch = fila[x];
      if (ch === '.' || ch === ' ') continue;
      const color = paleta[ch];
      if (!color) throw new Error(`Color sin definir para '${ch}'`);
      ctx.fillStyle = color;
      const px = espejo ? ancho - 1 - x : x;
      ctx.fillRect(ox + px, oy + y, 1, 1);
    }
  });
}

/** Construye filas simétricas a partir de la mitad izquierda. */
export function simetrico(mitades: string[]): string[] {
  return mitades.map((m) => m + [...m].reverse().join(''));
}

/** Pequeño generador pseudoaleatorio determinista (para texturas que no "parpadean"). */
export function rng(semilla: number): () => number {
  let s = semilla >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
