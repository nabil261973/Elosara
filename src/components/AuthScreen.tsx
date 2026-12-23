import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole, UserAccount } from '../types';
import { isValidPhoneNumber } from '../utils/phoneUtils';
import { evaluatePasswordStrength, generateStrongPassword } from '../utils/passwordUtils';
import { HomeSourceLogo } from './Common/VeloraLogo';
import { PasswordStrengthMeter } from './Common/PasswordStrengthMeter';
import { PWAInstallButton } from './Common/PWAInstallButton';
import {
  User,
  Store,
  Lock,
  LogIn,
  UserPlus,
  KeyRound,
  CheckCircle2,
  AlertCircle,
  Building2,
  FileText,
  Phone,
  Sparkles,
  ArrowRight,
  Eye,
  EyeOff,
  Smartphone,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  Send,
  MessageSquare,
  MessageCircle,
  Share2
} from 'lucide-react';
import { motion } from 'motion/react';

// Format phone number to international standard for WhatsApp and SMS links
export const formatPhoneForWhatsApp = (rawPhone: string): string => {
  let cleaned = rawPhone.replace(/[^\d+]/g, '');
  if (cleaned.startsWith('+')) {
    cleaned = cleaned.substring(1);
  } else if (cleaned.startsWith('00')) {
    cleaned = cleaned.substring(2);
  } else if (cleaned.startsWith('05')) {
    // Saudi local format 05xxxxxxxx -> 9665xxxxxxxx
    cleaned = '966' + cleaned.substring(1);
  } else if (cleaned.startsWith('5') && cleaned.length === 9) {
    // Saudi 9 digits without leading 0 -> 9665xxxxxxxx
    cleaned = '966' + cleaned;
  } else if (cleaned.startsWith('01') && cleaned.length === 11) {
    // Egypt local format 01xxxxxxxxx -> 201xxxxxxxxx
    cleaned = '20' + cleaned.substring(1);
  }
  return cleaned;
};

export const getWhatsAppUrl = (phone: string, text: string): string => {
  const clean = formatPhoneForWhatsApp(phone);
  return `https://api.whatsapp.com/send?phone=${clean}&text=${encodeURIComponent(text)}`;
};

export const getSmsUrl = (phone: string, text: string): string => {
  const clean = phone.replace(/[^\d+]/g, '');
  return `sms:${clean}?&body=${encodeURIComponent(text)}`;
};

interface AuthScreenProps {
  onRegisterBackHandler?: (handler: (() => boolean) | null) => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({
  onRegisterBackHandler,
}) => {
  const {
    login,
    registerUser,
    checkPhoneDuplicate,
    submitPasswordResetRequest,
    verifyUserForReset,
    resetPasswordWithPhone,
    addToast
  } = useApp();

  const [mode, setMode] = useState<'LOGIN' | 'REGISTER' | 'FORGOT_PASSWORD'>('LOGIN');

  // Login form state
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Forgot password flow state (Interactive: Enter new password and send to client phone)
  const [forgotStep, setForgotStep] = useState<'INPUT_IDENTIFIER' | 'ENTER_NEW_PASSWORD' | 'SMS_SENT'>('INPUT_IDENTIFIER');
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [verifiedUser, setVerifiedUser] = useState<UserAccount | null>(null);
  const [phoneForDispatch, setPhoneForDispatch] = useState('');
  const [autoOpenWhatsApp, setAutoOpenWhatsApp] = useState(true);
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
  const [showForgotNewPassword, setShowForgotNewPassword] = useState(false);
  const [forgotNote, setForgotNote] = useState('');
  const [isSubmittingForgot, setIsSubmittingForgot] = useState(false);
  const [isVerifyingUser, setIsVerifyingUser] = useState(false);
  const [dispatchedSms, setDispatchedSms] = useState<{
    phone: string;
    message: string;
    password: string;
    userName: string;
  } | null>(null);
  const [copiedSmsPassword, setCopiedSmsPassword] = useState(false);
  const [copiedSmsFullText, setCopiedSmsFullText] = useState(false);
  const [showAdminRequestFallback, setShowAdminRequestFallback] = useState(false);
  const [adminRequestSuccessMessage, setAdminRequestSuccessMessage] = useState<string | null>(null);

  // Register form state
  const [registerRole, setRegisterRole] = useState<UserRole>('CLIENT');
  const [regName, setRegName] = useState('');
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regPhone, setRegPhone] = useState('');
  const [regCity, setRegCity] = useState('الرياض');
  const [regAddress, setRegAddress] = useState('');

  // Additional fields for Vendor Registration
  const [vendorStoreName, setVendorStoreName] = useState('');
  const [vendorCr, setVendorCr] = useState('');
  const [vendorIban, setVendorIban] = useState('');
  const [vendorDesc, setVendorDesc] = useState('');

  React.useEffect(() => {
    if (!onRegisterBackHandler) return;
    onRegisterBackHandler(() => {
      if (mode === 'FORGOT_PASSWORD') {
        if (forgotStep === 'ENTER_NEW_PASSWORD') {
          setForgotStep('INPUT_IDENTIFIER');
          return true;
        }
        setForgotStep('INPUT_IDENTIFIER');
        setDispatchedSms(null);
        setAdminRequestSuccessMessage(null);
        setMode('LOGIN');
        return true;
      }
      if (mode === 'REGISTER') {
        setMode('LOGIN');
        return true;
      }
      return false;
    });
    return () => onRegisterBackHandler(null);
  }, [onRegisterBackHandler, mode, forgotStep]);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername.trim() || !loginPassword.trim()) {
      addToast('error', 'بيانات غير مكتملة', 'يرجى كتابة اسم المستخدم وكلمة المرور');
      return;
    }

    const res = login(loginUsername.trim(), loginPassword.trim());
    if (!res.success) {
      addToast('error', 'فشل تسجيل الدخول', res.message || 'اسم المستخدم أو كلمة المرور غير صحيحة');
    }
  };

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUsername.trim() || !regPassword.trim() || !regName.trim()) {
      addToast('error', 'حقول مطلوبة', 'يرجى إكمال الحقول الأساسية لإنشاء الحساب');
      return;
    }

    const regPwdStrength = evaluatePasswordStrength(regPassword.trim());
    if (!regPwdStrength.isValid) {
      addToast(
        'error',
        'كلمة المرور غير قوية 🔒',
        regPwdStrength.errorMessage || 'يرجى إدخال كلمة مرور قوية.'
      );
      return;
    }

    if (!regPhone.trim()) {
      addToast('error', 'رقم الجوال مطلوب', 'يرجى كتابة رقم الجوال لتتمكن من إنشاء الحساب');
      return;
    }

    if (!isValidPhoneNumber(regPhone.trim())) {
      addToast('error', 'رقم جوال غير صالح', 'يرجى كتابة رقم جوال صحيح يبدأ بـ 05 ومكون من 10 أرقام');
      return;
    }

    // Check duplicate phone number before sending
    const phoneCheck = checkPhoneDuplicate(regPhone.trim(), { context: 'REGISTER_USER' });
    if (phoneCheck.isDuplicate) {
      addToast('error', 'رقم الجوال مسجل مسبقاً ⛔', phoneCheck.message || 'لا يمكن إنشاء حساب جديد بنفس رقم الجوال المسجل لمستخدم أو مورد آخر.');
      return;
    }

    if (registerRole === 'VENDOR' && (!vendorStoreName.trim() || !vendorCr.trim())) {
      addToast('error', 'بيانات المتجر مطلوبة', 'يرجى كتابة اسم المتجر ورقم وثيقة العمل الحر/السجل');
      return;
    }

    const res = registerUser({
      name: regName.trim(),
      username: regUsername.trim(),
      password: regPassword.trim(),
      role: registerRole,
      phone: regPhone.trim(),
      city: regCity,
      address: regAddress.trim() || `${regCity} - العنوان الرئيسي`,
      vendorData: registerRole === 'VENDOR' ? {
        storeName: vendorStoreName.trim(),
        ownerName: regName.trim(),
        nationalIdOrCR: vendorCr.trim(),
        bankIban: vendorIban.trim() || 'SA0000000000000000000000',
        description: vendorDesc.trim() || 'متجر جديد للأسر المنتجة'
      } : undefined
    });

    if (res.success) {
      addToast('success', 'تم إنشاء الحساب بنجاح 🎉', 'أهلاً بك في سوق الأسر المنتجة');
    } else {
      addToast('error', 'خطأ في التسجيل', res.message || 'تعذر إنشاء الحساب');
    }
  };

  // Step 1: Verify the account and find phone number
  const handleVerifyAccountForReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotIdentifier.trim()) {
      addToast('error', 'بيانات ناقصة', 'يرجى كتابة اسم المستخدم أو رقم الجوال المسجل');
      return;
    }

    setIsVerifyingUser(true);
    const res = await verifyUserForReset(forgotIdentifier.trim());
    setIsVerifyingUser(false);

    if (res.success && res.user) {
      setVerifiedUser(res.user);
      setPhoneForDispatch(res.user.phone || '0501112233');
      setForgotStep('ENTER_NEW_PASSWORD');
      addToast('success', 'تم التحقق من الحساب بنجاح ✅', `أهلاً ${res.user.name}، يرجى إدخال كلمة المرور وتأكيد رقم هاتفك`);
    } else {
      addToast('error', 'لم يتم العثور على الحساب', res.message || 'تأكد من اسم المستخدم أو رقم الجوال المسجل');
    }
  };

  // Step 2: Set the new password and dispatch SMS to client's phone number
  const handleResetPasswordWithPhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotNewPassword.trim()) {
      addToast('error', 'كلمة المرور مطلوبة', 'يرجى كتابة كلمة المرور الجديدة');
      return;
    }
    const forgotPwdStrength = evaluatePasswordStrength(forgotNewPassword.trim());
    if (!forgotPwdStrength.isValid) {
      addToast(
        'error',
        'كلمة المرور غير قوية 🔒',
        forgotPwdStrength.errorMessage || 'يرجى إدخال كلمة مرور قوية.'
      );
      return;
    }
    if (forgotConfirmPassword && forgotNewPassword.trim() !== forgotConfirmPassword.trim()) {
      addToast('error', 'عدم تطابق كلمة المرور', 'كلمة المرور وتأكيدها غير متطابقين، يرجى إعادة التأكد');
      return;
    }

    setIsSubmittingForgot(true);
    const targetTerm = verifiedUser?.username || forgotIdentifier.trim();
    const finalPhone = phoneForDispatch.trim() || verifiedUser?.phone || '0501112233';
    const res = await resetPasswordWithPhone({
      usernameOrPhone: targetTerm,
      newPassword: forgotNewPassword.trim(),
      targetPhone: finalPhone,
    });
    setIsSubmittingForgot(false);

    if (res.success && res.phone) {
      const msg = res.smsMessage || `سوق الأسر المنتجة: مرحباً ${verifiedUser?.name || targetTerm}، تم تغيير كلمة المرور لحسابك بنجاح. كلمة المرور الجديدة هي: [ ${forgotNewPassword.trim()} ]`;
      setDispatchedSms({
        phone: res.phone,
        message: msg,
        password: forgotNewPassword.trim(),
        userName: verifiedUser?.name || targetTerm,
      });
      setForgotStep('SMS_SENT');

      // Auto-trigger WhatsApp if enabled
      if (autoOpenWhatsApp) {
        const waUrl = getWhatsAppUrl(res.phone, msg);
        try {
          window.open(waUrl, '_blank');
        } catch (err) {
          console.warn('Could not auto-open popup:', err);
        }
      }
    }
  };

  // Fallback: request from admin if user prefers manual admin reset
  const handleAdminRequestFallbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotIdentifier.trim()) {
      addToast('error', 'بيانات ناقصة', 'يرجى كتابة اسم المستخدم أو رقم الجوال');
      return;
    }

    setIsSubmittingForgot(true);
    const res = await submitPasswordResetRequest({
      usernameOrPhone: forgotIdentifier.trim(),
      userNote: forgotNote.trim() || undefined,
    });
    setIsSubmittingForgot(false);

    if (res.success) {
      setAdminRequestSuccessMessage(res.message);
    }
  };

  const generateRandomNewPassword = () => {
    const res = generateStrongPassword(12);
    setForgotNewPassword(res);
    setForgotConfirmPassword(res);
  };

  const generateStrongRegPassword = () => {
    const res = generateStrongPassword(12);
    setRegPassword(res);
    setShowRegPassword(true);
  };

  const handleCopySmsPassword = () => {
    if (!dispatchedSms?.password) return;
    navigator.clipboard.writeText(dispatchedSms.password);
    setCopiedSmsPassword(true);
    setTimeout(() => setCopiedSmsPassword(false), 2000);
    addToast('info', 'تم النسخ', 'تم نسخ كلمة المرور إلى الحافظة');
  };

  const handleCopySmsFullText = () => {
    if (!dispatchedSms?.message) return;
    navigator.clipboard.writeText(dispatchedSms.message);
    setCopiedSmsFullText(true);
    setTimeout(() => setCopiedSmsFullText(false), 2000);
    addToast('info', 'تم النسخ', 'تم نسخ نص الرسالة النصية إلى الحافظة');
  };

  return (
    <div className="min-h-screen bg-[#FAF6F0] dark:bg-slate-950 flex items-center justify-center p-3 sm:p-6 text-right selection:bg-[#C5A059] selection:text-[#113229]">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 gap-0 bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-800 rounded-3xl overflow-hidden shadow-2xl my-4">
        
        {/* Left Side: Screen 1 Splash & Brand Emblem (Deep Emerald #113229 with Gold Leaf) */}
        <div className="lg:col-span-5 bg-[#113229] p-6 sm:p-8 text-white flex flex-col justify-center relative overflow-hidden border-b lg:border-b-0 lg:border-l border-[#1A4538]">
          {/* Subtle Decorative Golden Rings */}
          <div className="absolute -top-16 -right-16 w-48 h-48 rounded-full border border-[#C5A059]/20 pointer-events-none" />
          <div className="absolute top-1/2 -left-20 w-56 h-56 rounded-full border border-[#C5A059]/15 pointer-events-none" />
          <div className="absolute -bottom-10 right-10 w-36 h-36 rounded-full bg-[#C5A059]/10 blur-2xl pointer-events-none" />

          <div className="space-y-6 relative z-10 text-center lg:text-right">
            {/* HOME SOURCE Logo Component */}
            <div className="flex justify-center lg:justify-start">
              <HomeSourceLogo
                variant="gold"
                size="lg"
                showOrnament={true}
                showSubtitle={false}
              />
            </div>

            <div className="pt-2">
              <span className="bg-[#C5A059]/20 text-[#D8B46C] font-black text-[11px] px-3 py-1 rounded-full uppercase tracking-wider inline-block">
                منصة الحرف والأسر المنتجة
              </span>
              <h1
                className="text-xl sm:text-2xl font-black mt-3 leading-snug"
                style={{ color: '#8694b4' }}
              >
                من حرف الأسر السعودية… إلى بابك
              </h1>
              <p className="text-xs text-[#A8BEB7] font-medium leading-relaxed mt-2">
                منتجات محلية أصيلة بجودة استثنائية، تميز في التغليف، وتوصيل فوري مباشر لباب منزلك.
              </p>
            </div>
          </div>
        </div>

        {/* Right Side: Screen 2 Authentication & Welcome Form */}
        <div className="lg:col-span-7 p-6 sm:p-8 space-y-5 flex flex-col justify-center bg-[#FAF6F0] dark:bg-slate-900">
          
          {/* Screen 2 Welcome Header */}
          <div className="text-center pb-2 border-b border-[#EAE2D5] dark:border-slate-800">
            <h2 className="text-xl sm:text-2xl font-black text-[#11231D] dark:text-white tracking-tight">
              مرحباً بك في HOME SOURCE
            </h2>
            <p className="text-xs text-[#5E6A64] dark:text-slate-400 font-medium mt-1">
              تسوق من الأسر المنتجة بكل سهولة
            </p>
          </div>

          {/* Header Switcher: LOGIN vs REGISTER */}
          <div className="flex flex-wrap items-center justify-between gap-2 pb-1">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setForgotStep('INPUT_IDENTIFIER');
                  setDispatchedSms(null);
                  setAdminRequestSuccessMessage(null);
                  setMode('LOGIN');
                }}
                className={`font-black text-sm pb-1.5 transition-all cursor-pointer ${
                  mode === 'LOGIN'
                    ? 'text-[#113229] dark:text-emerald-400 border-b-2 border-[#113229] dark:border-emerald-400'
                    : 'text-[#8C9791] dark:text-slate-400 hover:text-[#11231D]'
                }`}
              >
                تسجيل الدخول
              </button>
              <span className="text-[#C5A059]/40">|</span>
              <button
                type="button"
                onClick={() => {
                  setForgotStep('INPUT_IDENTIFIER');
                  setDispatchedSms(null);
                  setAdminRequestSuccessMessage(null);
                  setMode('REGISTER');
                }}
                className={`font-black text-sm pb-1.5 transition-all cursor-pointer ${
                  mode === 'REGISTER'
                    ? 'text-[#113229] dark:text-emerald-400 border-b-2 border-[#113229] dark:border-emerald-400'
                    : 'text-[#8C9791] dark:text-slate-400 hover:text-[#11231D]'
                }`}
              >
                إنشاء حساب جديد
              </button>

              {mode === 'FORGOT_PASSWORD' && (
                <>
                  <span className="text-[#C5A059]/40">|</span>
                  <span className="font-black text-sm pb-1.5 text-sky-600 dark:text-sky-400 border-b-2 border-sky-500">
                    استعادة كلمة المرور
                  </span>
                </>
              )}
            </div>

            {mode !== 'LOGIN' ? (
              <span className="text-[11px] text-[#113229] dark:text-emerald-400 font-bold hidden sm:inline">
                🔒 كلمة مرور قوية (8+ خانات: A-z، رقم، رمز)
              </span>
            ) : (
              <PWAInstallButton variant="compact" />
            )}
          </div>

          {/* LOGIN FORM */}
          {mode === 'LOGIN' ? (
            <motion.form
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              onSubmit={handleLoginSubmit}
              className="space-y-3.5 text-xs"
            >
              <div>
                <label className="block text-[#11231D] dark:text-slate-200 font-bold mb-1.5">
                  اسم المستخدم:
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#8C9791] absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    placeholder="أدخل اسم المستخدم"
                    className="w-full bg-white dark:bg-slate-800 border border-[#EAE2D5] dark:border-slate-700 rounded-2xl pr-10 pl-3 py-3 text-[#11231D] dark:text-white placeholder-[#8C9791] focus:outline-none focus:ring-2 focus:ring-[#113229]/30 focus:border-[#113229]"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[#11231D] dark:text-slate-200 font-bold">
                    كلمة المرور:
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotStep('INPUT_IDENTIFIER');
                      setDispatchedSms(null);
                      setAdminRequestSuccessMessage(null);
                      setForgotIdentifier(loginUsername);
                      setMode('FORGOT_PASSWORD');
                    }}
                    className="text-[#113229] dark:text-emerald-400 hover:underline font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                  >
                    <KeyRound className="w-3 h-3 text-[#C5A059]" />
                    <span>نسيت كلمة المرور؟</span>
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8C9791] absolute right-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="أدخل كلمة المرور"
                    className="w-full bg-white dark:bg-slate-800 border border-[#EAE2D5] dark:border-slate-700 rounded-2xl pr-10 pl-10 py-3 text-[#11231D] dark:text-white placeholder-[#8C9791] focus:outline-none focus:ring-2 focus:ring-[#113229]/30 focus:border-[#113229]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C9791] hover:text-[#11231D]"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="bg-white/80 dark:bg-slate-800/60 p-3 rounded-2xl border border-[#EAE2D5] dark:border-slate-700 space-y-1 text-[11px] text-[#5E6A64] dark:text-slate-300">
                <p className="font-bold text-[#113229] dark:text-emerald-400">💡 توجيه الصلاحيات:</p>
                <p>• دخول <span className="font-bold text-[#113229] dark:text-emerald-300">المورد</span> يفتح لوحة متجره ومنتجاته الخاصة.</p>
                <p>• دخول <span className="font-bold text-[#C5A059]">العميل</span> يفتح الكتالوج والطلب وتتبع الطلبات.</p>
                <p>• دخول <span className="font-bold text-sky-600 dark:text-sky-400">المدير</span> يتيح الرقابة وتفعيل الحسابات والتصنيفات.</p>
              </div>

              {/* Solid Green Login Button - Screen 2 "تسجيل الدخول" */}
              <button
                type="submit"
                className="w-full bg-[#113229] hover:bg-[#0A1F19] text-white font-extrabold py-3.5 px-4 rounded-2xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#113229]/20 transition-all active:scale-98 cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>تسجيل الدخول</span>
              </button>

              {/* Outlined Register Button - Screen 2 "إنشاء حساب جديد" */}
              <button
                type="button"
                onClick={() => setMode('REGISTER')}
                className="w-full bg-transparent hover:bg-[#113229]/5 border-2 border-[#113229] dark:border-emerald-500/50 text-[#113229] dark:text-emerald-300 font-extrabold py-3 px-4 rounded-2xl text-sm flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>إنشاء حساب جديد</span>
              </button>

            </motion.form>
          ) : mode === 'FORGOT_PASSWORD' ? (
            /* FORGOT PASSWORD FLOW: ENTER NEW PASSWORD AND DISPATCH TO PHONE */
            <div className="space-y-4">
              {/* Stepper Progress Bar */}
              <div className="flex items-center justify-between bg-slate-800/60 p-2.5 rounded-2xl border border-slate-800 text-[11px]">
                <div className={`flex items-center gap-1.5 font-bold ${forgotStep === 'INPUT_IDENTIFIER' ? 'text-sky-400' : 'text-slate-400'}`}>
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${forgotStep === 'INPUT_IDENTIFIER' ? 'bg-sky-500 text-slate-950' : 'bg-slate-700 text-white'}`}>
                    1
                  </span>
                  <span>التحقق من رقم الحساب</span>
                </div>
                <span className="text-slate-600">←</span>
                <div className={`flex items-center gap-1.5 font-bold ${forgotStep === 'ENTER_NEW_PASSWORD' ? 'text-amber-400' : 'text-slate-400'}`}>
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${forgotStep === 'ENTER_NEW_PASSWORD' ? 'bg-amber-500 text-slate-950' : 'bg-slate-700 text-white'}`}>
                    2
                  </span>
                  <span>إدخال كلمة جديدة</span>
                </div>
                <span className="text-slate-600">←</span>
                <div className={`flex items-center gap-1.5 font-bold ${forgotStep === 'SMS_SENT' ? 'text-emerald-400' : 'text-slate-400'}`}>
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${forgotStep === 'SMS_SENT' ? 'bg-emerald-500 text-slate-950' : 'bg-slate-700 text-white'}`}>
                    3
                  </span>
                  <span>إرسال SMS للجوال</span>
                </div>
              </div>

              {/* STEP 1: VERIFY IDENTIFIER */}
              {forgotStep === 'INPUT_IDENTIFIER' && (
                <motion.form
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  onSubmit={handleVerifyAccountForReset}
                  className="space-y-4 text-xs"
                >
                  <div className="bg-sky-500/10 border border-sky-500/30 p-3.5 rounded-2xl flex items-start gap-3 text-sky-200">
                    <Smartphone className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                    <div className="space-y-1 text-[11px]">
                      <p className="font-extrabold text-white text-xs">استعادة كلمة المرور وإرسالها لجوال العميل أو المورد</p>
                      <p className="text-slate-300 leading-relaxed">
                        أدخل اسم المستخدم أو رقم الجوال للتحقق من هويتك، ثم ستظهر لك رسالة لإدخال كلمة المرور الجديدة وإرسالها إلى رقم جوالك المسجل فوراً.
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1.5">
                      اسم المستخدم أو رقم الجوال المسجل:
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={forgotIdentifier}
                        onChange={(e) => setForgotIdentifier(e.target.value)}
                        placeholder="مثال: ahmed (عميل) أو um_khaled أو 0501112233"
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl pr-9 pl-3 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-sky-500/50"
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block">
                      يقبل اسم الحساب أو رقم الجوال المسجل في قاعدة البيانات.
                    </span>
                  </div>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={isVerifyingUser}
                      className="flex-1 bg-sky-500 hover:bg-sky-400 text-slate-950 font-black py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-sky-500/20 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isVerifyingUser ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>جاري التحقق من الحساب...</span>
                        </>
                      ) : (
                        <>
                          <ArrowRight className="w-4 h-4" />
                          <span>متابعة إدخال كلمة جديدة</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setMode('LOGIN')}
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-all"
                    >
                      إلغاء
                    </button>
                  </div>
                </motion.form>
              )}

              {/* STEP 2: ENTER NEW PASSWORD MESSAGE */}
              {forgotStep === 'ENTER_NEW_PASSWORD' && (
                <motion.form
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  onSubmit={handleResetPasswordWithPhoneSubmit}
                  className="space-y-4 text-xs"
                >
                  {/* Verified User Account Badge */}
                  <div className="bg-emerald-950/40 border border-emerald-500/30 p-3 rounded-2xl flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-white text-xs">{verifiedUser?.name || forgotIdentifier}</span>
                          <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded-full font-mono">
                            @{verifiedUser?.username || forgotIdentifier}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-[11px] text-emerald-400 mt-0.5">
                          <Phone className="w-3 h-3" />
                          <span className="font-mono font-bold" dir="ltr">{verifiedUser?.phone || '0501112233'}</span>
                          <span className="text-slate-400">• سيتم إرسال الكلمة لهذا الرقم</span>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setForgotStep('INPUT_IDENTIFIER')}
                      className="text-[10px] text-slate-400 hover:text-white underline"
                    >
                      تغيير الحساب
                    </button>
                  </div>

                  {/* Message to enter new password */}
                  <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-2xl text-amber-200 text-[11px] space-y-1">
                    <p className="font-bold flex items-center gap-1.5 text-amber-300">
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>رسالة تعيين كلمة المرور الجديدة:</span>
                    </p>
                    <p className="text-slate-300 leading-relaxed">
                      أدخل كلمة المرور الجديدة ورقم هاتفك الفعلي، وسيتم حفظها فوراً وتجهيز إرسالها إلى هاتفك عبر رسائل واتساب وتطبيق SMS.
                    </p>
                  </div>

                  {/* Real Phone Number Input for Dispatch */}
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-slate-300 font-bold text-xs flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        <span>رقم هاتفك الفعلي لاستلام الرسالة عليه:</span>
                      </label>
                      <span className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/30">
                        يدعم واتساب وSMS
                      </span>
                    </div>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-emerald-400 absolute right-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        required
                        value={phoneForDispatch}
                        onChange={(e) => setPhoneForDispatch(e.target.value)}
                        placeholder="مثال: 0501234567 أو +966501234567 أو +201000000000"
                        className="w-full bg-slate-800 border border-emerald-500/40 rounded-xl pr-9 pl-3 py-2 text-slate-100 font-mono text-left focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                        dir="ltr"
                      />
                    </div>
                    <p className="text-[10px] text-slate-400 mt-1">
                      💡 تأكد من إدخال رقم جوالك الحقيقي لتصلك الرسالة بكلمة المرور مباشرة على جهازك.
                    </p>
                  </div>

                  {/* New Password Input */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-slate-300 font-bold">
                        كلمة المرور الجديدة:
                      </label>
                      <button
                        type="button"
                        onClick={generateRandomNewPassword}
                        className="text-[11px] text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 hover:underline cursor-pointer"
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>توليد كلمة مرور قوية</span>
                      </button>
                    </div>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showForgotNewPassword ? 'text' : 'password'}
                        required
                        value={forgotNewPassword}
                        onChange={(e) => setForgotNewPassword(e.target.value)}
                        placeholder="أدخل كلمة مرور قوية (مثال: Osara@2026)"
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl pr-9 pl-10 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                      />
                      <button
                        type="button"
                        onClick={() => setShowForgotNewPassword(!showForgotNewPassword)}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      >
                        {showForgotNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    <PasswordStrengthMeter password={forgotNewPassword} />
                  </div>

                  {/* Confirm New Password Input */}
                  <div>
                    <label className="block text-slate-300 font-bold mb-1.5">
                      تأكيد كلمة المرور الجديدة:
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2" />
                      <input
                        type={showForgotNewPassword ? 'text' : 'password'}
                        required
                        value={forgotConfirmPassword}
                        onChange={(e) => setForgotConfirmPassword(e.target.value)}
                        placeholder="أعد إدخال كلمة المرور للتأكيد"
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl pr-9 pl-3 py-2.5 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                      />
                    </div>
                  </div>

                  {/* Auto WhatsApp Option */}
                  <label className="flex items-center gap-2 cursor-pointer bg-slate-800/60 p-2.5 rounded-xl border border-slate-700 text-[11px] text-slate-300">
                    <input
                      type="checkbox"
                      checked={autoOpenWhatsApp}
                      onChange={(e) => setAutoOpenWhatsApp(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-500 focus:ring-emerald-500 bg-slate-900 border-slate-700"
                    />
                    <span>فتح محادثة واتساب (WhatsApp) تلقائياً لتسليم الرسالة لرقم هاتفي فور الحفظ</span>
                  </label>

                  <div className="flex items-center gap-2 pt-2">
                    <button
                      type="submit"
                      disabled={isSubmittingForgot}
                      className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {isSubmittingForgot ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>جاري التحديث والإرسال للجوال...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>حفظ الكلمة وإرسالها لهاتفي عبر SMS وواتساب 📱</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setForgotStep('INPUT_IDENTIFIER')}
                      className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-bold transition-all"
                    >
                      رجوع
                    </button>
                  </div>
                </motion.form>
              )}

              {/* STEP 3: SMS SENT CONFIRMATION AND REAL PHONE DISPATCH */}
              {forgotStep === 'SMS_SENT' && dispatchedSms && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-4"
                >
                  {/* Top Success Badge */}
                  <div className="bg-emerald-950/60 border border-emerald-500/40 p-4 rounded-2xl text-center space-y-2">
                    <div className="w-10 h-10 bg-emerald-500/20 text-emerald-400 rounded-full flex items-center justify-center mx-auto">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <h3 className="font-black text-sm text-emerald-300">
                      تم حفظ كلمة المرور وتجهيز إرسالها إلى هاتفك! 📱
                    </h3>
                    <p className="text-slate-300 text-xs">
                      تم تحديث كلمة المرور في قاعدة البيانات للرقم: <span className="font-mono font-bold text-white bg-slate-900 px-2 py-0.5 rounded" dir="ltr">{dispatchedSms.phone}</span>
                    </p>
                  </div>

                  {/* Real Phone Delivery Action Buttons: WhatsApp & Native SMS */}
                  <div className="space-y-2.5">
                    <div className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
                      <Share2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>اختر طريقة استلام الرسالة الفورية على هاتفك:</span>
                    </div>

                    {/* Button 1: WhatsApp Direct Link */}
                    <a
                      href={getWhatsAppUrl(dispatchedSms.phone, dispatchedSms.message)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-gradient-to-r from-emerald-600 via-emerald-500 to-green-600 hover:from-emerald-500 hover:to-green-500 text-white font-black p-3.5 rounded-2xl flex items-center justify-between shadow-lg shadow-emerald-500/25 transition-all text-xs active:scale-98"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                          <MessageCircle className="w-5 h-5 text-white" />
                        </div>
                        <div className="text-right">
                          <span className="block font-black text-sm">إرسال رسالة فورية عبر واتساب (WhatsApp) 🟢</span>
                          <span className="text-[10px] text-emerald-100 font-normal">
                            يفتح محادثة واتساب فورية برقمك لإرسال كلمة المرور لهاتفك مباشرة
                          </span>
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-emerald-200 shrink-0 mr-1" />
                    </a>

                    {/* Button 2: Native Device SMS App */}
                    <a
                      href={getSmsUrl(dispatchedSms.phone, dispatchedSms.message)}
                      className="w-full bg-gradient-to-r from-sky-700 via-sky-600 to-blue-700 hover:from-sky-600 hover:to-blue-600 text-white font-black p-3.5 rounded-2xl flex items-center justify-between shadow-lg shadow-sky-500/20 transition-all text-xs active:scale-98"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                          <Smartphone className="w-5 h-5 text-white" />
                        </div>
                        <div className="text-right">
                          <span className="block font-black text-sm">فتح تطبيق الرسائل النصية (SMS) بهاتفي 💬</span>
                          <span className="text-[10px] text-sky-100 font-normal">
                            يفتح تطبيق رسائل الجوال بالنص ورقم الهاتف جاهزاً للإرسال
                          </span>
                        </div>
                      </div>
                      <ExternalLink className="w-4 h-4 text-sky-200 shrink-0 mr-1" />
                    </a>
                  </div>

                  {/* Informational Guidance Box on Carrier SMS */}
                  <div className="bg-amber-500/10 border border-amber-500/30 p-3 rounded-2xl text-[11px] text-amber-200 space-y-1">
                    <p className="font-extrabold text-amber-300">💡 تنبيه بخصوص رسائل الجوال التلقائية:</p>
                    <p className="text-slate-300 leading-relaxed">
                      الرسائل الخلوية (GSM SMS) التلقائية تتطلب اشتراكاً لدى مزود اتصالات معتمد (مثل Unifonic أو Twilio). لتصلك الرسالة على هاتفك الفعلي الآن مجاناً وبلا أي انتظار، اضغط على زر <b className="text-emerald-400">واتساب (WhatsApp)</b> أو <b className="text-sky-400">الرسائل النصية SMS</b> أعلاه!
                    </p>
                  </div>

                  {/* Simulated Mobile SMS Mockup Card */}
                  <div className="bg-slate-950 border-2 border-emerald-500/50 rounded-2xl p-4 space-y-3 shadow-xl relative overflow-hidden">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                      <div className="flex items-center gap-2 text-xs font-black text-emerald-400">
                        <MessageSquare className="w-4 h-4" />
                        <span>نص الرسالة الموجهة لهاتفك</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-mono">الآن • فوري</span>
                    </div>

                    <div className="bg-slate-900/90 border border-slate-800 p-3 rounded-xl space-y-2">
                      <div className="flex items-center justify-between text-[11px] text-slate-400">
                        <span>المرسل: <b className="text-white">سوق الأسر المنتجة</b></span>
                        <span dir="ltr" className="font-mono text-slate-300">{dispatchedSms.phone}</span>
                      </div>
                      <p className="text-xs text-slate-100 font-medium leading-relaxed bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/80">
                        {dispatchedSms.message}
                      </p>
                    </div>

                    {/* Quick Copy Password Box */}
                    <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/30 p-2.5 rounded-xl">
                      <div className="text-xs">
                        <span className="text-slate-400 text-[10px] block">كلمة المرور الجديدة المعتمدة:</span>
                        <code className="text-emerald-400 font-mono font-black text-sm">
                          {dispatchedSms.password}
                        </code>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleCopySmsPassword}
                          className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px] px-3 py-1.5 rounded-lg flex items-center gap-1 transition-all"
                        >
                          {copiedSmsPassword ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                          <span>{copiedSmsPassword ? 'تم النسخ!' : 'نسخ الكلمة'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleCopySmsFullText}
                          className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-[11px] px-2.5 py-1.5 rounded-lg transition-all"
                          title="نسخ نص الرسالة بالكامل"
                        >
                          {copiedSmsFullText ? 'تم نسخ الرسالة!' : 'نسخ الرسالة'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Return to login form to sign in with username & password */}
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setForgotStep('INPUT_IDENTIFIER');
                        setDispatchedSms(null);
                        setLoginUsername('');
                        setLoginPassword('');
                        setMode('LOGIN');
                      }}
                      className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
                    >
                      <LogIn className="w-4 h-4" />
                      <span>العودة لتسجيل الدخول باسم المستخدم وكلمة المرور</span>
                    </button>
                  </div>
                </motion.div>
              )}

              {/* Optional Fallback Accordion: Manual Admin Request */}
              <div className="pt-2 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAdminRequestFallback(!showAdminRequestFallback)}
                  className="text-[11px] text-slate-400 hover:text-sky-400 flex items-center justify-between w-full font-bold transition-colors"
                >
                  <span>هل تفضل إرسال بلاغ يدوي لمدير الموقع لإعادة التعيين؟</span>
                  <span>{showAdminRequestFallback ? '▲ إغلاق' : '▼ فتح النموذج'}</span>
                </button>

                {showAdminRequestFallback && (
                  <form
                    onSubmit={handleAdminRequestFallbackSubmit}
                    className="mt-3 p-3 bg-slate-800/40 rounded-xl border border-slate-800 space-y-2.5 text-xs"
                  >
                    {adminRequestSuccessMessage ? (
                      <div className="bg-emerald-950/60 border border-emerald-500/40 p-2.5 rounded-lg text-emerald-300 text-xs text-center font-bold">
                        {adminRequestSuccessMessage}
                      </div>
                    ) : (
                      <>
                        <p className="text-[11px] text-slate-400">
                          سيتم إرسال تنبيه فوري يظهر في الشريط العلوي ولوحة تحكم المدير ليقوم بتعيين كلمة مرور مؤقتة وتزويدك بها.
                        </p>
                        <textarea
                          rows={2}
                          value={forgotNote}
                          onChange={(e) => setForgotNote(e.target.value)}
                          placeholder="ملاحظة للمدير (اختياري)..."
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-slate-200 text-xs placeholder-slate-500 focus:outline-none"
                        />
                        <button
                          type="submit"
                          disabled={isSubmittingForgot}
                          className="w-full bg-slate-700 hover:bg-slate-600 text-white font-bold py-2 rounded-xl text-xs transition-all"
                        >
                          {isSubmittingForgot ? 'جاري الإرسال للمدير...' : 'إرسال التنبيه للمدير العام'}
                        </button>
                      </>
                    )}
                  </form>
                )}
              </div>
            </div>
          ) : (
            /* REGISTER FORM */
            <motion.form
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              onSubmit={handleRegisterSubmit}
              className="space-y-3.5 text-xs max-h-[70vh] overflow-y-auto pr-1"
            >
              {/* Role Selection Tabs in Register */}
              <div>
                <label className="block text-slate-300 font-bold mb-1 text-[11px]">
                  نوع الحساب المراد إنشاؤه:
                </label>
                <div className="grid grid-cols-2 gap-2 bg-slate-800 p-1 rounded-xl border border-slate-700">
                  <button
                    type="button"
                    onClick={() => setRegisterRole('CLIENT')}
                    className={`py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all ${
                      registerRole === 'CLIENT'
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <User className="w-4 h-4" />
                    <span>حساب عميل</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setRegisterRole('VENDOR')}
                    className={`py-2 px-3 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-all ${
                      registerRole === 'VENDOR'
                        ? 'bg-emerald-500 text-slate-950'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Store className="w-4 h-4" />
                    <span>حساب أسرة منتجة (مورد)</span>
                  </button>
                </div>
              </div>

              {/* Basic User Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    الاسم الكامل:
                  </label>
                  <input
                    type="text"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="مثال: محمد الغامدي"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    اسم المستخدم (Login Username):
                  </label>
                  <input
                    type="text"
                    required
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="مثال: mohammed99"
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-slate-300 font-bold">
                      كلمة المرور (قوية):
                    </label>
                    <button
                      type="button"
                      onClick={generateStrongRegPassword}
                      className="text-[10px] text-sky-400 hover:text-sky-300 font-bold flex items-center gap-1 hover:underline cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" />
                      <span>توليد كلمة قوية</span>
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      placeholder="مثال: Home@2026"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 pl-9 text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                    >
                      {showRegPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <PasswordStrengthMeter password={regPassword} />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-slate-300 font-bold">
                      رقم الجوال:
                    </label>
                    <span className="text-[10px] text-slate-400">
                      (رقم فريد غير مكرر)
                    </span>
                  </div>
                  <div className="relative">
                    <input
                      type="tel"
                      required
                      value={regPhone}
                      onChange={(e) => setRegPhone(e.target.value)}
                      placeholder="05xxxxxxxx"
                      className={`w-full bg-slate-800 border rounded-xl px-3 py-2 text-slate-100 font-mono transition-colors ${
                        regPhone.trim() && checkPhoneDuplicate(regPhone.trim(), { context: 'REGISTER_USER' }).isDuplicate
                          ? 'border-rose-500 bg-rose-950/20 focus:ring-rose-500'
                          : regPhone.trim() && isValidPhoneNumber(regPhone.trim())
                          ? 'border-emerald-500 bg-emerald-950/20 focus:ring-emerald-500'
                          : 'border-slate-700'
                      }`}
                    />
                  </div>

                  {/* Real-time Phone Validation and Duplication Warnings */}
                  {regPhone.trim() && checkPhoneDuplicate(regPhone.trim(), { context: 'REGISTER_USER' }).isDuplicate && (
                    <motion.div
                      initial={{ opacity: 0, y: -2 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-1.5 p-2 rounded-xl bg-rose-950/60 border border-rose-500/50 flex items-start gap-1.5 text-rose-300 text-[11px]"
                    >
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-extrabold text-rose-300">رقم الجوال مسجل مسبقاً ⛔</p>
                        <p className="text-[10px] text-rose-400 leading-tight">
                          {checkPhoneDuplicate(regPhone.trim(), { context: 'REGISTER_USER' }).message || 'رقم الجوال مسجل مسبقاً في النظام. يمنع تكرار أرقام الهواتف للعملاء والموردين.'}
                        </p>
                      </div>
                    </motion.div>
                  )}

                  {regPhone.trim() && !checkPhoneDuplicate(regPhone.trim(), { context: 'REGISTER_USER' }).isDuplicate && isValidPhoneNumber(regPhone.trim()) && (
                    <motion.div
                      initial={{ opacity: 0, y: -2 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mt-1 flex items-center gap-1 text-emerald-400 text-[11px] font-bold"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>رقم الجوال متاح وجاهز للاعتماد ✅</span>
                    </motion.div>
                  )}

                  {regPhone.trim() && !checkPhoneDuplicate(regPhone.trim(), { context: 'REGISTER_USER' }).isDuplicate && !isValidPhoneNumber(regPhone.trim()) && (
                    <p className="text-[10px] text-amber-400 mt-1">
                      يرجى كتابة رقم صحيح مكون من 9 إلى 12 رقماً (مثال: 0512345678)
                    </p>
                  )}
                </div>
              </div>

              {/* Vendor Specific Extra Fields */}
              {registerRole === 'VENDOR' && (
                <div className="bg-emerald-950/20 border border-emerald-500/30 p-3.5 rounded-2xl space-y-3">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-extrabold text-xs">
                    <Store className="w-4 h-4" />
                    <span>بيانات النشاط التجاري لـ (الأسرة المنتجة):</span>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">
                      اسم المتجر / النشاط التجاري:
                    </label>
                    <input
                      type="text"
                      required
                      value={vendorStoreName}
                      onChange={(e) => setVendorStoreName(e.target.value)}
                      placeholder="مثال: أسرة أم فهد - المعجنات والمخبوزات"
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <div>
                      <label className="block text-slate-300 font-bold mb-1">
                        وثيقة العمل الحر / الهوية:
                      </label>
                      <input
                        type="text"
                        required
                        value={vendorCr}
                        onChange={(e) => setVendorCr(e.target.value)}
                        placeholder="FL-XXXXXXX"
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono"
                      />
                    </div>

                    <div>
                      <label className="block text-slate-300 font-bold mb-1">
                        الحساب البنكي (IBAN):
                      </label>
                      <input
                        type="text"
                        value={vendorIban}
                        onChange={(e) => setVendorIban(e.target.value)}
                        placeholder="SA..."
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-slate-100 font-mono"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-300 font-bold mb-1">
                      وصف مختصر للنشاط والمنتجات:
                    </label>
                    <textarea
                      rows={2}
                      value={vendorDesc}
                      onChange={(e) => setVendorDesc(e.target.value)}
                      placeholder="نبذة عن المأكولات والمصنوعات التي تقدمها الأسرة..."
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl p-2.5 text-slate-100"
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-3 px-4 rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/20 transition-all active:scale-98 cursor-pointer mt-2"
              >
                <UserPlus className="w-4 h-4" />
                <span>تسجيل الحساب والدخول</span>
              </button>
            </motion.form>
          )}

          {/* Mobile App Install Callout (separate from authentication) */}
          <div className="pt-3 border-t border-[#EAE2D5] dark:border-slate-800 space-y-2">
            <PWAInstallButton variant="auth" />
          </div>
        </div>

      </div>
    </div>
  );
};
