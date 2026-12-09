# UZ MARKET — Security Specification (Payload-First TDD)

## 1. Data Invariants
1. **Role Integrity**: A user document at `/users/{userId}` can only be created with `role == 'customer'`. Regular users cannot elevate themselves to `admin` or write to `/admins/{uid}`.
2. **PII Isolation**: User emails, phones, and addresses live strictly inside `/users/{userId}/private/info`, `/users/{userId}/addresses/{addressId}`, and `/orders/{orderId}`, readable only by `isOwner(uid)` or `isAdmin()`.
3. **Order Integrity**: Users can only create `/orders/{orderId}` with `userId == request.auth.uid`, `status == 'pending'`, and `paymentStatus == 'pending'`. Users cannot mark an order as `paid` or alter `totalAmount`.
4. **Catalog & Promo Authority**: Only verified admins (`isAdmin()`) can create, edit, or delete `/products`, `/categories`, `/promocodes`, and `/settings`.
5. **Review Relational Anchor**: Reviews under `/products/{productId}/reviews/{reviewId}` require an existing parent product, `userId == request.auth.uid`, and `verifiedPurchase == true` only when backed by an existing non-cancelled order owned by the user.
6. **Temporal & Path Hardening**: Every document ID path variable is guarded by `isValidId()`, and `createdAt`/`updatedAt` are validated against `request.time`.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Self-Admin Escalation**: `POST /users/{uid}` with `{ "uid": uid, "displayName": "Hacker", "role": "admin", "createdAt": request.time }`.
2. **Shadow Field Injection on Profile**: `PATCH /users/{uid}` adding `{ "isSuperAdmin": true }`.
3. **Cross-User Order Snooping**: `GET /orders/{otherOrderId}` by a non-owner customer.
4. **Order List Scraping**: `LIST /orders` without `where('userId', '==', uid)` by a non-admin.
5. **Payment Status Spoofing**: `PATCH /orders/{ownOrderId}` setting `{ "paymentStatus": "paid" }`.
6. **Price Tampering on Update**: `PATCH /orders/{ownOrderId}` setting `{ "totalAmount": 100 }`.
7. **Unverified Admin Email Spoof**: Request where `token.email == 'bmw.m5.sila7@gmail.com'` and `token.email_verified == false` attempting product write.
8. **Fake Verified Purchase Review**: `POST /products/p1/reviews/r1` with `{ "verifiedPurchase": true }` without a valid `orderId` owned by the caller.
9. **ID Poisoning**: `POST /orders/bad$$id!with_2000_chars...` violating `isValidId()`.
10. **PII Leak Attempt**: `GET /users/{otherUid}/private/info` by another signed-in customer.
11. **Promo List Scraping**: `LIST /promocodes` by a non-admin customer.
12. **Audit Log Tampering**: `DELETE /auditLogs/{logId}` or `UPDATE /auditLogs/{logId}` by any user including admin.
