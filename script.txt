// İki örnek hesaplama. Sadece tarayıcıda çalışır, hiçbir veri kaydetmez veya göndermez.

// nScooter: 6 km yol, ortalama hız = 6 km / (dakika / 60) = 360 / dakika
function ortalamaHiz(dakika) {
  return 360 / dakika;
}

// Superbox Monitor: 300 GB paket, kalan kota = 300 - kullanım
function kalanKota(kullanilanGB) {
  return 300 - kullanilanGB;
}

// Sayıyı Türkçe biçimde, en fazla 1 ondalıkla yazar (örnek: 14,4)
function yaz(sayi) {
  return sayi.toLocaleString("tr-TR", { maximumFractionDigits: 1 });
}

const sure = document.getElementById("sure");
const kullanim = document.getElementById("kullanim");

function hizGuncelle() {
  const dakika = Number(sure.value);
  document.getElementById("sureYazi").textContent = dakika + " dakika";
  document.getElementById("hiz").textContent = yaz(ortalamaHiz(dakika)) + " km/sa";
}

function kotaGuncelle() {
  const gb = Number(kullanim.value);
  document.getElementById("kullanimYazi").textContent = gb + " GB";
  document.getElementById("kalan").textContent = yaz(kalanKota(gb)) + " GB";
}

sure.addEventListener("input", hizGuncelle);
kullanim.addEventListener("input", kotaGuncelle);
hizGuncelle();
kotaGuncelle();
