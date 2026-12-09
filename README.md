# UZ MARKET — O‘zbekiston bozori uchun professional internet-do‘kon

**UZ MARKET** — React, TypeScript, Vite, Tailwind CSS, Express, Firebase (Auth, Firestore, Storage, Cloud Functions) hamda Click / Payme to‘lov shlyuzlari arxitekturasi asosida qurilgan zamonaviy e-commerce platforma.

---

## 1. Asosiy imkoniyatlar

- **12 ta to‘liq mahsulot kategoriyasi**: Telefonlar va elektronika, Kompyuterlar va aksessuarlar, Kiyim-kechak, Poyabzal, Uy va oshxona, Go‘zallik va parvarish, Sport va sayohat, Bolalar va o‘yinchoqlar, Avtomobil aksessuarlari, Kitoblar va kanselyariya, Maishiy texnika, Boshqa mahsulotlar.
- **Katalog va qidiruv**: Nom/brend/tavsif bo‘yicha qidiruv, kategoriya, brend, narx oralig‘i, chegirmadagi va omborda mavjud filtrlari, 4 xil saralash va sahifalash.
- **Savatcha va Sevimlilar**: Mehmon foydalanuvchilar uchun `localStorage` saqlashi, tizimga kirgan foydalanuvchilar uchun Firestore sinxronizatsiyasi.
- **Xavfsiz buyurtma berish**:
  - Server (`/api/orders/verify`) narx, chegirma, promokod va zaxira sonini mustaqil hisoblaydi — mijoz brauzer orqali narxni arzonlashtira olmaydi.
  - `idempotencyKey` orqali ikki marta bosish va dublikat buyurtmalardan himoyalangan.
- **To‘lov tizimlari (Click, Payme, Naqd, Demo)**:
  - Click (MD5 imzo tekshiruvi, Prepare/Complete) va Payme (JSON-RPC 2.0 Basic Auth, `tiyin` konversiyasi, idempotent `PerformTransaction`) handlerlari tayyor.
  - Agar Click/Payme kalitlari kiritilmagan bo‘lsa, tizim halol **Demo rejimda** ishlaydi va foydalanuvchiga soxta to‘lov o‘tganini da’vo qilmaydi.
- **Foydalanuvchi profili**: Google va Email/Parol autentifikatsiyasi, email tasdiqlash, parol tiklash, yetkazib berish manzillari (CRUD), buyurtmalar tarixi va kutilayotgan buyurtmani bekor qilish.
- **Admin panel** (`/admin`): Mahsulotlar (Storage rasm yuklash bilan), kategoriyalar, buyurtma va to‘lov holatlari, promokodlar, yetkazib berish/to‘lov sozlamalari, foydalanuvchilar, sana filtri bilan tushum statistikasi va audit jurnali.

---

## 2. Loyihani lokal ishga tushirish

### Talablar
- Node.js 20+
- npm 10+

### O‘rnatish va ishga tushirish

```bash
npm install
cp .env.example .env
npm run dev
```

Ilova `http://localhost:3000` manzilida ishga tushadi.

### Testlar va tekshiruvlar

```bash
# TypeScript tekshiruvi
npm run lint

# Firestore xavfsizlik qoidalari linti
npm run lint:rules

# Avtomatlashtirilgan testlar (narx, xavfsizlik, Click/Payme, Firestore qoidalari)
npm test

# Production build
npm run build
npm start
```

---

## 3. Firebase sozlamalari (Auth, Storage, Cloud Functions)

1. **Email/Parol autentifikatsiyasini yoqish**:
   - Firebase Console -> Authentication -> Sign-in method bo‘limiga kiring va **Email/Password** usulini yoqing (Google Sign-In avtomatik ulangan).
2. **Admin huquqi**:
   - `firestore.rules` da `bmw.m5.sila7@gmail.com` tasdiqlangan email (`email_verified == true`) admin sifatida belgilangan. Qo‘shimcha adminlar uchun Firestore `/admins/{uid}` hujjati yaratiladi.
3. **Storage va Cloud Functions ni deploy qilish**:
   ```bash
   cd functions && npm install && npm run build && cd ..
   firebase deploy --only firestore:rules,storage,functions
   ```

---

## 4. Click va Payme to‘lov tizimlarini ulash bo‘yicha qo‘llanma

> **Muhim**: Maxfiy kalitlarni (`CLICK_SECRET_KEY`, `PAYME_SECRET_KEY`) hech qachon `VITE_` prefiksi bilan yoki frontend kodda saqlamang. Ular faqat server `.env` yoki Cloud Functions Secret Manager da bo‘lishi kerak.

### A) Click ulash
1. [Click Merchant kabineti](https://merchant.click.uz/) dan ro‘yxatdan o‘ting va **Service ID**, **Merchant ID**, hamda **Secret Key** oling.
2. `.env` faylga qo‘shing:
   ```env
   PAYMENT_PROVIDER=click
   CLICK_SERVICE_ID=sizning_service_id
   CLICK_MERCHANT_ID=sizning_merchant_id
   CLICK_SECRET_KEY=sizning_maxfiy_kalit
   ```
3. Click kabinetida Prepare va Complete callback URL sifatida quyidagini ko‘rsating:
   `https://SIZNING_DOMENINGIZ/api/payments/click/callback`

### B) Payme ulash
1. [Payme Business kabineti](https://merchant.paycom.uz/) dan **Merchant ID (Kassa ID)** va **Secret Key** (test/prod) oling.
2. `.env` faylga qo‘shing:
   ```env
   PAYMENT_PROVIDER=payme
   PAYME_MERCHANT_ID=sizning_merchant_id
   PAYME_SECRET_KEY=sizning_payme_kalit
   PAYME_TEST_MODE=true
   ```
3. Payme kabinetida Merchant API endpoint URL sifatida quyidagini ko‘rsating:
   `https://SIZNING_DOMENINGIZ/api/payments/payme/callback`

---

## 5. Bepul yoki bulutli hostingga chiqarish (Deploy)

1. **Google Cloud Run / AI Studio Publish**:
   - `npm run build` dan so‘ng `npm start` (`tsx server.ts`) ham frontend `dist/` ni, ham `/api/*` server routelarini 3000-portda uzatadi.
   - AI Studio panelidagi **Publish** tugmasi yoki `gcloud run deploy` orqali bir bosishda joylashtirish mumkin.
2. **Environment o‘zgaruvchilari**:
   - Production muhitida `APP_URL`, `CLICK_*` yoki `PAYME_*` kalitlarini hosting Secret/Env bo‘limiga kiriting.
