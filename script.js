"use strict";

// Sayfa JavaScript olmadan da okunabilir. Etkileşimler hazır olunca açılır.
const sayfa = document.documentElement;
const bul = secici => document.querySelector(secici);
const hepsi = secici => document.querySelectorAll(secici);
sayfa.classList.add("hazir");

// Tema sadece bu sekmede değişir. Çerez ya da hesap gerekmez.
const tema = bul("#tema");
tema.addEventListener("click", () => {
  const acik = sayfa.classList.toggle("acik");
  tema.title = acik ? "Koyu temaya geç" : "Açık temaya geç";
  tema.setAttribute("aria-label", tema.title);
  bul('meta[name="theme-color"]').content = acik ? "#f8f8ff" : "#0d0d18";
});

// Telefonda açılan menü
const menu = bul("#menu");
const menuDugmesi = bul("#menu-dugme");
function menuyuAyarla(acik) {
  menu.classList.toggle("acildi", acik);
  menuDugmesi.setAttribute("aria-expanded", String(acik));
  menuDugmesi.setAttribute("aria-label", acik ? "Menüyü kapat" : "Menüyü aç");
}
menuDugmesi.addEventListener("click", () => menuyuAyarla(!menu.classList.contains("acildi")));
document.addEventListener("click", olay => {
  if (!menuDugmesi.contains(olay.target)) menuyuAyarla(false);
});
document.addEventListener("keydown", olay => {
  if (olay.key === "Escape" && menu.classList.contains("acildi")) {
    menuyuAyarla(false);
    menuDugmesi.focus();
  }
});

// Kaydırınca hangi bölümün ekranda olduğunu menüde göster.
const baglantilar = Array.from(menu.querySelectorAll("a"));
function bolumuBul() {
  let aktif = baglantilar[0];
  const sonda = window.innerHeight + window.scrollY >= sayfa.scrollHeight - 3;
  for (const link of baglantilar) {
    const bas = bul(link.hash).getBoundingClientRect().top;
    if (bas <= 140) aktif = link;
  }
  // Derslerin yüksekliği değişse de ekranda ağırlıkta kalan bölümü seç.
  const son = baglantilar[baglantilar.length - 1];
  const sonGorunuyor = bul(son.hash).getBoundingClientRect().top < window.innerHeight * 0.45;
  if (sonda || (sonGorunuyor && bul("#beceriler").getBoundingClientRect().top < 0)) aktif = son;
  if (aktif.hasAttribute("aria-current")) return;
  baglantilar.forEach(link => link.removeAttribute("aria-current"));
  aktif.setAttribute("aria-current", "location");
}
window.addEventListener("scroll", bolumuBul, {passive:true});
window.addEventListener("hashchange", bolumuBul);
window.addEventListener("resize", bolumuBul);
bolumuBul();

// Küçük yıldızlar, yazının arkasını boş bırakacak şekilde dağılır.
for (let i = 0; i < 78; i++) {
  const x = (i * 47.65 + 4) % 100;
  const y = (i * i * 3.59 + 7) % 100;
  if (x > 6 && x < 45 && y > 14 && y < 88) continue;
  const yildiz = document.createElement("i");
  yildiz.style.left = x + "%";
  yildiz.style.top = y + "%";
  yildiz.style.animationDelay = -(i % 8) + "s";
  bul(".yildizlar").append(yildiz);
}
let kalpZamani;
bul(".kedi").addEventListener("click", () => {
  const oda = bul(".oda");
  oda.classList.add("sevildi");
  clearTimeout(kalpZamani);
  kalpZamani = setTimeout(() => oda.classList.remove("sevildi"), 1500);
});

// Proje kategorileri
const filtreler = hepsi("[data-filtre]");
filtreler.forEach(dugme => {
  dugme.addEventListener("click", () => {
    const secim = dugme.dataset.filtre;
    filtreler.forEach(f => f.setAttribute("aria-pressed", f === dugme));
    hepsi(".kart").forEach(kart => {
      kart.hidden = secim !== "tumu" && kart.dataset.alan !== secim;
    });
  });
});

// Aynı proje hem odadan hem de proje listesinden açılabilir.
hepsi("[data-proje]").forEach(dugme => {
  const pencere = document.getElementById(dugme.dataset.proje);
  dugme.setAttribute("aria-haspopup", "dialog");
  dugme.addEventListener("click", () => {
    pencere.showModal();
    pencere.querySelector(".kaydir").scrollTop = 0;
  });
});
hepsi("dialog").forEach(pencere => {
  pencere.addEventListener("click", olay => {
    if (olay.target !== pencere) return;
    const kutu = pencere.getBoundingClientRect();
    if (olay.clientX < kutu.left || olay.clientX > kutu.right ||
        olay.clientY < kutu.top || olay.clientY > kutu.bottom) pencere.close();
  });
});

// Mantık kapısı deneyi. true = 1, false = 0.
const girisler = hepsi(".girisler button");
const kapilar = hepsi("[data-kapi]");
const kurallar = {
  AND: "İki giriş de 1 ise LED yanar.",
  OR: "En az bir giriş 1 ise LED yanar.",
  XOR: "Girişler farklıysa LED yanar."
};
function devreyiGuncelle() {
  const a = girisler[0].getAttribute("aria-pressed") === "true";
  const b = girisler[1].getAttribute("aria-pressed") === "true";
  const kapi = bul('[data-kapi][aria-pressed="true"]').dataset.kapi;
  let sonuc;
  if (kapi === "AND") sonuc = a && b;
  if (kapi === "OR") sonuc = a || b;
  if (kapi === "XOR") sonuc = a !== b;

  bul("#kapi").textContent = kapi;
  bul("#kural").textContent = kurallar[kapi];
  bul("#sonuc").value = sonuc ? "1" : "0";
  bul(".devre-duzeni").classList.toggle("yanik", sonuc);
  hepsi(".hatlar i").forEach((hat, i) => {
    hat.className = [a, b][i] ? "aktif" : "pasif";
  });
}
girisler.forEach(dugme => {
  dugme.addEventListener("click", () => {
    const yeni = dugme.getAttribute("aria-pressed") !== "true";
    dugme.setAttribute("aria-pressed", yeni);
    dugme.querySelector("b").textContent = yeni ? "1" : "0";
    devreyiGuncelle();
  });
});
kapilar.forEach(dugme => {
  dugme.addEventListener("click", () => {
    kapilar.forEach(k => k.setAttribute("aria-pressed", k === dugme));
    devreyiGuncelle();
  });
});
devreyiGuncelle();

// Dersler arasında seçim. Klavyede yön tuşları da çalışır.
const sekmeler = Array.from(hepsi('.ders-sec [role="tab"]'));
function dersSec(secili) {
  sekmeler.forEach(sekme => {
    const aktif = sekme === secili;
    sekme.setAttribute("aria-selected", aktif);
    sekme.tabIndex = aktif ? 0 : -1;
    document.getElementById(sekme.getAttribute("aria-controls")).hidden = !aktif;
  });
  bolumuBul();
}
sekmeler.forEach((sekme, i) => {
  sekme.addEventListener("click", () => dersSec(sekme));
  sekme.addEventListener("keydown", olay => {
    const adet = sekmeler.length;
    const konum = {ArrowLeft:(i + adet - 1) % adet, ArrowRight:(i + 1) % adet, Home:0, End:adet - 1};
    const hedef = sekmeler[konum[olay.key]];
    if (!hedef) return;
    olay.preventDefault();
    dersSec(hedef);
    hedef.focus();
  });
});
dersSec(sekmeler[0]);
bul(".nesne.devre").addEventListener("click", () => dersSec(sekmeler[0]));

// Devre Teorisi. Kaynak gerilimi volt, dirençler ohm cinsinden.
const yuk = bul("#yuk");
function devreHesapla() {
  const ry = Number(yuk.value);
  const amper = 2.51 / (1911 + ry);
  bul("#yuk-deger").value = ry.toLocaleString("tr-TR") + " Ω";
  bul("#akim").value = (1000 * amper).toFixed(3).replace(".", ",") + " mA";
  bul("#gerilim").value = (amper * ry).toFixed(3).replace(".", ",") + " V";
}
yuk.addEventListener("input", devreHesapla);
devreHesapla();

// Ölçme ve Donanım Laboratuvarı. Başlangıçta kondansatör boş.
// Zaman sabitini milisaniyeye dönüştürüp 5 ms'lik eğriyi çiziyoruz.
const tau = 10000 * 100e-9 * 1000;
const volt = ms => 5 * (1 - Math.exp(-ms / tau));
const konumX = ms => 40 + 56 * ms;
const konumY = ms => 124 - 22 * volt(ms);
let egri = "M40 124";
for (let i = 1; i <= 100; i++) {
  const t = i / 20;
  egri += " L" + konumX(t) + " " + konumY(t);
}
bul("#egri").setAttribute("d", egri);
const zaman = bul("#zaman");
function osiloskop() {
  const t = Number(zaman.value);
  const x = konumX(t);
  const y = konumY(t);
  bul("#imlec-nokta").setAttribute("cx", x);
  bul("#imlec-nokta").setAttribute("cy", y);
  bul("#imlec-cizgi").setAttribute("d", "M40 " + y + " H" + x + " V124");
  bul("#rc-sure").value = t.toLocaleString("tr-TR") + " ms";
  bul("#rc-volt").value = volt(t).toFixed(2).replace(".", ",") + " V";
}
zaman.addEventListener("input", osiloskop);
osiloskop();

// Java ve CSS örneklerinin düğmelerini aynı yöntemle yönetiyoruz.
function secenekKur(secici, guncelle) {
  const dugmeler = hepsi(secici);
  dugmeler.forEach(dugme => {
    dugme.addEventListener("click", () => {
      dugmeler.forEach(d => d.setAttribute("aria-pressed", d === dugme));
      guncelle(dugme);
    });
  });
  guncelle(bul(secici + '[aria-pressed="true"]'));
}

// Java kod parçaları ve örnek çıktı. Tarayıcıda Java derlenmiyor.
secenekKur("[data-nesne]", dugme => {
  const ad = dugme.dataset.nesne;
  const temel = ad === "Arac";
  const yazi = temel ? "Araç" : ad;
  const kalitim = temel ? "" : " extends Arac";
  const ezme = temel ? "" : "  @Override\n";
  bul("#tanim").textContent = "class " + ad + kalitim + " {\n" + ezme +
    "  String tanit() {\n    return \"" + yazi + "\";\n  }\n}";
  bul("#sinif").textContent = ad;
  bul("#java-cikti").value = yazi;
});

// İnternet Programlama. Ortadaki kutuya gerçek CSS kurallarını uygula.
const gosterimler = {
  goster: ["visibility: visible;", "Üç kutu da görünür ve yer kaplar."],
  gizle: ["visibility: hidden;", "CSS kutusu gizlenir, yeri boş kalır."],
  cikar: ["display: none;", "CSS kutusu düzenden çıkar ve JS sola kayar."]
};
secenekKur("[data-css]", dugme => {
  const [kural, aciklama] = gosterimler[dugme.dataset.css];
  bul("#orta").style.cssText = kural;
  bul("#css-satir").textContent = kural;
  bul("#css-yanit").textContent = aciklama;
});
