import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/cormorant-garamond/latin-600.css';
import '@fontsource/cormorant-garamond/latin-400-italic.css';
import './style.css';

import Phaser from 'phaser';
import { MUSEO } from './config/museo';
import { StoreLocal } from './data/store';
import { MuseoScene } from './scenes/MuseoScene';
import { crearHud } from './ui/hud';
import { crearPortada } from './ui/portada';
import { crearControlesTactiles } from './ui/tactil';
import { Visor } from './ui/visor';

/** Si algo falla en un celular, lo mostramos en pantalla para poder mandar captura. */
function mostrarError(msg: string): void {
  let caja = document.querySelector<HTMLElement>('.error-juego');
  if (!caja) {
    caja = document.createElement('div');
    caja.className = 'error-juego';
    document.body.append(caja);
  }
  caja.textContent = `Algo falló (manda captura de esto):\n${msg}\n${navigator.userAgent}`;
}
window.addEventListener('error', (e) => mostrarError(`${e.message} @ ${e.filename}:${e.lineno}`));
window.addEventListener('unhandledrejection', (e) => mostrarError(String(e.reason?.stack ?? e.reason)));

async function iniciar(): Promise<void> {
  document.title = `${MUSEO.titulo} · Galerie de ${MUSEO.firma}`;
  const store = new StoreLocal();
  const cuadros = await store.cargarCuadros();

  const ui = document.getElementById('ui')!;
  const visor = new Visor(ui, cuadros);
  crearHud(ui, visor);
  crearControlesTactiles(ui);
  crearPortada(ui, cuadros.length);

  const juego = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'juego',
    backgroundColor: '#0b0e1a',
    pixelArt: true,
    roundPixels: true,
    scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
    physics: { default: 'arcade', arcade: { debug: false } },
    banner: false,
  });
  juego.scene.add('museo', MuseoScene, true, { cuadros });
  (window as unknown as { __juego: Phaser.Game }).__juego = juego;
}

iniciar();
