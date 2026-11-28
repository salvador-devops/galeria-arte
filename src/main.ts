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
}

iniciar();
