import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const rulesPath = path.resolve(process.cwd(), 'firestore.rules');
const storageRulesPath = path.resolve(process.cwd(), 'storage.rules');
const rulesContent = fs.readFileSync(rulesPath, 'utf8');
const storageRulesContent = fs.readFileSync(storageRulesPath, 'utf8');

describe('Firestore Security Rules (Dirty Dozen & Invariant Verification)', () => {
  it('global default deny-all qoidasi mavjud', () => {
    expect(rulesContent).toContain('match /{document=**}');
    expect(rulesContent).toContain('allow read, write: if false;');
  });

  it('1. Self-Admin Escalation va /admins yozishni bloklaydi', () => {
    expect(rulesContent).toContain("incoming().role == 'customer'");
    expect(rulesContent).toContain('match /admins/{uid}');
    expect(rulesContent).toContain('allow list, write: if false;');
  });

  it('2. Profil update paytida shadow field injectionni bloklaydi', () => {
    expect(rulesContent).toContain(
      "incoming().diff(existing()).affectedKeys().hasOnly(['displayName', 'updatedAt'])"
    );
    expect(rulesContent).toContain('incoming().role == existing().role');
  });

  it('3-4. Buyurtmalar faqat egasi yoki admin uchun o‘qiladi', () => {
    expect(rulesContent).toContain(
      'allow get: if isValidId(orderId) && (isAdmin() || (isSignedIn() && existing().userId == request.auth.uid));'
    );
    expect(rulesContent).toContain(
      'allow list: if isAdmin() || (isSignedIn() && existing().userId == request.auth.uid);'
    );
  });

  it('5-6. Buyurtma yaratish va yangilashda to‘lov holati va summani o‘zgartirishni bloklaydi', () => {
    expect(rulesContent).toContain("incoming().status == 'pending'");
    expect(rulesContent).toContain("incoming().paymentStatus == 'pending'");
    expect(rulesContent).toContain(
      "incoming().diff(existing()).affectedKeys().hasOnly(['status', 'updatedAt'])"
    );
    expect(rulesContent).toContain('allow delete: if false;');
  });

  it('7. Admin tekshiruvi email_verified == true ni majburiy qiladi', () => {
    expect(rulesContent).toContain('request.auth.token.email_verified == true');
    expect(rulesContent).toContain("request.auth.token.email == 'bmw.m5.sila7@gmail.com'");
  });

  it('8. Tasdiqlangan xarid sharhi (verifiedPurchase) buyurtma egasi va bekor qilinmagan buyurtmaga bog‘langan', () => {
    expect(rulesContent).toContain(
      'exists(/databases/$(database)/documents/orders/$(data.orderId))'
    );
    expect(rulesContent).toContain(
      'get(/databases/$(database)/documents/orders/$(data.orderId)).data.userId == request.auth.uid'
    );
    expect(rulesContent).toContain(
      "get(/databases/$(database)/documents/orders/$(data.orderId)).data.status != 'cancelled'"
    );
  });

  it('9-10. ID formatini tekshiradi va shaxsiy PII ma’lumotlarni /private va /addresses da izolyatsiya qiladi', () => {
    expect(rulesContent).toContain("id.matches('^[a-zA-Z0-9_\\\\-]+$')");
    expect(rulesContent).toContain('match /private/{docId}');
    expect(rulesContent).toContain('isOwner(userId) || isAdmin()');
  });

  it('11-12. Promokodlar ro‘yxatini oddiy foydalanuvchilardan yopadi va audit loglarni o‘zgartirib bo‘lmaydigan qiladi', () => {
    expect(rulesContent).toContain('match /promocodes/{codeId}');
    expect(rulesContent).toContain('allow list: if isAdmin();');
    expect(rulesContent).toContain('match /auditLogs/{logId}');
    expect(rulesContent).toContain('allow update, delete: if false;');
  });

  it('Storage qoidalari rasm turi va hajmini (5MB) cheklaydi va faqat adminga yuklash ruxsati beradi', () => {
    expect(storageRulesContent).toContain('request.resource.size <= 5 * 1024 * 1024');
    expect(storageRulesContent).toContain("request.resource.contentType.matches('image/(jpeg|png|webp|avif)')");
    expect(storageRulesContent).toContain('isAdmin()');
  });
});
