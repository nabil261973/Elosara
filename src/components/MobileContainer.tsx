import React from 'react';
import { useApp } from '../context/AppContext';
import { isMobileDevice } from './Common/ExitAppModal';
import {
  Wifi,
  Battery,
  Signal,
  Home,
  ShoppingBag,
  Clock,
  User,
  Package,
  ListOrdered,
  Store,
  ShieldCheck,
  Tag,
  BarChart3,
  Layers,
  KeyRound,
  Palette,
  Monitor,
  Smartphone,
  Heart
} from 'lucide-react';

interface MobileContainerProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenCart: () => void;
}

export const MobileContainer: React.FC<MobileContainerProps> = ({
  children,
  activeTab,
  setActiveTab,
  onOpenCart
}) => {
  const {
    isMobileSimulator,
    setIsMobileSimulator,
    currentRole,
    cartItems,
    pendingPasswordResetsCount
  } = useApp();
  const cartCount = cartItems.reduce((acc, i) => acc + i.quantity, 0);

  const currentTime = new Date().toLocaleTimeString('ar-SA', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });

  const renderBottomNav = () => {
    if (currentRole === 'CLIENT') {
      return (
        <nav
          className="border-t py-2 px-3 flex items-center justify-around shrink-0 text-[11px] transition-colors"
          style={{
            backgroundColor: 'var(--theme-frame-bg, #0f172a)',
            borderColor: 'var(--theme-border, #334155)',
            color: 'var(--theme-text-muted, #94a3b8)'
          }}
        >
          <button
            onClick={() => setActiveTab('home')}
            style={{
              color: activeTab === 'home' ? 'var(--theme-primary, #f59e0b)' : undefined
            }}
            className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'home' ? 'font-black' : 'hover:text-slate-200'
            }`}
          >
            <Home className="w-5 h-5" />
            <span>الرئيسية</span>
          </button>

          <button
            onClick={onOpenCart}
            className="flex flex-col items-center gap-1 relative hover:text-slate-200 transition-colors cursor-pointer"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>السلة</span>
            {cartCount > 0 && (
              <span
                style={{
                  backgroundColor: 'var(--theme-primary, #f59e0b)'
                }}
                className="absolute -top-1 -right-1 text-slate-950 font-extrabold text-[9px] w-4 h-4 rounded-full flex items-center justify-center shadow"
              >
                {cartCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('orders')}
            style={{
              color: activeTab === 'orders' ? 'var(--theme-primary, #113229)' : undefined
            }}
            className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'orders' ? 'font-black' : 'hover:text-slate-600'
            }`}
          >
            <Clock className="w-5 h-5" />
            <span>الطلبات</span>
          </button>

          <button
            onClick={() => setActiveTab('favorites')}
            style={{
              color: activeTab === 'favorites' ? 'var(--theme-primary, #113229)' : undefined
            }}
            className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'favorites' ? 'font-black' : 'hover:text-slate-600'
            }`}
          >
            <Heart className="w-5 h-5" />
            <span>المفضلة</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            style={{
              color: activeTab === 'profile' ? 'var(--theme-primary, #113229)' : undefined
            }}
            className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'profile' ? 'font-black' : 'hover:text-slate-600'
            }`}
          >
            <User className="w-5 h-5" />
            <span>الحساب</span>
          </button>
        </nav>
      );
    }

    if (currentRole === 'VENDOR') {
      return (
        <nav
          className="border-t py-2 px-3 flex items-center justify-around shrink-0 text-[11px] transition-colors"
          style={{
            backgroundColor: 'var(--theme-frame-bg, #0f172a)',
            borderColor: 'var(--theme-border, #334155)',
            color: 'var(--theme-text-muted, #94a3b8)'
          }}
        >
          <button
            onClick={() => setActiveTab('overview')}
            style={{
              color: activeTab === 'overview' ? 'var(--theme-primary, #f59e0b)' : undefined
            }}
            className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'overview' ? 'font-black' : 'hover:text-slate-200'
            }`}
          >
            <Store className="w-5 h-5" />
            <span>الحالة والبيانات</span>
          </button>

          <button
            onClick={() => setActiveTab('products')}
            style={{
              color: activeTab === 'products' ? 'var(--theme-primary, #f59e0b)' : undefined
            }}
            className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'products' ? 'font-black' : 'hover:text-slate-200'
            }`}
          >
            <Package className="w-5 h-5" />
            <span>منتجاتي</span>
          </button>

          <button
            onClick={() => setActiveTab('vendor-orders')}
            style={{
              color: activeTab === 'vendor-orders' ? 'var(--theme-primary, #f59e0b)' : undefined
            }}
            className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'vendor-orders' ? 'font-black' : 'hover:text-slate-200'
            }`}
          >
            <ListOrdered className="w-5 h-5" />
            <span>الطلبات الواردة</span>
          </button>
        </nav>
      );
    }

    if (currentRole === 'ADMIN') {
      return (
        <nav
          className="border-t py-2 px-2 flex items-center justify-around shrink-0 text-[10px] transition-colors"
          style={{
            backgroundColor: 'var(--theme-frame-bg, #0f172a)',
            borderColor: 'var(--theme-border, #334155)',
            color: 'var(--theme-text-muted, #94a3b8)'
          }}
        >
          <button
            onClick={() => setActiveTab('requests')}
            className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'requests' ? 'text-amber-400 font-black' : 'hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>طلبات الموردين</span>
          </button>

          <button
            onClick={() => setActiveTab('password-resets')}
            className={`flex flex-col items-center gap-1 relative transition-colors cursor-pointer ${
              activeTab === 'password-resets' ? 'text-amber-400 font-black' : 'hover:text-slate-200'
            }`}
          >
            <KeyRound className="w-4 h-4" />
            <span>استعادة المرور</span>
            {pendingPasswordResetsCount > 0 && (
              <span className="absolute -top-1 -right-1.5 bg-rose-500 text-white font-extrabold text-[8px] w-3.5 h-3.5 rounded-full flex items-center justify-center animate-pulse shadow">
                {pendingPasswordResetsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'categories' ? 'text-amber-400 font-black' : 'hover:text-slate-200'
            }`}
          >
            <Tag className="w-5 h-5" />
            <span>الأقسام</span>
          </button>

          <button
            onClick={() => setActiveTab('all-vendors')}
            className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'all-vendors' ? 'text-amber-400 font-black' : 'hover:text-slate-200'
            }`}
          >
            <Layers className="w-5 h-5" />
            <span>كافة الموردين</span>
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'settings' ? 'text-amber-400 font-black' : 'hover:text-slate-200'
            }`}
          >
            <BarChart3 className="w-5 h-5" />
            <span>إعدادات الرسوم</span>
          </button>

          <button
            onClick={() => setActiveTab('theme')}
            className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'theme' ? 'text-amber-400 font-black' : 'hover:text-slate-200'
            }`}
          >
            <Palette className="w-5 h-5" />
            <span>الألوان</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex flex-col items-center gap-1 transition-colors cursor-pointer ${
              activeTab === 'analytics' ? 'text-amber-400 font-black' : 'hover:text-slate-200'
            }`}
          >
            <ShieldCheck className="w-5 h-5" />
            <span>الحوكمة</span>
          </button>
        </nav>
      );
    }

    return null;
  };

  if (!isMobileSimulator || isMobileDevice()) {
    // Fullscreen View (always used on real mobile devices)
    return (
      <div
        className="min-h-screen flex flex-col justify-between transition-colors"
        style={{
          backgroundColor: 'var(--theme-app-bg, #020617)',
          color: 'var(--theme-text-primary, #ffffff)'
        }}
      >
        <main className="flex-1 pb-16">{children}</main>
        <div className="sticky bottom-0 z-30 shadow-lg">{renderBottomNav()}</div>
      </div>
    );
  }

  // Mobile Frame Simulation View
  return (
    <div className="py-6 px-2 flex flex-col items-center justify-center min-h-[calc(100vh-60px)] bg-slate-950/90 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px]">
      
      {/* Quick View Mode Switcher Header Bar (شريط التبديل السريع لإلغاء شكل الجوال) */}
      <div className="flex items-center justify-between gap-3 mb-3 bg-slate-900/95 backdrop-blur-md px-4 py-2 rounded-2xl border border-slate-800 text-xs shadow-xl max-w-[420px] w-full">
        <span className="text-slate-300 font-bold flex items-center gap-1.5 text-[11px]">
          <Smartphone className="w-4 h-4 text-emerald-400" />
          <span>محاكي إطار الجوال مفعّل</span>
        </span>
        <button
          onClick={() => setIsMobileSimulator(false)}
          className="bg-sky-500 hover:bg-sky-400 text-slate-950 font-black px-3 py-1 rounded-xl flex items-center gap-1.5 transition-all active:scale-95 shadow cursor-pointer text-xs"
          title="إلغاء شكل الجوال والتحويل لعرض الويب الكامل"
        >
          <Monitor className="w-3.5 h-3.5" />
          <span>إلغاء شكل الجوال (عرض كامل)</span>
        </button>
      </div>

      <div
        className="relative w-full max-w-[420px] h-[830px] rounded-[48px] p-3 shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] border-[10px] ring-1 ring-slate-700/50 flex flex-col overflow-hidden transition-all"
        style={{
          borderColor: 'var(--theme-border, #334155)',
          backgroundColor: 'var(--theme-frame-bg, #0f172a)'
        }}
      >
        
        {/* Dynamic Island / Notch */}
        <div className="absolute top-3 left-1/2 -translate-x-1/2 w-28 h-4 bg-slate-950 rounded-full z-50 flex items-center justify-center shadow-sm">
          <div className="w-2.5 h-2.5 bg-slate-900 rounded-full border border-slate-800" />
        </div>

        {/* Mobile Status Bar */}
        <div className="pt-2.5 pb-2 px-6 flex items-center justify-between text-[11px] font-semibold tracking-tight z-40 shrink-0">
          <span style={{ color: 'var(--theme-text-primary, #ffffff)' }}>{currentTime}</span>
          <div className="flex items-center gap-1.5" style={{ color: 'var(--theme-text-muted, #94a3b8)' }}>
            <Signal className="w-3 h-3" />
            <Wifi className="w-3 h-3" />
            <Battery className="w-3.5 h-3.5" style={{ color: 'var(--theme-text-secondary, #cbd5e1)' }} />
          </div>
        </div>

        {/* App Main Scrollable Screen */}
        <div
          className="flex-1 overflow-y-auto rounded-[28px] relative scrollbar-thin scrollbar-thumb-slate-700 transition-colors"
          style={{
            backgroundColor: 'var(--theme-app-bg, #020617)',
            color: 'var(--theme-text-primary, #ffffff)'
          }}
        >
          {children}
        </div>

        {/* Mobile Bottom Navigation Bar */}
        <div className="mt-1 rounded-b-[28px] overflow-hidden">
          {renderBottomNav()}
          
          {/* iOS Home Indicator Bar */}
          <div
            className="py-1 flex justify-center transition-colors"
            style={{ backgroundColor: 'var(--theme-frame-bg, #0f172a)' }}
          >
            <div className="w-28 h-1 bg-slate-600 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};
