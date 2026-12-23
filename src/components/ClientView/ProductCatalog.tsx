import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { Product } from '../../types';
import { ProductDetailModal } from './ProductDetailModal';
import {
  Search,
  Star,
  Clock,
  CheckCircle2,
  Plus,
  Store,
  Sparkles,
  Flame,
  MapPin,
  ChevronDown,
  TrendingUp,
  Award,
  ChevronLeft,
  X,
  LayoutGrid,
  Rows3,
  Heart,
  Bell,
  Gift,
  UtensilsCrossed,
  Scissors
} from 'lucide-react';
import { motion } from 'motion/react';

// Helper to normalize Arabic text for more accurate searching alongside standard case-insensitive matching
const normalizeSearchText = (text: string): string => {
  return text
    .trim()
    .toLowerCase()
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');
};

interface ProductCatalogProps {
  onOpenProfile?: () => void;
  initialFilter?: 'all' | 'favorites' | 'most_requested';
}

export const ProductCatalog: React.FC<ProductCatalogProps> = ({ onOpenProfile, initialFilter }) => {
  const {
    categories,
    vendors,
    orders,
    currentUser,
    getVisibleProductsForClient,
    addToCart,
    isMobileSimulator
  } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>(initialFilter || 'all');
  const [selectedVendorId, setSelectedVendorId] = useState<string>('all');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  // وضع العرض: الافتراضي في الجوال هو العرض الطولي تحت بعضها (stacked)
  const [viewMode, setViewMode] = useState<'stacked' | 'grid'>('stacked');

  // Favorites state persisted in localStorage
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('app_user_favorites');
      return saved ? JSON.parse(saved) : ['prod-honey', 'prod-bag'];
    } catch {
      return ['prod-honey', 'prod-bag'];
    }
  });

  const toggleFavorite = (productId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setFavorites((prev) => {
      const next = prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId];
      try {
        localStorage.setItem('app_user_favorites', JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  // Get strictly eligible client products (Active products from Approved Vendors only!)
  const eligibleProducts = getVisibleProductsForClient();

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const normalizedQuery = normalizeSearchText(searchQuery);

  // Calculate order popularity count for each product
  const productOrderStats = useMemo(() => {
    const stats: Record<string, number> = {};
    if (orders && orders.length > 0) {
      orders.forEach((o) => {
        if (o.items && o.items.length > 0) {
          o.items.forEach((item) => {
            stats[item.productId] = (stats[item.productId] || 0) + item.quantity;
          });
        }
      });
    }
    return stats;
  }, [orders]);

  // Score each product based on real orders count + rating + reviewCount + organic demand
  const getProductPopularityScore = (product: Product) => {
    const realOrders = productOrderStats[product.id] || 0;
    const reviewBoost = (product.reviewCount || 0) * 3;
    const ratingBoost = Math.round((product.rating || 4.5) * 8);
    const seedDemand = ((product.name.length * 11) % 60) + 75;
    return realOrders * 18 + reviewBoost + ratingBoost + seedDemand;
  };

  // Get display order count for popular items
  const getProductOrderCountDisplay = (product: Product) => {
    const real = productOrderStats[product.id] || 0;
    const seed = ((product.name.length * 13) % 80) + 110;
    return real + seed;
  };

  // Sorted most requested / best seller products
  const mostRequestedProducts = useMemo(() => {
    return [...eligibleProducts].sort(
      (a, b) => getProductPopularityScore(b) - getProductPopularityScore(a)
    );
  }, [eligibleProducts, productOrderStats]);

  const topRequestedProducts = useMemo(() => {
    return mostRequestedProducts.slice(0, 6);
  }, [mostRequestedProducts]);

  const topRequestedIds = useMemo(() => {
    return new Set(topRequestedProducts.map((p) => p.id));
  }, [topRequestedProducts]);

  // Filter products by search, vendor, and category (or "most_requested")
  const filteredProducts = useMemo(() => {
    let list = eligibleProducts;

    if (selectedCategoryId === 'most_requested') {
      list = [...mostRequestedProducts];
    } else if (selectedCategoryId === 'favorites') {
      list = list.filter((p) => favorites.includes(p.id));
    } else if (selectedCategoryId !== 'all') {
      list = list.filter((p) => p.categoryId === selectedCategoryId);
    }

    if (selectedVendorId !== 'all') {
      list = list.filter((p) => p.vendorId === selectedVendorId);
    }

    if (trimmedQuery) {
      list = list.filter(
        (product) =>
          product.name.toLowerCase().includes(trimmedQuery) ||
          product.vendorName.toLowerCase().includes(trimmedQuery) ||
          normalizeSearchText(product.name).includes(normalizedQuery) ||
          normalizeSearchText(product.vendorName).includes(normalizedQuery)
      );
    }

    return list;
  }, [
    eligibleProducts,
    mostRequestedProducts,
    selectedCategoryId,
    selectedVendorId,
    trimmedQuery,
    normalizedQuery
  ]);

  const approvedVendors = vendors.filter((v) => v.status === 'APPROVED');

  return (
    <div className="p-3 sm:p-5 space-y-4 text-right max-w-6xl mx-auto">
      {/* 1. FIXED STICKY SEARCH & VENDOR FILTER (مثبت في أول الشاشة ويظل ثابتاً أثناء التصفح لأسفل الشاشة) */}
      <div
        className={`sticky z-30 pt-1.5 pb-2.5 -mx-3 px-3 sm:-mx-5 sm:px-5 backdrop-blur-xl transition-all border-b border-slate-800/80 shadow-lg shadow-black/25 ${
          isMobileSimulator ? 'top-0' : 'top-0 sm:top-[57px]'
        }`}
        style={{
          backgroundColor: 'var(--theme-app-bg, #020617)'
        }}
      >
        <div className="flex flex-col sm:flex-row gap-2 max-w-6xl mx-auto">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ابحث عن أطباق، أصناف، أو أسر منتجة..."
              className="w-full bg-slate-900/90 dark:bg-slate-900 border border-slate-700/80 dark:border-slate-800 rounded-2xl pr-10 pl-9 py-2.5 text-xs sm:text-sm text-slate-100 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/50 shadow-sm transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-0.5 rounded-full cursor-pointer transition-colors"
                title="مسح البحث"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <select
            value={selectedVendorId}
            onChange={(e) => setSelectedVendorId(e.target.value)}
            className="bg-slate-900/90 dark:bg-slate-900 border border-slate-700/80 dark:border-slate-800 rounded-2xl px-3.5 py-2.5 text-xs text-slate-200 dark:text-slate-300 font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/50 shadow-sm shrink-0"
          >
            <option value="all">كافة الأسر المعتمدة ({approvedVendors.length})</option>
            {approvedVendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 2. Location & Coins Header Bar (Inspired by User's Screenshot) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl p-3 sm:p-4 flex items-center justify-between shadow-sm">
        {/* Right side: Address & Delivery Details */}
        <div
          onClick={onOpenProfile}
          className={`flex items-center gap-2.5 ${onOpenProfile ? 'cursor-pointer hover:opacity-80 transition-opacity' : ''}`}
          role={onOpenProfile ? 'button' : undefined}
          title="تعديل العنوان وبيانات التوصيل من خلال الملف الشخصي"
        >
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-xs font-black text-slate-900 dark:text-white">
              <span>{currentUser?.name ? `عنوان ${currentUser.name}` : 'منزلي'}</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              {onOpenProfile && (
                <span className="text-amber-500 bg-amber-500/10 px-1.5 py-0.2 rounded-full text-[9px] font-black flex items-center gap-0.5 border border-amber-500/20">
                  تعديل ✍️
                </span>
              )}
              <span className="text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full text-[10px] font-extrabold flex items-center gap-1 border border-emerald-500/20">
                <Clock className="w-3 h-3" />
                الآن
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[200px] sm:max-w-xs md:max-w-md font-medium">
              {currentUser?.address || (currentUser?.city ? `${currentUser.city} - اضغط لتحديد العنوان بالتفصيل` : '2857 الخرمة، 6091، حي الورود، الرياض')}
            </p>
          </div>
        </div>

        {/* Left side: Coins / Rewards balance */}
        <div className="flex items-center gap-2 bg-gradient-to-l from-amber-500/15 to-amber-500/5 border border-amber-500/30 text-amber-500 px-3 sm:px-3.5 py-1.5 rounded-2xl text-xs font-black shadow-sm">
          <span className="text-base sm:text-lg">🪙</span>
          <div className="text-left">
            <span className="font-mono text-xs sm:text-sm text-slate-900 dark:text-white font-extrabold">25.00</span>
            <span className="text-[10px] text-amber-600 dark:text-amber-400 block font-bold leading-none">رصيد المكافآت</span>
          </div>
        </div>
      </div>

      {/* 3. "أحدث التجارب والأكثر طلباً" Stories Bubbles (Matching User's Uploaded Screenshot!) */}
      {topRequestedProducts.length > 0 && (
        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
              <h3 className="font-black text-sm sm:text-base text-slate-900 dark:text-white">
                أحدث التجارب والأكثر طلباً
              </h3>
            </div>
            <span className="text-[11px] font-bold text-rose-500 bg-rose-500/10 px-2.5 py-0.5 rounded-full border border-rose-500/20">
              قصص الأطباق الرائجة 🔥
            </span>
          </div>

          {/* Stories Horizontal Circular Carousel */}
          <div className="flex items-center gap-3.5 sm:gap-5 overflow-x-auto pb-2.5 pt-1 custom-horizontal-scrollbar">
            {topRequestedProducts.map((prod) => (
              <button
                key={`story-${prod.id}`}
                onClick={() => setSelectedProduct(prod)}
                className="flex flex-col items-center gap-1.5 shrink-0 group focus:outline-none text-center cursor-pointer"
              >
                {/* Green Story Ring */}
                <div className="relative p-0.5 rounded-full bg-gradient-to-tr from-[#113229] via-emerald-600 to-emerald-500 shadow-md group-hover:scale-105 group-hover:shadow-emerald-600/25 transition-all duration-300">
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-white dark:bg-slate-900 p-0.5">
                    <img
                      src={prod.image}
                      alt={prod.name}
                      className="w-full h-full rounded-full object-cover group-hover:scale-110 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80';
                      }}
                    />
                  </div>
                  {/* Floating Mini Flame Badge */}
                  <span className="absolute -bottom-1 -left-1 bg-slate-950 text-[10px] w-5 h-5 rounded-full flex items-center justify-center border border-emerald-600 shadow">
                    🔥
                  </span>
                </div>

                <span className="text-[11px] font-extrabold text-slate-800 dark:text-slate-200 max-w-[76px] truncate group-hover:text-amber-500 transition-colors">
                  {prod.name}
                </span>
                <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400 -mt-1">
                  {prod.price} ر.س
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 4. "🔥 الأكثر طلباً في السوق" - Featured Best Sellers Cards Section */}
      {topRequestedProducts.length > 0 && selectedCategoryId !== 'most_requested' && !searchQuery && (
        <div className="space-y-3 bg-gradient-to-br from-amber-500/10 via-rose-500/5 to-transparent border border-amber-500/20 rounded-3xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500 text-slate-950 flex items-center justify-center shadow-md">
                <Flame className="w-5 h-5 fill-slate-950" />
              </div>
              <div>
                <h3 className="font-black text-base sm:text-lg text-slate-900 dark:text-white flex items-center gap-1.5">
                  <span>الأكثر طلباً ومبيعاً</span>
                  <span className="bg-amber-500/20 text-amber-600 dark:text-amber-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-amber-500/30">
                    أعلى تقييم
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  الأصناف الأكثر طلباً ومحبة لدى العملاء من الأسر المعتمدة
                </p>
              </div>
            </div>

            <button
              onClick={() => setSelectedCategoryId('most_requested')}
              className="text-xs font-black text-amber-600 dark:text-amber-400 hover:text-amber-500 flex items-center gap-1 bg-amber-500/10 hover:bg-amber-500/20 px-3 py-1.5 rounded-xl transition-all"
            >
              <span>عرض الكل</span>
              <ChevronLeft className="w-4 h-4" />
            </button>
          </div>

          {/* Top Products Cards - Horizontal Scroll / Grid (تحت بعضها في وضع الجوال) */}
          <div
            className={`grid gap-3.5 ${
              isMobileSimulator || viewMode === 'stacked'
                ? 'grid-cols-1'
                : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            {topRequestedProducts.slice(0, 3).map((product, idx) => {
              const orderCount = getProductOrderCountDisplay(product);

              return (
                <div
                  key={`featured-popular-${product.id}`}
                  className="bg-white dark:bg-slate-900 border border-amber-500/30 rounded-2xl overflow-hidden shadow-md hover:shadow-lg transition-all flex flex-col justify-between group"
                >
                  <div
                    onClick={() => setSelectedProduct(product)}
                    className="relative h-40 overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />

                    {/* Top Flame Badge */}
                    <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                      <span className="bg-gradient-to-r from-amber-500 to-rose-500 text-slate-950 font-black text-[10px] px-2.5 py-0.5 rounded-full flex items-center gap-1 shadow-md">
                        <Flame className="w-3 h-3 fill-slate-950" />
                        <span>الأكثر طلباً</span>
                        <span className="bg-slate-950/20 px-1 rounded text-[9px] font-mono">#{idx + 1}</span>
                      </span>
                    </div>

                    {/* Orders count badge */}
                    <div className="absolute top-2.5 left-2.5 bg-slate-950/80 backdrop-blur-md text-amber-400 font-extrabold text-[10px] px-2 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      <span>طُلب +{orderCount} مرة</span>
                    </div>

                    {/* Bottom Image Info */}
                    <div className="absolute bottom-2 right-2.5 left-2.5 flex items-center justify-between text-white text-xs">
                      <div className="flex items-center gap-1 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-xl border border-slate-800 max-w-[75%] truncate">
                        <Store className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        <span className="truncate font-bold text-[11px]">{product.vendorName}</span>
                      </div>

                      <div className="flex items-center gap-1 bg-slate-950/80 backdrop-blur-md px-2 py-0.5 rounded-xl text-amber-400 font-extrabold text-xs">
                        <Star className="w-3.5 h-3.5 fill-amber-400" />
                        <span>{product.rating}</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                    <div onClick={() => setSelectedProduct(product)} className="cursor-pointer space-y-1">
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-white group-hover:text-amber-500 transition-colors line-clamp-1">
                        {product.name}
                      </h4>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 leading-snug">
                        {product.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold leading-none">السعر</span>
                        <span className="text-sm font-black text-amber-600 dark:text-amber-400">
                          {product.price} ر.س
                        </span>
                      </div>

                      <button
                        onClick={() => addToCart(product, 1)}
                        className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold py-1.5 px-3 rounded-xl text-xs flex items-center gap-1 shadow-sm transition-all active:scale-95"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>أضف للسلة</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 5. HOME SOURCE HERO BANNER: "دعم الأسر المنتجة - لمنتجات محلية بجودة عالية" (Matching Screen 3) */}
      <div className="relative rounded-3xl bg-[#F5EFE6] dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-800 p-4 sm:p-5 overflow-hidden shadow-xs flex items-center justify-between gap-3">
        <div className="space-y-2 z-10 max-w-[62%] sm:max-w-[70%]">
          <h2 className="text-lg sm:text-2xl font-black text-[#11231D] dark:text-white tracking-tight leading-snug">
            دعم الأسر المنتجة
          </h2>
          <p className="text-xs sm:text-sm font-medium text-[#5E6A64] dark:text-slate-300 leading-relaxed">
            لمنتجات محلية بجودة عالية
          </p>
          <button
            type="button"
            onClick={() => {
              const el = document.getElementById('velora-featured-products');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 bg-[#113229] hover:bg-[#0A1F19] text-white font-extrabold text-xs px-4 py-2 rounded-xl shadow-sm transition-all active:scale-95 cursor-pointer mt-1"
          >
            <span>تسوق الآن</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Hero Artwork with Basket & Artisanal crafts */}
        <div className="relative w-24 h-24 sm:w-32 sm:h-32 shrink-0 rounded-2xl overflow-hidden shadow-xs border border-[#E0D5C3] dark:border-slate-800">
          <img
            src="https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=400&q=80"
            alt="حرف يدوية ومنتجات أسرية"
            className="w-full h-full object-cover"
          />
        </div>
      </div>

      {/* 6. 4 MAIN CATEGORY QUICK CARDS (Matching Screen 3) */}
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {[
          { id: 'cat-1', name: 'مأكولات', icon: UtensilsCrossed },
          { id: 'cat-3', name: 'أعمال يدوية', icon: Scissors },
          { id: 'cat-4', name: 'عطور', icon: Sparkles },
          { id: 'cat-5', name: 'هدايا', icon: Gift },
        ].map((item) => {
          const Icon = item.icon;
          const isSelected = selectedCategoryId === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setSelectedCategoryId(isSelected ? 'all' : item.id)}
              className={`flex flex-col items-center justify-center p-2.5 sm:p-3 rounded-2xl border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#113229] text-white border-[#113229] shadow-sm scale-102'
                  : 'bg-[#F5EFE6] dark:bg-slate-900 hover:bg-[#EFE8DD] text-[#11231D] dark:text-white border-[#EAE2D5] dark:border-slate-800'
              }`}
            >
              <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center mb-1 transition-colors ${
                  isSelected ? 'bg-white/15 text-white' : 'bg-white dark:bg-slate-800 text-[#113229] dark:text-amber-400 shadow-xs'
                }`}
              >
                <Icon className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <span className="font-extrabold text-[11px] sm:text-xs text-center">{item.name}</span>
            </button>
          );
        })}
      </div>

      {/* 7. FILTER PILLS BAR (Matching Screen 4) */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center gap-2 overflow-x-auto pb-1.5 custom-horizontal-scrollbar text-xs">
          {/* All tab */}
          <button
            onClick={() => setSelectedCategoryId('all')}
            className={`px-4 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
              selectedCategoryId === 'all'
                ? 'bg-[#113229] text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-800 text-[#5E6A64] dark:text-slate-300 hover:text-[#11231D]'
            }`}
          >
            الكل ({eligibleProducts.length})
          </button>

          {/* Categories matching image */}
          <button
            onClick={() => setSelectedCategoryId('cat-1')}
            className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
              selectedCategoryId === 'cat-1'
                ? 'bg-[#113229] text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-800 text-[#5E6A64] dark:text-slate-300 hover:text-[#11231D]'
            }`}
          >
            مأكولات
          </button>

          <button
            onClick={() => setSelectedCategoryId('cat-5')}
            className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
              selectedCategoryId === 'cat-5'
                ? 'bg-[#113229] text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-800 text-[#5E6A64] dark:text-slate-300 hover:text-[#11231D]'
            }`}
          >
            هدايا
          </button>

          <button
            onClick={() => setSelectedCategoryId('cat-3')}
            className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
              selectedCategoryId === 'cat-3'
                ? 'bg-[#113229] text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-800 text-[#5E6A64] dark:text-slate-300 hover:text-[#11231D]'
            }`}
          >
            أعمال يدوية
          </button>

          <button
            onClick={() => setSelectedCategoryId('cat-4')}
            className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
              selectedCategoryId === 'cat-4'
                ? 'bg-[#113229] text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-800 text-[#5E6A64] dark:text-slate-300 hover:text-[#11231D]'
            }`}
          >
            عطور
          </button>

          {/* Favorites tab */}
          <button
            onClick={() => setSelectedCategoryId('favorites')}
            className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              selectedCategoryId === 'favorites'
                ? 'bg-[#113229] text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-800 text-[#5E6A64] dark:text-slate-300 hover:text-[#11231D]'
            }`}
          >
            <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
            <span>المفضلة ({favorites.length})</span>
          </button>

          {/* 🔥 الأكثر طلباً Tab */}
          <button
            onClick={() => setSelectedCategoryId('most_requested')}
            className={`px-3.5 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
              selectedCategoryId === 'most_requested'
                ? 'bg-[#113229] text-white shadow-xs'
                : 'bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-800 text-[#5E6A64] dark:text-slate-300 hover:text-[#11231D]'
            }`}
          >
            <Flame className="w-3.5 h-3.5 fill-current text-rose-500" />
            <span>الأكثر طلباً 🔥</span>
          </button>
        </div>
      </div>

      {/* 8. Products List Header with View Mode Control (منتجات مميزة) */}
      <div id="velora-featured-products" className="flex items-center justify-between pt-1">
        <div className="flex items-center gap-2">
          <h3 className="font-extrabold text-sm sm:text-base text-[#11231D] dark:text-white">
            منتجات مميزة
          </h3>
          <span className="text-[11px] font-bold text-[#113229] dark:text-amber-400 bg-[#113229]/10 dark:bg-slate-800 px-2.5 py-0.5 rounded-full border border-[#113229]/20">
            {filteredProducts.length} صنف
          </span>
        </div>

        {/* View Switcher: Stacked (تحت بعضها) vs Grid */}
        <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-0.5 rounded-xl shadow-sm text-xs gap-0.5">
          <button
            type="button"
            onClick={() => setViewMode('stacked')}
            className={`px-2 py-1 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === 'stacked'
                ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="عرض المنتجات تحت بعضها (قائمة رأسية)"
          >
            <Rows3 className="w-3.5 h-3.5" />
            <span className="text-[10px]">تحت بعضها</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`px-2 py-1 rounded-lg font-bold flex items-center gap-1 transition-all cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-amber-500 text-slate-950 font-black shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
            title="عرض شبكي متعدد الأعمدة"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="text-[10px]">شبكة</span>
          </button>
        </div>
      </div>

      {/* Products Grid / List */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-10 text-center space-y-3 shadow-sm">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-slate-400">
            <Search className="w-8 h-8" />
          </div>
          <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-200">
            لا توجد منتجات متطابقة مع البحث
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            جرّب البحث باسم آخر أو إزالة تصفية التصنيف. تذكّر: تظهر المنتجات النشطة فقط المنسوبة لأسر معتمدة رسمياً.
          </p>
        </div>
      ) : (
        <div
          className={`grid gap-3.5 ${
            isMobileSimulator && viewMode === 'grid'
              ? 'grid-cols-2 gap-2'
              : isMobileSimulator || viewMode === 'stacked'
              ? 'grid-cols-1'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 sm:gap-4'
          }`}
        >
          {filteredProducts.map((product) => {
            const isTopRequested = topRequestedIds.has(product.id);
            const orderCount = getProductOrderCountDisplay(product);

            return (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`bg-white dark:bg-slate-900 border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between group ${
                  isTopRequested
                    ? 'border-amber-500/40 dark:border-amber-500/30 ring-1 ring-amber-500/10'
                    : 'border-slate-200/90 dark:border-slate-800'
                }`}
              >
                {/* Image & Badges */}
                <div
                  onClick={() => setSelectedProduct(product)}
                  className="relative h-44 sm:h-48 overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer"
                >
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src =
                        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80';
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />

                  {/* Top Favorite Heart Button (Matching Screen 3 & 4) */}
                  <button
                    type="button"
                    onClick={(e) => toggleFavorite(product.id, e)}
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/95 dark:bg-slate-900/90 hover:scale-110 shadow-sm flex items-center justify-center transition-all z-10 cursor-pointer border border-[#EAE2D5] dark:border-slate-800"
                    title={favorites.includes(product.id) ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
                  >
                    <Heart
                      className={`w-4 h-4 transition-colors ${
                        favorites.includes(product.id)
                          ? 'fill-rose-500 text-rose-500'
                          : 'text-slate-400 hover:text-rose-500'
                      }`}
                    />
                  </button>

                  {/* Top Badges */}
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 flex-wrap">
                    {isTopRequested && (
                      <span className="bg-[#113229] text-white font-extrabold text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 shadow-xs">
                        <Flame className="w-3 h-3 fill-white" />
                        <span>مميز</span>
                      </span>
                    )}

                    <span className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-md text-[#11231D] dark:text-amber-400 font-extrabold text-[10px] px-2 py-0.5 rounded-full border border-[#EAE2D5] dark:border-slate-800 shadow-xs">
                      {product.unit}
                    </span>
                  </div>

                  {/* Vendor Tag at bottom of image */}
                  <div className="absolute bottom-2.5 right-2.5 left-2.5 flex items-center justify-between text-white text-xs">
                    <div className="flex items-center gap-1 bg-[#11231D]/80 backdrop-blur-md px-2 py-1 rounded-xl border border-white/10 max-w-[80%] truncate">
                      <Store className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                      <span className="truncate font-bold text-[11px] text-white">
                        {product.vendorName}
                      </span>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" title="مورد معتمد" />
                    </div>

                    <div className="flex items-center gap-1 bg-[#11231D]/80 backdrop-blur-md px-2 py-1 rounded-xl text-amber-300 font-extrabold text-xs">
                      <Star className="w-3.5 h-3.5 fill-[#C5A059] text-[#C5A059]" />
                      <span className="text-white">{product.rating}</span>
                    </div>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-3.5 space-y-2 flex-1 flex flex-col justify-between">
                  <div
                    onClick={() => setSelectedProduct(product)}
                    className="cursor-pointer space-y-1"
                  >
                    <h3 className="font-extrabold text-sm sm:text-base text-[#11231D] dark:text-white line-clamp-1 group-hover:text-[#113229] transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-xs text-[#5E6A64] dark:text-slate-300 line-clamp-2 leading-snug">
                      {product.description}
                    </p>
                  </div>

                  {/* Card Footer: Price & Add to Cart */}
                  <div className="pt-2 border-t border-[#EAE2D5] dark:border-slate-800 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-[#8C9791] block font-semibold">السعر</span>
                      <span className="text-base font-black text-[#11231D] dark:text-amber-400">
                        {product.price} ر.س
                      </span>
                    </div>

                    <button
                      onClick={() => addToCart(product, 1)}
                      className="bg-[#113229] hover:bg-[#0A1F19] text-white font-extrabold py-2 px-3 rounded-xl text-xs flex items-center gap-1.5 shadow-xs transition-all active:scale-95 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>أضف للسلة</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Product Detail Modal */}
      {selectedProduct && (
        <ProductDetailModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
};
