# CLAUDE.md — Mythos y Glasswing

## Presentation Overview

Charla de Dani Lupión (PauseAI España) sobre Claude Mythos Preview y el Project Glasswing de Anthropic: capacidades ofensivas emergentes, descubrimiento masivo de zero-days y la ventana transicional entre atacante y defensor. Impartida en AISafety España.

## Bilingual

- ES (canonical): `slides.md` → `slides/es/` · `pnpm dev` (3036) · `pnpm build`
- EN: `slides-en.md` → `slides/en/` · `pnpm dev:en` (3046)
- CA: `slides-ca.md` → `slides/ca/` · `pnpm dev:ca` (3136)
- GL: `slides-gl.md` → `slides/gl/` · `pnpm dev:gl` (3236)
- EU: `slides-eu.md` → `slides/eu/` · `pnpm dev:eu` (3336)
- All languages share `public/`, `style.css`, `vite.config.js`, `global-bottom.vue`, and `package.json`.
- Slide structure and click reveals mirror 1:1 between languages. Translation is mechanical — keep them in lockstep when editing.

## Key Details

- **Ponente**: Dani Lupión
- **Formato**: Charla + Q&A (duración por confirmar)
- **Audiencia**: Comunidad AISafety España — personas con background en AI safety, familiarizadas con conceptos como emergencia, alineamiento, dual-use. Técnicamente sofisticada.
- **Duración**: TBD
- **Fecha**: Mayo 2026
- **Lugar**: AISafety España
- **Idiomas**: Español (canónico), inglés, catalán, gallego y euskera
- **Tono**: Técnico pero accesible, factual, sin hedging. Enfoque AI safety + policy implications.

## Branding

- **Assets** (en `public/logos/`): `logo.png` (icono PauseAI), `logo-completo.png` (banner horizontal)
- **Footer**: PauseAI logo + pauseai.es (izquierda), AISafety España (derecha)
- **Theme**: dark (fondo navy #0f172a, acento orange #ff9416)

## Arco narrativo

1. Apertura: el hallazgo concreto (bug de OpenBSD de 27 años, miles de zero-days).
2. Qué es Mythos y por qué importa.
3. El punto clave: capacidades emergentes no entrenadas.
4. Glasswing como respuesta: despliegue defensivo controlado.
5. La ventana transicional — asimetría atacante/defensor.
6. Implicaciones para alignment y policy.
7. Qué puede hacer la comunidad AI safety.
8. Q&A.

## Session Structure

<!-- Pendiente de rellenar en sesiones posteriores. Formato esperado:

### Bloque 1: Titulo (~X min)
- Punto clave 1
- Punto clave 2
- Momento interactivo (si aplica)
-->

## Interactive Moments

<!-- Lista los momentos interactivos planeados, numerados, con el minuto aproximado. -->

## TODOs Before Presentation

- [ ] Definir duración exacta y formato con organizadores AISafety España
- [ ] Construir slides individuales en `slides/` (sesiones posteriores)
- [ ] Verificar todas las fuentes con `TODO source:` en slides/
- [ ] Generar QR code a pauseai.es en `public/qr-pauseai.png`
- [ ] Regenerar `qr-mythos.png` y `qr-share.png` para la nueva URL (`pauseai.es/presentaciones/mythos-ias-2026-05/en/` para la versión inglesa)

## Key Sources

### Anthropic — Mythos / Glasswing

- https://red.anthropic.com/2026/mythos-preview/
- https://www-cdn.anthropic.com/08ab9158070959f88f296514c21b7facce6f52bc.pdf
- https://www.anthropic.com/glasswing

<!-- Añadir más fuentes (papers, incidentes, policy) al construir el contenido. -->

## Scaffold notes

Scaffolding creado el 2026-04-19. Contenido pendiente — slides individuales se construirán en sesiones posteriores dentro de `slides/`.
