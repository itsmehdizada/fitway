# FITWAY Website v2.0

Bakının ən tam fitness ekosistemi — tam veb sayt (HTML + CSS + JS + Node.js backend).

---

## 📁 Fayl Strukturu

```
fitway/
├── index.html        ← Ana HTML (Azərbaycan dilində)
├── style.css         ← Xarici CSS (bütün stillər)
├── main.js           ← Frontend JavaScript
├── server.js         ← Node.js backend server
├── package.json
├── README.md
└── data/             ← Avtomatik yaradılır
    ├── submissions.json    ← JSON formatında bütün sorğular
    ├── submissions.csv     ← Excel-ə açılan CSV
    └── submissions.log     ← İnsan tərəfindən oxunan log
```

---

## 🚀 İşə Salma

### Tələblər
- Node.js v14+ (npm paketi lazım deyil!)

### Server başlatma:
```bash
node server.js
```

Brauzerdə: **http://localhost:3000**

---

## 🌐 API Endpointləri

| Metod | URL | Təsvir |
|-------|-----|--------|
| `POST` | `/api/consultation` | Form sorğusu göndər |
| `GET`  | `/api/submissions`  | Bütün sorğuları gör (admin) |
| `GET`  | `/api/export`       | CSV olaraq yüklə |

### POST /api/consultation

**Body (JSON):**
```json
{
  "fullname": "Tural Hüseynov",
  "phone":    "+994 50 123 45 67",
  "goal":     "Çəki Vermək",
  "plan":     "12 Seans — ₼100/ay",
  "message":  "Əlavə qeydlər..."
}
```

**Cavab:**
```json
{
  "success": true,
  "id": 1234567890,
  "message": "Sorğunuz qeydə alındı!..."
}
```

---

## 💾 Form Sorğuları Hara Gedir?

Form doldurulduqda məlumatlar **3 fərqli formada** `./data/` qovluğuna yazılır:

1. **`submissions.json`** — Bütün sorğuların tam JSON massivi. Proqram inteqrasiyası üçün.
2. **`submissions.csv`** — Excel ilə açmaq üçün. `/api/export` ilə endirin.
3. **`submissions.log`** — İnsan tərəfindən oxunan log. `tail -f data/submissions.log` ilə izlə.

Həmçinin hər sorğu **server consoluna** çap edilir.

### Admin baxışı:
```
http://localhost:3000/api/submissions
```

### CSV endirməsi:
```
http://localhost:3000/api/export
```

---

## ✅ Xüsusiyyətlər

- 🇦🇿 Tam Azərbaycan dilində məzmun (real Fitway.az məlumatları)
- 📱 Tam responsiv (mobil, tablet, masaüstü)
- 🎨 Xarici CSS faylı (style.css)
- ⚡ Scroll animasiyaları və sayğac effektləri
- 📋 Form validasiyası + backend saxlama
- 💾 JSON + CSV + Log faylları
- 🔒 Heç bir npm asılılığı yoxdur

---

## 🏭 Production Tövsiyələri

Production üçün əlavə edin:
- Email bildirişi (nodemailer)
- Rate limiting (spam qoruma)
- HTTPS + nginx reverse proxy
- Real database (PostgreSQL / MongoDB)
- Admin panel şifrə qoruması
