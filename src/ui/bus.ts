/** Puente de eventos entre el juego (Phaser) y la interfaz (HTML). */
type Eventos = {
  'cuadro:abrir': string; // id del cuadro
  'artista:abrir': void;
  'cercania': { tipo: 'cuadro' | 'artista'; id?: string; titulo: string } | null;
  'sala': { nombre: string; sub: string };
  'pausa': boolean;
  'accion': void; // botón de acción táctil
  'mover': { x: number; y: number }; // D-pad táctil
};

type Handler<T> = (dato: T) => void;

class Bus {
  private handlers = new Map<keyof Eventos, Set<Handler<unknown>>>();

  on<K extends keyof Eventos>(evento: K, fn: Handler<Eventos[K]>): () => void {
    if (!this.handlers.has(evento)) this.handlers.set(evento, new Set());
    this.handlers.get(evento)!.add(fn as Handler<unknown>);
    return () => this.handlers.get(evento)?.delete(fn as Handler<unknown>);
  }

  emit<K extends keyof Eventos>(evento: K, ...dato: Eventos[K] extends void ? [] : [Eventos[K]]): void {
    this.handlers.get(evento)?.forEach((fn) => fn(dato[0]));
  }
}

export const bus = new Bus();
