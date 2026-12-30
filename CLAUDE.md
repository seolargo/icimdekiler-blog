# İçimdekiler — çalışma notu

Bu dosya her oturumda otomatik okunur. Kısa tutulacak; şişerse okunmaz olur.

## Bu proje ne

Ömer Faruk Yavuz'un yazdığı makalelerin arşivi değil, **korpusu**. 466 kayıt
(454'ü açık, 12'si gizli müzik/rehber). Üstünde ikinci mertebeden iki katman
var: korpustan türetilmiş **34 duvar** (karar düzeyi) ve **62 kod duvarı**
(klavye düzeyi) — hepsi "X'te geçerli / Y'de kırılır" formunda.

Canlı: https://icimdekiler-blog.vercel.app · Vercel projesi `icimdekiler-blog`
(GitHub entegrasyonu yok, deploy CLI ile).

## Nasıl çalışılır

Her değişiklikten sonra **sormadan**: commit → `git push` →
`npx vercel deploy --prod --yes`. Sonra canlıyı curl ile doğrula.

Derleme her zaman `SITE_URL` ile:
`SITE_URL=https://icimdekiler-blog.vercel.app npm run build`

**Yeni PDF eklemek:**
1. `public/pdfs/` içine kopyala (taşıma — kaynağı yerinde bırak)
2. `npm run manifest && npm run search-index`
3. Başlığı ve açıklamayı **elle** yaz (TR + EN) — otomatik başlık bozuk çıkıyor.
   Açıklama kuralları:
   - **Formal dil.** Belgenin kendi üslubunda: düz, bildirimsel, üçüncü şahıs.
     "Metin şunu savunur", "tanım iki soruyu ayırır". Değerlendirme yapma
     ("en keskin bölüm", "can alıcı"), okura seslenme ("işine yarar").
   - **Markdown yok.** `**kalın**` düz metin olarak basılıyor, sitede yıldız
     görünüyor. Vurgu gerekiyorsa cümleyi yeniden kur.
   - **~1500 karakter.** Son belgelerin aralığı 900–1850; bunun dışına çıkma.
4. `related` ver ve **çift yönlü** bağla
5. `priority` ver: kriz anında acele referans arayan biri için 1–10.
   10 = doğrudan uygulanabilir adım/denetim listesi. 1 = bağlam/tarih.
6. `bolum: "insan"` olan belgeye `series` ver (İnsan sekmesinin kategori çipi):
   Çekim & Yakın İlişkiler · Duygu & Öz-Yönetim · İletişim & Dil ·
   İnsan Okuma & Sosyal Algı · Benlik, Değer & Özgüven ·
   Derinlik Psikolojisi & Terapi · Sosyal Beceri & Etkileşim.
7. Dans belgesine `bolum: "dans"` ver — Dans sekmesine gider, ana listeden çıkar.

**Yerel belge eklemek:** `yerel/pdfs/` içine kopyala → `yerel/posts.local.json`'a
kayıt ekle → `npm run yerel-metin`. Korpusa girmez, aramada çıkmaz, yayına çıkmaz;
ama düz metni `yerel/texts/` altında olduğu için sorulara cevap verirken kullanılır.

## Kimlikler

Belgeler `BELGE-001`…, duvarlar `DUVAR-01`… Eklenme sırasına göre bir kez
atanır, **bir daha değişmez** — silinen numara boş kalır, yeni kayıt sona
eklenir. Sesle konuşurken slug yerine bunu kullan.

## Yapı

| Yer | Ne |
|---|---|
| `public/posts.json` | manifest: belge, title, description (TR/EN), related, priority |
| `public/duvarlar.json` + `docs/duvarlar.md` | kural kataloğu — **ikisi eşit tutulacak** |
| `public/kavramlar.json` | korpusun kelime haritası (`npm run kavramlar`, prebuild'de otomatik) |
| `public/texts/*.txt` | düz metin (arama + llms.txt buradan) |
| `public/resimler.json` + `public/resimler/` | Resimler sekmesi (galeri): görseli klasöre koy, json'a `{file, title, title_en, note, note_en}` ekle (not tek kısa cümle; yıl ve "yapay zekâ" etiketi yok), `npm run resimler` küçük kopyayı ve ölçüyü yazar — sıra json sırası |
| `yerel/` | gitignore'da, dışarı çıkmayan belgeler, yalnızca localhost |
| `yerel/texts/*.txt` | yerel belgelerin düz metni — **soru sorulduğunda buraya da bak** |
| `scripts/duvar.js` | `npm run duvar <konu>` / `--diff` — duvarları karar anında önüne getirir |
| `public/kod-duvarlari.json` + `docs/kod-duvarlari.md` | kod yazarken uygulanan 62 kural — **ikisi eşit tutulacak**, `.md` üretilir |
| `scripts/kod-duvar.js` | `npm run kod-duvar -- --an B --diff` — ana göre kod kuralları; `--md` ile docs'u üretir |

## Anlatım

Önce 3–5 satırlık düz özet ver, ayrıntıyı ancak istenirse aç. Uzun mimari
metinleri okunmadan geçiliyor. Rakam varsa rakamı ver, türetmeyi anlatma.

## Duvar yazma kuralı

Bir maddenin `kırılır` alanı yoksa o şey duvar değil, etikettir — kataloğa
girmez. Duvar dışarıdan bir şeye çarptığında `sinama` alanına yazılır:
tarih, sonuç (desteklendi / daraltıldı / kırıldı), ne bulunduğu, kaynak.

---

## Dersler

Aynı format: **ders — ne zaman kırılır.** Kırılma koşulu yoksa yazma.

- **Bir kaynağı hafızadan tarif etme, açıp oku.** Bu oturumda sekiz blog
  hafızadan tarif edildi, en az ikisi yanlış çıktı.
  *Kırılır:* kendi deponda ya da diskindeki dosyaysa — orada okumak zaten
  varsayılan.

- **Arayüzde gizlemek dosyayı gizlemez.** `public/` içindeki her şey derlemeye
  ve yayına çıkar; depo da GitHub'da açık. Linki kaldırmak yetmez.
  *Kırılır:* dosya `public/` dışında **ve** gitignore'daysa — o zaman gerçekten
  çıkmıyor.

- **"Bu ölçekte gerekmez" derken hangi ölçek olduğunu söyle.** 34 duvar tek
  isteme sığıyor, retrieval gereksiz. 194 yazının tam metni bir milyon tokenı
  aşıyor, sığmıyor — orada retrieval zorunlu. Aynı soru, iki farklı cevap.
  *Kırılır:* —

- **Yeni araç önermeden önce kurulu olanı kontrol et.** Claude Code'da dikte
  zaten varmış; macOS diktesi ise hiç açılmamış.
  *Kırılır:* kullanıcı o aracı zaten kullandığını söylüyorsa.

- **Korpusta belge ararken önce başlık listesini oku, sonra grep at.** 206
  başlık tek isteme sığıyor. "Kelime kelime inceleme" araması Türkçe terimlerle
  (satır satır, yakın okuma, şerh) iki kez yanlış belgeye gitti; aranan belge
  kavramı İngilizce adlandırıyordu — BELGE-174 Scrutiny. Başlık listesi anında
  buldu.
  *Kırılır:* korpus tek isteme sığmayacak kadar büyürse — o zaman grep/retrieval.

- **Cevaba emin olma yüzdesini yaz.** Birden çok aday varsa her birine ayrı
  yüzde. Kesin tonda verilen yanlış cevap, belirsizliği gizlediği için ayrıca
  maliyetli.
  *Kırılır:* —

## Kod duvarları

Duvarlar (34) karar/örgüt düzeyinde; **kod duvarları** (62) klavye düzeyinde ve
ayrı bir katalog. Kaynağı 20 mühendislik paperı: BELGE-038, 040, 043, 046, 059,
060, 061, 093, 094, 105, 114, 148, 153, 165, 166, 169, 174, 176, 184, 203.

Beş an: **T** başlarken · **Y** yazarken · **D** dokunurken · **B** bitirmeden ·
**A** arıza. Her maddenin `kırılır`ı var — nerede geçerli değil.

Hepsini birden uygulama: **KOD-06** derinliği tehlikeye göre seçer
(geri alınabilirlik, etki yarıçapı, maruziyet).

Her projeden çalışır: `~/.claude/skills/kod-duvari/` global skill'i
`scripts/kod-duvar.js`'i çağırır. Yeni madde eklenince `npm run kod-duvar -- --md`.

`sinama` alanı duvarlardaki gibi: bir madde dışarıdan bir şeye çarptığında tarih +
sonuç (desteklendi / daraltıldı / kırıldı) + kaynak yazılır. Şu an 62/62 boş.

`scripts/kod-duvar-hook.sh` — Stop hook, `~/.claude/settings.json`'a **kurulu**:
oturum biterken çalışma ağacında kod dosyası değişmişse tek satır hatırlatır,
değilse susar. O dosyayı Claude düzenleyemez (sınıflandırıcı engelliyor), elle
değiştirilecek.
