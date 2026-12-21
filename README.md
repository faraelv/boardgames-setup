# Ronda Cero

PWA que guía la preparación de nuestros juegos de mesa según el número de jugadores, las expansiones y el modo de juego.

**App:** https://faraelv.github.io/boardgames-setup/

- Funciona sin conexión una vez instalada.
- Grupo de jugadores guardado en el móvil, con selector de «¿Quién juega?» y sorteo del orden.
- Lista de pasos con casillas, progreso, sorteos y preparaciones a mitad de partida (por ejemplo, al descubrir una especie en SETI).
- **Sortear juego** entre los que marques (con filtro rápido por número de jugadores).
- **Orden y equipos** desde la pantalla de inicio: sorteo del orden de turno o reparto aleatorio en N equipos equilibrados, con el grupo guardado e invitados puntuales.
- Cada juego de la lista lleva su portada en miniatura y un fondo suave del color de la portada (sin portada: inicial del juego).
- En cada guía, pestañas **Turno** (resumen de turno, ronda y fin de partida) o **Reglas** (para aprender a jugar, en capítulos) y **Puntos** (hoja de puntuación por categorías con recuento, calculadora por categoría y desempate).
- La pantalla no se apaga mientras sigues una guía. Las casillas marcadas y los puntos se guardan 4 h desde el último cambio (aguantan que Android cierre la app) y después la partida empieza de cero. Para volver atrás se usa el botón atrás del móvil.

## Copia para el PC (página de Claude)

Hay una copia de la app publicada como página de Claude para consultarla en el ordenador: https://claude.ai/artifact/3Y3srwMRfqrgfQ2sXKat2F (privada).

- `npm run artifact` construye `dist/` y prepara `artifact/` (sin service worker, manifest ni metas de móvil; `artifact/files.json` lista los ficheros que acompañan a la página).
- Cada vez que se publica un cambio en `main`, se vuelve a publicar `artifact/index.html` con esos ficheros en la misma página.
- El progreso y los puntos se guardan aparte en cada navegador: lo que marcas en el móvil no aparece en el PC.

## Instalar en el móvil

1. Abre la dirección de la app en **Chrome** (Android).
2. Menú ⋮ → **Instalar app** (o *Añadir a pantalla de inicio*).
3. Cuando haya una versión nueva, la app muestra un aviso: pulsa **Actualizar**.

## Estructura

| Carpeta | Contenido |
|---|---|
| `games/` | Un JSON por juego. **Es lo único que hay que tocar para añadir o corregir juegos.** |
| `schema/game.schema.json` | Formato que debe cumplir cada juego. |
| `src/` | La app: `index.html`, `app.js` (interfaz), `engine.js` (motor), `sw.js` (modo sin conexión), manifest e iconos. |
| `scripts/check.mjs` | Valida todos los juegos y genera la guía para todas las combinaciones de respuestas. |
| `scripts/build.mjs` | Construye `dist/`: copia la app, junta los juegos en `games.json` y versiona el service worker. |
| `.github/workflows/deploy.yml` | En cada push a `main`: valida, construye y publica en GitHub Pages. |

## Añadir un juego

1. Crea `games/<nombre-con-guiones>.json` a partir del manual del juego (mira `seti.json`, `heat.json` o `puerto-rico.json` como ejemplo).
2. `npm run check` — tiene que salir ✓ en todos los juegos.
3. Haz commit y push a `main`. GitHub valida y publica solo; los móviles reciben el juego la próxima vez que abren la app con conexión.

Si la validación falla, GitHub no publica nada y la app sigue como estaba.

Portada (opcional): `src/covers/<id>.webp` (cuadrada, ~192 px) y su tono en `src/covers/tints.json` (color apagado; la app lo mezcla al 15 % con el fondo).

Para ocultar un juego sin borrarlo, añádelo a `EXCLUDE` en `scripts/build.mjs`.

### Formato en resumen

- `players`: `{ "min", "max", "default" }`. Crea la variable `players`.
- `options`: preguntas previas (`boolean` o `choice`). Con `when` solo aparecen si aplican.
- `vars`: valores derivados por casos; el primero cuyo `when` se cumple gana. Se usan en textos como `{nombre}`.
- `sections` → `steps`: `text`, `who` (`table`, `eachPlayer`, `rival`, `firstPlayer`), `when`, `components`, `tip`, `warning`, `link`, `randomizer` (`firstPlayer`, `pick`, `dice`) y `substeps`.
- `group: true` en un paso: agrupa tareas sencillas en sus `substeps` (cada una con su `when`). Con un solo subpaso visible se muestra como paso normal; sin ninguno, desaparece. Úsalo para no inflar la lista con pasos triviales.
- `reference`: bloques `{ id, title, when?, items: [pasos] }` para la pestaña Turno.
- `rules` (opcional, sustituye a `reference` y la pestaña pasa a llamarse **Reglas**): capítulos `{ id, title, blocks }`. Cada bloque tiene `kind`: `text`, `cards` (fichas), `table` (`columns` + `rows`), `steps` (paso a paso con `phases` y botones Anterior/Siguiente) o `hand` (cartas que se tocan para ver su detalle). Los elementos admiten `text`, `list`, `options`, `after`, `tip`, `mode` (`sim`, `turn`, `one`) y **negrita** con `**así**`. Ejemplos: `old-kings-crown.json`, `concordia.json`.
- `scoring`: `{ categories: [{ id, label, help?, when?, negative? }], tiebreak?, notes?, rival?: { label, when? } }` para la pestaña Puntos. `negative` resta lo anotado; `rival` añade una columna para el bot en solitario. Una categoría con `inputs` es una calculadora: suma dato × `mult`, divide entre `divide` (hacia abajo) y multiplica por los datos con `factor` (p. ej. Vesta en Concordia).
- `events`: preparaciones durante la partida (se muestran aparte, en «Durante la partida»).
- Condiciones: `is`, `eq`, `in`, `gte`, `lte`, combinadas con `all`, `any` y `not`.
- Textos en español, **redactados con palabras propias** (no copiados del manual). Indica de dónde sale cada juego en `sources`.

## Desarrollo local

```bash
npm install
npm run check      # validar juegos
npm run serve      # construir y servir en http://localhost:4173
```

## Pendientes conocidos

- **SETI**: confirmar la composición de objetivos del Rival en las dificultades 2, 3 y 5.
- **Arquitectos**: valores de la cara 2 y solitario tomados de un resumen de reglas; confirmar con la caja.
- **Saboteur**: la guía es del Saboteur original (3–10 jugadores).
- **Faraway**: rango 2–6 jugadores asumido.
- **Heat**: sin hoja de puntos (los puntos de campeonato están en el reglamento avanzado, que no tenemos).
- **Puerto Rico (Festival)**: sus recompensas no se puntúan aparte (las 3 PV del edificio van en fichas de PV).
- **Wingspan**: sin modo solitario (el cuadernillo del Automubon no está en el proyecto).
- **Arnak**: la campaña de La expedición perdida no está incluida; solo partidas normales.
- **Lorenzo il Magnifico**: el PDF es escaneado; revisar la guía en la primera partida.
- **Dune: Imperium – Insurrección**: solo 3–4 jugadores (los suplementos de Rivales para 1–2 y de 6 jugadores no están en el proyecto).
- **La corona del viejo rey**: rango 2–4 asumido (el reglamento no lo indica) y sin modo solitario (va en otro cuadernillo).
- **Concordia**: la hoja de Inicio rápido (preparación) no está en el proyecto; la preparación sale de un resumen en línea y de lo que conocemos del juego. Revisar en la primera partida.
- **Ethnos (2.ª edición)**: manual solo en inglés; nombres de clanes y términos traducidos por nosotros (Grupo, Líder, Reserva de aliados, Era, Prestigio).
- **Terraforming Mars + Preludio**: el manual de Preludio está en inglés; términos traducidos por nosotros. Los proyectos estándar y sus costes salen del manual base.
- **Brass: Birmingham**: el PDF es escaneado (texto sacado por OCR); revisar la guía en la primera partida.
- **Rewild: Sudamérica**: manual solo en inglés; nombres de biomas y cartas traducidos por nosotros. El modo Experto se activa entero (sus 4 módulos se pueden usar por separado).
- **Everdell: Newleaf**: manual en inglés; los nombres de lugares y fichas de la expansión están traducidos por nosotros. Sin las cartas de evento especial detalladas.
- **Harmonies + Crescendo**: las puntuaciones de árboles, montañas y río salen de los iconos del manual (1/3/7 y 0-2-5-8-11-15). La tabla de soles del solitario no está copiada: se consulta en el cuadernillo.
- **The White Castle Duel**: el PDF es escaneado (OCR); la colocación fija de la primera partida remite a la imagen del reglamento.
- **Cerveza y Pan**: la hoja de puntos usa el total «menor de las dos columnas» (`scoring.total: "min"`).
