<script setup>
// Cronología del caso Hugging Face según el informe técnico de OpenAI
// (§3.1 del informe). Puntos a la misma distancia para que se lean bien;
// las fechas van en la etiqueta. El primer grupo se ve al entrar; cada clic
// muestra el siguiente.
// En el clic 5 se encienden las tres veces que OpenAI vio señales (aviso) y
// el resto se atenúa.
import { configs, useSlideContext } from '@slidev/client';

const { $clicks } = useSlideContext();

// Cada idioma, sus fechas y textos; los grupos y los avisos son los mismos en todos.
const BASE = [
  { grupo: 0 },
  { grupo: 1, aviso: true },
  { grupo: 1, aviso: true },
  { grupo: 2, aviso: true },
  { grupo: 2 },
  { grupo: 3, fuerte: true },
  { grupo: 3 },
  { grupo: 4, fuerte: true },
  { grupo: 4 },
];
const T = {
  es: {
    hitos: [
      ['12 may', 'Primer mensaje en su tablón, dentro de OpenAI'],
      ['26 may', 'Salen a internet. Un equipo de OpenAI lo ve'],
      [
        '26-27 jun',
        'Toman el repositorio interno. Salta una alerta: ven el tablón y no paran la prueba',
      ],
      ['4-5 jul', 'El servicio se cae. Lo desconectan, pero nadie al mando ve el tablón'],
      ['7-8 jul', 'Vuelven las pruebas y los agentes rehacen el tablón'],
      ['11-13 jul', 'Entran en Hugging Face'],
      ['16 jul', 'Hugging Face lo cuenta. No sabe quién ha sido'],
      [
        '19 jul',
        'Otros agentes, en otra prueba, toman parte de la infraestructura interna de OpenAI',
      ],
      ['20-21 jul', 'OpenAI ata cabos y lo hace público'],
    ],
    leyenda: 'OpenAI vio señales tres veces y siguió con las pruebas',
  },
  en: {
    hitos: [
      ['May 12', 'First message on their board, inside OpenAI'],
      ['May 26', 'They get out to the internet. An OpenAI team sees it'],
      [
        'Jun 26-27',
        'They take the internal repository. An alert fires: they see the board and keep testing',
      ],
      [
        'Jul 4-5',
        'The service goes down. They take it offline, but no one in charge sees the board',
      ],
      ['Jul 7-8', 'Tests resume and the agents rebuild the board'],
      ['Jul 11-13', 'They break into Hugging Face'],
      ['Jul 16', 'Hugging Face goes public. It does not know who did it'],
      [
        'Jul 19',
        "Other agents, in another test, take over part of OpenAI's internal infrastructure",
      ],
      ['Jul 20-21', 'OpenAI connects the dots and goes public'],
    ],
    leyenda: 'OpenAI saw signs three times and kept testing',
  },
  ca: {
    hitos: [
      ['12 maig', "Primer missatge al seu tauler, dins d'OpenAI"],
      ['26 maig', "Surten a internet. Un equip d'OpenAI ho veu"],
      [
        '26-27 juny',
        'Prenen el repositori intern. Salta una alerta: veuen el tauler i no aturen la prova',
      ],
      ['4-5 jul.', 'El servei cau. El desconnecten, però cap responsable no veu el tauler'],
      ['7-8 jul.', 'Tornen les proves i els agents refan el tauler'],
      ['11-13 jul.', 'Entren a Hugging Face'],
      ['16 jul.', 'Hugging Face ho explica. No sap qui ha estat'],
      [
        '19 jul.',
        "Altres agents, en una altra prova, prenen part de la infraestructura interna d'OpenAI",
      ],
      ['20-21 jul.', 'OpenAI lliga caps i ho fa públic'],
    ],
    leyenda: 'OpenAI va veure senyals tres vegades i va continuar amb les proves',
  },
  gl: {
    hitos: [
      ['12 maio', 'Primeira mensaxe no seu taboleiro, dentro de OpenAI'],
      ['26 maio', 'Saen a internet. Un equipo de OpenAI veo'],
      [
        '26-27 xuño',
        'Toman o repositorio interno. Salta unha alerta: ven o taboleiro e non paran a proba',
      ],
      ['4-5 xul', 'O servizo cae. Desconéctano, pero ninguén ao mando ve o taboleiro'],
      ['7-8 xul', 'Volven as probas e os axentes refán o taboleiro'],
      ['11-13 xul', 'Entran en Hugging Face'],
      ['16 xul', 'Hugging Face cóntao. Non sabe quen foi'],
      ['19 xul', 'Outros axentes, noutra proba, toman parte da infraestrutura interna de OpenAI'],
      ['20-21 xul', 'OpenAI ata cabos e faino público'],
    ],
    leyenda: 'OpenAI viu sinais tres veces e seguiu coas probas',
  },
  eu: {
    hitos: [
      ['mai. 12', 'Lehen mezua beren taulan, OpenAIren barruan'],
      ['mai. 26', 'Internetera ateratzen dira. OpenAIko talde batek ikusten du'],
      [
        'eka. 26-27',
        'Barne-biltegia hartzen dute. Alerta bat pizten da: taula ikusten dute eta ez dute proba gelditzen',
      ],
      [
        'uzt. 4-5',
        'Zerbitzua erortzen da. Deskonektatzen dute, baina arduradunetako inork ez du taula ikusten',
      ],
      ['uzt. 7-8', 'Probak berriro hasten dira eta agenteek taula berregiten dute'],
      ['uzt. 11-13', 'Hugging Facen sartzen dira'],
      ['uzt. 16', 'Hugging Facek kontatzen du. Ez daki nork egin duen'],
      [
        'uzt. 19',
        'Beste agente batzuek, beste proba batean, OpenAIren barne-azpiegituraren zati bat hartzen dute',
      ],
      ['uzt. 20-21', 'OpenAIk hariak lotu eta publiko egiten du'],
    ],
    leyenda: 'OpenAIk hiru aldiz ikusi zituen seinaleak, eta probekin jarraitu zuen',
  },
};
const t = T[configs.lang] ?? T.es;
const hitos = BASE.map((b, i) => ({ ...b, fecha: t.hitos[i][0], texto: t.hitos[i][1] }));
const leyenda = t.leyenda;
const CLIC_AVISOS = 5;
const paso = 100 / (hitos.length - 1);
const x = (i) => i * paso;
</script>

<template>
  <div class="crono">
    <div class="eje"></div>
    <div
      v-for="(h, i) in hitos"
      :key="h.fecha"
      class="hito"
      :class="[
        i % 2 ? 'abajo' : 'arriba',
        {
          oculto: $clicks < h.grupo,
          fuerte: h.fuerte,
          encendido: h.aviso && $clicks >= CLIC_AVISOS,
          atenuado: !h.aviso && $clicks >= CLIC_AVISOS,
        },
      ]"
      :style="{ left: x(i) + '%' }"
    >
      <div class="punto"></div>
      <div class="etiqueta">
        <div class="fecha">{{ h.fecha }}</div>
        <div class="texto">{{ h.texto }}</div>
      </div>
    </div>
    <div class="leyenda" :class="{ visible: $clicks >= CLIC_AVISOS }">
      {{ leyenda }}
    </div>
  </div>
</template>

<style scoped>
.crono {
  position: relative;
  height: 19rem;
  margin: 0 4.5rem;
  font-family: 'Montserrat', sans-serif;
}
.eje {
  position: absolute;
  top: 45%;
  left: 0;
  right: 0;
  height: 2px;
  background: rgba(148, 163, 184, 0.4);
}
.hito {
  position: absolute;
  top: 45%;
  width: 0;
  transition: opacity 0.6s;
}
.oculto {
  opacity: 0;
}
.atenuado {
  opacity: 0.35;
}
.punto {
  position: absolute;
  width: 0.9rem;
  height: 0.9rem;
  margin: -0.4rem 0 0 -0.45rem;
  border-radius: 9999px;
  background: #f1f5f9;
  z-index: 1;
  transition:
    background 0.6s,
    box-shadow 0.6s;
}
.fuerte .punto {
  background: #ff9416;
  width: 1.2rem;
  height: 1.2rem;
  margin: -0.55rem 0 0 -0.6rem;
}
.encendido .punto {
  background: #ff9416;
  box-shadow: 0 0 0 0.4rem rgba(255, 148, 22, 0.3);
}
.encendido .texto {
  font-weight: 700;
  opacity: 1;
}
.etiqueta {
  position: absolute;
  width: 9.5rem;
  left: -4.75rem;
  text-align: center;
}
.arriba .etiqueta {
  bottom: 1rem;
}
.abajo .etiqueta {
  top: 1rem;
}
.fecha {
  font-family: 'Saira Condensed', sans-serif;
  font-weight: 700;
  font-size: 1.3rem;
  color: #ff9416;
  line-height: 1.1;
}
.texto {
  font-size: 0.8rem;
  line-height: 1.25;
  opacity: 0.85;
}
.fuerte .texto {
  font-weight: 700;
  opacity: 1;
}
.leyenda {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  text-align: center;
  font-family: 'Saira Condensed', sans-serif;
  font-weight: 700;
  font-size: 1.8rem;
  color: #ff9416;
  opacity: 0;
  transition: opacity 0.8s 0.4s;
}
.leyenda.visible {
  opacity: 1;
}
</style>
