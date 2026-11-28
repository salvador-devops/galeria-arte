import { MUSEO } from '../config/museo';
import { bus } from './bus';
import { esTactil, h } from './dom';
import type { Visor } from './visor';

export function crearHud(raiz: HTMLElement, visor: Visor): void {
  const tactil = esTactil();

  const sala = h('span', { class: 'hud__sala' });
  const aviso = h('div', { class: 'hud__aviso', 'aria-live': 'polite' });

  const hud = h(
    'div',
    { class: 'hud' },
    h('div', { class: 'hud__izq' }, h('span', { class: 'hud__museo' }, MUSEO.titulo), sala),
    h(
      'div',
      { class: 'hud__der' },
      h(
        'button',
        {
          class: 'boton boton--chico',
          type: 'button',
          onclick: (e: Event) => {
            (e.currentTarget as HTMLElement).blur();
            visor.abrirCatalogo();
          },
        },
        '▦ Catálogo',
      ),
    ),
  );

  raiz.append(hud, aviso);

  let timer = 0;
  bus.on('sala', (nombre) => {
    sala.textContent = nombre;
    sala.classList.remove('hud__sala--nueva');
    void sala.offsetWidth; // reinicia la animación
    sala.classList.add('hud__sala--nueva');
  });

  bus.on('cercania', (c) => {
    window.clearTimeout(timer);
    if (!c) {
      aviso.classList.remove('hud__aviso--visible');
      return;
    }
    const tecla = tactil ? 'Ⓐ' : 'E';
    const verbo = c.tipo === 'cuadro' ? 'Ver' : 'Leer';
    aviso.replaceChildren(
      h('kbd', {}, tecla),
      ` ${verbo} `,
      h('strong', {}, c.tipo === 'cuadro' ? `«${c.titulo}»` : c.titulo),
    );
    aviso.classList.add('hud__aviso--visible');
  });

  bus.on('pausa', (p) => {
    hud.classList.toggle('hud--oculto', p && visor.abierto);
    aviso.classList.toggle('hud__aviso--pausa', p);
  });
}
