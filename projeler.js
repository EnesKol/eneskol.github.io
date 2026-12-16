"use strict";

// Her sekme grubu sadece kendine ait içeriği değiştirir.
(() => {
  const al = id => document.getElementById(id);
  const turkce = (sayi, hane = 0) => sayi.toLocaleString("tr-TR", {
    minimumFractionDigits: hane, maximumFractionDigits: hane
  });

  document.querySelectorAll('dialog [role="tablist"]').forEach(liste => {
    const dugmeler = Array.from(liste.children);
    const kaydir = liste.closest(".kaydir");
    function goster(hedef) {
      if (hedef.getAttribute("aria-selected") === "true") return;
      const ust = liste.classList.contains("sayfa-sec");
      const konum = kaydir.scrollTop;
      dugmeler.forEach(dugme => {
        const secili = dugme === hedef;
        dugme.tabIndex = secili ? 0 : -1;
        dugme.setAttribute("aria-selected", String(secili));
        al(dugme.getAttribute("aria-controls")).hidden = !secili;
      });
      if (ust) {
        kaydir.scrollTop = Math.min(konum, kaydir.querySelector(".vitrin").offsetHeight);
        if (hedef.id !== "sec-nscooter-panel") durdur();
      }
    }
    dugmeler.forEach((dugme, sira) => {
      dugme.addEventListener("click", () => goster(dugme));
      dugme.addEventListener("keydown", olay => {
        const n = dugmeler.length;
        const tus = { ArrowLeft:(sira+n-1)%n, ArrowRight:(sira+1)%n, Home:0, End:n-1 };
        const secim = dugmeler[tus[olay.key]];
        if (!secim) return;
        olay.preventDefault();
        goster(secim);
        secim.focus({preventScroll:true});
      });
    });
  });

  document.querySelectorAll("[data-git]").forEach(dugme => {
    dugme.addEventListener("click", () => {
      const hedef = al(dugme.dataset.git);
      hedef.click();
      hedef.focus({preventScroll:true});
    });
  });

  // Sürüş simülasyonu. Her dakikanın başındaki hız (km/sa).
  // Mesafe, iki örnek arasındaki doğrusal hız değişiminin integrali.
  const hizlar = [0,12,24,27,15,5,18,24,26,21,8,16.5,25,25,22,19,11,16,24,21.5,0];
  const toplamDakika = hizlar.length - 1;
  const yol = [0];
  for (let i = 1; i <= toplamDakika; i++) {
    yol.push(yol[i-1] + (hizlar[i-1] + hizlar[i]) / 120);
  }
  function surusVerisi(dakika) {
    const i = Math.min(Math.floor(dakika), toplamDakika-1);
    const kesir = dakika - i;
    const hiz = hizlar[i] + kesir * (hizlar[i+1] - hizlar[i]);
    const mesafe = yol[i] + (hizlar[i] + hiz) * kesir / 120;
    const ortalama = dakika > 0 ? mesafe * 60 / dakika : 0;
    return { hiz, mesafe, ortalama };
  }
  const rota = al("tam-rota");
  al("iz").setAttribute("d",rota.getAttribute("d"));
  const ilerleme = al("ilerleme");
  const baslat = al("baslat");
  let uzunluk = 0;
  let kare = 0;
  let ilerlemeOrani = Number(ilerleme.value);
  const iki = n => String(n).padStart(2,"0");

  function surusuCiz(oran) {
    ilerlemeOrani = Math.min(100, Math.max(0, oran));
    const dakika = toplamDakika * ilerlemeOrani / 100;
    const sn = Math.round(dakika * 60);
    const {hiz, mesafe, ortalama} = surusVerisi(dakika);
    al("anlik").textContent = turkce(hiz);
    al("km-yay").setAttribute("stroke-dasharray", (hiz * 2) + " 100");
    al("mesafe").textContent = turkce(mesafe, 2);
    al("sayac").textContent = iki(Math.floor(sn/60)) + ":" + iki(sn%60);
    al("ort-hiz").textContent = turkce(ortalama,1);
    al("yuzde").textContent = "%" + turkce(ilerlemeOrani);
    ilerleme.value = ilerlemeOrani;
    ilerleme.setAttribute("aria-valuetext", al("yuzde").textContent + " · " + al("sayac").textContent);
    if (!uzunluk) uzunluk = rota.getTotalLength();
    const yolBoyu = uzunluk * mesafe / yol[toplamDakika];
    const nokta = rota.getPointAtLength(yolBoyu);
    al("iz").setAttribute("stroke-dasharray", yolBoyu + " " + (uzunluk+1));
    al("konum").setAttribute("transform", "translate(" + nokta.x + " " + nokta.y + ")");
  }

  function oynatmaDugmesi(oynuyor) {
    baslat.querySelector("span").textContent = oynuyor ? "Duraklat" : "Oynat";
    baslat.querySelector("use").setAttribute("href", oynuyor ? "#duraklat" : "#oynat");
  }
  function durdur() {
    if (kare) cancelAnimationFrame(kare);
    kare = 0;
    oynatmaDugmesi(false);
  }
  baslat.addEventListener("click", () => {
    if (kare) return durdur();
    if (ilerlemeOrani >= 100) surusuCiz(0);
    const zaman = performance.now();
    const baslangic = ilerlemeOrani;
    oynatmaDugmesi(true);
    // 20 dakikalık örnek sürüş 40 saniyede oynatılır.
    function oynat(simdi) {
      surusuCiz(baslangic + Math.max(0,simdi-zaman)/400);
      if (ilerlemeOrani >= 100) return durdur();
      kare = requestAnimationFrame(oynat);
    }
    kare = requestAnimationFrame(oynat);
  });
  ilerleme.addEventListener("input", () => {
    durdur();
    surusuCiz(Number(ilerleme.value));
  });
  al("sifirla").addEventListener("click", () => {
    durdur();
    surusuCiz(0);
  });
  al("nscooter").addEventListener("close", durdur);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) durdur();
  });
  document.querySelectorAll('[data-proje="nscooter"]').forEach(dugme =>
    dugme.addEventListener("click", () => surusuCiz(ilerlemeOrani))
  );

  // Superbox Monitor örnek paneli. Tüm sayılar bu dosyadaki temsili kayıtlardan gelir.
  const gunler = ["Per","Cum","Cmt","Paz","Pzt","Sal","Çar"];
  const cihazlar = [
    { ad:"Bilgisayar", simge:"bilgisayar", indirme:18.4, yukleme:1.6, gb:[12,11,16,15,17,9,12] },
    { ad:"Telefon", simge:"telefon", indirme:6.2, yukleme:0.8, gb:[5,4,6,5,5,3,5] },
    { ad:"Tablet", simge:"tablet", indirme:3.8, yukleme:0.4, gb:[3,2,4,3,4,2,4] },
    { ad:"Akıllı TV", simge:"monitor", indirme:1.2, yukleme:0.2, gb:[1,1,2,2,1,1,2] }
  ];
  const topla = liste => liste.reduce((a,b) => a+b,0);
  const ag = {
    ad:"Tüm cihazlar", simge:"ag-simge",
    indirme:topla(cihazlar.map(c => c.indirme)),
    yukleme:topla(cihazlar.map(c => c.yukleme)),
    gb:gunler.map((_,i) => topla(cihazlar.map(c => c.gb[i])))
  };
  const kaynaklar = [ag, ...cihazlar];
  let seciliCihaz = ag;
  let gun = 7;
  const donemToplami = cihaz => topla(cihaz.gb.slice(-gun));
  const donemler = document.querySelectorAll("[data-gun]");

  const satirlar = kaynaklar.map((cihaz, i) => {
    const b = document.createElement("button");
    b.className = "cihaz";
    b.setAttribute("aria-label", cihaz.ad);
    b.setAttribute("aria-describedby", "tuketim-" + i);
    // Yalnızca yukarıdaki sabit simge ve cihaz adları kullanılır.
    b.innerHTML = '<svg class="ikon" aria-hidden="true"><use href="#'+cihaz.simge+'"/></svg>'+
      '<span>'+cihaz.ad+'</span><b></b><small></small><i></i>';
    b.querySelector("b").id = "tuketim-" + i;
    al("cihaz-sec").append(b);
    b.addEventListener("click", () => {
      seciliCihaz = cihaz;
      agPaneli();
    });
    return b;
  });

  function agPaneli() {
    const tumu = donemToplami(ag);
    const toplam = donemToplami(seciliCihaz);
    const seri = seciliCihaz.gb.slice(-gun);
    const tavan = Math.ceil(Math.max(...seri)/5)*5;
    al("cihaz-baslik").textContent = seciliCihaz.ad;
    al("indirme").textContent = turkce(seciliCihaz.indirme,1);
    al("yukleme").textContent = turkce(seciliCihaz.yukleme,1);
    al("veri-toplam").innerHTML = "<b>"+toplam+" GB</b> · Son "+gun+" gün";
    al("veri-ozet").textContent = "Günlük ortalama "+turkce(toplam/gun,1)+" GB";
    al("trip").textContent = seciliCihaz.ad+" · "+gunler[7-gun]+" – Çar · "+toplam+" GB";
    donemler.forEach(b => b.setAttribute("aria-pressed",String(Number(b.dataset.gun)===gun)));
    const alan = al("sutunlar");
    alan.replaceChildren();
    seri.forEach((deger,i) => {
      const ad = gunler[7-gun+i];
      const sutun = document.createElement("div");
      sutun.setAttribute("role","listitem");
      sutun.setAttribute("aria-label", ad + " " + deger + " GB");
      sutun.innerHTML = '<i><b>'+deger+'</b></i><span>'+ad+'</span>';
      sutun.style.setProperty("--boy", (deger/tavan*100) + "%");
      alan.append(sutun);
    });
    kaynaklar.forEach((cihaz,i) => {
      const satir = satirlar[i];
      const miktar = donemToplami(cihaz);
      satir.setAttribute("aria-pressed", String(seciliCihaz===cihaz));
      satir.querySelector("b").textContent = miktar+" GB";
      satir.querySelector("small").textContent = "↓ "+turkce(cihaz.indirme,1)+"   ↑ "+turkce(cihaz.yukleme,1)+" Mbps";
      satir.style.setProperty("--oran", (miktar/tumu*100)+"%");
    });
  }
  donemler.forEach(b => b.addEventListener("click", () => {
    gun = Number(b.dataset.gun);
    agPaneli();
  }));
  agPaneli();
})();
