# WLF Scout

World League Football kariyer kaydını okuyup oyuncuların güç, potansiyel ve yetenek değerlerini listeleyen küçük bir Windows uygulaması. Oyunda kayıt yaptıkça liste kendini yeniler.

Resmi bir araç değil, oyunun geliştiricisiyle bir ilgisi yok. Kayıt dosyasını sadece okur, hiçbir şey yazmaz ve internete bir şey göndermez.

## Neler var

- Oyuncu / kulüp arama, mevkiye göre sekmeler; yaş, güç, potansiyel, maaş, rol ve uyruk filtreleri
- Wonderkid listesi (21 yaş ve altı, potansiyel 75 ve üstü)
- Kendi takımın ve tüm kulüplerin akademileri
- Takip listesi
- Son kayıttan beri gücü ya da potansiyeli değişen oyuncular
- Oyuncu kartı: radar grafiği, 24 yetenek, boy, ayak, zayıf ayak, maaş
- Türkçe ve İngilizce arayüz. Dil Windows'un diline göre seçilir, üstteki TR / EN düğmesiyle değiştirilebilir.

## İndirme

[Releases](../../releases) sayfasında iki dosya var:

- `WLF-Scout-Setup-x.y.z.exe` kurulum dosyası. Yönetici izni istemez, Başlat menüsüne ve masaüstüne kısayol ekler.
- `WLF-Scout-Portable-x.y.z.exe` kurulumsuz sürüm. Tek bir dosya, indirip açman yeterli.

Windows 10/11 (64 bit) ve WebView2 gerekiyor. WebView2 Windows 11'de zaten yüklü geliyor.

Uygulama imzalı olmadığı için Windows "bilgisayarınızı korudu" diyebilir. "Ek bilgi" ve ardından "Yine de çalıştır" ile açılır.

## Nasıl çalışıyor

Oyun kariyeri oynarken `%APPDATA%\World League Football\IndexedDB` altındaki kendi veritabanına, ara sıra da `cloud\career.wlf` dosyasına kaydediyor. Uygulama ikisinden hangisi yeniyse onu salt okunur açıyor, arka planda çözüyor ve içindeki oyuncuları listeliyor.

`Program.cs` pencereyi ve WebView2'yi açıyor, kayıt dosyasını arayüze veriyor. Arayüz `ui/` klasöründe (`index.html`, `style.css`, `app.js`, `worker.js`). Kurulum sürümünde bu dosyalar kurulum klasörüne de düz olarak kopyalanıyor, istersen orada değiştirebilirsin. Portable sürümde exe'nin içine gömülü.

## Derleme

.NET 8 SDK, NSIS (`makensis`) ve Python 3 lazım. Linux'tan da Windows için derlenebiliyor.

```bash
./build.sh
```

Çıktılar `dist/` klasörüne düşüyor.

GitHub'da da derleniyor: `vX.Y.Z` etiketi gönderilince Actions derleyip taslak bir release açıyor. Etiketin `WLFScout.csproj` içindeki sürümle aynı olması gerekiyor.

## Lisans

MIT. Ayrıntılar `LICENSE` dosyasında.
