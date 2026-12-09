import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  Heart,
  ShoppingBag,
  Star,
  Plus,
  Minus,
  Check,
  ArrowLeft,
  ShieldCheck,
  MessageSquarePlus,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductReview } from '../types/store';
import {
  formatPriceUZS,
  formatUzDate,
  getDiscountPercent,
  getEffectivePrice,
} from '../utils/format';
import {
  createProductReview,
  fetchProductReviews,
  fetchUserOrders,
} from '../services/firestoreService';
import { ProductVisual } from '../components/ProductVisual';
import { ProductCard } from '../components/ProductCard';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const {
    products,
    categories,
    favorites,
    toggleFavorite,
    addToCart,
    user,
    showToast,
  } = useStore();

  const product = useMemo(() => products.find((p) => p.id === id), [products, id]);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [verifiedOrderId, setVerifiedOrderId] = useState<string | undefined>(
    undefined
  );

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    setSelectedImageIdx(0);
    setQuantity(1);
    if (!id) return;

    setReviewsLoading(true);
    fetchProductReviews(id)
      .then((list) => setReviews(list))
      .catch(() => setReviews([]))
      .finally(() => setReviewsLoading(false));
  }, [id]);

  useEffect(() => {
    if (!user || !product) {
      setVerifiedOrderId(undefined);
      return;
    }
    fetchUserOrders(user.uid)
      .then((orders) => {
        const match = orders.find(
          (o) =>
            o.status !== 'cancelled' &&
            o.items.some((item) => item.productId === product.id)
        );
        setVerifiedOrderId(match?.id);
      })
      .catch(() => setVerifiedOrderId(undefined));
  }, [user, product]);

  if (!product) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-[#0B132B] dark:text-white">
          Mahsulot topilmadi
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          So‘ralgan mahsulot o‘chirilgan yoki havola noto‘g‘ri.
        </p>
        <Link
          to="/catalog"
          className="mt-6 inline-flex min-h-10 items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Katalogga qaytish</span>
        </Link>
      </div>
    );
  }

  const categoryObj = categories.find((c) => c.id === product.category);
  const effectivePrice = getEffectivePrice(product.price, product.discountPrice);
  const discountPercent = getDiscountPercent(product.price, product.discountPrice);
  const isFav = favorites.includes(product.id);
  const outOfStock = product.stock <= 0 || !product.isActive;

  const relatedProducts = products
    .filter((p) => p.id !== product.id && p.category === product.category && p.isActive)
    .slice(0, 3);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      showToast('Sharh qoldirish uchun tizimga kiring', 'warning');
      return;
    }
    if (!user.emailVerified) {
      showToast(
        'Sharh yozish uchun elektron pochtangiz tasdiqlangan bo‘lishi kerak',
        'warning'
      );
      return;
    }
    if (reviewComment.trim().length < 3) {
      showToast('Sharh matni kamida 3 ta belgidan iborat bo‘lsin', 'warning');
      return;
    }
    setSubmittingReview(true);
    try {
      await createProductReview(product.id, {
        authorName: user.displayName || user.email?.split('@')[0] || 'Xaridor',
        rating: reviewRating,
        comment: reviewComment.trim(),
        orderId: verifiedOrderId,
        verifiedPurchase: Boolean(verifiedOrderId),
      });
      setReviewComment('');
      const updated = await fetchProductReviews(product.id);
      setReviews(updated);
      showToast('Sharhingiz muvaffaqiyatli qo‘shildi', 'success');
    } catch {
      showToast(
        'Sharh saqlashda xatolik: ushbu mahsulot bazada mavjudligini tekshiring',
        'error'
      );
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 lg:py-12">
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <Link to="/" className="hover:text-blue-600">
          Bosh sahifa
        </Link>
        <span aria-hidden="true">/</span>
        <Link to={`/catalog?category=${product.category}`} className="hover:text-blue-600">
          {categoryObj?.name ?? product.category}
        </Link>
        <span aria-hidden="true">/</span>
        <span className="truncate font-medium text-[#0B132B] dark:text-slate-200">
          {product.name}
        </span>
      </div>

      {/* Main Product Detail Module */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left: Gallery */}
        <div className="space-y-4 lg:col-span-6">
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-[#0E1730]">
            <ProductVisual
              name={product.name}
              brand={product.brand}
              category={product.category}
              image={product.images[selectedImageIdx] ?? product.images[0]}
            />
          </div>

          {product.images.length > 1 && (
            <div className="flex gap-3 overflow-x-auto">
              {product.images.map((img, idx) => (
                <button
                  key={`${img}-${idx}`}
                  type="button"
                  onClick={() => setSelectedImageIdx(idx)}
                  className={`h-20 w-24 shrink-0 overflow-hidden rounded-xl border ${
                    idx === selectedImageIdx
                      ? 'border-blue-600 ring-2 ring-blue-600/30'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <ProductVisual
                    name={product.name}
                    brand={product.brand}
                    category={product.category}
                    image={img}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Contiguous Purchase Info */}
        <div className="flex flex-col justify-between space-y-6 lg:col-span-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-blue-600 dark:text-blue-400">
                {product.brand}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums inline-flex items-center gap-1 font-medium text-slate-700 dark:text-slate-200">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                {product.rating.toFixed(1)} ({product.reviewCount ?? reviews.length} ta baho)
              </span>
              <span aria-hidden="true">·</span>
              <span
                className={
                  outOfStock
                    ? 'font-medium text-red-600 dark:text-red-400'
                    : 'inline-flex items-center gap-1 font-medium text-emerald-700 dark:text-emerald-400'
                }
              >
                {!outOfStock && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                {outOfStock ? 'Omborda tugagan' : `Omborda mavjud: ${product.stock} dona`}
              </span>
            </div>

            <h1 className="font-display text-2xl font-bold tracking-tight text-[#0B132B] dark:text-white sm:text-3xl">
              {product.name}
            </h1>

            <div className="flex flex-wrap items-baseline gap-3">
              <span className="tabular-nums font-display text-3xl font-bold text-[#0B132B] dark:text-white">
                {formatPriceUZS(effectivePrice)}
              </span>
              {product.discountPrice && product.discountPrice < product.price && (
                <span className="tabular-nums text-base text-slate-400 line-through">
                  {formatPriceUZS(product.price)}
                </span>
              )}
              {discountPercent !== null && (
                <span className="tabular-nums text-xs font-semibold text-blue-600 dark:text-blue-400">
                  -{discountPercent}% chegirma
                </span>
              )}
            </div>

            <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {product.description}
            </p>

            {/* Technical Specs */}
            {product.specs && Object.keys(product.specs).length > 0 && (
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-[#0B132B]">
                <p className="text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                  Xususiyatlari
                </p>
                <dl className="mt-3 divide-y divide-slate-200/70 text-xs dark:divide-slate-800">
                  {Object.entries(product.specs).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-4 py-2">
                      <dt className="text-slate-500 dark:text-slate-400">{k}</dt>
                      <dd className="text-right font-semibold text-[#0B132B] dark:text-slate-100">
                        {v}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>

          <div className="space-y-4 border-t border-slate-200 pt-5 dark:border-slate-800">
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex h-12 items-center rounded-xl border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  disabled={outOfStock || quantity <= 1}
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Miqdorni kamaytirish"
                  className="flex h-full w-11 items-center justify-center text-slate-600 disabled:opacity-40 dark:text-slate-300"
                >
                  <Minus className="h-4 w-4" aria-hidden="true" />
                </button>
                <span className="tabular-nums w-10 text-center text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={outOfStock || quantity >= product.stock}
                  onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                  aria-label="Miqdorni oshirish"
                  className="flex h-full w-11 items-center justify-center text-slate-600 disabled:opacity-40 dark:text-slate-300"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                disabled={outOfStock}
                onClick={() => addToCart(product, quantity)}
                className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
              >
                <ShoppingBag className="h-4 w-4" aria-hidden="true" />
                <span>{outOfStock ? 'Omborda yo‘q' : 'Savatga qo‘shish'}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleFavorite(product)}
                aria-pressed={isFav}
                aria-label="Sevimlilarga qo‘shish"
                className={`inline-flex h-12 w-12 items-center justify-center rounded-xl border transition-colors ${
                  isFav
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <Heart
                  className={`h-5 w-5 ${isFav ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
              </button>
            </div>

            <p className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-blue-600" aria-hidden="true" />
              <span>Original mahsulot kafolati va 14 kun ichida qaytarish huquqi</span>
            </p>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <section className="mt-14 border-t border-slate-200 pt-10 dark:border-slate-800">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-xl font-semibold text-[#0B132B] dark:text-white">
              Xaridorlar sharhlari
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Xarid qilingan mahsulotlar bo‘yicha tasdiqlangan fikrlar
            </p>

            <form
              onSubmit={handleReviewSubmit}
              className="mt-5 space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-[#0B132B]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                  Bahoyingiz:
                </span>
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      aria-label={`${star} yulduz`}
                      className="p-1"
                    >
                      <Star
                        className={`h-5 w-5 ${
                          star <= reviewRating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {verifiedOrderId && (
                <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">
                  Siz bu mahsulotni xarid qilgansiz — sharhingiz “Tasdiqlangan xarid”
                  belgisi bilan chiqadi.
                </p>
              )}

              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder={
                  user
                    ? 'Mahsulot sifati haqida fikringizni yozing...'
                    : 'Sharh qoldirish uchun avval tizimga kiring...'
                }
                className="w-full rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-900 focus:border-blue-600 focus:outline-none dark:border-slate-700 dark:bg-[#070B18] dark:text-white"
              />

              <button
                type="submit"
                disabled={submittingReview}
                className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-[#0B132B] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-600 disabled:opacity-50 dark:bg-blue-600"
              >
                <MessageSquarePlus className="h-4 w-4" aria-hidden="true" />
                <span>{submittingReview ? 'Yuborilmoqda...' : 'Sharh qoldirish'}</span>
              </button>
            </form>
          </div>

          <div className="space-y-4 lg:col-span-7">
            {reviewsLoading ? (
              <p className="text-sm text-slate-500">Sharhlar yuklanmoqda...</p>
            ) : reviews.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-[#0B132B] dark:text-slate-400">
                Hozircha sharhlar yo‘q. Birinchi bo‘lib fikr bildiring!
              </div>
            ) : (
              reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-[#0B132B]"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-semibold text-[#0B132B] dark:text-white">
                        {rev.authorName}
                      </span>
                      {rev.verifiedPurchase && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-emerald-700 dark:text-emerald-400">
                            Tasdiqlangan xarid
                          </span>
                        </>
                      )}
                    </div>
                    <span className="text-xs text-slate-400">
                      {formatUzDate(rev.createdAt)}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`h-3.5 w-3.5 ${
                          i < rev.rating
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-700'
                        }`}
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
                    {rev.comment}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-14 border-t border-slate-200 pt-10 dark:border-slate-800">
          <h2 className="font-display text-xl font-semibold text-[#0B132B] dark:text-white">
            O‘xshash mahsulotlar
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((rel) => (
              <ProductCard key={rel.id} product={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
