import type { Lang } from './assets';

const es = {
  app: {
    home: 'inicio',
    licence: 'Diseños libres (CC BY-SA 4.0)',
    loading: 'Cargando…',
    madeBy: 'Una web de',
    otherLanguage: { name: 'English', short: 'EN' },
    source: 'Código y diseños en GitHub',
    theme: 'Tema',
    themes: { auto: 'Automático', dark: 'Oscuro', light: 'Claro' },
    title: 'Merchandising PauseAI',
  },
  catalogue: {
    intro:
      'Descárgala lista para llevar a la imprenta. Si quieres, cambia antes el color, el texto, el logo o la web del QR.',
    quoteCount: '{n} frases',
    shortAvailable: 'versión corta',
    title: 'Elige tu camiseta',
  },
  tee: {
    all: 'Todos los diseños',
    colour: 'Color de la camiseta',
    custom: 'Otro color',
    customLabel: 'Color personalizado',
    examples: 'Colores de ejemplo',
    extraInk: '+1 tinta',
    finish: 'Acabado del retrato',
    hexLabel: 'Código hexadecimal',
    length: 'Versión',
    lengths: {
      full: { name: 'Cita completa', note: 'Para leer de cerca' },
      short: { name: 'Frase corta', note: 'En grande: se lee de lejos' },
    },
    paleNote:
      'En un color tan claro ni el naranja ni el blanco destacarían, así que todo se imprime en negro.',
    portraitBy: 'Dibujado a mano por {by}.',
    portraitDark:
      'En una camiseta oscura el retrato se imprime en negativo: las líneas salen claras y las sombras se leen como luces.',
    presets: { black: 'Negra', orange: 'Naranja', white: 'Blanca' },
    qrChange: 'Cambiar',
    qrOpens: 'El QR de la espalda abre',
    quote: 'Frase',
    sources: 'Notas y fuentes',
    styles: {
      halftone: { name: 'Trama', note: 'Sombras con puntos' },
      lines: { name: 'Líneas', note: 'Solo el trazo' },
      tone: { name: 'Sombreado', note: 'Sombras en un tono' },
    },
  },
  personalise: {
    edited: { many: '{n} líneas cambiadas', one: '1 línea cambiada' },
    intro: 'Todo esto es opcional, y los cambios van en el enlace de la camiseta.',
    logo: 'Logo',
    original: 'Original',
    text: 'Texto',
    textColour: 'Color del texto',
    textLanguage: 'Idioma del texto',
    title: 'Personalizar',
    undo: 'Deshacer todos los cambios',
    web: 'Web del QR',
  },
  textColour: {
    colourNames: { ink: 'negro', orange: 'naranja', white: 'blanco' },
    highlight: { name: 'Palabras clave en {colour}', note: 'Como está dibujado el diseño' },
    plain: {
      name: 'Todo en {colour}',
      note: 'El color queda solo en el logo: se lee mejor con luz fuerte o ante una cámara',
    },
  },
  logo: {
    hint: 'Se imprime en el pecho y, en pequeño, en el centro del QR.',
  },
  web: {
    invalid: 'Escribe una dirección completa, por ejemplo pauseai.es',
    long: 'Dirección larga: el QR sale más denso. Una URL corta se escanea mejor.',
    target: 'El QR abre exactamente:',
    tracking: 'Añadir seguimiento de campaña al QR',
    trackingHint:
      'Añade utm_campaign=tshirt y el nombre del diseño, para saber cuánta gente llega desde las camisetas. No se ve en la camiseta.',
    url: 'Dirección que abre el QR',
    wordmark: 'Texto bajo el QR',
    wordmarkReset: 'Usar la dirección de la web',
    wordmarkShrunk: 'Reducido al {pct} % para que quepa.',
  },
  text: {
    emptied:
      'Vaciar líneas no agranda las demás: cada línea conserva su tamaño, así que quedan huecos.',
    help: 'Traduce o adapta cada línea. Los *asteriscos* marcan las palabras resaltadas y los _guiones bajos_, el texto pequeño en cursiva.',
    line: 'Línea {n}',
    missing: 'La tipografía no tiene estos caracteres: {chars}',
    reset: 'Restaurar el original',
    shortEmptied:
      'Vaciar líneas no agranda las demás: el texto se queda del mismo tamaño, con huecos. Para una frase corta en letra grande, usa la versión corta de esta cita.',
    shrunk: 'Reducido al {pct} % para que quepa en el mismo ancho.',
    sourced:
      'Este diseño cita a personas reales o datos. Traduce con fidelidad: sin parafrasear y sin cambiar ninguna cifra.',
    tooSmall: 'Reducido al {pct} %: puede leerse mal. Prueba un texto más corto.',
    useShort: 'Usar la frase corta',
  },
  actions: {
    blockedText: 'La tipografía no puede imprimir algún carácter.',
    blockedWeb: 'La dirección del QR no está completa.',
    busy: 'Preparando…',
    copied: 'Copiado',
    copiedHint: 'Enlace copiado: quien lo abra verá esta misma camiseta.',
    download: 'Descargar',
    downloadFor: 'para imprimir',
    failed: 'No se pudo generar el ZIP: {error}',
    fix: 'Corregir',
    manual: 'No se pudo copiar automáticamente. Copia el enlace:',
    seeTee: 'Ver la camiseta',
    share: 'Compartir',
  },
  files: {
    heading: 'Qué incluye la descarga',
    inks: 'Tintas',
    list: [
      'front.svg y back.svg: archivos vectoriales con el texto convertido en trazos (imprenta, serigrafía)',
      'front.png y back.png: PNG transparentes a 300 ppp (impresión bajo demanda)',
      'Maquetas de la camiseta por delante y por detrás',
      'IMPRIMIR.txt: tamaños, colocación, tintas y créditos para la imprenta',
    ],
  },
  done: {
    close: 'Entendido',
    heading: 'Tu camiseta está descargada',
    intro: 'Es un archivo ZIP. Para tener la camiseta:',
    steps: [
      'Envíalo a una imprenta. IMPRIMIR.txt le dice las medidas, la colocación y las tintas.',
      'Si prefieres un servicio de impresión bajo demanda, sube front.png y back.png.',
      'Pide una prueba y escanea el QR con el móvil antes de imprimir más.',
    ],
  },
  logos: {
    busy: 'Preparando…',
    downloadAs: 'Descargar {format}: {name}',
    failed: 'No se pudo preparar la descarga: {error}',
    intro:
      'Para webs, carteles, presentaciones y redes sociales. El SVG se amplía sin perder calidad y es el que suelen pedir las imprentas; el PNG, con fondo transparente, sirve para casi todo lo demás.',
    link: 'Logos',
    lockups: 'Logo completo',
    marks: 'Solo el símbolo',
    readme: {
      file: 'LEEME.txt',
      formats: 'FORMATOS',
      png: 'Fondo transparente, {px} px por el lado largo. Para webs, documentos y redes.',
      rules: 'CÓMO USARLOS',
      source: 'Originales',
      svg: 'Vectorial: se amplía sin perder calidad. Para imprentas, rótulos y diseño.',
      versions: 'VERSIONES',
    },
    rules: [
      'No los modifiques: ni colores, ni proporciones, ni letras.',
      'Deja alrededor un margen libre de al menos la altura de la P.',
      'Elige la versión según el fondo, para que el logo destaque.',
      'Impreso, que no mida menos de 2 cm de ancho.',
    ],
    rulesHeading: 'Cómo usarlos',
    title: 'Logos de PauseAI',
    variants: {
      colour: { name: 'A color', use: 'Avatares, iconos, pegatinas.' },
      ink: { name: 'Negro', use: 'Una sola tinta, sobre fondos pálidos.' },
      onDark: { name: 'Fondo oscuro', use: 'Sobre negro o colores oscuros.' },
      onLight: { name: 'Fondo claro', use: 'Sobre blanco o colores claros.' },
      onOrange: { name: 'Fondo naranja', use: 'Sobre el naranja de PauseAI.' },
      orange: { name: 'Naranja', use: 'Una sola tinta, en el naranja de PauseAI.' },
      white: { name: 'Blanco', use: 'Una sola tinta, sobre fondos oscuros, de color o fotos.' },
    },
    zip: 'Descargar todo (ZIP)',
  },
  preview: {
    back: 'Espalda',
    front: 'Pecho',
    print: 'Estampado',
    zoom: 'Ampliar la vista previa',
    zoomHint: 'Pasa el ratón para ampliar',
    zoomHintTouch: 'Pellizca o toca dos veces para ampliar',
  },
};

type Strings = typeof es;

const en: Strings = {
  app: {
    home: 'home',
    licence: 'Free designs (CC BY-SA 4.0)',
    loading: 'Loading…',
    madeBy: 'A site by',
    otherLanguage: { name: 'Español', short: 'ES' },
    source: 'Code and designs on GitHub',
    theme: 'Theme',
    themes: { auto: 'Automatic', dark: 'Dark', light: 'Light' },
    title: 'PauseAI Merchandise',
  },
  catalogue: {
    intro:
      "Download it ready for the print shop. If you like, change the colour, the text, the logo or the QR's website first.",
    quoteCount: '{n} quotes',
    shortAvailable: 'short version',
    title: 'Pick your t-shirt',
  },
  tee: {
    all: 'All designs',
    colour: 'Tee colour',
    custom: 'Another colour',
    customLabel: 'Custom colour',
    examples: 'Example colours',
    extraInk: '+1 ink',
    finish: 'Portrait finish',
    hexLabel: 'Hex code',
    length: 'Version',
    lengths: {
      full: { name: 'Full quote', note: 'To read up close' },
      short: { name: 'Short line', note: 'Set large: reads from a distance' },
    },
    paleNote:
      'On a colour this pale neither orange nor white would stand out, so everything prints black.',
    portraitBy: 'Drawn by hand by {by}.',
    portraitDark:
      'On a dark tee the portrait prints as a negative: the lines come out light and the shadows read as highlights.',
    presets: { black: 'Black', orange: 'Orange', white: 'White' },
    qrChange: 'Change',
    qrOpens: 'The QR on the back opens',
    quote: 'Quote',
    sources: 'Notes and sources',
    styles: {
      halftone: { name: 'Halftone', note: 'Shading as dots' },
      lines: { name: 'Lines', note: 'Line work only' },
      tone: { name: 'Tone', note: 'Shading in one tone' },
    },
  },
  personalise: {
    edited: { many: '{n} lines changed', one: '1 line changed' },
    intro: "All of this is optional, and your changes travel in the tee's link.",
    logo: 'Logo',
    original: 'Original',
    text: 'Text',
    textColour: 'Text colour',
    textLanguage: 'Text language',
    title: 'Customise',
    undo: 'Undo all changes',
    web: "QR's website",
  },
  textColour: {
    colourNames: { ink: 'black', orange: 'orange', white: 'white' },
    highlight: { name: 'Key words in {colour}', note: 'As the design is drawn' },
    plain: {
      name: 'All in {colour}',
      note: 'Colour only in the logo: reads better under strong light or on camera',
    },
  },
  logo: {
    hint: 'Printed on the chest and, small, in the centre of the QR.',
  },
  web: {
    invalid: 'Enter a full address, for example pauseai.info',
    long: 'Long address: the QR gets denser. A short URL scans more reliably.',
    target: 'The QR opens exactly:',
    tracking: 'Add campaign tracking to the QR',
    trackingHint:
      "Adds utm_campaign=tshirt and the design's name, so you can see how many people arrive from the shirts. It isn't printed.",
    url: 'Address the QR opens',
    wordmark: 'Text under the QR',
    wordmarkReset: "Use the website's address",
    wordmarkShrunk: 'Shrunk to {pct}% to fit.',
  },
  text: {
    emptied:
      "Emptying lines doesn't make the others bigger: each line keeps its size, so gaps are left.",
    help: 'Translate or adapt each line. *Asterisks* mark highlighted words and _underscores_ the small italic text.',
    line: 'Line {n}',
    missing: "The font can't print these characters: {chars}",
    reset: 'Restore the original',
    shortEmptied:
      "Emptying lines doesn't make the others bigger: the text keeps its size, with gaps. For a short line set large, use this quote's short version.",
    shrunk: 'Shrunk to {pct}% to fit the same width.',
    sourced:
      'This design quotes real people or cites data. Translate faithfully: no paraphrasing, and keep every number.',
    tooSmall: 'Shrunk to {pct}%: it may be hard to read. Try shorter text.',
    useShort: 'Use the short line',
  },
  actions: {
    blockedText: "The font can't print some characters.",
    blockedWeb: "The QR's address isn't complete.",
    busy: 'Preparing…',
    copied: 'Copied',
    copiedHint: 'Link copied: whoever opens it sees this same tee.',
    download: 'Download',
    downloadFor: 'to print',
    failed: "Couldn't generate the ZIP: {error}",
    fix: 'Fix it',
    manual: "Couldn't copy it automatically. Copy the link:",
    seeTee: 'See the tee',
    share: 'Share',
  },
  files: {
    heading: "What's in the download",
    inks: 'Inks',
    list: [
      'front.svg and back.svg: vector files with text converted to outlines (print shops, screen printing)',
      'front.png and back.png: transparent 300 dpi PNGs (print-on-demand)',
      'Tee mockups, front and back',
      'PRINT.txt: sizes, placement, inks and credits for the printer',
    ],
  },
  done: {
    close: 'Got it',
    heading: 'Your t-shirt is downloaded',
    intro: "It's a ZIP file. To get the shirt:",
    steps: [
      'Send it to a print shop. PRINT.txt tells them the sizes, the placement and the inks.',
      'If you prefer a print-on-demand service, upload front.png and back.png.',
      'Ask for a proof and scan the QR with a phone before printing more.',
    ],
  },
  logos: {
    busy: 'Preparing…',
    downloadAs: 'Download {format}: {name}',
    failed: "Couldn't prepare the download: {error}",
    intro:
      'For websites, posters, slides and social media. SVG scales without losing quality and is what print shops usually ask for; PNG, with a transparent background, covers almost everything else.',
    link: 'Logos',
    lockups: 'Full logo',
    marks: 'Symbol only',
    readme: {
      file: 'README.txt',
      formats: 'FORMATS',
      png: 'Transparent background, {px} px on the long side. For websites, documents and social media.',
      rules: 'HOW TO USE THEM',
      source: 'Originals',
      svg: 'Vector: scales without losing quality. For print shops, signs and design work.',
      versions: 'VERSIONS',
    },
    rules: [
      "Don't modify them: no new colours, proportions or lettering.",
      'Leave clear space around the logo of at least the height of the P.',
      'Pick the version that suits the background, so the logo stands out.',
      'In print, keep it at least 2 cm wide.',
    ],
    rulesHeading: 'How to use them',
    title: 'PauseAI logos',
    variants: {
      colour: { name: 'Full colour', use: 'Avatars, icons, stickers.' },
      ink: { name: 'Black', use: 'One ink, on pale backgrounds.' },
      onDark: { name: 'Dark background', use: 'On black or dark colours.' },
      onLight: { name: 'Light background', use: 'On white or light colours.' },
      onOrange: { name: 'Orange background', use: 'On PauseAI orange.' },
      orange: { name: 'Orange', use: 'One ink, in PauseAI orange.' },
      white: { name: 'White', use: 'One ink, on dark or coloured backgrounds and photos.' },
    },
    zip: 'Download all (ZIP)',
  },
  preview: {
    back: 'Back',
    front: 'Front',
    print: 'Print',
    zoom: 'Zoom the preview',
    zoomHint: 'Hover to zoom',
    zoomHintTouch: 'Pinch or double-tap to zoom',
  },
};

export const STRINGS: Record<Lang, Strings> = { en, es };

export type { Strings };

/** Fill `{name}` placeholders. */
export const fill = (template: string, values: Record<string, number | string>): string =>
  template.replaceAll(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));

/**
 * Each language has its own page: Spanish at /, English at /en/ (so shared
 * links preview in the right language). The page decides the interface
 * language.
 */
export const LANG_PATH: Record<Lang, string> = { en: '/en/', es: '/' };

export const pathLang = (): Lang => (/^\/en(?:\/|$)/.test(location.pathname) ? 'en' : 'es');

/**
 * Interface language on load. /en/ is always English. On a Spanish page, a
 * visitor who chose English before, or whose browser isn't in Spanish and
 * who hasn't chosen, is moved to the same page in English (without a reload).
 */
export const initialUiLang = (chosen: Lang | undefined): Lang => {
  if (pathLang() === 'en') return 'en';
  const browser: Lang = navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
  const preferred = chosen ?? browser;
  if (preferred === 'en') {
    const { hash, pathname, search } = location;
    history.replaceState(history.state, '', `/en${pathname}${search}${hash}`);
  }
  return preferred;
};
