import { MUSEO } from '../config/museo';
import { bus } from './bus';
import { esTactil, h } from './dom';

export function crearPortada(raiz: HTMLElement, totalCuadros: number): void {
  const tactil = esTactil();

  const boton = h('button', { class: 'boton boton--grande', type: 'button' }, 'Entrar al museo ▸');

  const portada = h(
    'section',
    { class: 'portada', 'aria-label': 'Portada' },
    h(
      'div',
      { class: 'portada__contenido' },
      h('p', { class: 'portada__antetitulo' }, '✦ Bienvenida ✦'),
      h('h1', { class: 'portada__titulo' }, MUSEO.titulo),
      h('p', { class: 'portada__lema' }, MUSEO.lema),
      boton,
      h(
        'p',
        { class: 'portada__ayuda' },
        tactil
          ? 'Muévete con las flechas en pantalla · toca Ⓐ junto a un cuadro para verlo'
          : 'Muévete con WASD o flechas · E o Espacio para ver un cuadro',
      ),
      h('p', { class: 'portada__cuenta' }, `${totalCuadros} obras en exhibición`),
    ),
  );

  const entrar = () => {
    portada.classList.add('portada--saliendo');
    window.removeEventListener('keydown', teclado);
    setTimeout(() => portada.remove(), 600);
    bus.emit('pausa', false);
  };
  const teclado = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      entrar();
    }
  };
  boton.addEventListener('click', entrar);
  window.addEventListener('keydown', teclado);

  raiz.append(portada);
  requestAnimationFrame(() => boton.focus());
}
