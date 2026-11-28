import Phaser from 'phaser';
import { crearDecor } from '../art/decor';
import { crearTexturaPersonaje, PJ_H, QUIETA } from '../art/personaje';
import { crearTileset, T, TILE } from '../art/tiles';
import { colocar, type Colocacion } from '../data/colocacion';
import { DECOR, INICIO, MUROS, PLANO, SALAS, VENTANAS } from '../data/mapa';
import type { Cuadro, Marco } from '../data/tipos';
import { bus } from '../ui/bus';

const VELOCIDAD = 72;

const COLORES_MARCO: Record<Marco, { base: number; luz: number; sombra: number }> = {
  dorado: { base: 0xd4a24c, luz: 0xf3d488, sombra: 0x8f6a24 },
  madera: { base: 0x7a4a2c, luz: 0xa56d45, sombra: 0x4c2c19 },
  negro: { base: 0x2a2228, luz: 0x4d434b, sombra: 0x110d10 },
  blanco: { base: 0xf1ede4, luz: 0xffffff, sombra: 0xbdb5a6 },
};

interface CuadroEnEscena {
  cuadro: Cuadro;
  col: Colocacion;
  resalte: Phaser.GameObjects.Graphics;
}

type Cercano = { tipo: 'cuadro'; item: CuadroEnEscena } | { tipo: 'artista' } | null;

/** Reduce una imagen grande a miniatura con buena calidad (reducciones a la mitad sucesivas). */
function miniatura(img: HTMLImageElement | HTMLCanvasElement, w: number, h: number, redondo = false): HTMLCanvasElement {
  let fuente: HTMLImageElement | HTMLCanvasElement = img;
  let sw = img.width;
  let sh = img.height;
  while (sw / 2 > w * 1.5 && sh / 2 > h * 1.5) {
    const c = document.createElement('canvas');
    c.width = Math.round(sw / 2);
    c.height = Math.round(sh / 2);
    const cx = c.getContext('2d')!;
    cx.imageSmoothingQuality = 'high';
    cx.drawImage(fuente, 0, 0, c.width, c.height);
    fuente = c;
    sw = c.width;
    sh = c.height;
  }
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  if (redondo) {
    ctx.beginPath();
    ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
    ctx.clip();
  }
  ctx.drawImage(fuente, 0, 0, w, h);
  return out;
}

export class MuseoScene extends Phaser.Scene {
  private cuadros: Cuadro[] = [];
  private enEscena: CuadroEnEscena[] = [];
  private jugadora!: Phaser.Types.Physics.Arcade.SpriteWithDynamicBody;
  private sombra!: Phaser.GameObjects.Image;
  private burbuja!: Phaser.GameObjects.Image;
  private teclas!: Record<string, Phaser.Input.Keyboard.Key>;
  private direccion: 'abajo' | 'arriba' | 'lado' = 'arriba';
  private pausada = true;
  private reanudadaEn = 0;
  private cercano: Cercano = null;
  private salaActual = '';
  private vectorTactil = { x: 0, y: 0 };
  /** Tocar/clic en el piso: camina hacia ese punto. */
  private destino: { x: number; y: number } | null = null;
  private atorada = 0;
  private pedestal = { x: 0, y: 0 };
  private limpiar: Array<() => void> = [];

  constructor() {
    super('museo');
  }

  init(data: { cuadros: Cuadro[] }): void {
    this.cuadros = data.cuadros ?? [];
  }

  preload(): void {
    this.cuadros.forEach((c) => this.load.image(`cuadro-${c.id}`, c.imagen));
    this.load.on('loaderror', (archivo: Phaser.Loader.File) => console.warn('No se pudo cargar', archivo.src));
  }

  create(): void {
    crearTileset(this);
    crearTexturaPersonaje(this);
    crearDecor(this);

    const capa = this.crearMapa();
    const ancho = PLANO[0].length * T;
    const alto = PLANO.length * T;
    this.physics.world.setBounds(0, 0, ancho, alto);

    this.crearCuadros();
    this.crearVentanales();
    const obstaculos = this.crearDecoracion();

    // --- Ella ---
    const x0 = INICIO.x * T;
    const y0 = INICIO.y * T;
    this.sombra = this.add.image(x0, y0, 'sombra').setOrigin(0.5, 0.5);
    this.jugadora = this.physics.add.sprite(x0, y0, 'personaje', QUIETA.arriba);
    this.jugadora.setOrigin(0.5, 1);
    this.jugadora.body.setSize(10, 6).setOffset(3, PJ_H - 6);
    this.jugadora.setCollideWorldBounds(true);
    this.physics.add.collider(this.jugadora, capa);
    this.physics.add.collider(this.jugadora, obstaculos);

    this.burbuja = this.add.image(0, 0, 'burbuja').setOrigin(0.5, 1).setVisible(false).setDepth(10000);
    this.tweens.add({ targets: this.burbuja, scaleX: 0.55, duration: 520, yoyo: true, repeat: -1, ease: 'Sine.inOut' });

    // --- Cámara ---
    const cam = this.cameras.main;
    cam.setBackgroundColor('#0b0e1a');
    cam.setRoundPixels(true);
    cam.startFollow(this.jugadora, true, 0.12, 0.12, 0, 10);
    this.ajustarCamara();
    this.scale.on('resize', this.ajustarCamara, this);

    // --- Controles ---
    const kb = this.input.keyboard!;
    this.teclas = kb.addKeys('W,A,S,D,UP,DOWN,LEFT,RIGHT,SPACE') as Record<string, Phaser.Input.Keyboard.Key>;
    kb.disableGlobalCapture();
    // Acción: escuchamos el evento (y no sólo el estado) para no perder toques muy rápidos
    kb.on('keydown', (ev: KeyboardEvent) => {
      if (ev.repeat) return;
      if (ev.code === 'KeyE' || ev.code === 'Space' || ev.code === 'Enter' || ev.code === 'NumpadEnter') this.interactuar();
    });

    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.pausada) return;
      this.destino = { x: p.worldX, y: p.worldY + 4 };
      this.atorada = 0;
    });

    this.limpiar.push(
      bus.on('pausa', (p) => this.setPausa(p)),
      bus.on('accion', () => this.interactuar()),
      bus.on('mover', (v) => (this.vectorTactil = v)),
    );
    this.events.once('shutdown', () => this.limpiar.forEach((f) => f()));

    this.actualizarSala(true);
  }

  // ---------------------------------------------------------------- mapa
  private crearMapa(): Phaser.Tilemaps.TilemapLayer {
    const H = PLANO.length;
    const W = PLANO[0].length;
    const en = (x: number, y: number) => (y < 0 || y >= H || x < 0 || x >= W ? '#' : PLANO[y][x]);

    const datos = PLANO.map((fila, y) =>
      [...fila].map((ch, x) => {
        switch (ch) {
          case 'W':
            return TILE.MURO_TOPE;
          case 'F':
            if (en(x, y - 1) !== 'F') return TILE.MURO_ALTO;
            if (en(x, y + 1) !== 'F') return TILE.MURO_BAJO;
            return TILE.MURO_MEDIO;
          case 'c': {
            let b = 0;
            if (en(x, y - 1) === 'c') b |= 1;
            if (en(x + 1, y) === 'c') b |= 2;
            if (en(x, y + 1) === 'c') b |= 4;
            if (en(x - 1, y) === 'c') b |= 8;
            return TILE.ALFOMBRA + b;
          }
          case 'D':
            return TILE.TAPETE_ENTRADA;
          case 'L':
            return TILE.PUERTA_IZQ;
          case 'R':
            return TILE.PUERTA_DER;
          case '.':
            return (x * 7 + y * 3) % 5 < 2 ? TILE.PISO_B : TILE.PISO_A;
          default:
            return TILE.VACIO;
        }
      }),
    );

    const mapa = this.make.tilemap({ data: datos, tileWidth: T, tileHeight: T });
    const tileset = mapa.addTilesetImage('tileset', 'tileset', T, T, 0, 0)!;
    const capa = mapa.createLayer(0, tileset, 0, 0) as Phaser.Tilemaps.TilemapLayer;
    capa.setCollision([
      TILE.VACIO,
      TILE.MURO_TOPE,
      TILE.MURO_ALTO,
      TILE.MURO_MEDIO,
      TILE.MURO_BAJO,
      TILE.PUERTA_IZQ,
      TILE.PUERTA_DER,
    ]);
    capa.setDepth(0);
    return capa;
  }

  // ---------------------------------------------------------------- cuadros
  private crearCuadros(): void {
    for (const cuadro of this.cuadros) {
      const clave = `cuadro-${cuadro.id}`;
      const tex = this.textures.exists(clave) ? this.textures.get(clave) : null;
      const img = tex?.getSourceImage() as HTMLImageElement | undefined;
      const proporcion = img && img.width ? img.width / img.height : 4 / 3;
      const col = colocar(cuadro, proporcion);
      if (!col) continue;

      const { x, y, w, h, iw, ih, grosor } = col;
      const c = COLORES_MARCO[cuadro.marco];

      // luz del cuadro sobre la pared
      this.add
        .image(x + w / 2, y - 6, 'luz-cuadro')
        .setOrigin(0.5, 0)
        .setDisplaySize(w + 26, h + 18)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.75)
        .setDepth(1);

      const g = this.add.graphics().setDepth(2);
      const redondo = cuadro.forma === 'circulo';
      const cx = x + w / 2;
      const cy = y + h / 2;
      const R = w / 2;
      if (redondo) {
        // sombra, contorno y marco circular con luz arriba-izquierda
        g.fillStyle(0x3a2633, 0.22).fillCircle(cx + 1, cy + 2, R);
        g.fillStyle(0x2b1d2e, 1).fillCircle(cx, cy, R + 1);
        g.fillStyle(c.sombra, 1).fillCircle(cx + 0.5, cy + 0.5, R - 0.5);
        g.fillStyle(c.luz, 1).fillCircle(cx - 0.5, cy - 0.5, R - 0.5);
        g.fillStyle(c.base, 1).fillCircle(cx, cy, R - 1);
        g.fillStyle(0x2b1d2e, 0.6).fillCircle(cx, cy, R - grosor + 0.5);
      } else {
        // sombra en la pared
        g.fillStyle(0x3a2633, 0.22).fillRect(x + 1, y + 2, w, h);
        // marco
        g.fillStyle(0x2b1d2e, 1).fillRect(x - 1, y - 1, w + 2, h + 2);
        g.fillStyle(c.base, 1).fillRect(x, y, w, h);
        g.fillStyle(c.luz, 1).fillRect(x, y, w, 1).fillRect(x, y, 1, h);
        g.fillStyle(c.sombra, 1)
          .fillRect(x, y + h - 1, w, 1)
          .fillRect(x + w - 1, y, 1, h);
        if (cuadro.marco === 'dorado' && grosor >= 3) {
          g.fillStyle(c.luz, 1);
          for (let k = x + 3; k < x + w - 3; k += 4) g.fillRect(k, y + 1, 1, 1).fillRect(k, y + h - 2, 1, 1);
        }
      }
      // placa con el título (decorativa)
      g.fillStyle(0x2b1d2e, 1).fillRect(cx - 4, y + h + 2, 8, 4);
      g.fillStyle(0xd9b25a, 1).fillRect(cx - 3, y + h + 3, 6, 2);

      // pintura (miniatura de la imagen real)
      if (img && img.width) {
        const claveMini = `mini-${cuadro.id}`;
        if (this.textures.exists(claveMini)) this.textures.remove(claveMini);
        this.textures.addCanvas(claveMini, miniatura(img, iw, ih, redondo));
        this.add.image(x + grosor, y + grosor, claveMini).setOrigin(0, 0).setDepth(3);
      } else if (redondo) {
        g.fillStyle(0xd8cfc0, 1).fillCircle(cx, cy, iw / 2);
      } else {
        g.fillStyle(0xd8cfc0, 1).fillRect(x + grosor, y + grosor, iw, ih);
      }

      // lámpara de galería
      this.add
        .image(x + w / 2, y - 2, 'lampara')
        .setOrigin(0.5, 1)
        .setDepth(4);

      // resalte cuando ella está cerca
      const resalte = this.add.graphics().setDepth(5).setVisible(false);
      resalte.lineStyle(1, 0xecd28f, 1);
      if (redondo) resalte.strokeCircle(cx, cy, R + 2.5);
      else resalte.strokeRect(x - 2.5, y - 2.5, w + 5, h + 5);
      this.tweens.add({ targets: resalte, alpha: 0.25, duration: 520, yoyo: true, repeat: -1 });

      // clic / toque directo sobre el cuadro
      const zona = this.add.zone(x + w / 2, y + h / 2, w + 4, h + 4).setInteractive({ useHandCursor: true });
      zona.on('pointerup', () => {
        if (!this.pausada) bus.emit('cuadro:abrir', cuadro.id);
      });

      this.enEscena.push({ cuadro, col, resalte });
    }
  }

  // ---------------------------------------------------------------- ventanales
  private crearVentanales(): void {
    for (const v of VENTANAS) {
      const muro = MUROS.find((m) => m.id === v.muro);
      if (!muro) continue;
      const cx = (muro.x + v.posicion) * T;
      const arriba = muro.filaCara * T + 5;
      const piso = (muro.filaCara + muro.altoCara) * T;
      this.add.image(cx, arriba, 'ventanal').setOrigin(0.5, 0).setDepth(2);
      const luna = this.add
        .image(cx, piso - 1, 'luz-luna')
        .setOrigin(0.5, 0)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.9)
        .setDepth(1);
      this.tweens.add({ targets: luna, alpha: 0.65, duration: 3200, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
    }
  }

  // ---------------------------------------------------------------- decoración
  private crearDecoracion(): Phaser.Physics.Arcade.StaticGroup {
    const grupo = this.physics.add.staticGroup();
    const choque = (x: number, y: number, w: number, h: number) => {
      const z = this.add.zone(x + w / 2, y + h / 2, w, h);
      this.physics.add.existing(z, true);
      grupo.add(z);
    };

    for (const d of DECOR) {
      const bx = d.x * T;
      const base = (d.y + 1) * T;
      if (d.tipo === 'planta') {
        this.add.image(bx + 8, base, 'planta').setOrigin(0.5, 1).setDepth(base);
        choque(bx + 3, base - 6, 10, 6);
      } else if (d.tipo === 'banca') {
        this.add.image(bx, base - 1, 'banca').setOrigin(0, 1).setDepth(base);
        choque(bx + 1, base - 10, 30, 9);
      } else if (d.tipo === 'candelabro') {
        this.add.image(bx + 8, base, 'candelabro').setOrigin(0.5, 1).setDepth(base);
        choque(bx + 5, base - 4, 6, 4);
        const luz = this.add
          .image(bx + 8, base - 24, 'luz-vela')
          .setBlendMode(Phaser.BlendModes.ADD)
          .setScale(1.3)
          .setDepth(base + 1);
        this.tweens.add({
          targets: luz,
          alpha: { from: 1, to: 0.7 },
          scale: { from: 1.3, to: 1.22 },
          duration: 420 + Math.random() * 300,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.inOut',
        });
      } else if (d.tipo === 'cordon') {
        this.add.image(bx, base, 'cordon').setOrigin(0, 1).setDepth(base);
        choque(bx + 1, base - 4, 46, 4);
      } else if (d.tipo === 'pedestal') {
        const img = this.add.image(bx + 8, base, 'pedestal').setOrigin(0.5, 1).setDepth(base);
        choque(bx + 3, base - 5, 10, 5);
        this.pedestal = { x: bx + 8, y: base };
        img.setInteractive({ useHandCursor: true }).on('pointerup', () => {
          if (!this.pausada) bus.emit('artista:abrir');
        });
      }
    }
    return grupo;
  }

  // ---------------------------------------------------------------- cámara
  private ajustarCamara(): void {
    const cam = this.cameras.main;
    const { width, height } = this.scale;
    const zoom = Phaser.Math.Clamp(Math.floor(Math.min(width / (20 * T), height / (13 * T))), 2, 5);
    cam.setZoom(zoom);
    const anchoMapa = PLANO[0].length * T;
    const altoMapa = PLANO.length * T;
    const vistaW = width / zoom;
    const vistaH = height / zoom;
    // Si la vista es más grande que el museo, lo centramos.
    const bx = vistaW > anchoMapa ? -(vistaW - anchoMapa) / 2 : 0;
    const by = vistaH > altoMapa ? -(vistaH - altoMapa) / 2 : 0;
    cam.setBounds(bx, by, Math.max(anchoMapa, vistaW), Math.max(altoMapa, vistaH));
  }

  // ---------------------------------------------------------------- estado
  private setPausa(p: boolean): void {
    this.pausada = p;
    const kb = this.input.keyboard!;
    if (p) {
      this.destino = null;
      this.jugadora?.setVelocity(0, 0);
      kb.disableGlobalCapture();
    } else {
      kb.resetKeys();
      kb.enableGlobalCapture();
      this.reanudadaEn = performance.now();
    }
  }

  private interactuar(): void {
    // ignora la misma tecla que acaba de cerrar el visor
    if (this.pausada || !this.cercano || performance.now() - this.reanudadaEn < 250) return;
    if (this.cercano.tipo === 'cuadro') bus.emit('cuadro:abrir', this.cercano.item.cuadro.id);
    else bus.emit('artista:abrir');
  }

  private actualizarSala(forzar = false): void {
    const fila = Math.floor((this.jugadora.y - 1) / T);
    const col = Math.floor(this.jugadora.x / T);
    const sala = SALAS.find((s) => fila >= s.y0 && fila <= s.y1 && col >= s.x0 && col <= s.x1);
    if (sala && (sala.nombre !== this.salaActual || forzar)) {
      this.salaActual = sala.nombre;
      bus.emit('sala', { nombre: sala.nombre, sub: sala.sub });
    }
  }

  private buscarCercano(): Cercano {
    const px = this.jugadora.x;
    const py = this.jugadora.y;
    let mejor: CuadroEnEscena | null = null;
    let mejorDist = Infinity;
    for (const item of this.enEscena) {
      const { x, w, yPiso } = item.col;
      if (px < x - 5 || px > x + w + 5) continue;
      if (py < yPiso || py > yPiso + 26) continue;
      const d = Math.abs(px - (x + w / 2));
      if (d < mejorDist) {
        mejorDist = d;
        mejor = item;
      }
    }
    if (mejor) return { tipo: 'cuadro', item: mejor };
    if (Phaser.Math.Distance.Between(px, py, this.pedestal.x, this.pedestal.y + 4) < 20) return { tipo: 'artista' };
    return null;
  }

  update(): void {
    if (!this.jugadora) return;
    const k = this.teclas;
    let vx = 0;
    let vy = 0;

    if (!this.pausada) {
      if (k.LEFT.isDown || k.A.isDown) vx -= 1;
      if (k.RIGHT.isDown || k.D.isDown) vx += 1;
      if (k.UP.isDown || k.W.isDown) vy -= 1;
      if (k.DOWN.isDown || k.S.isDown) vy += 1;
      if (vx === 0 && vy === 0) {
        vx = this.vectorTactil.x;
        vy = this.vectorTactil.y;
      }
      if (vx !== 0 || vy !== 0) {
        this.destino = null;
      } else if (this.destino) {
        const dx = this.destino.x - this.jugadora.x;
        const dy = this.destino.y - this.jugadora.y;
        if (Math.hypot(dx, dy) < 3) {
          this.destino = null;
        } else {
          vx = dx;
          vy = dy;
          // si choca con algo y no avanza, se detiene
          const b = this.jugadora.body;
          if (Math.abs(b.deltaX()) + Math.abs(b.deltaY()) < 0.2) this.atorada++;
          else this.atorada = 0;
          if (this.atorada > 12) this.destino = null;
        }
      }
    }

    const len = Math.hypot(vx, vy);
    if (len > 0) {
      vx /= len;
      vy /= len;
    }
    this.jugadora.setVelocity(vx * VELOCIDAD, vy * VELOCIDAD);

    // animación según la dirección dominante
    if (len > 0) {
      if (Math.abs(vx) > Math.abs(vy)) {
        this.direccion = 'lado';
        this.jugadora.setFlipX(vx > 0);
        this.jugadora.anims.play('caminar-lado', true);
      } else {
        this.direccion = vy < 0 ? 'arriba' : 'abajo';
        this.jugadora.setFlipX(false);
        this.jugadora.anims.play(vy < 0 ? 'caminar-arriba' : 'caminar-abajo', true);
      }
    } else {
      this.jugadora.anims.stop();
      this.jugadora.setFrame(QUIETA[this.direccion]);
    }

    this.jugadora.setDepth(this.jugadora.y);
    this.sombra.setPosition(this.jugadora.x, this.jugadora.y - 1).setDepth(this.jugadora.y - 0.5);

    // ¿Qué tiene cerca?
    const cercano = this.buscarCercano();
    const antes = this.cercano;
    const cambio =
      (antes?.tipo ?? null) !== (cercano?.tipo ?? null) ||
      (antes?.tipo === 'cuadro' && cercano?.tipo === 'cuadro' && antes.item !== cercano.item);
    if (cambio) {
      if (antes?.tipo === 'cuadro') antes.item.resalte.setVisible(false);
      if (cercano?.tipo === 'cuadro') cercano.item.resalte.setVisible(true);
      this.cercano = cercano;
      bus.emit(
        'cercania',
        cercano?.tipo === 'cuadro'
          ? { tipo: 'cuadro', id: cercano.item.cuadro.id, titulo: cercano.item.cuadro.titulo }
          : cercano?.tipo === 'artista'
            ? { tipo: 'artista', titulo: 'la placa de Gaby' }
            : null,
      );
    }
    this.burbuja.setVisible(!!cercano && !this.pausada);
    if (cercano) this.burbuja.setPosition(Math.round(this.jugadora.x), Math.round(this.jugadora.y - PJ_H - 2));

    this.actualizarSala();
  }
}
