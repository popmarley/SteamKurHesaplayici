# SteamKurHesaplayici

SteamKurHesaplayici, Windows için geliştirilmiş güvenli ve yerel çalışan bir Steam Market USD -> TRY yaklaşık fiyat dönüştürücüsüdür. Uygulama Steam istemcisine, Steam dosyalarına, Steam hesabına veya Steam süreçlerine hiçbir şekilde müdahale etmeden kullanıcının gördüğü USD pazar fiyatlarını güncel USD/TRY kuruna göre yaklaşık Türk lirası olarak gösterir.

> TCMB kuru anlık piyasa kuru değildir; uygulamada yalnızca gösterge kur olarak kullanılır.

## Özellikler

- USD fiyatlarını TRY karşılığına yaklaşık olarak dönüştürür.
- `$` simgesi zorunlu değildir: `0.03`, `1.25`, `12.99`, `$1.25`, `USD 12.99`, `1.25 USD` desteklenir.
- Sadece rakam girilirse kuruş hassasiyetinde otomatik noktalama yapar: `125` -> `1.25`.
- Çoklu fiyat girişi destekler; satır satır yapıştırılan fiyatları toplu çevirir.
- Varsayılan kur sağlayıcı TCMB'dir.
- Kur verisini önbelleğe alır ve gereksiz sık sorgu yapmaz.
- Ağ hatasında son başarılı kur kullanılabilir.
- Manuel USD/TRY kur override özelliği vardır.
- Manuel kur açıkken TCMB API çağrısı yapılmaz.
- Clipboard watcher isteğe bağlıdır ve varsayılan olarak kapalıdır.
- Always on top ve mini mod desteklenir.
- Türkçe ve İngilizce arayüz desteği vardır; varsayılan dil Türkçedir.
- Hakkında bölümünde geliştirici, sürüm ve telif bilgisi gösterilir.

## Güvenlik Yaklaşımı

Bu proje yalnızca read-only fiyat hesaplama aracıdır. Steam istemcisine teknik entegrasyon kurmaz ve hesap güvenliği açısından risk oluşturabilecek işlemleri özellikle yapmaz.

Yapılmayan işlemler:

- `C:\Program Files (x86)\Steam` klasöründeki hiçbir dosya okunmaz, değiştirilmez, silinmez veya patchlenmez.
- Steam client process'ine inject, hook, memory read/write, DLL injection veya overlay injection yapılmaz.
- Proxy/MITM kurulmaz, sertifika yüklenmez, binary patch veya reverse engineering yapılmaz.
- Steam cookie, session, token, Steam Guard, API key veya hesap bilgisi okunmaz ve saklanmaz.
- Market satın alma, satma, listeleme, teklif veya trade işlemleri otomatikleştirilmez.
- Steam'e resmi olmayan yoğun istek atılmaz.

## Steam İstemcisine Neden Dokunulmuyor?

Steam istemcisine müdahale eden yaklaşımlar hesap güvenliği, kullanım koşulları ve ban riski açısından gereksiz risk üretir. Bu uygulama aynı ihtiyacı Steam istemcisinden tamamen ayrı, yerel ve salt okunur bir masaüstü arayüzüyle karşılar.

## Teknoloji

- Tauri
- React
- TypeScript
- Vite
- Rust
- Vitest

## Kurulum

Gereksinimler:

- Node.js 20 veya üzeri
- Rust stable toolchain
- Microsoft Visual Studio C++ Build Tools
- WebView2 Runtime

Bağımlılıkları kurun:

```powershell
npm install
```

## Geliştirme Modunda Çalıştırma

Normal Tauri geliştirme komutu:

```powershell
npm run tauri:dev
```

Windows'ta Visual Studio build ortamını otomatik yüklemek için:

```powershell
.\run-tauri-dev.cmd
```

Sadece web arayüzünü çalıştırmak için:

```powershell
npm run dev
```

## Testler

```powershell
npm test
```

Test kapsamı:

- Fiyat ayrıştırma
- `$` işaretli ve işaretsiz USD formatları
- Otomatik noktalama
- Türkçe TRY para formatlama

## Windows EXE Build

Tauri build:

```powershell
npm run tauri:build
```

Windows'ta Visual Studio build ortamını otomatik yüklemek için:

```powershell
.\build-exe.cmd
```

Çıktılar:

- `src-tauri\target\release\steam_market_try_helper.exe`
- `src-tauri\target\release\bundle\nsis\USD TRY Market Helper_1.0.0_x64-setup.exe`
- `src-tauri\target\release\bundle\msi\USD TRY Market Helper_1.0.0_x64_en-US.msi`

## Kur Sistemi

Varsayılan sağlayıcı TCMB'dir. TCMB kuru anlık piyasa kuru değildir; uygulama içinde açıkça gösterge kur olduğu belirtilir.

Kur davranışı:

- Kur verisi önbelleğe alınır.
- 10 dakikadan sık TCMB sorgusu yapılmaz.
- Ağ hatasında son başarılı kur kullanılabilir.
- Manuel kur modu açıkken API çağrısı yapılmaz.

## Clipboard İzleme

Clipboard watcher varsayılan olarak kapalıdır. Kullanıcı etkinleştirirse panoya kopyalanan fiyat metinleri algılanır ve yerel input alanına aktarılır. Kapalıyken arka planda clipboard okunmaz.

## Dil Desteği

Arayüz Türkçe ve İngilizce dil seçeneklerini destekler. Varsayılan dil Türkçedir.

## Proje Bilgisi

- Geliştirici: Pop Marley
- Sürüm: 1.0
- Telif: © 2026 Pop Marley

## Lisans

Bu proje kişisel kullanım ve geliştirme amaçlı hazırlanmıştır. Steam, Valve Corporation'a ait bir markadır; bu proje Valve veya Steam ile ilişkili değildir.
