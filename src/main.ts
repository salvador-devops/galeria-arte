import '@fontsource/pixelify-sans/latin-400.css';
import '@fontsource/pixelify-sans/latin-700.css';
import '@fontsource/lora/latin-400.css';
import '@fontsource/lora/latin-400-italic.css';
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
  document.title = MUSEO.titulo;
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
    backgroundColor: '#1b1424',
    pixelArt: true,
    roundPixels: true,
    scale: { mode: Phaser.Scale.RESIZE, width: window.innerWidth, height: window.innerHeight },
    physics: { default: 'arcade', arcade: { debug: false } },
    banner: false,
  });
  juego.scene.add('museo', MuseoScene, true, { cuadros });
}

iniciar();
