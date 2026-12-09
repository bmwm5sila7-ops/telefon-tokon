import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { sendEmailVerification } from 'firebase/auth';
import {
  User as UserIcon,
  MapPin,
  Package,
  LogOut,
  Plus,
  Trash2,
  ShieldAlert,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Order, UserAddress } from '../types/store';
import {
  formatPriceUZS,
  formatUzDate,
  ORDER_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  UZ_REGIONS,
} from '../utils/format';
import {
  addUserAddress,
  cancelOwnOrder,
  deleteUserAddress,
  fetchUserAddresses,
  fetchUserOrders,
  fetchUserPrivateInfo,
  updateUserProfileAndPrivate,
} from '../services/firestoreService';

export const ProfilePage: React.FC = () => {
  const { user, userAccount, isAdmin, authReady, logout, showToast } = useStore();
  const navigate = useNavigate();

  const [displayName, setDisplayName] = useState('');
  const [phone, setPhone] = useState('');
  const [defaultRegion, setDefaultRegion] = useState(UZ_REGIONS[0]);
  const [defaultCity, setDefaultCity] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [newLabel, setNewLabel] = useState('Uy');
  const [newRegion, setNewRegion] = useState(UZ_REGIONS[0]);
  const [newCity, setNewCity] = useState('');
  const [newStreet, setNewStreet] = useState('');
  const [newAddrPhone, setNewAddrPhone] = useState('+998 ');

  const [orders, setOrders] = useState<Order[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    if (authReady && !user) {
      navigate('/auth', { replace: true });
    }
  }, [authReady, user, navigate]);

  useEffect(() => {
    if (!user) return;
    setDisplayName(userAccount?.displayName || user.displayName || '');

    fetchUserPrivateInfo(user.uid)
      .then((info) => {
        if (info?.phone) setPhone(info.phone);
        if (info?.defaultRegion) setDefaultRegion(info.defaultRegion);
        if (info?.defaultCity) setDefaultCity(info.defaultCity);
      })
      .catch(() => {});

    fetchUserAddresses(user.uid)
      .then(setAddresses)
      .catch(() => setAddresses([]));

    setLoadingOrders(true);
    fetchUserOrders(user.uid)
      .then(setOrders)
      .catch(() => setOrders([]))
      .finally(() => setLoadingOrders(false));
  }, [user, userAccount]);

  if (!authReady || !user) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-16 text-center text-sm text-slate-500">
        Yuklanmoqda...
      </div>
    );
  }

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      await updateUserProfileAndPrivate({
        uid: user.uid,
        displayName: displayName || 'Foydalanuvchi',
        phone,
        defaultRegion,
        defaultCity,
      });
      showToast('Profil ma’lumotlari saqlandi', 'success');
    } catch {
      showToast('Profilni saqlashda xatolik', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newCity.trim().length < 2 || newStreet.trim().length < 5) {
      showToast('Manzil ma’lumotlarini to‘liq kiriting', 'warning');
      return;
    }
    try {
      const created = await addUserAddress(user.uid, {
        label: newLabel.trim() || 'Manzil',
        region: newRegion,
        city: newCity.trim(),
        street: newStreet.trim(),
        phone: newAddrPhone.trim(),
        isDefault: addresses.length === 0,
      });
      setAddresses((prev) => [...prev, created]);
      setNewCity('');
      setNewStreet('');
      showToast('Yangi manzil qo‘shildi', 'success');
    } catch {
      showToast('Manzil qo‘shishda xatolik', 'error');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    try {
      await deleteUserAddress(user.uid, id);
      setAddresses((prev) => prev.filter((a) => a.id !== id));
      showToast('Manzil o‘chirildi', 'info');
    } catch {
      showToast('Manzilni o‘chirishda xatolik', 'error');
    }
  };

  const handleCancelOrder = async (orderId: string) => {
    try {
      await cancelOwnOrder(orderId);
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: 'cancelled' } : o))
      );
      showToast('Buyurtma bekor qilindi', 'info');
    } catch {
      showToast('Buyurtmani bekor qilishda xatolik', 'error');
    }
  };

  const handleResendVerification = async () => {
    try {
      await sendEmailVerification(user);
      showToast('Tasdiqlash havolasi elektron pochtangizga yuborildi', 'success');
    } catch {
      showToast('Xat yuborishda xatolik yuz berdi', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:py-12">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0B132B] dark:text-white sm:text-3xl">
            Shaxsiy kabinet
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {user.email} · {isAdmin ? 'Administrator' : 'Xaridor'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {isAdmin && (
            <Link
              to="/admin"
              className="inline-flex min-h-10 items-center rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
            >
              Admin panelga o‘tish
            </Link>
          )}
          <button
            type="button"
            onClick={() => logout().then(() => navigate('/'))}
            className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Chiqish</span>
          </button>
        </div>
      </div>

      {!user.emailVerified && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <div className="flex items-center gap-2">
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>
              Elektron pochtangiz hali tasdiqlanmagan. Sharh qoldirish uchun
              pochtangizni tasdiqlang.
            </span>
          </div>
          <button
            type="button"
            onClick={handleResendVerification}
            className="font-semibold underline"
          >
            Tasdiqlash xatini qayta yuborish
          </button>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left column: Profile & Addresses */}
        <div className="space-y-6 lg:col-span-5">
          <form
            onSubmit={handleSaveProfile}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]"
          >
            <h2 className="font-display flex items-center gap-2 text-lg font-semibold text-[#0B132B] dark:text-white">
              <UserIcon className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <span>Profil ma’lumotlari</span>
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Ism-familiya
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Telefon raqami
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+998 90 123 45 67"
                className="tabular-nums mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Hudud
                </label>
                <select
                  value={defaultRegion}
                  onChange={(e) => setDefaultRegion(e.target.value)}
                  className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-2.5 text-xs dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                >
                  {UZ_REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Shahar / Tuman
                </label>
                <input
                  type="text"
                  value={defaultCity}
                  onChange={(e) => setDefaultCity(e.target.value)}
                  className="mt-1.5 min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              <span>{savingProfile ? 'Saqlanmoqda...' : 'Saqlash'}</span>
            </button>
          </form>

          {/* Saved Addresses */}
          <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
            <h2 className="font-display flex items-center gap-2 text-lg font-semibold text-[#0B132B] dark:text-white">
              <MapPin className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <span>Yetkazib berish manzillari</span>
            </h2>

            {addresses.length > 0 && (
              <ul className="space-y-2.5">
                {addresses.map((addr) => (
                  <li
                    key={addr.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800"
                  >
                    <div>
                      <p className="font-semibold text-[#0B132B] dark:text-white">
                        {addr.label} · {addr.region}
                      </p>
                      <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                        {addr.city}, {addr.street}
                      </p>
                      <p className="tabular-nums mt-0.5 text-slate-500">
                        {addr.phone}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.id)}
                      aria-label="Manzilni o‘chirish"
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-600 dark:hover:bg-slate-800"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleAddAddress} className="space-y-3 border-t border-slate-200 pt-4 dark:border-slate-800">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Yangi manzil qo‘shish
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Nomi (Uy, Ofis)"
                  className="min-h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                />
                <select
                  value={newRegion}
                  onChange={(e) => setNewRegion(e.target.value)}
                  className="min-h-9 rounded-lg border border-slate-200 bg-white px-2 text-xs dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                >
                  {UZ_REGIONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <input
                  type="text"
                  value={newCity}
                  onChange={(e) => setNewCity(e.target.value)}
                  placeholder="Tuman / Shahar"
                  className="min-h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                />
                <input
                  type="tel"
                  value={newAddrPhone}
                  onChange={(e) => setNewAddrPhone(e.target.value)}
                  placeholder="Telefon"
                  className="tabular-nums min-h-9 rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                />
              </div>
              <input
                type="text"
                value={newStreet}
                onChange={(e) => setNewStreet(e.target.value)}
                placeholder="Ko‘cha, uy va xonadon"
                className="min-h-9 w-full rounded-lg border border-slate-200 bg-white px-3 text-xs dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
              />
              <button
                type="submit"
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 text-xs font-semibold text-[#0B132B] hover:bg-slate-50 dark:border-slate-700 dark:text-white dark:hover:bg-slate-800"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Manzilni saqlash</span>
              </button>
            </form>
          </div>
        </div>

        {/* Right column: Orders History */}
        <div className="lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-[#0B132B]">
            <h2 className="font-display flex items-center gap-2 text-lg font-semibold text-[#0B132B] dark:text-white">
              <Package className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <span>Buyurtmalar tarixi ({orders.length})</span>
            </h2>

            {loadingOrders ? (
              <p className="mt-6 text-sm text-slate-500">Buyurtmalar yuklanmoqda...</p>
            ) : orders.length === 0 ? (
              <div className="mt-6 rounded-xl border border-slate-200 p-8 text-center dark:border-slate-800">
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  Sizda hali rasmiylashtirilgan buyurtmalar yo‘q.
                </p>
                <Link
                  to="/catalog"
                  className="mt-4 inline-flex rounded-lg bg-blue-600 px-4 py-2 text-xs font-semibold text-white"
                >
                  Xarid qilishni boshlash
                </Link>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-xl border border-slate-200 p-4 dark:border-slate-800"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 text-xs dark:border-slate-800">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-[#0B132B] dark:text-white">
                          #{order.orderNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-500">
                          {formatUzDate(order.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 font-semibold">
                        <span className="text-blue-600 dark:text-blue-400">
                          {ORDER_STATUS_LABELS[order.status] ?? order.status}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-slate-600 dark:text-slate-300">
                          {PAYMENT_STATUS_LABELS[order.paymentStatus] ??
                            order.paymentStatus}
                        </span>
                      </div>
                    </div>

                    <ul className="mt-3 space-y-1.5 text-xs">
                      {order.items.map((item, idx) => (
                        <li
                          key={`${item.productId}-${idx}`}
                          className="flex justify-between gap-3 text-slate-700 dark:text-slate-300"
                        >
                          <span className="truncate">
                            {item.name} × {item.quantity}
                          </span>
                          <span className="tabular-nums shrink-0 font-medium">
                            {formatPriceUZS(item.lineTotal)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
                      <span className="tabular-nums text-sm font-bold text-[#0B132B] dark:text-white">
                        Jami: {formatPriceUZS(order.totalAmount)}
                      </span>
                      {order.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleCancelOrder(order.id)}
                          className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 dark:border-red-900/50 dark:text-red-400"
                        >
                          Bekor qilish
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
