---
layout: default
---

<div class="grid grid-cols-5 gap-10 items-center max-w-6xl mx-auto pt-6">
  <div class="col-span-3">
    <ListaPrediccion />
  </div>
  <div class="col-span-2">
    <div class="pregunta" style="font-size: 2.2rem">Segundo batzuetan, saiatu pentsatzen zenbat gertatu diren jada.</div>
    <div class="text-xl mt-8 opacity-80">Zerrenda hau aurkezpen osoan izango dugu ondoan.</div>
  </div>
</div>

<!--
- «Urte askoan, artikulu eta biltzarretan eztabaidatzen zen hau. Probetan gauza arraroak
  ikusten ziren jada, baina ereduak ez ziren nahikoa gai horrek axola izateko.»
- Irakurri eta utzi segundo batzuetako isilunea. Pentsatu bakarrik, txatean idatzi gabe. Ez eman
  erantzuna.
- «Uda honetan aldatu egin da. Goazen marratzen.»
-->

---
layout: center
clicks: 1
---

<div class="max-w-5xl mx-auto">
  <div class="titulo text-center">Zer den agente bat</div>
  <div class="grid grid-cols-2 gap-10 mt-4">
    <div class="tarjeta">
      <div class="text-2xl font-bold mb-4" style="font-family: 'Saira Condensed', sans-serif">TXATBOT BAT</div>
      <div class="space-y-3 text-lg">
        <div><span style="color: #ff9416">1.</span> Galdetu egiten diozu.</div>
        <div><span style="color: #ff9416">2.</span> Testuz erantzuten dizu.</div>
        <div><span style="color: #ff9416">3.</span> Zuk erabakitzen duzu zer egin.</div>
      </div>
    </div>
    <div v-click="1" class="tarjeta" style="border-color: #ff9416">
      <div class="text-2xl font-bold mb-4" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">AGENTE BAT</div>
      <div class="space-y-3 text-lg">
        <div><span style="color: #ff9416">1.</span> Helburu bat ematen diozu.</div>
        <div><span style="color: #ff9416">2.</span> Hurrengo urratsa erabakitzen du.</div>
        <div><span style="color: #ff9416">3.</span> Egin egiten du: nabigatu, kodea exekutatu, pasahitzak erabili, e-postak bidali, ordaindu.</div>
        <div><span style="color: #ff9416">4.</span> Emaitza begiratu eta 2. urratsera itzultzen da, amaitu arte.</div>
      </div>
    </div>
  </div>
  <div v-click="1" class="text-center text-2xl mt-10">Ehunka urrats eman ditzake <span style="color: #ff9416">inork bakoitza onartu gabe</span>.</div>
</div>

<!--
- Hogei segundo: publiko honek gutxi gorabehera badaki.
- Ezagutzen dutenetik abiatu: ia denek erabili dute ChatGPT. Hori txatbot bat da.
- Klik: agenteak begiztan lan egiten du eta munduan jarduten du zuen tresna eta baimenekin.
-->
