---
layout: default
---

<div class="grid grid-cols-5 gap-10 items-center max-w-6xl mx-auto pt-6">
  <div class="col-span-3">
    <ListaPrediccion />
  </div>
  <div class="col-span-2">
    <div class="pregunta" style="font-size: 2.4rem">Zuen ustez, hauetako zeintzuk gertatu dira jada?</div>
  </div>
</div>

<!--
- «Urte askoan artikulu eta kongresuetan eztabaidatzen zen hau. Probetan gauza bitxiak
  ikusten ziren jada, baina ereduak ez ziren nahikoa gai horrek axola izan zezan.»
- Galdera irekia: utzi aretoari zeintzuk diren ozen esaten. Erantzun batzuk jaso. Ez eman erantzuna.
- «Uda honetan aldatu da. Zerrendatik marratzen joango gara.»
-->

---
layout: center
clicks: 1
---

<div class="max-w-5xl mx-auto">
  <div class="titulo text-center">Zer da agente bat</div>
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
        <div><span style="color: #ff9416">3.</span> Egin egiten du: nabigatu, kodea exekutatu, pasahitzak erabili, mezuak bidali, ordaindu.</div>
        <div><span style="color: #ff9416">4.</span> Emaitza begiratu eta 2. urratsera itzultzen da, amaitu arte.</div>
      </div>
    </div>
  </div>
  <div v-click="1" class="text-center text-2xl mt-10">Ehunka urrats eman ditzake <span style="color: #ff9416">inork bakoitza onartu gabe</span>.</div>
</div>

<!--
- Hogeita hamar segundo, argi ez duenarentzat.
- Ezagutzen dutenetik abiatu: ia denek erabili dute ChatGPT. Hori txatbot bat da.
- Klika: agenteak begizta batean lan egiten du eta munduan jarduten du zuen tresna eta baimenekin.
- Aretoko askok erabiltzen dituzte jada, edo saltzen dituzte.
-->
