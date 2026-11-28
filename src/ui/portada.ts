import { MUSEO } from '../config/museo';
import { bus } from './bus';
import { esTactil, h } from './dom';

const SVG = 'http://www.w3.org/2000/svg';

/** Silueta de París de noche: techos con mansardas, chimeneas, ventanas encendidas y la torre. */
function skylineParis(): SVGSVGElement {
  const W = 1200;
  const H = 260;
  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.setAttribute('preserveAspectRatio', 'xMidYMax slice');
  svg.setAttribute('class', 'portada__ciudad');
  svg.setAttribute('aria-hidden', 'true');

  let semilla = 7;
  const azar = () => {
    semilla = (semilla * 1664525 + 1013904223) >>> 0;
    return semilla / 4294967296;
  };
  const el = (tag: string, attrs: Record<string, string | number>) => {
    const n = document.createElementNS(SVG, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    svg.append(n);
    return n;
  };

  // brillo cálido de la ciudad en el horizonte
  const defs = document.createElementNS(SVG, 'defs');
  defs.innerHTML =
    '<radialGradient id="resplandor" cx="0.62" cy="1" r="0.6"><stop offset="0" stop-color="#e9b85a" stop-opacity="0.28"/><stop offset="1" stop-color="#e9b85a" stop-opacity="0"/></radialGradient>';
  svg.append(defs);
  el('rect', { x: 0, y: 0, width: W, height: H, fill: 'url(#resplandor)' });

  // Torre Eiffel (detrás de los edificios)
  const tx = 940;
  const torre = [
    `M${tx},8`,
    `L${tx + 3},40`, `L${tx + 6},86`, `L${tx + 10},118`, `L${tx + 17},121`, `L${tx + 17},126`,
    `L${tx + 22},160`, `L${tx + 30},180`, `L${tx + 44},220`, `L${tx + 62},260`, `L${tx + 36},260`,
    `Q${tx},205 ${tx - 36},260`,
    `L${tx - 62},260`, `L${tx - 44},220`, `L${tx - 30},180`, `L${tx - 22},160`, `L${tx - 17},126`,
    `L${tx - 17},121`, `L${tx - 10},118`, `L${tx - 6},86`, `L${tx - 3},40`, 'Z',
  ].join(' ');
  el('path', { d: torre, fill: '#0d1124' });
  for (const [y, w] of [
    [118, 20],
    [178, 34],
  ])
    el('rect', { x: tx - w, y, width: w * 2, height: 3, fill: '#e9b85a', opacity: 0.75 });
  for (let y = 30; y < 250; y += 12) {
    const t = (y - 8) / 252;
    const hw = 3 + t * t * 60;
    el('circle', { cx: tx - hw, cy: y, r: 1.3, fill: '#ffd98a', opacity: 0.8 });
    el('circle', { cx: tx + hw, cy: y, r: 1.3, fill: '#ffd98a', opacity: 0.8 });
  }
  el('circle', { cx: tx, cy: 6, r: 2.2, fill: '#ffe7a3' });

  // edificios haussmannianos
  let x = -10;
  while (x < W) {
    const w = 70 + Math.floor(azar() * 90);
    const alto = 95 + Math.floor(azar() * 70);
    const y = H - alto;
    const mansarda = 18 + Math.floor(azar() * 10);
    el('path', {
      d: `M${x},${H} L${x},${y + mansarda} L${x + 10},${y} L${x + w - 10},${y} L${x + w},${y + mansarda} L${x + w},${H} Z`,
      fill: '#090c19',
    });
    // chimeneas
    for (let c = 0; c < 2; c++) {
      const cx = x + 16 + Math.floor(azar() * (w - 32));
      el('rect', { x: cx, y: y - 12, width: 7, height: 14, fill: '#090c19' });
    }
    // ventanas encendidas
    for (let fila = y + mansarda + 12; fila < H - 14; fila += 22) {
      for (let col = x + 10; col < x + w - 14; col += 16) {
        if (azar() < 0.22) el('rect', { x: col, y: fila, width: 6, height: 9, fill: '#f0c96a', opacity: 0.55 + azar() * 0.4 });
      }
    }
    x += w - 2;
  }
  return svg;
}

function estrellas(): HTMLElement {
  const capa = h('div', { class: 'portada__estrellas', 'aria-hidden': 'true' });
  let s = 3;
  const azar = () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
  for (let i = 0; i < 70; i++) {
    const e = document.createElement('span');
    e.style.left = `${azar() * 100}%`;
    e.style.top = `${azar() * 62}%`;
    e.style.animationDelay = `${azar() * 3.5}s`;
    e.style.opacity = String(0.35 + azar() * 0.6);
    capa.append(e);
  }
  return capa;
}

export function crearPortada(raiz: HTMLElement, totalCuadros: number): void {
  const tactil = esTactil();
  const boton = h('button', { class: 'boton boton--grande', type: 'button' }, 'Entrer · Entrar');

  const portada = h(
    'section',
    { class: 'portada', 'aria-label': 'Portada' },
    estrellas(),
    h('div', { class: 'portada__marco', 'aria-hidden': 'true' }),
    h(
      'div',
      { class: 'portada__contenido' },
      h('p', { class: 'portada__antetitulo rotulo' }, 'Exposition permanente'),
      h('h1', { class: 'portada__titulo' }, MUSEO.titulo),
      h('div', { class: 'portada__regla', 'aria-hidden': 'true' }, h('span', { class: 'portada__rombo' })),
      h('p', { class: 'portada__firma rotulo' }, `Galerie de ${MUSEO.firma}`),
      h('p', { class: 'portada__lema' }, MUSEO.lema),
      boton,
      h(
        'p',
        { class: 'portada__ayuda' },
        tactil
          ? 'Camina con las flechas en pantalla y toca «Ver» frente a un cuadro'
          : 'Camina con WASD o las flechas · E o Espacio para ver un cuadro',
      ),
      h('p', { class: 'portada__cuenta rotulo' }, `${totalCuadros} obras · 3 salas`),
    ),
  );
  portada.insertBefore(skylineParis(), portada.children[1]);

  const entrar = () => {
    portada.classList.add('portada--saliendo');
    window.removeEventListener('keydown', teclado);
    setTimeout(() => portada.remove(), 900);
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
