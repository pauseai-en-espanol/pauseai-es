---
layout: default
---

<div class="grid grid-cols-5 gap-10 items-center max-w-6xl mx-auto pt-6">
  <div class="col-span-3">
    <ListaPrediccion />
  </div>
  <div class="col-span-2">
    <div class="pregunta" style="font-size: 2.2rem">En pocs segons, intenteu pensar quantes ja han passat.</div>
    <div class="text-xl mt-8 opacity-80">Aquesta llista ens acompanyarà durant la presentació.</div>
  </div>
</div>

<!--
- «Durant anys això es discutia en articles i congressos. A les proves ja es
  veien coses estranyes, però els models no eren prou capaços perquè importés.»
- Llegir-ho i deixar uns segons de silenci. Només pensar-ho, sense escriure al xat. No donar la
  resposta.
- «Aquest estiu ha canviat. Les anirem ratllant.»
-->

---
layout: center
clicks: 1
---

<div class="max-w-5xl mx-auto">
  <div class="titulo text-center">Què és un agent</div>
  <div class="grid grid-cols-2 gap-10 mt-4">
    <div class="tarjeta">
      <div class="text-2xl font-bold mb-4" style="font-family: 'Saira Condensed', sans-serif">UN XATBOT</div>
      <div class="space-y-3 text-lg">
        <div><span style="color: #ff9416">1.</span> Li preguntes.</div>
        <div><span style="color: #ff9416">2.</span> Et respon amb text.</div>
        <div><span style="color: #ff9416">3.</span> Tu decideixes què fer.</div>
      </div>
    </div>
    <div v-click="1" class="tarjeta" style="border-color: #ff9416">
      <div class="text-2xl font-bold mb-4" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">UN AGENT</div>
      <div class="space-y-3 text-lg">
        <div><span style="color: #ff9416">1.</span> Li dones un objectiu.</div>
        <div><span style="color: #ff9416">2.</span> Decideix el pas següent.</div>
        <div><span style="color: #ff9416">3.</span> El fa: navega, executa codi, fa servir contrasenyes, envia correus, paga.</div>
        <div><span style="color: #ff9416">4.</span> Mira el resultat i torna al pas 2, fins que acaba.</div>
      </div>
    </div>
  </div>
  <div v-click="1" class="text-center text-2xl mt-10">Pot fer centenars de passos <span style="color: #ff9416">sense que ningú els aprovi un per un</span>.</div>
</div>

<!--
- Vint segons: aquest públic ho sap més o menys.
- Partir del que coneixen: gairebé tothom ha fet servir ChatGPT. Això és un xatbot.
- Clic: l'agent treballa en bucle i actua en el món amb les vostres eines i permisos.
-->
