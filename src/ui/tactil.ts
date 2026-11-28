import { bus } from './bus';
import { esTactil, h } from './dom';

/** Cruceta y botón Ⓐ para celular / tablet. */
export function crearControlesTactiles(raiz: HTMLElement): void {
  if (!esTactil()) return;

  const presionadas = new Set<string>();
  const enviar = () => {
    let x = 0;
    let y = 0;
    if (presionadas.has('izq')) x -= 1;
    if (presionadas.has('der')) x += 1;
    if (presionadas.has('arr')) y -= 1;
    if (presionadas.has('aba')) y += 1;
    bus.emit('mover', { x, y });
  };

  const flecha = (dir: string, simbolo: string, etiqueta: string) => {
    const b = h('button', { class: `cruceta__btn cruceta__btn--${dir}`, type: 'button', 'aria-label': etiqueta }, simbolo);
    const soltar = () => {
      presionadas.delete(dir);
      enviar();
    };
    b.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try {
        b.setPointerCapture(e.pointerId);
      } catch {
        /* algunos navegadores no lo permiten; no pasa nada */
      }
      presionadas.add(dir);
      enviar();
    });
    b.addEventListener('pointerup', soltar);
    b.addEventListener('pointercancel', soltar);
    b.addEventListener('lostpointercapture', soltar);
    b.addEventListener('pointerleave', soltar);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    return b;
  };

  const cruceta = h(
    'div',
    { class: 'cruceta' },
    flecha('arr', '↑', 'Arriba'),
    flecha('izq', '←', 'Izquierda'),
    flecha('der', '→', 'Derecha'),
    flecha('aba', '↓', 'Abajo'),
  );

  const accion = h('button', { class: 'accion', type: 'button', 'aria-label': 'Ver' }, 'Ver');
  accion.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    bus.emit('accion');
  });

  const controles = h('div', { class: 'tactil' }, cruceta, accion);
  raiz.append(controles);

  bus.on('pausa', (p) => {
    controles.classList.toggle('tactil--oculto', p);
    if (p) {
      presionadas.clear();
      enviar();
    }
  });
}
