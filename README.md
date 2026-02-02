# Resmi Gazete Intelligence

Bu uygulama, Resmi Gazete verilerini tarihe göre scrape eden, vektör veri tabanına (ChromaDB) kaydeden ve semantik arama yapmanıza olanak tanıyan bir sistemdir.

## Özellikler
- **Scraper**: Belirlenen tarih aralığındaki Resmi Gazete başlıklarını ve linklerini çeker.
- **Vektör Arama**: Kaydedilen veriler içinde anlam bazlı arama yapar.
- **Kullanıcı Yönetimi**: Admin paneli üzerinden kullanıcı ekleme ve süre (expire) yönetimi.
- **Premium Tasarım**: Modern, karanlık mod ve glassmorphism arayüz.
- **Docker Ready**: Tek komutla ayağa kaldırılabilir.

## Kurulum ve Çalıştırma

### Docker ile (Önerilen)
1. Docker Desktop'un yüklü olduğundan emin olun.
2. Proje dizininde terminali açın:
   ```bash
   docker-compose up --build
   ```
3. Uygulamaya `http://localhost:8000` adresinden erişebilirsiniz.

### Manuel Çalıştırma

#### Backend
1. Python 3.10+ yüklü olmalı.
2. `backend` dizinine gidin.
3. Bağımlılıkları yükleyin:
   ```bash
   pip install -r requirements.txt
   ```
4. Uygulamayı başlatın:
   ```bash
   python -m backend.main
   ```

#### Frontend
1. Node.js yüklü olmalı.
2. `frontend` dizinine gidin.
3. Paketleri yükleyin:
   ```bash
   npm install
   ```
4. Geliştirme modunda başlatın:
   ```bash
   npm run dev
   ```

## Giriş Bilgileri
- **Kullanıcı Adı**: admin
- **Şifre**: admin123
*(Admin panelinden yeni kullanıcılar ekleyebilirsiniz)*
