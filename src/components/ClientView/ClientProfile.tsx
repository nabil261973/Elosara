import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import {
  User,
  Phone,
  MapPin,
  Building2,
  Lock,
  Eye,
  EyeOff,
  Save,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
  ShoppingBag,
  Coins,
  ShieldCheck,
  ArrowRight,
  Navigation,
  Calendar,
  Sparkles,
  CreditCard,
  Smartphone,
  Edit3
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LocationMap } from '../Common/LocationMap';
import { PaymentMethodType, SavedPaymentInfo } from '../../types';
import {
  formatCardNumber,
  formatCardExpiry,
  detectCardBrand,
  maskCardNumber,
  validateCardInputs,
  validateApplePayInputs,
  buildPaymentSummary
} from '../../utils/paymentUtils';
import { evaluatePasswordStrength, generateStrongPassword } from '../../utils/passwordUtils';
import { PasswordStrengthMeter } from '../Common/PasswordStrengthMeter';

const SAUDI_CITIES = [
  'الرياض',
  'جدة',
  'مكة المكرمة',
  'المدينة المنورة',
  'الدمام',
  'الخبر',
  'الظهران',
  'الخرمة',
  'الأحساء',
  'الطائف',
  'بريدة',
  'عنيزة',
  'حائل',
  'تبوك',
  'أبها',
  'خميس مشيط',
  'جازان',
  'نجران',
  'ينبع',
  'الجبيل',
  'الدوادمي',
  'حفر الباطن'
];

interface ClientProfileProps {
  onBackToHome?: () => void;
}

export const ClientProfile: React.FC<ClientProfileProps> = ({ onBackToHome }) => {
  const { currentUser, updateUserProfile, getClientOrders } = useApp();
  const orders = getClientOrders();

  // Form states
  const [name, setName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [city, setCity] = useState(currentUser?.city || 'الرياض');
  const [address, setAddress] = useState(currentUser?.address || '');
  const [lat, setLat] = useState<number>(currentUser?.lat || 24.7136);
  const [lng, setLng] = useState<number>(currentUser?.lng || 46.6753);

  // Password change states
  const [showPasswordSection, setShowPasswordSection] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Map picker toggle
  const [showMapPicker, setShowMapPicker] = useState(false);

  // Payment method & linked details states
  const savedPayment = currentUser?.paymentInfo;
  const [preferredMethod, setPreferredMethod] = useState<PaymentMethodType>(
    savedPayment?.preferredMethod || 'MADA'
  );
  const [isEditingPayment, setIsEditingPayment] = useState<boolean>(false);
  const [hasTouchedPayment, setHasTouchedPayment] = useState<boolean>(false);
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolderName, setCardHolderName] = useState(savedPayment?.cardHolderName || currentUser?.name || '');
  const [cardExpiry, setCardExpiry] = useState(savedPayment?.cardExpiry || '');
  const [cardCvv, setCardCvv] = useState('');
  const [applePayAccount, setApplePayAccount] = useState(savedPayment?.applePayEmailOrPhone || '');
  const [applePayDevice, setApplePayDevice] = useState(savedPayment?.applePayDeviceName || 'iPhone - Apple Wallet');

  // UI state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Sync state if currentUser changes externally
  useEffect(() => {
    if (currentUser) {
      setName(currentUser.name || '');
      setPhone(currentUser.phone || '');
      setCity(currentUser.city || 'الرياض');
      setAddress(currentUser.address || '');
      if (currentUser.lat) setLat(currentUser.lat);
      if (currentUser.lng) setLng(currentUser.lng);
      if (currentUser.paymentInfo) {
        setPreferredMethod(currentUser.paymentInfo.preferredMethod);
        setCardHolderName(currentUser.paymentInfo.cardHolderName || currentUser.name || '');
        setCardExpiry(currentUser.paymentInfo.cardExpiry || '');
        setApplePayAccount(currentUser.paymentInfo.applePayEmailOrPhone || '');
        setApplePayDevice(currentUser.paymentInfo.applePayDeviceName || 'iPhone - Apple Wallet');
      }
    }
  }, [currentUser]);

  if (!currentUser) return null;

  const completedOrdersCount = orders.filter((o) => o.status === 'COMPLETED').length;
  const totalSpent = orders
    .filter((o) => o.status === 'COMPLETED')
    .reduce((sum, o) => sum + (o.grandTotal || 0), 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    // Validation
    if (!name.trim()) {
      setErrorMessage('يرجى إدخال الاسم الكامل.');
      return;
    }

    if (!phone.trim()) {
      setErrorMessage('يرجى إدخال رقم الجوال لتسهيل تواصل مندوب التوصيل والأسرة.');
      return;
    }

    if (showPasswordSection) {
      if (!newPassword) {
        setErrorMessage('يرجى إدخال كلمة المرور الجديدة أو إلغاء تفعيل خيار تغيير كلمة المرور.');
        return;
      }
      const strength = evaluatePasswordStrength(newPassword.trim());
      if (!strength.isValid) {
        setErrorMessage(strength.errorMessage || 'كلمة المرور الجديدة يجب أن تكون قوية.');
        return;
      }
      if (newPassword !== confirmPassword) {
        setErrorMessage('كلمة المرور الجديدة وتأكيدها غير متطابقين.');
        return;
      }
    }

    // Validate and build paymentInfo if editing or selecting a new method
    let nextPaymentInfo: SavedPaymentInfo | undefined = currentUser.paymentInfo;

    const hasSavedCardForMethod =
      (preferredMethod === 'CARD' || preferredMethod === 'MADA') &&
      Boolean(currentUser.paymentInfo?.cardLast4) &&
      ((preferredMethod === 'MADA' && currentUser.paymentInfo?.cardBrand === 'MADA') ||
        (preferredMethod === 'CARD' && currentUser.paymentInfo?.cardBrand !== 'MADA'));

    const hasSavedApplePay =
      preferredMethod === 'APPLE_PAY' && Boolean(currentUser.paymentInfo?.applePayEmailOrPhone);

    const shouldValidateCard =
      (preferredMethod === 'CARD' || preferredMethod === 'MADA') &&
      (isEditingPayment || !hasSavedCardForMethod) &&
      (cardNumber.trim() !== '' || cardCvv.trim() !== '' || isEditingPayment || hasTouchedPayment);

    const shouldValidateApplePay =
      preferredMethod === 'APPLE_PAY' &&
      (isEditingPayment || !hasSavedApplePay) &&
      (applePayAccount.trim() !== '' || isEditingPayment || hasTouchedPayment);

    if (shouldValidateCard) {
      const cardErr = validateCardInputs(cardNumber, cardHolderName, cardExpiry, cardCvv);
      if (cardErr) {
        setErrorMessage(cardErr);
        return;
      }
      const { masked, last4 } = maskCardNumber(cardNumber);
      nextPaymentInfo = {
        ...currentUser.paymentInfo,
        preferredMethod,
        cardBrand: detectCardBrand(cardNumber, preferredMethod),
        cardHolderName: cardHolderName.trim().toUpperCase(),
        cardNumberMasked: masked,
        cardLast4: last4,
        cardExpiry: cardExpiry.trim(),
        updatedAt: new Date().toISOString(),
      };
    } else if (shouldValidateApplePay) {
      const appleErr = validateApplePayInputs(applePayAccount);
      if (appleErr) {
        setErrorMessage(appleErr);
        return;
      }
      nextPaymentInfo = {
        ...currentUser.paymentInfo,
        preferredMethod: 'APPLE_PAY',
        applePayEmailOrPhone: applePayAccount.trim(),
        applePayDeviceName: applePayDevice.trim() || 'iPhone - Apple Wallet',
        updatedAt: new Date().toISOString(),
      };
    } else if (preferredMethod === 'CASH' && hasTouchedPayment) {
      nextPaymentInfo = {
        ...currentUser.paymentInfo,
        preferredMethod: 'CASH',
        updatedAt: new Date().toISOString(),
      };
    } else if (hasSavedCardForMethod || hasSavedApplePay) {
      nextPaymentInfo = {
        ...currentUser.paymentInfo!,
        preferredMethod,
        updatedAt: new Date().toISOString(),
      };
    }

    setIsSubmitting(true);
    try {
      const result = await updateUserProfile({
        name: name.trim(),
        phone: phone.trim(),
        city: city.trim(),
        address: address.trim(),
        lat,
        lng,
        paymentInfo: nextPaymentInfo,
        ...(showPasswordSection && newPassword ? { password: newPassword.trim() } : {})
      });

      if (!result.success) {
        setErrorMessage(result.message || 'حدث خطأ أثناء حفظ التعديلات.');
      } else {
        setSuccessMessage('تم حفظ وتحديث بيانات حسابك وعنوان التوصيل وطريقة الدفع بنجاح!');
        setIsEditingPayment(false);
        setHasTouchedPayment(false);
        setCardNumber('');
        setCardCvv('');
        if (showPasswordSection) {
          setShowPasswordSection(false);
          setNewPassword('');
          setConfirmPassword('');
        }
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'حدث خطأ في الاتصال بالخادم.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetToCurrent = () => {
    if (currentUser) {
      setName(currentUser.name || '');
      setPhone(currentUser.phone || '');
      setCity(currentUser.city || 'الرياض');
      setAddress(currentUser.address || '');
      setLat(currentUser.lat || 24.7136);
      setLng(currentUser.lng || 46.6753);
      setPreferredMethod(currentUser.paymentInfo?.preferredMethod || 'MADA');
      setIsEditingPayment(false);
      setHasTouchedPayment(false);
      setCardNumber('');
      setCardCvv('');
      setCardHolderName(currentUser.paymentInfo?.cardHolderName || currentUser.name || '');
      setCardExpiry(currentUser.paymentInfo?.cardExpiry || '');
      setApplePayAccount(currentUser.paymentInfo?.applePayEmailOrPhone || '');
      setApplePayDevice(currentUser.paymentInfo?.applePayDeviceName || 'iPhone - Apple Wallet');
      setShowPasswordSection(false);
      setNewPassword('');
      setConfirmPassword('');
      setErrorMessage(null);
      setSuccessMessage(null);
    }
  };

  return (
    <div className="p-3 sm:p-5 space-y-4 text-right max-w-3xl mx-auto">
      
      {/* 1. Header with Back Button */}
      <div className="flex items-center justify-between border-b border-[#EAE2D5] dark:border-slate-800 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-[#113229]/10 text-[#113229] dark:text-emerald-400 flex items-center justify-center font-bold">
            <User className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-extrabold text-base sm:text-lg text-[#11231D] dark:text-white">
              ملفي الشخصي وبيانات الحساب
            </h2>
            <p className="text-xs text-[#5E6A64] dark:text-slate-400">
              تعديل الاسم، رقم الجوال للتواصل، وعنوان التوصيل
            </p>
          </div>
        </div>

        {onBackToHome && (
          <button
            type="button"
            onClick={onBackToHome}
            className="flex items-center gap-1.5 text-xs font-bold text-[#113229] dark:text-emerald-400 bg-[#113229]/10 hover:bg-[#113229]/20 px-3 py-1.5 rounded-xl transition-all cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
            <span>العودة للتسوق</span>
          </button>
        )}
      </div>

      {/* 2. User Hero Profile Card & Stats */}
      <div className="bg-gradient-to-r from-[#113229]/10 via-[#C5A059]/10 to-[#FAF6F0] dark:to-slate-900 border border-[#EAE2D5] dark:border-slate-800 rounded-3xl p-4 sm:p-5 relative overflow-hidden shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-[#113229] text-white font-black text-xl flex items-center justify-center shadow-md">
              {currentUser.name ? currentUser.name.charAt(0) : 'ع'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-black text-base sm:text-lg text-[#11231D] dark:text-white">
                  {currentUser.name}
                </h3>
                <span className="bg-[#113229] text-white font-black text-[10px] px-2.5 py-0.5 rounded-full flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-[#C5A059]" />
                  <span>عميل معتمد</span>
                </span>
              </div>
              <p className="text-xs text-[#5E6A64] dark:text-slate-400 mt-0.5 font-mono">
                @{currentUser.username} • عضو منذ {new Date(currentUser.createdAt || Date.now()).toLocaleDateString('ar-SA')}
              </p>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-2 text-xs font-bold">
            <div className="bg-white dark:bg-slate-900/90 px-3 py-2 rounded-2xl border border-[#EAE2D5] dark:border-slate-800 text-center shadow-sm">
              <span className="text-[10px] text-[#8C9791] block font-semibold">إجمالي الطلبات</span>
              <span className="text-[#113229] dark:text-emerald-400 font-extrabold text-sm">{orders.length}</span>
            </div>
            <div className="bg-white dark:bg-slate-900/90 px-3 py-2 rounded-2xl border border-[#EAE2D5] dark:border-slate-800 text-center shadow-sm">
              <span className="text-[10px] text-[#8C9791] block font-semibold">مكتملة ومستلمة</span>
              <span className="text-[#113229] dark:text-emerald-400 font-extrabold text-sm">{completedOrdersCount}</span>
            </div>
            <div className="bg-white dark:bg-slate-900/90 px-3 py-2 rounded-2xl border border-[#EAE2D5] dark:border-slate-800 text-center shadow-sm">
              <span className="text-[10px] text-[#8C9791] block font-semibold">رصيد المكافآت</span>
              <span className="text-[#C5A059] font-extrabold text-sm flex items-center justify-center gap-0.5">
                <span>25.00</span>
                <span className="text-[10px]">🪙</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Alerts */}
      {errorMessage && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-600 dark:text-rose-400 p-3.5 rounded-2xl text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span className="font-bold">{errorMessage}</span>
        </div>
      )}

      {successMessage && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-600 dark:text-emerald-400 p-3.5 rounded-2xl text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span className="font-bold">{successMessage}</span>
        </div>
      )}

      {/* 4. Edit Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        
        {/* Personal Details Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-5 space-y-4 shadow-sm">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <User className="w-4 h-4 text-amber-500" />
            <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
              البيانات الشخصية ورقم التواصل
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                الاسم الكامل: <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثال: أحمد عبد الله الشمري"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pr-10 pl-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-semibold"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">يظهر هذا الاسم للأسر ومندوبي التوصيل على فواتير الطلبات.</p>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                رقم الجوال: <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="tel"
                  required
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05XXXXXXXX"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pr-10 pl-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-mono font-bold text-right"
                />
              </div>
              <p className="text-[10px] text-slate-400 mt-1">مهم لإشعارك بتحديثات حالة الطلب وموقع الشحنة.</p>
            </div>
          </div>
        </div>

        {/* Address & Delivery Location Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-emerald-500" />
              <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                عنوان التوصيل المعتمد
              </h4>
            </div>

            <button
              type="button"
              onClick={() => setShowMapPicker(!showMapPicker)}
              className="text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:text-emerald-500 bg-emerald-500/10 hover:bg-emerald-500/20 px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>{showMapPicker ? 'إغلاق الخريطة' : 'تحديد الموقع على الخريطة 🗺️'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            {/* City */}
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                المدينة:
              </label>
              <div className="relative">
                <Building2 className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pr-10 pl-3.5 py-2.5 text-xs text-slate-900 dark:text-white font-bold focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all"
                >
                  {SAUDI_CITIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Detailed Street & District Address */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                العنوان التفصيلي (الحي، الشارع، رقم المنزل/العمارة):
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="مثال: حي الورود - شارع الخرمة - عمارة 4 - شقة 2"
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-amber-500/50 transition-all font-semibold"
              />
            </div>
          </div>

          {/* Interactive Map Picker Section */}
          {showMapPicker && (
            <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                <span className="font-bold flex items-center gap-1 text-emerald-500">
                  <Navigation className="w-3.5 h-3.5" />
                  <span>انقر على الخريطة لتحديد دبوس موقع بيتك مباشرة:</span>
                </span>
                <span className="font-mono text-[11px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-lg">
                  {lat.toFixed(4)}, {lng.toFixed(4)}
                </span>
              </div>

              <div className="h-64 sm:h-72 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700 shadow-inner">
                <LocationMap
                  mode="PICKER"
                  lat={lat}
                  lng={lng}
                  address={address}
                  onLocationSelect={(newLat, newLng, text) => {
                    setLat(newLat);
                    setLng(newLng);
                    if (text && (!address || address.includes('إحداثيات'))) {
                      setAddress(text);
                    }
                  }}
                />
              </div>
            </div>
          )}
        </div>

        {/* 4.5 Payment Methods & Linked Card / Apple Pay Details */}
        <div className="bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-800 rounded-3xl p-4 sm:p-5 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE2D5] dark:border-slate-800 pb-2.5">
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#113229] dark:text-emerald-400" />
              <div>
                <h4 className="font-extrabold text-sm text-[#11231D] dark:text-white">
                  طريقة الدفع والبطاقات المرتبطة
                </h4>
                <p className="text-[11px] text-[#5E6A64] dark:text-slate-400">
                  أضف أو عدّل بيانات الفيزا، مدى، أو محفظة Apple Pay لاستخدامها مباشرة عند الشراء
                </p>
              </div>
            </div>

            {currentUser.paymentInfo && (
              <span className="text-[11px] font-bold bg-[#113229]/10 text-[#113229] dark:text-emerald-300 px-3 py-1 rounded-full border border-[#113229]/20">
                ✓ {buildPaymentSummary(currentUser.paymentInfo)}
              </span>
            )}
          </div>

          {/* Payment Method Selector Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setPreferredMethod('CARD');
                setHasTouchedPayment(true);
                const hasCard = Boolean(currentUser.paymentInfo?.cardLast4 && currentUser.paymentInfo?.cardBrand !== 'MADA');
                setIsEditingPayment(!hasCard);
              }}
              className={`p-3 rounded-2xl border font-bold text-center transition-all cursor-pointer ${
                preferredMethod === 'CARD'
                  ? 'border-[#113229] bg-[#113229] text-white shadow-sm'
                  : 'border-[#EAE2D5] dark:border-slate-700 bg-[#FAF6F0] dark:bg-slate-800 text-[#11231D] dark:text-slate-200 hover:border-[#113229]/50'
              }`}
            >
              <div className="text-xs font-extrabold">فيزا / ماستركارد</div>
              <div className="text-[10px] opacity-80 mt-0.5">Visa / Mastercard</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setPreferredMethod('MADA');
                setHasTouchedPayment(true);
                const hasMada = Boolean(currentUser.paymentInfo?.cardLast4 && currentUser.paymentInfo?.cardBrand === 'MADA');
                setIsEditingPayment(!hasMada);
              }}
              className={`p-3 rounded-2xl border font-bold text-center transition-all cursor-pointer ${
                preferredMethod === 'MADA'
                  ? 'border-[#113229] bg-[#113229] text-white shadow-sm'
                  : 'border-[#EAE2D5] dark:border-slate-700 bg-[#FAF6F0] dark:bg-slate-800 text-[#11231D] dark:text-slate-200 hover:border-[#113229]/50'
              }`}
            >
              <div className="text-xs font-extrabold">بطاقة مدى</div>
              <div className="text-[10px] opacity-80 mt-0.5">mada</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setPreferredMethod('APPLE_PAY');
                setHasTouchedPayment(true);
                const hasApple = Boolean(currentUser.paymentInfo?.applePayEmailOrPhone);
                setIsEditingPayment(!hasApple);
              }}
              className={`p-3 rounded-2xl border font-bold text-center transition-all cursor-pointer ${
                preferredMethod === 'APPLE_PAY'
                  ? 'border-[#113229] bg-[#113229] text-white shadow-sm'
                  : 'border-[#EAE2D5] dark:border-slate-700 bg-[#FAF6F0] dark:bg-slate-800 text-[#11231D] dark:text-slate-200 hover:border-[#113229]/50'
              }`}
            >
              <div className="text-xs font-extrabold"> Pay</div>
              <div className="text-[10px] opacity-80 mt-0.5">محفظة Apple</div>
            </button>

            <button
              type="button"
              onClick={() => {
                setPreferredMethod('CASH');
                setHasTouchedPayment(true);
                setIsEditingPayment(false);
              }}
              className={`p-3 rounded-2xl border font-bold text-center transition-all cursor-pointer ${
                preferredMethod === 'CASH'
                  ? 'border-[#113229] bg-[#113229] text-white shadow-sm'
                  : 'border-[#EAE2D5] dark:border-slate-700 bg-[#FAF6F0] dark:bg-slate-800 text-[#11231D] dark:text-slate-200 hover:border-[#113229]/50'
              }`}
            >
              <div className="text-xs font-extrabold">عند الاستلام</div>
              <div className="text-[10px] opacity-80 mt-0.5">نقداً / شبكة</div>
            </button>
          </div>

          {/* Saved Preview OR Input Fields for Visa / Mastercard / Mada */}
          {(preferredMethod === 'CARD' || preferredMethod === 'MADA') && (
            <div className="bg-[#FAF6F0] dark:bg-slate-800/60 border border-[#EAE2D5] dark:border-slate-700 rounded-2xl p-4 space-y-3">
              {currentUser.paymentInfo?.cardLast4 &&
              !isEditingPayment &&
              ((preferredMethod === 'MADA' && currentUser.paymentInfo.cardBrand === 'MADA') ||
                (preferredMethod === 'CARD' && currentUser.paymentInfo.cardBrand !== 'MADA')) ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-8 rounded-lg bg-[#113229] text-[#D8B46C] font-black text-[10px] flex items-center justify-center shadow-xs">
                      {currentUser.paymentInfo.cardBrand || 'CARD'}
                    </div>
                    <div>
                      <p className="font-mono font-black text-xs text-[#11231D] dark:text-white" dir="ltr">
                        {currentUser.paymentInfo.cardNumberMasked}
                      </p>
                      <p className="text-[11px] text-[#5E6A64] dark:text-slate-400">
                        {currentUser.paymentInfo.cardHolderName} • تنتهي {currentUser.paymentInfo.cardExpiry}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsEditingPayment(true)}
                    className="flex items-center gap-1.5 text-xs font-bold text-[#113229] dark:text-emerald-300 bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 px-3 py-1.5 rounded-xl hover:bg-[#113229]/5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>تعديل بيانات البطاقة</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#11231D] dark:text-white flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-[#C5A059]" />
                      <span>
                        {preferredMethod === 'MADA'
                          ? 'إدخال بيانات بطاقة مدى (mada)'
                          : 'إدخال بيانات البطاقة البنكية (Visa / Mastercard)'}
                      </span>
                    </span>
                    {currentUser.paymentInfo?.cardLast4 && (
                      <button
                        type="button"
                        onClick={() => setIsEditingPayment(false)}
                        className="text-[11px] font-bold text-[#5E6A64] hover:text-[#11231D] dark:text-slate-400 cursor-pointer"
                      >
                        إلغاء التعديل
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-[#5E6A64] dark:text-slate-300 mb-1">
                        رقم البطاقة (16 رقم): <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        maxLength={19}
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                        placeholder="4532 •••• •••• ••••"
                        className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none text-left"
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold text-[#5E6A64] dark:text-slate-300 mb-1">
                        الاسم المدون على البطاقة: <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        value={cardHolderName}
                        onChange={(e) => setCardHolderName(e.target.value)}
                        placeholder="ABDULLAH AL SULAIMAN"
                        className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#5E6A64] dark:text-slate-300 mb-1">
                        تاريخ الانتهاء (MM/YY): <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        dir="ltr"
                        maxLength={5}
                        value={cardExpiry}
                        onChange={(e) => setCardExpiry(formatCardExpiry(e.target.value))}
                        placeholder="08/28"
                        className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none text-center"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#5E6A64] dark:text-slate-300 mb-1">
                        رمز الأمان (CVV): <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="password"
                        inputMode="numeric"
                        dir="ltr"
                        maxLength={4}
                        value={cardCvv}
                        onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="123"
                        className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-mono font-bold text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none text-center"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Saved Preview OR Input Fields for Apple Pay */}
          {preferredMethod === 'APPLE_PAY' && (
            <div className="bg-[#FAF6F0] dark:bg-slate-800/60 border border-[#EAE2D5] dark:border-slate-700 rounded-2xl p-4 space-y-3">
              {currentUser.paymentInfo?.applePayEmailOrPhone && !isEditingPayment ? (
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-8 rounded-lg bg-black text-white font-bold text-xs flex items-center justify-center shadow-xs">
                      Pay
                    </div>
                    <div>
                      <p className="font-bold text-xs text-[#11231D] dark:text-white">
                        {currentUser.paymentInfo.applePayEmailOrPhone}
                      </p>
                      <p className="text-[11px] text-[#5E6A64] dark:text-slate-400">
                        {currentUser.paymentInfo.applePayDeviceName || 'Apple Wallet'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsEditingPayment(true)}
                    className="flex items-center gap-1.5 text-xs font-bold text-[#113229] dark:text-emerald-300 bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 px-3 py-1.5 rounded-xl hover:bg-[#113229]/5 cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>تعديل حساب Apple Pay</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold text-[#11231D] dark:text-white flex items-center gap-1.5">
                      <Smartphone className="w-4 h-4 text-[#113229] dark:text-emerald-400" />
                      <span>بيانات الربط مع محفظة Apple Pay</span>
                    </span>
                    {currentUser.paymentInfo?.applePayEmailOrPhone && (
                      <button
                        type="button"
                        onClick={() => setIsEditingPayment(false)}
                        className="text-[11px] font-bold text-[#5E6A64] hover:text-[#11231D] dark:text-slate-400 cursor-pointer"
                      >
                        إلغاء التعديل
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-bold text-[#5E6A64] dark:text-slate-300 mb-1">
                        البريد الإلكتروني (Apple ID) أو رقم الجوال المرتبط: <span className="text-rose-500">*</span>
                      </label>
                      <input
                        type="text"
                        dir="ltr"
                        value={applePayAccount}
                        onChange={(e) => setApplePayAccount(e.target.value)}
                        placeholder="name@icloud.com أو 05xxxxxxxx"
                        className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none text-left"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#5E6A64] dark:text-slate-300 mb-1">
                        اسم الجهاز أو البطاقة داخل Apple Wallet:
                      </label>
                      <input
                        type="text"
                        value={applePayDevice}
                        onChange={(e) => setApplePayDevice(e.target.value)}
                        placeholder="مثال: iPhone - بطاقة مدى / فيزا"
                        className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {preferredMethod === 'CASH' && (
            <div className="bg-[#FAF6F0] dark:bg-slate-800/60 border border-[#EAE2D5] dark:border-slate-700 rounded-2xl p-3 text-xs text-[#5E6A64] dark:text-slate-300 font-semibold">
              💵 سيتم الدفع نقداً أو عبر جهاز مدى المحمول مع المندوب عند استلام الطلب.
            </div>
          )}
        </div>

        {/* 5. Security & Password Section */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-4 sm:p-5 space-y-3.5 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-sky-500" />
              <div>
                <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  أمان الحساب وكلمة المرور
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  اسم المستخدم الثابت: <strong className="font-mono text-slate-700 dark:text-slate-300">@{currentUser.username}</strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowPasswordSection(!showPasswordSection);
                if (showPasswordSection) {
                  setNewPassword('');
                  setConfirmPassword('');
                }
              }}
              className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all cursor-pointer ${
                showPasswordSection
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-500'
                  : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:text-white'
              }`}
            >
              {showPasswordSection ? 'إلغاء تغيير كلمة المرور' : 'تغيير كلمة المرور 🔐'}
            </button>
          </div>

          {showPasswordSection && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="pt-3 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3.5"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    كلمة المرور الجديدة (قوية):
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const generated = generateStrongPassword(12);
                      setNewPassword(generated);
                      setConfirmPassword(generated);
                      setShowPassword(true);
                    }}
                    className="text-[11px] text-sky-600 dark:text-sky-400 hover:underline font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>توليد كلمة قوية</span>
                  </button>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="اكتب كلمة مرور قوية (مثال: Home@2026)"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pr-3.5 pl-10 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                <PasswordStrengthMeter password={newPassword} />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  تأكيد كلمة المرور الجديدة:
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="أعد كتابة كلمة المرور..."
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl pr-3.5 pl-10 py-2.5 text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all font-mono"
                  />
                </div>
              </div>
            </motion.div>
          )}
        </div>

        {/* 6. Form Submission Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={handleResetToCurrent}
            className="w-full sm:w-auto px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>استعادة البيانات الأصلية</span>
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full sm:w-auto px-6 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-md shadow-amber-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-95 disabled:opacity-50"
          >
            {isSubmitting ? (
              <>
                <span className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                <span>جاري حفظ التعديلات...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>حفظ التعديلات وتحديث ملفي الشخصي</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
