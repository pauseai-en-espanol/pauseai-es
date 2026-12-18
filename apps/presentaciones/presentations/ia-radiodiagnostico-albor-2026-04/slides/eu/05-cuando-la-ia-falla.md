---
layout: section
---

# AA irudian erratzen denean

<div class="text-xl opacity-70 mt-2">Eta asmatzen duenean bezain konfiantza handiz egiten du</div>

<!--
- Biraketa: orain arte AAz oro har hitz egin dugu. Orain zuen eremuan sartzen gara.
- "Irudi medikoko AA arlo aurreratuenetako bat da. Eta isilean gehien huts egiten dutenetako bat ere bai."
-->

---
layout: default
---

# Ospitalearen logoa

<div class="mt-4 grid grid-cols-2 gap-8">
  <div>
    <div class="text-lg mb-3">Zech et al., 2018</div>
    <div class="space-y-3 text-base">
      <div>AA batek torax-erradiografietan <span class="font-bold">pneumonia</span> detektatzen ikasi zuen, zehaztasun handiz.</div>
      <div>Sareak zeri begiratzen zion aztertzean, zerbait deserosoa aurkitu zuten.</div>
      <div v-click="1" class="p-3 bg-red-50 rounded border border-red-200">
        <div class="font-bold text-red-700">Ez zien biriketei begiratzen.</div>
        <div class="text-sm opacity-80 mt-1"><span class="font-bold">Ospitale pediatrikoaren logoari</span> begiratzen zion, plakaren izkinan.</div>
      </div>
    </div>
  </div>

  <div v-click="1" class="flex items-center justify-center">
    <div class="p-5 bg-gray-50 rounded-lg border border-gray-200 max-w-sm">
      <div class="text-sm opacity-80 leading-relaxed">
        Ospitale pediatrikoko plaketan pneumonia gehiago zegoen.<br/><br/>
        AAk lasterbidea ikasi zuen:<br/>
        <span class="font-mono">"Logo pediatrikoa? → Pneumonia"</span>.<br/><br/>
        <span class="opacity-70">Ospitale horren barruan, zehaztasun handia.</span><br/>
        <span class="font-bold">Logorik gabeko beste ospitale batean: hondoratu egin zen.</span>
      </div>
    </div>
  </div>
</div>

<div v-click="2" class="mt-6 text-center text-lg font-bold text-orange-500">
  Horri <span class="italic">shortcut learning</span> esaten zaio.<br/>
  <span class="font-normal opacity-70 text-base">Lasterbidea ikastea, ez zeregina.</span>
</div>

<!--
- Shortcut learning-aren kasu klasikoa: Zech et al., PLOS Medicine 2018
- AAk ez zuen pneumonia ikusten ikasi. Irudia zein ospitaletatik zetorren ezagutzen ikasi zuen.
- Klik 1: agerpena — AAk ez zion begiratzen guk uste genuenari + lasterbidearen azalpena (biak batera)
- Funtsezko puntua: ospitale pediatrikoaren beraren datuekin, metrikak onak ziruditen. Kanpoan balioztatzean bakarrik aurkitu zen lasterbidea.
- Klik 2: izen teknikoa — shortcut learning.
- "AA bat entrenatu zenuten leku bereko datuekin bakarrik balioztatzen duzuenean, uste duzuena ez beste edozer neurtzen egon zaitezkete."
- TODO source: Zech JR et al., PLOS Medicine 2018, "Variable generalization performance of a deep learning model..."
-->

---
layout: default
---

# Alborapen ikusezina: paziente guztiak ez dira berdinak AArentzat

<div class="mt-4">
  <div class="text-lg mb-2">Seyyed-Kalantari et al., <span class="font-mono text-sm opacity-70">Nature Medicine 2021</span></div>

  <div class="p-4 bg-gray-50 rounded-lg">
    <div class="text-base">AEBetan gehien erabiltzen diren torax-Rx AAak auditatu zituzten. Denak onartuak. Denak "ondo funtzionatzen", beren metriken arabera.</div>
  </div>

  <div v-click class="mt-5 grid grid-cols-3 gap-3 text-center">
    <div class="p-4 bg-red-50 rounded-lg border border-red-200">
      <div class="text-2xl font-bold text-red-600">↑ errore</div>
      <div class="text-xs opacity-80 mt-1">paziente<br/><span class="font-bold">beltzetan</span></div>
    </div>
    <div class="p-4 bg-red-50 rounded-lg border border-red-200">
      <div class="text-2xl font-bold text-red-600">↑ errore</div>
      <div class="text-xs opacity-80 mt-1"><br/><span class="font-bold">emakumeetan</span></div>
    </div>
    <div class="p-4 bg-red-50 rounded-lg border border-red-200">
      <div class="text-2xl font-bold text-red-600">↑ errore</div>
      <div class="text-xs opacity-80 mt-1"><span class="font-bold">errenta baxuko</span><br/>pazienteetan</div>
    </div>
  </div>

  <div v-click class="mt-6 p-4 bg-orange-50 rounded-lg border border-orange-200">
    <div class="text-base">
      AAek talde hauek <span class="font-bold">gutxiegi diagnostikatzen</span> zituzten, sistematikoki.
    </div>
    <div class="text-sm opacity-80 mt-2">Ez gaiztakeriaz. Paziente horiek gutxiegi ordezkatuta edo okerrago etiketatuta zeuden datuekin entrenatu zituztelako.</div>
  </div>
</div>

<!--
- Seyyed-Kalantari et al., Nature Medicine 2021: "Underdiagnosis bias of artificial intelligence algorithms applied to chest radiographs"
- AA datuen ispilua da. Datu alboratuak → AA alboratua.
- Irudian, hau bereziki larria da, alborapena ikusezina delako txostena irakurtzen duenarentzat.
- "AAk emakume beltz batean 'normala' esaten badu eta ospitalea fidatzen bada, gaixotasuna ikusi gabe geratzen da."
- Puntu pedagogikoa: zehaztasun orokorra (accuracy) handia izan daiteke, eta alborapen demografikoa, izugarria. Metrikak engainatu egiten du.
- TODO source: Seyyed-Kalantari L et al., Nature Medicine 2021
-->

---
layout: center
class: text-center
---

<div class="max-w-2xl mx-auto">
  <div class="text-3xl font-bold leading-tight">
    Konbentzituta dagoen AA batek<br/>ez du inoiz "ez dakit" esaten.
  </div>

  <div v-click class="mt-8 text-xl opacity-80">
    Bere akatsak<br/>asmatzeak bezain ahots seguruz iristen dira.
  </div>

  <div v-click class="mt-10 text-2xl font-bold text-orange-500">
    Zuek bai, "ez dakit" esan dezakezue.<br/>
    <span class="font-normal text-lg opacity-80">Eta hori, gaur, superbotere bat da.</span>
  </div>
</div>

<!--
- Blokearen itxiera: ideia nagusia.
- Egungo AAk ez du bere ziurgabetasuna ondo kuantifikatzen. Erantzun seguruak ematen ditu jakin gabe.
- Gizaki trebatu batek zalantza egin dezake, bigarren iritzi bat eskatu, plaka errepikatu. AA batek ez.
- "'Hemen zerbait ez dago ondo' esateko zuen gaitasun hori da makinak ORAINDIK ez duena."
- Trantsizio naturala 4. blokera: "AAk kalte egiten duenean (ez irudian bakarrik, oro har)"
-->
