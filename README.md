# WLF Scout

**World League Football** için canlı scout uygulaması. Kariyer kaydınızı okuyarak tüm oyuncuların güç, potansiyel ve yeteneklerini gösterir. Oyunda her kayıt yaptığınızda birkaç saniye içinde kendini günceller.

> Resmi olmayan, hayran yapımı bir araçtır. World League Football veya geliştiricisiyle bir bağlantısı yoktur.
> Kayıt dosyanızı **yalnızca okur**, hiçbir şeyi değiştirmez. İnternete veri göndermez.

## Özellikler

- **Canlı takip:** `career.wlf` dosyası değiştiğinde liste otomatik yenilenir
- **Keşfet:** isim / kulüp arama, mevki sekmeleri, yaş, güç, potansiyel, maaş, rol ve uyruk filtreleri
- **Wonderkid'ler:** 21 yaş ve altı, potansiyeli 75+ oyuncular
- **Takımım** ve **Akademiler** görünümleri
- **Takip listesi:** oyuncuları yer imlerine ekleyin
- **Gelişenler:** son kayda göre gücü / potansiyeli değişen oyuncular
- **Oyuncu kartı:** güç ve potansiyel göstergeleri, radar grafiği, 24 yetenek, boy, ayak, zayıf ayak, maaş

## Kurulum

[Releases](../../releases) sayfasından:

- **`WLF-Scout-Setup-x.y.z.exe`**: Kurulum. Yönetici izni istemez, Başlat menüsüne ve masaüstüne kısayol ekler.
- **`WLF-Scout-Portable-x.y.z.zip`**: Kurulumsuz sürüm. Zip'i çıkarın, `WLF Scout.exe` dosyasını çalıştırın.

Gereksinim: Windows 10/11 x64 ve Microsoft Edge WebView2 (Windows 11'de hazır gelir).

Windows "bilgisayarınızı korudu" uyarısı verirse **Ek bilgi → Yine de çalıştır** deyin (uygulama imzalı değildir).

## Nasıl çalışır?

Oyun kariyer kaydını `%APPDATA%\World League Football\cloud\career.wlf` dosyasına gzip ile sıkıştırılmış JSON olarak yazar. WLF Scout bu dosyayı paylaşımlı salt-okunur modda açar, bir arka plan işçisinde çözer ve oyuncu nesnelerini (güç, potansiyel, mevki içeren nesneler) bularak listeler.

- `Program.cs`: Win32 pencere + WebView2 sunucusu (`/info`, `/save` ve `ui/` dosyaları)
- `ui/`: arayüz (`index.html`, `style.css`, `app.js`, `worker.js`). Kurulum klasöründe düz dosya olarak durur, düzenlenebilir.

## Derleme

Gerekenler: .NET 8 SDK, NSIS (`makensis`), Python 3. Linux'ta da Windows için derlenir.

```bash
./build.sh
```

Çıktılar `dist/` klasörüne yazılır.
