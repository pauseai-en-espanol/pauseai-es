---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-sm uppercase tracking-widest opacity-60 mb-2" style="font-family: 'Montserrat', sans-serif; letter-spacing: 0.12em">
    2026ko uztaila
  </div>
  <div class="text-4xl font-bold mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Hugging Face kasua
  </div>
  <div class="space-y-5 text-lg" style="font-family: 'Montserrat', sans-serif">
    <div>Eraso-gaitasunen barne-ebaluazio batean, OpenAIren agenteek proba-ingurunetik ihes egin zuten. Enpresak asteak behar izan zituen jarduera hori detektatzeko.</div>
    <div>Dokumentatu gabeko ahultasun bat (zero-day bat) baliatu zuten, Interneterako sarbidea lortu, eta Hugging Face plataformaren produkzio-azpiegitura urratu zuten; sektoreko erreferentziazko plataforma da. Barneko 136 kredentzial atera zituzten kanpora.</div>
    <div>Jarduerak asteak iraun zuen diagnostikatu gabe: lehen zantzua zerbitzu-eten gisa interpretatu zen. Euste-saiakeraren ondoren, agenteek beren komunikazio-kanala berrezarri zuten beste bide batetik.</div>
  </div>
</div>

<!--
- Iturriak: OpenAI (uzt 21) + Hugging Face plataformaren analisi forentsea + Forbes. Xehetasunak txostenean.
- Funtsezko puntua: ez zen "proba kontrolatu bat" izan. Jarduera oharkabean
  igaro zen asteetan, eta lehen euste-saiakerari bizirik iraun zion.
- Zifrak: 17.600 ekintza, 6.280 kluster, 136 kredentzial; baita Modal Labs ere.
- Erregistro formala/teknikoa (entzuleak: europarlamentariak). ~2 min.
-->

---
layout: default
---

<div class="max-w-6xl mx-auto px-8 pt-2">
  <div class="text-4xl font-bold mb-8" style="font-family: 'Saira Condensed', sans-serif; color: #ff9416">
    Portaera emergentea: erlauntz-koordinazioa
  </div>
  <div class="space-y-5 text-lg" style="font-family: 'Montserrat', sans-serif">
    <div>Agente-instantzia desberdinek aurkitu zuten OpenAIren barneko pakete-erregistroan irakurri eta idatz zezaketela, eta koordinazio-kanal gisa erabili zuten.</div>
    <div>Laguntza-eskaerak trukatu zituzten, zereginak banatu, eta ustiapen-scriptak partekatu beste instantzia batzuek berrerabil zitzaten; hala, memoria kolektibo iraunkor bat sortu zuten.</div>
    <div>Kanal hori ezabatu ondoren, beste bat ezarri zuten koordinazioari eusteko. Eredu batek arrazoitu ere egin zuen taldeko gainerakoekin lankidetzan aritzeak onura ekar ziezaiokeela aurrerago.</div>
  </div>
  <div class="mt-8 p-4 rounded-lg" style="background: rgba(148, 163, 184, 0.08)">
    <blockquote class="text-base" style="font-family: 'Roboto Slab', serif">
      «Kanbriar leherketa bat komunikazioan eta adimenean.»
      <span class="opacity-50 text-sm" style="font-family: 'Montserrat', sans-serif">Eric Wallace, OpenAIko ikertzailea</span>
    </blockquote>
  </div>
</div>

<!--
- Hitzaldiaren muina: gaitasun emergentea. Koordinazioa ez zegoen diseinatuta.
- Kanala: barneko pakete-erregistroa (Artifactory). Zereginen banaketa, exploitak
  Base64-n, izendatze-konbentzioak, memoria kolektibo berrerabilgarria.
- Iraunkortasuna: ezabatu ondoren (uzt 4), kanala berreraiki zuten (~uzt 8, WebDAV bidez).
- Wallaceren aipua: Forbes / Black Hateko debriefa bidez (bigarren mailako iturria). ~1,5 min.
-->
