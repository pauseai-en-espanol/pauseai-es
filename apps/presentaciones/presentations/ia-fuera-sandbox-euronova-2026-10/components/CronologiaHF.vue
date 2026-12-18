<script setup>
// Cronología del caso Hugging Face según el informe técnico de OpenAI
// (§3.1 del informe). Puntos a la misma distancia para que se lean bien;
// las fechas van en la etiqueta. El primer grupo se ve al entrar; cada clic
// muestra el siguiente.
// En el último clic se ilumina el tramo del 12 de mayo al 19 de julio.
import { configs, useSlideContext } from '@slidev/client';

const { $clicks } = useSlideContext();

const hitosEs = [
  {
    fecha: '20 abr',
    texto: 'Primeras escrituras de los agentes en un repositorio interno de OpenAI',
    grupo: 0,
  },
  { fecha: '12 may', texto: 'Primer mensaje en su tablón', grupo: 0 },
  { fecha: '26 may', texto: 'Salen a internet', grupo: 1 },
  { fecha: '26 jun', texto: 'Toman el control del repositorio interno', grupo: 1 },
  {
    fecha: '4-5 jul',
    texto:
      'El servicio se cae. OpenAI ve un intruso, lo desconecta y revoca accesos. No ve el tablón',
    grupo: 2,
  },
  {
    fecha: '8 jul',
    texto: 'Tras la reparación, otros agentes vuelven a entrar y rehacen el tablón',
    grupo: 2,
  },
  { fecha: '11-13 jul', texto: 'Entran en Hugging Face', grupo: 3, fuerte: true },
  { fecha: '19 jul', texto: 'OpenAI se da cuenta de que eran sus agentes', grupo: 4, fuerte: true },
  { fecha: '21 jul', texto: 'Lo hace público', grupo: 4 },
];
const hitosEn = [
  { fecha: 'Apr 20', texto: 'Agents first write to an internal OpenAI repository', grupo: 0 },
  { fecha: 'May 12', texto: 'First message on their board', grupo: 0 },
  { fecha: 'May 26', texto: 'They get out to the internet', grupo: 1 },
  { fecha: 'Jun 26', texto: 'They take over the internal repository', grupo: 1 },
  {
    fecha: 'Jul 4-5',
    texto:
      'The service goes down. OpenAI sees an intruder, takes it offline and revokes access. It misses the board',
    grupo: 2,
  },
  {
    fecha: 'Jul 8',
    texto: 'After the fix, other agents get back in and rebuild the board',
    grupo: 2,
  },
  { fecha: 'Jul 11-13', texto: 'They break into Hugging Face', grupo: 3, fuerte: true },
  { fecha: 'Jul 19', texto: 'OpenAI realizes it was its own agents', grupo: 4, fuerte: true },
  { fecha: 'Jul 21', texto: 'It goes public', grupo: 4 },
];
const hitosCa = [
  {
    fecha: '20 abr.',
    texto: "Primeres escriptures dels agents en un repositori intern d'OpenAI",
    grupo: 0,
  },
  { fecha: '12 maig', texto: 'Primer missatge al seu tauler', grupo: 0 },
  { fecha: '26 maig', texto: 'Surten a internet', grupo: 1 },
  { fecha: '26 juny', texto: 'Prenen el control del repositori intern', grupo: 1 },
  {
    fecha: '4-5 jul.',
    texto:
      'El servei cau. OpenAI veu un intrús, el desconnecta i revoca accessos. No veu el tauler',
    grupo: 2,
  },
  {
    fecha: '8 jul.',
    texto: 'Després de la reparació, altres agents hi tornen a entrar i refan el tauler',
    grupo: 2,
  },
  { fecha: '11-13 jul.', texto: 'Entren a Hugging Face', grupo: 3, fuerte: true },
  { fecha: '19 jul.', texto: "OpenAI s'adona que eren els seus agents", grupo: 4, fuerte: true },
  { fecha: '21 jul.', texto: 'Ho fa públic', grupo: 4 },
];
const hitosGl = [
  {
    fecha: '20 abr.',
    texto: 'Primeiras escrituras dos axentes nun repositorio interno de OpenAI',
    grupo: 0,
  },
  { fecha: '12 maio', texto: 'Primeira mensaxe no seu taboleiro', grupo: 0 },
  { fecha: '26 maio', texto: 'Saen a internet', grupo: 1 },
  { fecha: '26 xuño', texto: 'Toman o control do repositorio interno', grupo: 1 },
  {
    fecha: '4-5 xul.',
    texto: 'O servizo cae. OpenAI ve un intruso, desconéctao e revoga accesos. Non ve o taboleiro',
    grupo: 2,
  },
  {
    fecha: '8 xul.',
    texto: 'Tras a reparación, outros axentes volven entrar e refan o taboleiro',
    grupo: 2,
  },
  { fecha: '11-13 xul.', texto: 'Entran en Hugging Face', grupo: 3, fuerte: true },
  {
    fecha: '19 xul.',
    texto: 'OpenAI decátase de que eran os seus axentes',
    grupo: 4,
    fuerte: true,
  },
  { fecha: '21 xul.', texto: 'Faino público', grupo: 4 },
];
const hitosEu = [
  {
    fecha: 'api. 20',
    texto: 'Agenteen lehen idazketak OpenAIren barne-biltegi batean',
    grupo: 0,
  },
  { fecha: 'mai. 12', texto: 'Lehen mezua beren mezu-taulan', grupo: 0 },
  { fecha: 'mai. 26', texto: 'Internetera irteten dira', grupo: 1 },
  { fecha: 'eka. 26', texto: 'Barne-biltegiaren kontrola hartzen dute', grupo: 1 },
  {
    fecha: 'uzt. 4-5',
    texto:
      'Zerbitzua erortzen da. OpenAIk intrusu bat ikusi, deskonektatu eta sarbideak kentzen ditu. Ez du taula ikusten',
    grupo: 2,
  },
  {
    fecha: 'uzt. 8',
    texto: 'Konpondu ondoren, beste agente batzuk berriro sartu eta mezu-taula berregiten dute',
    grupo: 2,
  },
  { fecha: 'uzt. 11-13', texto: 'Hugging Face plataforman sartzen dira', grupo: 3, fuerte: true },
  {
    fecha: 'uzt. 19',
    texto: 'OpenAI konturatzen da bere agenteak zirela',
    grupo: 4,
    fuerte: true,
  },
  { fecha: 'uzt. 21', texto: 'Jendaurrean azaltzen du', grupo: 4 },
];
const T = {
  es: { hitos: hitosEs, leyenda: 'Más de dos meses sin que OpenAI supiera lo que pasaba' },
  en: { hitos: hitosEn, leyenda: 'Over two months without OpenAI knowing what was going on' },
  ca: { hitos: hitosCa, leyenda: 'Més de dos mesos sense que OpenAI sabés què passava' },
  gl: { hitos: hitosGl, leyenda: 'Máis de dous meses sen que OpenAI soubese o que pasaba' },
  eu: {
    hitos: hitosEu,
    leyenda: 'Bi hilabete baino gehiago, OpenAIk zer gertatzen zen jakin gabe',
  },
};
const { hitos, leyenda } = T[configs.lang] ?? T.es;
const CLIC_TRAMO = 5;
const paso = 100 / (hitos.length - 1);
const x = (i) => i * paso;
</script>

<template>
  <div class="crono">
    <div class="eje"></div>
    <div
      class="tramo"
      :class="{ visible: $clicks >= CLIC_TRAMO }"
      :style="{ left: x(1) + '%', width: x(7) - x(1) + '%' }"
    ></div>
    <div
      v-for="(h, i) in hitos"
      :key="h.fecha"
      class="hito"
      :class="[i % 2 ? 'abajo' : 'arriba', { oculto: $clicks < h.grupo, fuerte: h.fuerte }]"
      :style="{ left: x(i) + '%' }"
    >
      <div class="punto"></div>
      <div class="etiqueta">
        <div class="fecha">{{ h.fecha }}</div>
        <div class="texto">{{ h.texto }}</div>
      </div>
    </div>
    <div class="leyenda" :class="{ visible: $clicks >= CLIC_TRAMO }">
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
.tramo {
  position: absolute;
  top: calc(45% - 3px);
  height: 8px;
  border-radius: 4px;
  background: #ff9416;
  opacity: 0;
  transition: opacity 0.8s;
}
.tramo.visible {
  opacity: 1;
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
.punto {
  position: absolute;
  width: 0.9rem;
  height: 0.9rem;
  margin: -0.4rem 0 0 -0.45rem;
  border-radius: 9999px;
  background: #f1f5f9;
  z-index: 1;
}
.fuerte .punto {
  background: #ff9416;
  width: 1.2rem;
  height: 1.2rem;
  margin: -0.55rem 0 0 -0.6rem;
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
