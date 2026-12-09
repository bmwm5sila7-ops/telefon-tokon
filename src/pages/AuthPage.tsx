import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import { auth } from '../firebase/config';
import { useStore } from '../context/StoreContext';
import { Mail, Lock, User as UserIcon, ArrowRight, Info } from 'lucide-react';

type AuthMode = 'login' | 'register' | 'reset';

export const AuthPage: React.FC = () => {
  const { user, showToast } = useStore();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    if (user) {
      navigate('/profile', { replace: true });
    }
  }, [user, navigate]);

  const mapAuthError = (err: unknown): string => {
    const code = (err as { code?: string })?.code || '';
    if (code === 'auth/operation-not-allowed') {
      return 'Email/Parol orqali kirish Firebase Console → Authentication → Sign-in method bo‘limida hali yoqilmagan. Hozircha Google orqali kirishdan foydalaning.';
    }
    if (code === 'auth/email-already-in-use') {
      return 'Bu elektron pochta allaqachon ro‘yxatdan o‘tgan.';
    }
    if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
      return 'Elektron pochta yoki parol noto‘g‘ri.';
    }
    if (code === 'auth/weak-password') {
      return 'Parol kamida 6 ta belgidan iborat bo‘lishi kerak.';
    }
    if (code === 'auth/popup-closed-by-user') {
      return 'Kirish oynasi yopildi. Qayta urinib ko‘ring.';
    }
    return 'Autentifikatsiya jarayonida xatolik yuz berdi.';
  };

  const handleGoogleSignIn = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      showToast('Google hisobingiz orqali tizimga kirdingiz', 'success');
      navigate('/profile');
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!email.trim()) {
      setErrorMsg('Elektron pochtangizni kiriting.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'reset') {
        await sendPasswordResetEmail(auth, email.trim());
        setInfoMsg(
          'Parolni tiklash havolasi elektron pochtangizga yuborildi. Spam jildini ham tekshiring.'
        );
      } else if (mode === 'register') {
        if (name.trim().length < 2) {
          setErrorMsg('Ismingizni kiriting.');
          setLoading(false);
          return;
        }
        const cred = await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
        await updateProfile(cred.user, { displayName: name.trim() });
        await sendEmailVerification(cred.user);
        showToast(
          'Ro‘yxatdan o‘tdingiz! Tasdiqlash xati pochtangizga yuborildi.',
          'success'
        );
        navigate('/profile');
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        showToast('Tizimga muvaffaqiyatli kirdingiz', 'success');
        navigate('/profile');
      }
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-[1200px] items-center justify-center px-4 py-12 sm:px-6 lg:py-16">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-[#0B132B] sm:p-8">
        <div className="text-center">
          <h1 className="font-display text-2xl font-bold text-[#0B132B] dark:text-white">
            {mode === 'login' && 'Tizimga kirish'}
            {mode === 'register' && 'Ro‘yxatdan o‘tish'}
            {mode === 'reset' && 'Parolni tiklash'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Buyurtmalar tarixi, manzillar va sevimlilarni boshqarish uchun kiring
          </p>
        </div>

        {/* Google Sign-In Primary Option */}
        <button
          type="button"
          disabled={loading}
          onClick={handleGoogleSignIn}
          className="mt-6 flex min-h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0B132B] transition-colors hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-[#070B18] dark:text-white dark:hover:bg-slate-800"
        >
          <span className="font-display text-base font-bold text-blue-600">G</span>
          <span>Google hisob bilan kirish</span>
        </button>

        <div className="my-6 flex items-center gap-3 text-xs text-slate-400">
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          <span>yoki elektron pochta orqali</span>
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        {errorMsg && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div className="mb-4 flex items-start gap-2 rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs font-medium text-blue-800 dark:border-blue-900/60 dark:bg-blue-950/40 dark:text-blue-200">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{infoMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label
                htmlFor="auth-name"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Ism-familiya
              </label>
              <div className="relative mt-1.5">
                <UserIcon
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="auth-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Azizbek Karimov"
                  className="min-h-11 w-full rounded-lg border border-slate-200 bg-white pr-3.5 pl-10 text-sm focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                />
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
            >
              Elektron pochta
            </label>
            <div className="relative mt-1.5">
              <Mail
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="example@mail.uz"
                className="min-h-11 w-full rounded-lg border border-slate-200 bg-white pr-3.5 pl-10 text-sm focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
              />
            </div>
          </div>

          {mode !== 'reset' && (
            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Parol
              </label>
              <div className="relative mt-1.5">
                <Lock
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                  aria-hidden="true"
                />
                <input
                  id="auth-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Kamida 6 ta belgi"
                  className="min-h-11 w-full rounded-lg border border-slate-200 bg-white pr-3.5 pl-10 text-sm focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
          >
            <span>
              {loading
                ? 'Kutilmoqda...'
                : mode === 'login'
                  ? 'Kirish'
                  : mode === 'register'
                    ? 'Ro‘yxatdan o‘tish'
                    : 'Havola yuborish'}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4 text-xs dark:border-slate-800">
          {mode !== 'register' ? (
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
                setInfoMsg('');
              }}
              className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              Hisob yaratish
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
                setInfoMsg('');
              }}
              className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
            >
              Allaqachon hisobim bor
            </button>
          )}

          {mode !== 'reset' ? (
            <button
              type="button"
              onClick={() => {
                setMode('reset');
                setErrorMsg('');
                setInfoMsg('');
              }}
              className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            >
              Parolni unutdingizmi?
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
                setInfoMsg('');
              }}
              className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
            >
              Kirishga qaytish
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
