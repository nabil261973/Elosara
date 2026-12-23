import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  User,
  Store,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Monitor,
  Info,
  PlusCircle,
  Sparkles,
  ChevronDown,
  X,
  LogOut,
  KeyRound,
  Database,
  RefreshCw,
  Palette
} from 'lucide-react';

import { HomeSourceLogo } from './Common/VeloraLogo';
import { PWAInstallButton } from './Common/PWAInstallButton';
import { isMobileDevice } from './Common/ExitAppModal';

interface RoleHeaderProps {
  onOpenCart: () => void;
  onOpenVendorRegister: () => void;
  onOpenAdminPasswordResets?: () => void;
  onOpenAdminTheme?: () => void;
  onOpenClientProfile?: () => void;
  onLogoutClick?: () => void;
}

export const RoleHeader: React.FC<RoleHeaderProps> = ({
  onOpenCart,
  onOpenVendorRegister,
  onOpenAdminPasswordResets,
  onOpenAdminTheme,
  onOpenClientProfile,
  onLogoutClick,
}) => {
  const {
    currentUser,
    logout,
    currentRole,
    setCurrentRole,
    vendors,
    activeVendorId,
    setActiveVendorId,
    activeVendor,
    isMobileSimulator,
    setIsMobileSimulator,
    cartItems,
    cartVendorName,
    getVisibleProductsForClient,
    dbStatus,
    isSyncing,
    refetchState,
    pendingPasswordResetsCount,
  } = useApp();

  const [showRulesModal, setShowRulesModal] = useState(false);
  const [showVendorDropdown, setShowVendorDropdown] = useState(false);

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const visibleProductsCount = getVisibleProductsForClient().length;
  const pendingVendorsCount = vendors.filter((v) => v.status === 'PENDING').length;

  return (
    <>
      <header className="bg-slate-900 text-white sticky top-0 z-40 shadow-md border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
          
          {/* Logo & Platform Name */}
          <div className="flex items-center gap-2.5">
            <HomeSourceLogo size="sm" variant="gold" showSubtitle={false} showOrnament={false} className="shrink-0" />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-serif font-black text-base sm:text-lg tracking-wider text-white">HOME SOURCE</span>
                <span className="text-[10px] bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                  سوق الأسر المنتجة
                </span>
              </div>
              <p className="text-[11px] text-slate-300 hidden sm:block">
                من حِرَف الأسر السعودية… إلى بابك
              </p>
            </div>
          </div>

          {/* User Account Info Pill & Role Info */}
          {currentUser && (
            <div className="flex items-center justify-between gap-3 bg-slate-800/90 px-3.5 py-2 rounded-2xl border border-slate-700 w-full md:w-auto md:min-w-[260px] flex-1 md:flex-initial">
              <div className="text-right min-w-0 flex-1">
                <div className="flex items-center flex-wrap gap-1.5">
                  <span className="font-black text-xs sm:text-sm text-white leading-snug">
                    {currentUser.name}
                  </span>
                  <span
                    className={`text-[10px] px-2.5 py-0.5 rounded-full font-black shrink-0 ${
                      currentUser.role === 'ADMIN'
                        ? 'bg-sky-500/20 text-sky-400 border border-sky-500/30'
                        : currentUser.role === 'VENDOR'
                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                        : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                    }`}
                  >
                    {currentUser.role === 'ADMIN'
                      ? 'مدير المنصة'
                      : currentUser.role === 'VENDOR'
                      ? 'مورد'
                      : 'عميل'}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 font-mono block mt-0.5">@{currentUser.username}</span>
              </div>

              {/* Admin can switch role view simulation if needed */}
              {currentUser.role === 'ADMIN' && (
                <div className="flex items-center gap-1 bg-slate-900/60 p-1 rounded-xl border border-slate-700/60 mr-1">
                  <button
                    onClick={() => setCurrentRole('CLIENT')}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                      currentRole === 'CLIENT' ? 'bg-amber-500 text-slate-950' : 'text-slate-400'
                    }`}
                    title="معاينة كعميل"
                  >
                    عميل
                  </button>
                  <button
                    onClick={() => setCurrentRole('VENDOR')}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                      currentRole === 'VENDOR' ? 'bg-emerald-500 text-slate-950' : 'text-slate-400'
                    }`}
                    title="معاينة كمورد"
                  >
                    مورد
                  </button>
                  <button
                    onClick={() => setCurrentRole('ADMIN')}
                    className={`px-2 py-0.5 rounded-lg text-[10px] font-bold ${
                      currentRole === 'ADMIN' ? 'bg-sky-500 text-slate-950' : 'text-slate-400'
                    }`}
                    title="لوحة الإدارة"
                  >
                    مدير
                  </button>
                </div>
              )}

              {/* Admin Password Reset Alert Pill */}
              {pendingPasswordResetsCount > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    if (onOpenAdminPasswordResets) onOpenAdminPasswordResets();
                    else setCurrentRole('ADMIN');
                  }}
                  className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/50 px-2 py-1 rounded-xl text-[11px] font-black flex items-center gap-1.5 animate-bounce shadow-md cursor-pointer mr-1"
                  title="يوجد طلبات استعادة كلمة مرور جديدة تحتاج مراجعة المدير"
                >
                  <KeyRound className="w-3.5 h-3.5 text-rose-400" />
                  <span className="hidden sm:inline">طلب استعادة:</span>
                  <span className="bg-rose-500 text-white font-extrabold text-[10px] px-1.5 py-0.2 rounded-full">
                    {pendingPasswordResetsCount}
                  </span>
                </button>
              )}

              {/* Admin Theme Customizer Trigger */}
              {currentUser.role === 'ADMIN' && (
                <button
                  type="button"
                  onClick={() => {
                    setCurrentRole('ADMIN');
                    if (onOpenAdminTheme) onOpenAdminTheme();
                  }}
                  className="p-1.5 text-amber-400 hover:text-amber-300 hover:bg-slate-700/60 rounded-xl transition-all mr-1"
                  title="تخصيص ألوان وهوية المنصة"
                >
                  <Palette className="w-4 h-4" />
                </button>
              )}

              {/* Client Edit Profile Trigger */}
              {currentRole === 'CLIENT' && onOpenClientProfile && (
                <button
                  type="button"
                  onClick={onOpenClientProfile}
                  className="px-2.5 py-1 bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-all cursor-pointer mr-1 shadow-sm"
                  title="تعديل بيانات الحساب والعنوان"
                >
                  <User className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">بياناتي</span>
                </button>
              )}

              {/* Logout Button */}
              <button
                type="button"
                onClick={onLogoutClick || logout}
                className="p-1.5 text-slate-400 hover:text-rose-400 hover:bg-slate-700/60 rounded-xl transition-all mr-1"
                title="تسجيل الخروج"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Right Actions: Active Vendor Selector (when Vendor Role) OR Cart (when Client Role) */}
          <div className="flex items-center gap-2">
            
            {/* Vendor Header: Store Badge for Vendor OR Admin Store Switcher */}
            {currentRole === 'VENDOR' && (
              currentUser?.role === 'ADMIN' ? (
                /* Admin can simulate or audit any vendor's store */
                <div className="relative">
                  <button
                    onClick={() => setShowVendorDropdown(!showVendorDropdown)}
                    className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs text-slate-200 font-medium px-2.5 py-1.5 rounded-xl transition-all"
                    title="معاينة المتاجر (صلاحية مدير المنصة)"
                  >
                    <Store className="w-3.5 h-3.5 text-amber-400" />
                    <span className="max-w-[120px] truncate">
                      {activeVendor?.name || 'اختر متجر'}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                  </button>

                  {showVendorDropdown && (
                    <div className="absolute left-0 mt-2 w-64 bg-slate-800 border border-slate-700 rounded-2xl shadow-xl py-2 z-50 text-right">
                      <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 border-b border-slate-700">
                        معاينة متجر (لوحة تحكم المدير):
                      </div>
                      {vendors.map((v) => (
                        <button
                          key={v.id}
                          onClick={() => {
                            setActiveVendorId(v.id);
                            setShowVendorDropdown(false);
                          }}
                          className={`w-full text-right px-3 py-2 text-xs flex items-center justify-between hover:bg-slate-700/70 transition-colors ${
                            v.id === activeVendorId ? 'bg-slate-700/90 font-bold text-amber-400' : 'text-slate-200'
                          }`}
                        >
                          <span className="truncate max-w-[140px]">{v.name}</span>
                          <span
                            className={`text-[9px] px-1.5 py-0.5 rounded font-bold ${
                              v.status === 'APPROVED'
                                ? 'bg-emerald-500/20 text-emerald-400'
                                : v.status === 'PENDING'
                                ? 'bg-amber-500/20 text-amber-400'
                                : 'bg-rose-500/20 text-rose-400'
                            }`}
                          >
                            {v.status === 'APPROVED'
                              ? 'معتمد'
                              : v.status === 'PENDING'
                              ? 'قيد المراجعة'
                              : 'مرفوض'}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                /* Authenticated Vendor: Strictly locked to their own store with no switching allowed */
                <div className="flex items-center gap-2 bg-slate-800/90 border border-emerald-500/30 text-xs text-slate-200 font-bold px-3 py-1.5 rounded-xl shadow-sm">
                  <Store className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="max-w-[130px] truncate text-emerald-300">
                    {activeVendor?.name || 'متجري'}
                  </span>
                  <span className="text-[9px] bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded-full font-black">
                    متجرك الخاص 🔒
                  </span>
                </div>
              )
            )}

            {/* Client Cart Button */}
            {currentRole === 'CLIENT' && (
              <button
                onClick={onOpenCart}
                className="relative bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3 py-1.5 rounded-xl flex items-center gap-2 text-xs sm:text-sm shadow-md transition-all active:scale-95"
              >
                <ShoppingBag className="w-4 h-4" />
                <span className="hidden xs:inline">السلة</span>
                {cartCount > 0 && (
                  <span className="bg-slate-950 text-amber-400 font-extrabold text-[11px] px-2 py-0.5 rounded-full">
                    {cartCount}
                  </span>
                )}
                {cartVendorName && (
                  <span className="text-[10px] bg-slate-950/20 font-medium px-1.5 py-0.5 rounded max-w-[90px] truncate hidden md:inline">
                    {cartVendorName}
                  </span>
                )}
              </button>
            )}

            {/* Live Database Sync Badge & Refresh */}
            <button
              type="button"
              onClick={() => refetchState()}
              className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-all cursor-pointer bg-slate-800/90 hover:bg-slate-700 border-slate-700/80 text-slate-300 shadow-sm"
              title="انقر لتحديث البيانات فوراً من قاعدة البيانات"
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  dbStatus === 'connected'
                    ? 'bg-emerald-400 animate-pulse shadow-sm shadow-emerald-400/80'
                    : dbStatus === 'connecting'
                    ? 'bg-amber-400 animate-ping'
                    : 'bg-rose-400'
                }`}
              />
              <Database className="w-3.5 h-3.5 text-amber-400 hidden xs:inline" />
              <span className="hidden sm:inline text-xs">
                {dbStatus === 'connected' ? 'مزامنة حية' : dbStatus === 'connecting' ? 'جاري الاتصال...' : 'أوفلاين'}
              </span>
              <RefreshCw
                className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                  isSyncing ? 'animate-spin text-amber-400' : 'hover:text-amber-300'
                }`}
              />
            </button>

            {/* Rules Info Modal Trigger */}
            <button
              onClick={() => setShowRulesModal(true)}
              className="p-2 text-slate-400 hover:text-amber-300 hover:bg-slate-800 rounded-xl transition-all"
              title="عرض قواعد وبنية المنصة"
            >
              <Info className="w-4 h-4" />
            </button>

            {/* Mobile PWA Install Button (auto-hides when already installed) */}
            <PWAInstallButton variant="header" />

            {/* Mobile Simulator vs Desktop Fullscreen Toggle (Desktop only — hidden on mobile) */}
            {!isMobileDevice() && (
              <button
                onClick={() => setIsMobileSimulator(!isMobileSimulator)}
                className={`hidden md:flex px-2.5 py-1.5 rounded-xl transition-all items-center gap-1.5 text-xs font-bold border cursor-pointer ${
                  isMobileSimulator
                    ? 'bg-sky-500/15 border-sky-500/40 text-sky-400 hover:bg-sky-500/25'
                    : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/25'
                }`}
                title={isMobileSimulator ? 'إلغاء شكل الجوال والتحويل للشاشة الكاملة' : 'تفعيل إطار محاكي الجوال'}
              >
                {isMobileSimulator ? (
                  <>
                    <Monitor className="w-3.5 h-3.5" />
                    <span className="text-[11px] font-black">شاشة كاملة</span>
                  </>
                ) : (
                  <>
                    <Smartphone className="w-3.5 h-3.5" />
                    <span className="text-[11px] font-black">إطار الجوال</span>
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* High-Visibility Admin Alert Ribbon for Password Resets */}
      {currentUser?.role === 'ADMIN' && pendingPasswordResetsCount > 0 && (
        <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-amber-950 border-b border-rose-500/40 px-3 sm:px-6 py-2 text-xs flex flex-wrap items-center justify-between gap-2 text-rose-200 sticky top-[57px] z-30 shadow-lg animate-in fade-in duration-300">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
            <KeyRound className="w-4 h-4 text-amber-400 shrink-0" />
            <span className="font-black text-white">تنبيه المدير:</span>
            <span>
              يوجد <strong className="text-amber-300 font-black underline">{pendingPasswordResetsCount}</strong> طلب معلق لإعادة تعيين كلمة المرور (للعملاء أو الموردين).
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              if (onOpenAdminPasswordResets) onOpenAdminPasswordResets();
              else setCurrentRole('ADMIN');
            }}
            className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black px-3.5 py-1 rounded-xl text-xs transition-all shadow-md active:scale-95 cursor-pointer flex items-center gap-1.5"
          >
            <span>معالجة طلبات الاستعادة وعمل Reset Password</span>
            <span className="text-[10px]">←</span>
          </button>
        </div>
      )}

      {/* Rules & Governance System Modal */}
      {showRulesModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 text-right">
          <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                <h3 className="font-extrabold text-lg text-white">قواعد العمل والتحكم في الوصول حسب الدور</h3>
              </div>
              <button
                onClick={() => setShowRulesModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3 text-xs leading-relaxed">
              <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60 space-y-1.5">
                <h4 className="font-bold text-amber-300 flex items-center gap-1.5">
                  <User className="w-4 h-4" />
                  1. دور العميل (الواجهة الاستهلاكية)
                </h4>
                <p className="text-slate-300">
                  • تصفح الأقسام والبحث والتقييم.
                  <br />
                  • **شروط ظهور المنتج**: يظهر فقط للمنتج النشط (<code className="text-emerald-400">ACTIVE</code>) المنسوب لمورد معتمد (<code className="text-emerald-400">APPROVED</code>).
                  <br />
                  • **عزل الطلبات**: يشاهد العميل في قائمة "طلباتي" فقط الطلبات الصادرة من حسابه الشخصي.
                </p>
              </div>

              <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60 space-y-1.5">
                <h4 className="font-bold text-emerald-300 flex items-center gap-1.5">
                  <Store className="w-4 h-4" />
                  2. دور المورد (الأسر المنتجة)
                </h4>
                <p className="text-slate-300">
                  • تسجيل بيانات المتجر وتلقي حالة الطلب (قيد المراجعة ⏳، معتمد ✅، مرفوض ❌).
                  <br />
                  • **عزل البيانات**: المورد يتصفح فقط متجره، منتجاته الخاصة، والطلبات المقدمة لمتجره فقط ولا يمكنه الاطلاع على متاجر المنافسين.
                </p>
              </div>

              <div className="bg-slate-800/60 p-3.5 rounded-2xl border border-slate-700/60 space-y-1.5">
                <h4 className="font-bold text-sky-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  3. دور المدير (الإدارة المركزية والحوكمة)
                </h4>
                <p className="text-slate-300">
                  • مراجعة طلبات الانضمام المعلقة واعتمادها أو رفضها مع سبب الرفض المكتوب.
                  <br />
                  • الاطلاع الشامل على كافة الطلبات والموردين والتصنيفات في المنصة.
                </p>
              </div>
            </div>

            <div className="pt-2 text-center">
              <button
                onClick={() => setShowRulesModal(false)}
                className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-6 py-2 rounded-xl text-xs transition-all cursor-pointer"
              >
                فهمت القواعد، البدء بالتجربة
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
