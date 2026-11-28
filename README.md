# 🎨 Recuerdos del Alma — museo digital

Un museo 2D estilo RPG (tipo Stardew Valley / Pokémon) con estética **Nuit à Paris** —muros azul medianoche, oro,
parquet de nogal y ventanales a París de noche— hecho para una artista: recorres sus salas con su personaje,
te acercas a un cuadro y se abre en grande con toda su ficha a un lado.

Hecho con **Phaser 4 + TypeScript + Vite**, tipografía Cormorant Garamond. Todo el pixel art (personaje, pisos, muros, plantas, bancas) se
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
  muro, posición, tamaño (`chico`, `mediano`, `grande`) y forma (`circulo` para lienzos redondos). La proporción de la foto se respeta sola.
- **Salas, muros, ventanales y decoración:** `src/data/mapa.ts` (el plano está dibujado con letras, una por tile).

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

- [x] **Fase 1** — Museo navegable: Vestíbulo, Sala Principal y Sala de los Gansos; su personaje; 16 de sus cuadros
      (rectangulares y redondos) con marcos y luz; visor con ficha; catálogo; versión para celular.
- [ ] **Fase 2** — Modo curadora: ella inicia sesión, sube cuadros, los arrastra al muro, elige marco y llena la ficha (Supabase: auth + storage + base de datos).
- [ ] **Fase 3** — Multijugador: invitar gente y verse caminar en tiempo real (Supabase Realtime), con nombres y reacciones.
- [x] **Rediseño Nuit à Paris** — salas con nombre en francés, portada tipo cartel de exposición, cédulas de museo,
      ventanales con la Torre Eiffel, candelabros, cordones de terciopelo y vista previa para compartir (`public/og.jpg`).
- [ ] **Fase 4** — Detalles: música, sonidos de pasos, sala secreta, easter eggs dentales 🦷.

Las imágenes de los cuadros salieron de capturas de sus historias: se enderezaron (corrección de perspectiva),
se recortaron, se les quitó el texto encima y se exportaron en WebP. Cuando ella suba fotos escaneadas se verán todavía mejor.
Los títulos, técnicas y descripciones están pendientes ("Sin título"); la fecha es el año en que lo publicó.
