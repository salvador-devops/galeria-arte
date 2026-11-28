import { MUSEO } from '../config/museo';
import { MUROS, SALAS } from '../data/mapa';
import type { Cuadro } from '../data/tipos';
import { bus } from './bus';
import { h } from './dom';

type Modo = 'cuadro' | 'artista' | 'catalogo' | null;

/** Orden de recorrido: muro por muro (como están en MUROS) y de izquierda a derecha. */
function ordenar(cuadros: Cuadro[]): Cuadro[] {
  const idx = (c: Cuadro) => MUROS.findIndex((m) => m.id === c.muro);
  return [...cuadros].sort((a, b) => idx(a) - idx(b) || a.posicion - b.posicion);
}

const salaDe = (c: Cuadro) => MUROS.find((m) => m.id === c.muro)?.sala ?? '';

export class Visor {
  private cuadros: Cuadro[];
  private capa: HTMLElement;
  private caja: HTMLElement;
  private modo: Modo = null;
  private indice = 0;
  private ultimoFoco: Element | null = null;
  private abiertoEn = 0;

  constructor(raiz: HTMLElement, cuadros: Cuadro[]) {
    this.cuadros = ordenar(cuadros);
    this.caja = h('div', { class: 'visor__caja', role: 'dialog', 'aria-modal': 'true' });
    this.capa = h(
      'div',
      {
        class: 'visor',
        hidden: true,
        onclick: (e: Event) => {
          // (ignora el "clic fantasma" del mismo toque que abrió el visor en celular)
          if (e.target === this.capa && performance.now() - this.abiertoEn > 400) this.cerrar();
        },
      },
      this.caja,
    );
    raiz.append(this.capa);

    bus.on('cuadro:abrir', (id) => this.abrirCuadro(id));
    bus.on('artista:abrir', () => this.abrirArtista());
    window.addEventListener('keydown', (e) => this.teclado(e));
  }

  get abierto(): boolean {
    return this.modo !== null;
  }

  // ------------------------------------------------------------ abrir / cerrar
  private mostrar(modo: Exclude<Modo, null>, contenido: HTMLElement): void {
    if (!this.modo) {
      this.ultimoFoco = document.activeElement;
      bus.emit('pausa', true);
    }
    this.modo = modo;
    this.abiertoEn = performance.now();
    this.caja.className = `visor__caja visor__caja--${modo}`;
    this.caja.replaceChildren(
      h('button', { class: 'visor__cerrar', type: 'button', 'aria-label': 'Cerrar', onclick: () => this.cerrar() }, '×'),
      contenido,
    );
    this.capa.hidden = false;
    this.capa.classList.remove('visor--visible');
    requestAnimationFrame(() => this.capa.classList.add('visor--visible'));
    (this.caja.querySelector('.visor__cerrar') as HTMLElement).focus({ preventScroll: true });
  }

  cerrar(): void {
    if (!this.modo) return;
    this.modo = null;
    this.capa.classList.remove('visor--visible');
    setTimeout(() => {
      if (!this.modo) this.capa.hidden = true;
    }, 220);
    bus.emit('pausa', false);
    if (this.ultimoFoco instanceof HTMLElement) this.ultimoFoco.blur();
    (document.activeElement as HTMLElement | null)?.blur?.();
  }

  // ------------------------------------------------------------ cuadro
  abrirCuadro(id: string): void {
    const i = this.cuadros.findIndex((c) => c.id === id);
    if (i < 0) return;
    this.indice = i;
    this.mostrar('cuadro', this.fichaCuadro(this.cuadros[i]));
  }

  private mover(delta: number): void {
    const n = this.cuadros.length;
    this.abrirCuadro(this.cuadros[(this.indice + delta + n) % n].id);
  }

  private fichaCuadro(c: Cuadro): HTMLElement {
    const img = h('img', { src: c.imagen, alt: c.titulo, class: 'obra__img', decoding: 'async' });
    const marco = h('div', { class: `marco marco--${c.marco}${c.forma === 'circulo' ? ' marco--circulo' : ''} cargando` }, img);
    img.addEventListener('load', () => marco.classList.remove('cargando'));
    img.addEventListener('error', () => marco.classList.replace('cargando', 'error'));

    const obra = h(
      'figure',
      {
        class: 'obra',
        title: 'Clic para ampliar',
        onclick: () => obra.classList.toggle('obra--ampliada'),
      },
      marco,
    );

    const datos: Array<[string, string | undefined]> = [
      ['Fecha', c.fecha],
      ['Técnica', c.tecnica],
      ['Medidas', c.medidas],
    ];

    const ficha = h(
      'aside',
      { class: 'ficha cedula' },
      h('p', { class: 'ficha__sala rotulo' }, salaDe(c)),
      h('h2', { class: 'ficha__titulo' }, c.titulo),
      MUSEO.artista ? h('p', { class: 'ficha__autora' }, MUSEO.artista) : null,
      h(
        'dl',
        { class: 'ficha__datos' },
        ...datos.filter(([, v]) => v).flatMap(([k, v]) => [h('dt', { class: 'rotulo' }, k), h('dd', {}, v!)]),
      ),
      c.descripcion ? h('p', { class: 'ficha__desc' }, c.descripcion) : null,
      h(
        'nav',
        { class: 'ficha__nav' },
        h('button', { class: 'boton boton--claro', type: 'button', onclick: () => this.mover(-1) }, '‹ Anterior'),
        h('span', { class: 'ficha__cuenta' }, `${this.indice + 1} / ${this.cuadros.length}`),
        h('button', { class: 'boton boton--claro', type: 'button', onclick: () => this.mover(1) }, 'Siguiente ›'),
      ),
    );

    return h('div', { class: 'visor__cuadro' }, obra, ficha);
  }

  // ------------------------------------------------------------ artista
  abrirArtista(): void {
    const contenido = h(
      'div',
      { class: 'placa cedula' },
      h('p', { class: 'ficha__sala rotulo' }, 'Acerca de la artista'),
      h('h2', { class: 'placa__nombre' }, MUSEO.artista || 'La artista'),
      MUSEO.nombreCompleto ? h('p', { class: 'placa__completo' }, MUSEO.nombreCompleto) : null,
      ...MUSEO.biografia.map((p) => h('p', { class: 'placa__texto' }, p)),
      MUSEO.dedicatoria ? h('p', { class: 'placa__dedicatoria' }, MUSEO.dedicatoria) : null,
      h(
        'div',
        { class: 'placa__acciones' },
        h(
          'button',
          { class: 'boton boton--claro', type: 'button', onclick: () => this.abrirCatalogo() },
          `Ver las ${this.cuadros.length} obras`,
        ),
      ),
    );
    this.mostrar('artista', contenido);
  }

  // ------------------------------------------------------------ catálogo
  abrirCatalogo(): void {
    const salas = [...new Set(this.cuadros.map(salaDe))];
    const contenido = h(
      'div',
      { class: 'catalogo cedula' },
      h('p', { class: 'ficha__sala rotulo' }, 'Catálogo'),
      h('h2', { class: 'ficha__titulo' }, 'Toutes les œuvres'),
      h('p', { class: 'ficha__autora' }, `Todas las obras de ${MUSEO.artista || 'la artista'}`),
      ...salas.flatMap((sala) => [
        h('h3', { class: 'catalogo__sala' }, sala),
        h('p', { class: 'catalogo__sub rotulo' }, SALAS.find((x) => x.nombre === sala)?.sub ?? ''),
        h(
          'ul',
          { class: 'catalogo__grid' },
          ...this.cuadros
            .filter((c) => salaDe(c) === sala)
            .map((c) =>
              h(
                'li',
                {},
                h(
                  'button',
                  { class: 'catalogo__item', type: 'button', onclick: () => this.abrirCuadro(c.id) },
                  h('span', { class: `catalogo__mini marco--${c.marco}${c.forma === 'circulo' ? ' marco--circulo' : ''}` }, h('img', { src: c.imagen, alt: '', loading: 'lazy' })),
                  h('span', { class: 'catalogo__titulo' }, c.titulo),
                  c.fecha ? h('span', { class: 'catalogo__fecha' }, c.fecha) : null,
                ),
              ),
            ),
        ),
      ]),
    );
    this.mostrar('catalogo', contenido);
  }

  // ------------------------------------------------------------ teclado
  private teclado(e: KeyboardEvent): void {
    if (!this.modo || e.repeat || performance.now() - this.abiertoEn < 200) return;
    const k = e.key.toLowerCase();
    if (k === 'escape' || (k === 'e' && this.modo === 'cuadro')) {
      e.preventDefault();
      this.cerrar();
    } else if (this.modo === 'cuadro' && (k === 'arrowright' || k === 'd')) {
      e.preventDefault();
      this.mover(1);
    } else if (this.modo === 'cuadro' && (k === 'arrowleft' || k === 'a')) {
      e.preventDefault();
      this.mover(-1);
    }
  }
}
