import { MUSEO } from '../config/museo';
import { bus } from './bus';
import { esTactil, h } from './dom';
import type { Visor } from './visor';

export function crearHud(raiz: HTMLElement, visor: Visor): void {
  const tactil = esTactil();

  const sala = h('span', { class: 'hud__sala' });
  const sub = h('span', { class: 'hud__sub' });
  const aviso = h('div', { class: 'hud__aviso', 'aria-live': 'polite' });

  const hud = h(
    'div',
    { class: 'hud' },
    h('div', { class: 'hud__izq' }, h('span', { class: 'hud__museo rotulo' }, MUSEO.titulo), sala, sub),
    h(
      'div',
      { class: 'hud__der' },
      h(
        'button',
        {
          class: 'boton',
          type: 'button',
          onclick: (e: Event) => {
            (e.currentTarget as HTMLElement).blur();
            visor.abrirCatalogo();
          },
        },
        'Catálogo',
      ),
    ),
  );

  raiz.append(h('div', { class: 'vineta', 'aria-hidden': 'true' }), hud, aviso);

  bus.on('sala', (s) => {
    sala.textContent = s.nombre;
    sub.textContent = s.sub;
    for (const el of [sala, sub]) {
      el.classList.remove('hud__nueva');
      void el.offsetWidth; // reinicia la animación
      el.classList.add('hud__nueva');
    }
  });

  bus.on('cercania', (c) => {
    if (!c) {
      aviso.classList.remove('hud__aviso--visible');
      return;
    }
    const verbo = c.tipo === 'cuadro' ? 'Ver' : 'Leer';
    aviso.replaceChildren(
      tactil ? 'Toca' : h('kbd', {}, 'E'),
      `${verbo} `,
      h('em', {}, c.tipo === 'cuadro' ? `«${c.titulo}»` : c.titulo),
    );
    aviso.classList.add('hud__aviso--visible');
  });

  bus.on('pausa', (p) => {
    hud.classList.toggle('hud--oculto', p && visor.abierto);
    aviso.classList.toggle('hud__aviso--pausa', p);
  });
}
