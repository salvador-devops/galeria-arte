# 🎨 Museo Digital

Un museo 2D estilo RPG (tipo Stardew Valley / Pokémon) hecho para una artista: recorres sus salas con su personaje,
te acercas a un cuadro y se abre en grande con toda su ficha a un lado.

Hecho con **Phaser 4 + TypeScript + Vite**. Todo el pixel art (personaje, pisos, muros, plantas, bancas) se
genera por código, así que no hay que descargar assets.

## Cómo correrlo

```bash
npm install
npm run dev      # abre http://localhost:5173
npm run build    # genera /dist listo para subir a GitHub Pages, Vercel o Netlify
```

## Controles

| Acción             | Teclado               | Celular              |
| ------------------ | --------------------- | -------------------- |
| Caminar            | WASD o flechas        | Cruceta en pantalla  |
| Ver cuadro / placa | E, Espacio o Enter    | Botón Ⓐ o tocar el cuadro |
| Cerrar             | Esc o E               | ✕ o tocar afuera     |
| Anterior / siguiente | ← → (con el visor abierto) | Botones de la ficha |

## Personalizarlo

- **Su nombre, biografía y dedicatoria:** `src/config/museo.ts`
- **Colores de su personaje** (pelo, piel, ropa…): `AVATAR` en `src/config/museo.ts`
- **Cuadros:** pon las fotos en `public/cuadros/` y edita `src/data/cuadros.ts`.
  Cada cuadro tiene título, fecha, técnica, medidas, descripción, marco (`dorado`, `madera`, `negro`, `blanco`),
  muro, posición y tamaño (`chico`, `mediano`, `grande`). La proporción de la foto se respeta sola.
- **Salas y muros:** `src/data/mapa.ts` (el plano está dibujado con letras, una por tile).

## Estructura

```
src/
  art/          pixel art generado por código (personaje, tiles, decoración)
  config/       nombre, textos y colores
  data/         cuadros, plano del museo, cálculo de dónde cuelga cada cuadro
  scenes/       la escena del museo (Phaser)
  ui/           portada, HUD, visor de cuadros, catálogo y controles táctiles (HTML/CSS)
```

## Hoja de ruta

- [x] **Fase 1** — Museo navegable: dos salas, su personaje, cuadros con marcos y luz, visor con ficha, catálogo, celular.
- [ ] **Fase 2** — Modo curadora: ella inicia sesión, sube cuadros, los arrastra al muro, elige marco y llena la ficha (Supabase: auth + storage + base de datos).
- [ ] **Fase 3** — Multijugador: invitar gente y verse caminar en tiempo real (Supabase Realtime), con nombres y reacciones.
- [ ] **Fase 4** — Detalles: música, sonidos de pasos, sala secreta, easter eggs dentales 🦷.

Los cuadros incluidos son **de ejemplo** (generados con `scripts/generar-cuadros-ejemplo.py`) hasta tener las fotos de los reales.
