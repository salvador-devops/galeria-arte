import { CUADROS } from './cuadros';
import type { Cuadro, GaleriaStore } from './tipos';

/** Fase 1: los cuadros viven en src/data/cuadros.ts. */
export class StoreLocal implements GaleriaStore {
  async cargarCuadros(): Promise<Cuadro[]> {
    return CUADROS.map((c) => ({ ...c }));
  }
}

// Fase 2: export class StoreSupabase implements GaleriaStore { ... }
