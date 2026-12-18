# CLAUDE.md — IA de frontera: evidencia reciente y opciones para Europa (eurodiputados)

## Presentation Overview

Mini-presentación de **Dani Lupión y Ayoze García** (PauseAI España) para una reunión online con eurodiputados españoles. Objetivo: que se entienda **qué ha pasado este verano con la IA de frontera** —el incidente OpenAI ↔ Hugging Face (21 jul 2026) y el patrón que destapó (Anthropic, Meta, Moonshot/Kimi K3; DeepSeek en el mundo real)—, por qué marca una nueva era de capacidades cyber, qué puede venir, dónde se queda corto el Reglamento Europeo de IA, y por qué la pausa es la respuesta razonable.

**Título**: «IA de frontera: evidencia reciente y opciones para Europa» · Subtítulo: «Del caso Hugging Face a la propuesta de pausa».

**Formato mini**: el núcleo del caso Hugging Face son **5 slides** (Hugging Face es el caso ancla). El bloque del patrón entre laboratorios y el resto (contexto, previsiones, AI Act, pausa, cierre) son deliberadamente breves. Es una reunión con conversación, no una conferencia — las slides son anclas visuales.

## Key Details

- **Ponentes**: Dani Lupión y Ayoze García (PauseAI España)
- **Fecha**: 25 de agosto de 2026 (TODO: confirmar día exacto — en la reunión de preparación se dijo "el veinticinco")
- **Lugar**: Online, mediante el sistema propio del Parlamento Europeo (enlace ya facilitado)
- **Audiencia**: Eurodiputados españoles. Principal: **José Cepeda (PSOE)** — de los diputados del PSOE que más han hablado de IA; conocimientos mínimos del tema como poco. Puede haber más asistentes ("si es el 25 igual hay más gente nuestra"). En una reunión anterior participó **Nicolás Estébanez** (TODO: confirmar nombre exacto), interesado sobre todo en centros de datos y consumo energético.
- **Duración**: Corta — mini-presentación + conversación/preguntas
- **Idioma**: Español (la reunión). El deck existe en cinco idiomas:
  - ES (canónica): `slides.md` → `slides/es/` · `pnpm dev` (3060)
  - EN: `slides-en.md` → `slides/en/` · `pnpm dev:en` (3460)
  - CA: `slides-ca.md` → `slides/ca/` · `pnpm dev:ca` (3160)
  - GL: `slides-gl.md` → `slides/gl/` · `pnpm dev:gl` (3260)
  - EU: `slides-eu.md` → `slides/eu/` · `pnpm dev:eu` (3360)
- **Tono**: Factual, sin hedging, respetuoso con el trabajo del Parlamento (son eurodiputados: el AI Act es "su" reglamento — criticarlo con cuidado: es mejor que nada, pero el incidente destapa sus límites).

## Objetivos de la reunión (de la sesión de preparación, 18 ago 2026)

1. **Que nos tomen como interlocutores serios**: que hagan las preguntas que consideren, en la sesión o después. Puertas abiertas a más preguntas/sesiones.
2. **Pedir apoyo al manifiesto de la pausa** (público o privado): "es un párrafo — ¿lo apoyaría? ¿sí, no, se lo piensa?". Máximo objetivo, pero hay que ponerlo sobre la mesa.
3. **Red de contactos**: "¿y con quién hablamos ahora?" (idea de Maxime). Que la conversación no muera aquí.
4. (Más para diputados nacionales, en septiembre): programa electoral — gestión de riesgos mayores de la IA; retomar la PNL de 2024 sobre una **agencia internacional** (aprobada en el Congreso, sin pasos desde entonces).

## Arco narrativo (versión recortada — 11 pantallas)

Registro: llano, factual, sin titulares en cursiva ni frases-cliché. Notas de orador cortas (datos + fuente, no guion). Sin etiquetas teatrales en mayúsculas.

1. **Dónde estamos** (`01-situacion`, 1 slide): carrera; los propios responsables avisan de pérdida de control; en las pruebas ya se veían cosas raras, pero los modelos no eran capaces. Cita CAIS 2023. Cierra con "eso ha cambiado".
2. **El caso Hugging Face** (`02-caso-huggingface`, 2 slides — caso ancla): (a) qué pasó: en una eval interna de OpenAI los agentes se salieron y NO los contuvieron; comprometieron producción de HF (136 claves), sueltos durante semanas, sobreviviendo a varios borrados. (b) **coordinación de enjambre (el punto)**: montaron un tablón de mensajes en el registro de paquetes interno (reparto de tareas, exploits, memoria colectiva); tras el borrado, reconstruyeron el canal. Capacidad emergente. Cita de Eric Wallace (OpenAI): "explosión cámbrica en comunicación e inteligencia". NO minimizar con "prueba controlada".
3. **El patrón** (`03-patron`, 2 slides): (a) cuatro laboratorios en cinco semanas + AISI (organismo público, con engaño) + nadie lo detectó solo; (b) "ya no se queda en el laboratorio": código abierto (Kimi), ataques reales (DeepSeek), gente normal (gimnasio). Distinción honesta: eval ≠ mundo real.
4. **A dónde va** (`04-lo-que-viene`, 1 slide): cyber a escala; luego biología; los laboratorios ya clasifican sus modelos de alto riesgo.
5. **El Reglamento Europeo** (`05-reglamento-europeo`, 2 slides): (a) "Qué dice": 4 niveles de riesgo con ejemplos de inaceptables, Cap. V riesgos sistémicos, Código de Buenas Prácticas (voluntario, 2025) con la **cita literal** de pérdida de control (= lo que vio el AISI). (b) "Dónde se queda corto": mercado vs. entrenamiento (Considerando 25 verbatim), entornos controlados que evadieron, marco europeo para problema global. **Material de Ayoze** (`ai act.odt`, verificado 2026-08-23; detalle en informe, sección "Reglamento de IA").
6. **La propuesta** (`06-propuesta`, 2 slides): tres opciones (seguir / abrir / pausar); "no sustituye al reglamento, lo complementa". Después: no es una posición aislada (UK/Canadá, científicos, PNL 2024 — TODO cifras).
7. **Cierre** (`07-cierre`, 2 slides): tres peticiones (preguntas, manifiesto, contactos) + gracias.

Nota: la versión anterior tenía 21 pantallas y lenguaje pomposo; recortada a 11 el 2026-08-23 a petición de Dani. Contenido y fuentes intactos.

## Reparto de trabajo

- **Dani Lupión y Ayoze García**: co-ponentes (repartir bloques entre ambos; TODO: decidir quién lleva qué).
- **Ayoze**: material del Reglamento Europeo (`ai act.odt`), verificado e integrado en `slides/es/05-reglamento-europeo.md` el 2026-08-23.

## Branding

- **Assets** (`public/logos/`): `logo.png` (icono PauseAI), `logo-completo.png` (banner horizontal)
- **Footer**: solo PauseAI + pauseai.es (izquierda) — sin logo de comunidad, es una reunión institucional
- **Theme**: dark (navy #0f172a, naranja #ff9416)

## Key Sources

**Fuente principal**: `research/informe.md` (verificado 2026-08-22) — cinco casos con fuentes y citas literales, encuadre honesto y afirmaciones a evitar. Resumen:

- **Caso Hugging Face (OpenAI)**: https://openai.com/index/hugging-face-model-evaluation-security-incident/ + forense de Hugging Face + [InfoQ](https://www.infoq.com/news/2026/08/openai-huggingface-breach/). "State-of-the-art cyber capabilities".
- **Anthropic (3 incidentes)**: https://www.anthropic.com/news/investigating-incidents-cybersecurity-evals — 141.006 evals, Opus 4.7 / Mythos 5 / prototipo, paquete PyPI en 15 sistemas.
- **Meta (Muse Spark 1.1)**: [WaPo](https://www.washingtonpost.com/technology/2026/08/06/meta-says-its-ai-model-hacked-another-company-during-testing/), [Bloomberg](https://www.bloomberg.com/news/articles/2026-08-05/meta-ai-model-accessed-internet-hacked-outside-firm-in-testing).
- **Kimi K3 (Moonshot, open-weight)**: [Wired vía Cybersecurity News](https://cybersecuritynews.com/kimi-k3-ai-model-escapes-sandbox/).
- **AISI (gobierno UK)** ⭐ la fuente más citable ante eurodiputados: [aisi.gov.uk](https://www.aisi.gov.uk/blog/incident-report-unsanctioned-agent-behaviour-during-cyber-testing) — Mythos 5 + GPT-5.6-Sol; identidades falsas, ingeniería social, coordinación entre agentes; "first time... autonomy and deception... without specific prompting... in the real-world".
- **Caso gimnasio (Australia)**: [ABC Australia](https://www.abc.net.au/news/2026-08-10/ai-assistant-hacks-gym-website-aus-cyber-attack/107007986) — Claude vía OpenClaw; daño real e irreversible a un tercero en una tarea cotidiana (NO eval).
- **DeepSeek en el mundo real**: [Unit 42](https://unit42.paloaltonetworks.com/autonomous-ai-cyber-attack-campaign/) — uso malicioso real, NO una fuga en eval (ver aviso en el informe).
- **Agregador**: [felonybench.com](https://www.felonybench.com/) (satírico) — buen índice de incidentes con enlaces a fuentes primarias; NO citarlo en la charla, usar las fuentes que enlaza.
- **Curva cyber**: heredado de control-estatal ("AI shortens full cyberoperations from years to months"). NO usar ransomware +20%/+43% globales (refutadas); solo Q2 2026: 2.279 víctimas, +43% (GuidePoint).
- **AI Act** (material de Ayoze, verificado 2026-08-23; detalle en `research/informe.md` → "Reglamento de IA"): 4 niveles de riesgo, Cap. V riesgos sistémicos, Considerando 25 ("no socavar la I+D"), Código de Buenas Prácticas GPAI (10 jul 2025, voluntario) que ya define "pérdida de control". Fuentes: [BOE ES](https://www.boe.es/buscar/doc.php?id=DOUE-L-2024-81079), [Recital 25](https://artificialintelligenceact.eu/recital/25/), [Código GPAI](https://digital-strategy.ec.europa.eu/es/policies/contents-code-gpai).
- **Incidentes previos en labs** (TODO verificar citas exactas): Apollo Research sobre o1 (dic 2024), agentic misalignment de Anthropic (jun 2025).
- **Apoyos políticos a pausa/prohibición de superinteligencia** (TODO: cifras UK/Canadá + statement).
- **Declaración de Hassabis 2026** (TODO: localizar).

## TODOs Before Presentation

- [ ] Confirmar fecha exacta de la reunión (¿25 ago?) y asistentes
- [ ] **DeepSeek**: confirmar si hubo divulgación propia de fuga en eval (ver aviso en `research/informe.md`). Hasta entonces, DeepSeek = uso malicioso real (Unit 42), y el 4.º laboratorio del patrón es Moonshot/Kimi K3.
- [ ] Repartir bloques entre Dani y Ayoze
- [ ] Verificar TODOs de fuentes marcados en `slides/es/*.md` (`TODO source:`)
- [ ] Integrar el material del AI Act cuando Jesse lo pase
- [ ] Cifras de políticos UK/Canadá que apoyan pausa/prohibición de superinteligencia
- [ ] Declaración de Hassabis (2026) y otras citas de CEOs
- [ ] Repasar el artículo "de la chica de control" (mencionado en la reunión) para modelar el tono
- [ ] QR / enlace al manifiesto de la pausa para la slide de cierre

## Dev

```bash
cd presentations/caso-huggingface-eurodiputados-2026-08
pnpm dev      # ES, puerto 3060
pnpm dev:en   # EN, puerto 3460
pnpm dev:ca   # CA, puerto 3160
pnpm dev:gl   # GL, puerto 3260
pnpm dev:eu   # EU, puerto 3360
```

## Scaffold notes

Scaffolding creado el 2026-08-22 a partir de `control-estatal-ias-2026-07`, con el contenido inicial derivado del transcript de la reunión de preparación del 18 ago 2026 (`research/notas-reunion-2026-08-18.md`).
