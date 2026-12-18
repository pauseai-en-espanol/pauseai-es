---
layout: default
---

<div class="grid grid-cols-5 gap-10 items-center max-w-6xl mx-auto pt-6">
  <div class="col-span-3">
    <ListaPrediccion />
  </div>
  <div class="col-span-2">
    <div class="pregunta" style="font-size: 2.2rem">En poucos segundos, tentade pensar cantas xa ocorreron.</div>
    <div class="text-xl mt-8 opacity-80">Esta lista vainos acompañar na presentación.</div>
  </div>
</div>

<!--
- «Durante anos isto discutíase en artigos e congresos. Nas probas xa se vían
  cousas raras, pero os modelos non eran o bastante capaces como para que importase.»
- Lelo e deixar uns segundos de silencio. Só pensalo, sen escribir no chat. Non dar a
  resposta.
- «Este verán cambiou. Imos ir riscando.»
-->

---
layout: center
clicks: 1
---

<div class="max-w-5xl mx-auto">
  <div class="titulo text-center">Que é un axente</div>
  <div class="grid grid-cols-2 gap-10 mt-4">
    <div class="tarjeta">
      <div class="text-2xl font-bold mb-4" style="font-family: 'Saira Condensed', sans-serif">UN CHATBOT</div>
      <div class="space-y-3 text-lg">
        <div><span style="color: #ff9416">1.</span> Pregúntaslle.</div>
        <div><span style="color: #ff9416">2.</span> Respóndeche con texto.</div>
        <div><span style="color: #ff9416">3.</span> Ti decides que facer.</div>
      </div>
    </div>
    <div v-click="1" class="tarjeta" style="border-color: #ff9416">
      <div class="text-2xl font-bold mb-4" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">UN AXENTE</div>
      <div class="space-y-3 text-lg">
        <div><span style="color: #ff9416">1.</span> Dáslle un obxectivo.</div>
        <div><span style="color: #ff9416">2.</span> Decide o seguinte paso.</div>
        <div><span style="color: #ff9416">3.</span> Faino: navega, executa código, usa contrasinais, envía correos, paga.</div>
        <div><span style="color: #ff9416">4.</span> Mira o resultado e volve ao paso 2, ata rematar.</div>
      </div>
    </div>
  </div>
  <div v-click="1" class="text-center text-2xl mt-10">Pode dar centos de pasos <span style="color: #ff9416">sen que ninguén aprobe cada un</span>.</div>
</div>

<!--
- Vinte segundos: este público sábeo máis ou menos.
- Partir do que coñecen: case todos usaron ChatGPT. Iso é un chatbot.
- Clic: o axente traballa en bucle e actúa no mundo coas vosas ferramentas e permisos.
-->
