import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  MapPin,
  Phone,
  User,
  CreditCard,
  CheckCircle2,
  X,
  Store,
  Sparkles,
  ShoppingBag,
  Receipt,
  Navigation,
  Gift,
  Smartphone,
  Edit3,
  Lock
} from 'lucide-react';
import { motion } from 'motion/react';
import { LocationMap, calculateDistanceKm } from '../Common/LocationMap';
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

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (orderId: string) => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  onClose,
  onSuccess
}) => {
  const { currentUser, cartItems, cartVendorName, cartVendorId, vendors, platformSettings, checkoutCart, updateUserProfile, addToast } = useApp();

  const [clientName, setClientName] = useState(currentUser?.name || 'عبدالله السليمان');
  const [clientPhone, setClientPhone] = useState(currentUser?.phone || '0501234567');
  const [address, setAddress] = useState(currentUser?.address || 'الرياض - حي الياسمين - شارع انس بن مالك - منزل 22');
  const [clientLat, setClientLat] = useState<number>(currentUser?.lat || 24.8100);
  const [clientLng, setClientLng] = useState<number>(currentUser?.lng || 46.6500);
  const [showMapPicker, setShowMapPicker] = useState<boolean>(true);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodType>(
    currentUser?.paymentInfo?.preferredMethod || 'APPLE_PAY'
  );
  const [notes, setNotes] = useState('');

  // Payment credential states during checkout
  const [isEditingPayment, setIsEditingPayment] = useState<boolean>(false);
  const [savePaymentToProfile, setSavePaymentToProfile] = useState<boolean>(true);
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolderName, setCardHolderName] = useState(currentUser?.paymentInfo?.cardHolderName || currentUser?.name || '');
  const [cardExpiry, setCardExpiry] = useState(currentUser?.paymentInfo?.cardExpiry || '');
  const [cardCvv, setCardCvv] = useState('');
  const [applePayAccount, setApplePayAccount] = useState(currentUser?.paymentInfo?.applePayEmailOrPhone || '');
  const [applePayDevice, setApplePayDevice] = useState(currentUser?.paymentInfo?.applePayDeviceName || 'iPhone - Apple Wallet');

  // Gift option states
  const [isGift, setIsGift] = useState(false);
  const [recipientName, setRecipientName] = useState('');
  const [recipientPhone, setRecipientPhone] = useState('');
  const [giftAddress, setGiftAddress] = useState('');
  const [giftMessage, setGiftMessage] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    id: string;
    number: string;
    isGift?: boolean;
    recipientName?: string;
  } | null>(null);

  const hasSavedCardForMethod = (method: PaymentMethodType) => {
    const info = currentUser?.paymentInfo;
    if (!info?.cardLast4) return false;
    if (method === 'MADA') return info.cardBrand === 'MADA';
    if (method === 'CARD') return info.cardBrand !== 'MADA';
    return false;
  };

  const hasSavedApplePay = () => Boolean(currentUser?.paymentInfo?.applePayEmailOrPhone);

  React.useEffect(() => {
    if (isOpen) {
      setConfirmedOrder(null);
      if (currentUser) {
        setClientName(currentUser.name || 'عبدالله السليمان');
        setClientPhone(currentUser.phone || '0501234567');
        setAddress(currentUser.address || 'الرياض - حي الياسمين - شارع انس بن مالك - منزل 22');
        if (currentUser.lat) setClientLat(currentUser.lat);
        if (currentUser.lng) setClientLng(currentUser.lng);

        const prefMethod = currentUser.paymentInfo?.preferredMethod || 'APPLE_PAY';
        setPaymentMethod(prefMethod);
        setCardHolderName(currentUser.paymentInfo?.cardHolderName || currentUser.name || '');
        setCardExpiry(currentUser.paymentInfo?.cardExpiry || '');
        setApplePayAccount(currentUser.paymentInfo?.applePayEmailOrPhone || '');
        setApplePayDevice(currentUser.paymentInfo?.applePayDeviceName || 'iPhone - Apple Wallet');
        setCardNumber('');
        setCardCvv('');

        if (prefMethod === 'CARD' || prefMethod === 'MADA') {
          const cardExists =
            Boolean(currentUser.paymentInfo?.cardLast4) &&
            ((prefMethod === 'MADA' && currentUser.paymentInfo?.cardBrand === 'MADA') ||
              (prefMethod === 'CARD' && currentUser.paymentInfo?.cardBrand !== 'MADA'));
          setIsEditingPayment(!cardExists);
        } else if (prefMethod === 'APPLE_PAY') {
          setIsEditingPayment(!currentUser.paymentInfo?.applePayEmailOrPhone);
        } else {
          setIsEditingPayment(false);
        }
      }
      setSavePaymentToProfile(true);
      setIsGift(false);
      setRecipientName('');
      setRecipientPhone('');
      setGiftAddress('');
      setGiftMessage('');
    }
  }, [isOpen, currentUser]);

  if (!isOpen) return null;

  // Selected vendor details
  const vendor = vendors.find((v) => v.id === cartVendorId);
  const vendorLat = vendor?.lat || 24.7950;
  const vendorLng = vendor?.lng || 46.6250;

  // Calculation Breakdown
  const subtotalAmount = cartItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  // VAT Tax calculation
  const taxRate = platformSettings.taxPercentage;
  const taxAmount = Math.round(((subtotalAmount * taxRate) / 100) * 100) / 100;

  // Dynamic Delivery Fee calculation based on distance between vendor and client
  const distanceKm = calculateDistanceKm(vendorLat, vendorLng, clientLat, clientLng);
  const extraKm = Math.max(0, distanceKm - 3);
  const deliveryFee = Math.round(
    platformSettings.defaultDeliveryFee + extraKm * platformSettings.baseDeliveryFeeKm
  );

  const grandTotal = Math.round((subtotalAmount + taxAmount + deliveryFee) * 100) / 100;

  const activeDeliveryAddress = isGift ? giftAddress : address;

  const handleLocationSelect = (newLat: number, newLng: number, pName?: string) => {
    setClientLat(newLat);
    setClientLng(newLng);
    if (pName) {
      if (isGift) {
        setGiftAddress(pName);
      } else {
        setAddress(pName);
      }
    }
  };

  const handleSelectPaymentMethod = (method: PaymentMethodType) => {
    setPaymentMethod(method);
    if (method === 'CARD' || method === 'MADA') {
      setIsEditingPayment(!hasSavedCardForMethod(method));
    } else if (method === 'APPLE_PAY') {
      setIsEditingPayment(!hasSavedApplePay());
    } else {
      setIsEditingPayment(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isGift) {
      if (!recipientName.trim() || !recipientPhone.trim() || !giftAddress.trim()) {
        addToast('error', 'بيانات مستلم الهدية مطلوبة', 'يرجى إدخال اسم المستلم ورقم التليفون وعنوان التوصيل');
        return;
      }
    } else if (!address.trim() || !clientPhone.trim()) {
      addToast('error', 'بيانات التوصيل مطلوبة', 'يرجى التأكد من إدخال رقم الجوال وعنوان التوصيل');
      return;
    }

    // Validate & assemble payment info
    let orderPaymentInfo: SavedPaymentInfo | undefined = currentUser?.paymentInfo;

    if (paymentMethod === 'CARD' || paymentMethod === 'MADA') {
      if (isEditingPayment || !hasSavedCardForMethod(paymentMethod)) {
        const cardErr = validateCardInputs(cardNumber, cardHolderName, cardExpiry, cardCvv);
        if (cardErr) {
          addToast('error', 'بيانات البطاقة غير مكتملة', cardErr);
          return;
        }
        const { masked, last4 } = maskCardNumber(cardNumber);
        orderPaymentInfo = {
          ...currentUser?.paymentInfo,
          preferredMethod: paymentMethod,
          cardBrand: detectCardBrand(cardNumber, paymentMethod),
          cardHolderName: cardHolderName.trim().toUpperCase(),
          cardNumberMasked: masked,
          cardLast4: last4,
          cardExpiry: cardExpiry.trim(),
          updatedAt: new Date().toISOString(),
        };
      } else {
        orderPaymentInfo = {
          ...currentUser!.paymentInfo!,
          preferredMethod: paymentMethod,
          updatedAt: new Date().toISOString(),
        };
      }
    } else if (paymentMethod === 'APPLE_PAY') {
      if (isEditingPayment || !hasSavedApplePay()) {
        const appleErr = validateApplePayInputs(applePayAccount);
        if (appleErr) {
          addToast('error', 'بيانات Apple Pay مطلوبة', appleErr);
          return;
        }
        orderPaymentInfo = {
          ...currentUser?.paymentInfo,
          preferredMethod: 'APPLE_PAY',
          applePayEmailOrPhone: applePayAccount.trim(),
          applePayDeviceName: applePayDevice.trim() || 'iPhone - Apple Wallet',
          updatedAt: new Date().toISOString(),
        };
      } else {
        orderPaymentInfo = {
          ...currentUser!.paymentInfo!,
          preferredMethod: 'APPLE_PAY',
          updatedAt: new Date().toISOString(),
        };
      }
    } else {
      orderPaymentInfo = {
        ...currentUser?.paymentInfo,
        preferredMethod: 'CASH',
        updatedAt: new Date().toISOString(),
      };
    }

    const paymentSummary = buildPaymentSummary(orderPaymentInfo, paymentMethod);
    const finalAddress = isGift ? giftAddress.trim() : address.trim();

    setIsSubmitting(true);
    setTimeout(async () => {
      if (savePaymentToProfile && currentUser && orderPaymentInfo) {
        await updateUserProfile({ paymentInfo: orderPaymentInfo });
      }

      const order = checkoutCart(
        finalAddress,
        paymentMethod,
        notes.trim() || undefined,
        clientName.trim() || 'عميل المنصة',
        clientPhone.trim(),
        clientLat,
        clientLng,
        isGift
          ? {
              isGift: true,
              recipientName: recipientName.trim(),
              recipientPhone: recipientPhone.trim(),
              giftMessage: giftMessage.trim() || undefined,
            }
          : undefined,
        paymentSummary
      );
      setIsSubmitting(false);
      if (order) {
        setConfirmedOrder({
          id: order.id,
          number: order.id.replace('order-', ''),
          isGift: order.isGift,
          recipientName: order.recipientName,
        });
      }
    }, 600);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-800 rounded-3xl max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl relative text-right p-5 space-y-4 text-[#11231D] dark:text-slate-100"
      >
        {/* If Order is Confirmed -> Render Screen 8 (تأكيد الطلب) */}
        {confirmedOrder ? (
          <div className="text-center py-6 px-3 space-y-5">
            {/* Green Success Circle Checkmark */}
            <div className="w-20 h-20 rounded-full bg-[#113229] text-white flex items-center justify-center mx-auto shadow-lg shadow-[#113229]/20">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl sm:text-2xl font-black text-[#11231D] dark:text-white">
                تم تأكيد طلبك بنجاح!
              </h3>
              <p className="text-xs text-[#5E6A64] dark:text-slate-400 font-mono font-bold">
                رقم الطلب #{confirmedOrder.number}
              </p>
              <p className="text-xs text-[#8C9791] dark:text-slate-400 pt-1">
                سيتم إشعارك عند تجهيز الطلب وبدء مسار التوصيل
              </p>
              {confirmedOrder.isGift && (
                <div className="mt-2 inline-flex items-center gap-1.5 bg-[#C5A059]/15 text-[#8A6928] dark:text-[#D8B46C] border border-[#C5A059]/30 px-3 py-1.5 rounded-2xl text-xs font-bold">
                  <Gift className="w-4 h-4 shrink-0" />
                  <span>طلب هدية إلى ({confirmedOrder.recipientName}) • تم تنبيه المورد للاتصال بالمستلم قبل التوصيل</span>
                </div>
              )}
            </div>

            {/* Shopping Bag Illustration */}
            <div className="w-36 h-36 mx-auto relative flex items-center justify-center rounded-2xl overflow-hidden bg-[#F5EFE6] border border-[#EAE2D5] p-3 shadow-inner">
              <img
                src="https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=300&q=80"
                alt="تجهيز الطلب HOME SOURCE"
                className="w-full h-full object-cover rounded-xl"
              />
            </div>

            <button
              type="button"
              onClick={() => {
                onSuccess(confirmedOrder.id);
                onClose();
              }}
              className="w-full bg-[#113229] hover:bg-[#0A1F19] text-white font-black py-3.5 px-6 rounded-2xl text-sm transition-all shadow-md active:scale-98 cursor-pointer"
            >
              متابعة التسوق
            </button>
          </div>
        ) : (
          <>
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-[#EAE2D5] dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-[#113229]/10 text-[#113229] flex items-center justify-center border border-[#113229]/20">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-extrabold text-base text-[#11231D] dark:text-white">
                    إتمام الطلب
                  </h3>
                  <p className="text-xs text-[#5E6A64] dark:text-slate-400">
                    طلب مباشر من: <span className="font-bold text-[#113229] dark:text-amber-400">{cartVendorName}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Screen 7: 3-Step Tracker (العنوان - الدفع - التأكيد) */}
            <div className="flex items-center justify-between px-3 py-2 bg-[#F5EFE6] dark:bg-slate-800/50 rounded-2xl border border-[#EAE2D5] dark:border-slate-700 text-xs font-bold">
              <div className="flex items-center gap-1.5 text-[#113229] dark:text-emerald-400">
                <div className="w-5 h-5 rounded-full bg-[#113229] text-white flex items-center justify-center text-[10px] font-black">
                  ✓
                </div>
                <span>العنوان</span>
              </div>
              <div className="flex-1 h-0.5 bg-[#113229]/30 mx-2" />
              <div className="flex items-center gap-1.5 text-[#113229] dark:text-emerald-400">
                <div className="w-5 h-5 rounded-full border-2 border-[#113229] text-[#113229] bg-white dark:bg-slate-900 flex items-center justify-center text-[10px] font-black">
                  2
                </div>
                <span>الدفع</span>
              </div>
              <div className="flex-1 h-0.5 bg-[#EAE2D5] dark:bg-slate-700 mx-2" />
              <div className="flex items-center gap-1.5 text-[#8C9791]">
                <div className="w-5 h-5 rounded-full border border-[#EAE2D5] text-[#8C9791] flex items-center justify-center text-[10px]">
                  3
                </div>
                <span>التأكيد</span>
              </div>
            </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          
          {/* Gift Purchase Toggle */}
          <div
            className={`p-3.5 rounded-2xl border transition-all ${
              isGift
                ? 'bg-[#C5A059]/10 border-[#C5A059] dark:bg-amber-950/25 dark:border-amber-500/60'
                : 'bg-[#FAF6F0] dark:bg-slate-800/40 border-[#EAE2D5] dark:border-slate-700'
            }`}
          >
            <label className="flex items-center justify-between gap-3 cursor-pointer select-none">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isGift
                      ? 'bg-[#113229] text-[#D8B46C]'
                      : 'bg-white dark:bg-slate-900 text-[#C5A059] border border-[#EAE2D5] dark:border-slate-700'
                  }`}
                >
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <span className="font-extrabold text-xs text-[#11231D] dark:text-white block">
                    إرسال المشتريات كهدية 🎁
                  </span>
                  <span className="text-[11px] text-[#5E6A64] dark:text-slate-400">
                    يمكنك تحديد اسم المستلم وعنوان التوصيل ورقم الجوال وسيتم تنبيه المورد بالاتصال به قبل التوصيل
                  </span>
                </div>
              </div>

              <input
                type="checkbox"
                checked={isGift}
                onChange={(e) => setIsGift(e.target.checked)}
                className="w-5 h-5 accent-[#113229] rounded cursor-pointer shrink-0"
              />
            </label>
          </div>

          {/* Customer / Gift Recipient Details - Screen 7 "عنوان التوصيل" */}
          <div className="space-y-3 bg-[#FAF6F0] dark:bg-slate-800/60 p-3.5 rounded-2xl border border-[#EAE2D5] dark:border-slate-700">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-[#11231D] dark:text-white flex items-center gap-1.5 text-xs">
                {isGift ? (
                  <>
                    <Gift className="w-4 h-4 text-[#C5A059]" />
                    <span>بيانات مستلم الهدية وعنوان التوصيل</span>
                  </>
                ) : (
                  <>
                    <MapPin className="w-4 h-4 text-[#113229] dark:text-emerald-400" />
                    <span>عنوان التوصيل</span>
                  </>
                )}
              </h4>
              <span className="text-[10px] bg-[#113229]/10 text-[#113229] dark:text-emerald-300 font-bold px-2 py-0.5 rounded-full">
                {isGift ? '🎁 هدية لمستلم آخر' : '● المنزل'}
              </span>
            </div>

            {isGift ? (
              <>
                <div className="bg-amber-50 dark:bg-amber-950/40 border border-[#C5A059]/40 rounded-xl p-2.5 flex items-start gap-2 text-[11px] text-[#7D5E22] dark:text-amber-200 font-semibold">
                  <Phone className="w-4 h-4 shrink-0 mt-0.5 text-[#C5A059]" />
                  <span>
                    تنبيه: سيظهر للمورد أنه <strong>لابد من الاتصال بمستلم الهدية قبل التوصيل</strong> لتنسيق موعد ومكان التسليم.
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-[#5E6A64] dark:text-slate-400 mb-1 font-semibold">
                      اسم مستلم الهدية: <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="اكتب اسم المستلم الكامل"
                      className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3 py-2 text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#5E6A64] dark:text-slate-400 mb-1 font-semibold">
                      رقم تليفون المستلم: <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={recipientPhone}
                      onChange={(e) => setRecipientPhone(e.target.value)}
                      placeholder="05xxxxxxxx"
                      className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3 py-2 text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-[#5E6A64] dark:text-slate-400 mb-1 font-semibold">
                    عنوان توصيل الهدية: <span className="text-rose-500">*</span>
                  </label>
                  <textarea
                    required
                    rows={2}
                    value={giftAddress}
                    onChange={(e) => setGiftAddress(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3 py-2 text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none"
                    placeholder="أدخل عنوان المستلم التفصيلي (المدينة، الحي، الشارع، رقم المنزل أو المكتب)..."
                  />
                </div>

                <div>
                  <label className="block text-[11px] text-[#5E6A64] dark:text-slate-400 mb-1 font-semibold">
                    رسالة إهداء مرفقة مع الطلب (اختياري):
                  </label>
                  <input
                    type="text"
                    value={giftMessage}
                    onChange={(e) => setGiftMessage(e.target.value)}
                    placeholder="مثال: كل عام وأنت بخير، هدية من..."
                    className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3 py-2 text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none"
                  />
                </div>
              </>
            ) : (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] text-[#5E6A64] dark:text-slate-400 mb-1 font-semibold">الاسم الكامل:</label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3 py-2 text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#5E6A64] dark:text-slate-400 mb-1 font-semibold">رقم الجوال:</label>
                    <input
                      type="tel"
                      required
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3 py-2 text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-[#5E6A64] dark:text-slate-400 mb-1 font-semibold">العنوان التفصيلي:</label>
                  <textarea
                    required
                    rows={2}
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3 py-2 text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none"
                    placeholder="الرياض - حي النرجس - شارع الملك سلمان..."
                  />
                </div>
              </>
            )}

            {/* Interactive Location Map Picker */}
            <div className="pt-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#5E6A64] dark:text-slate-400 text-[11px] flex items-center gap-1">
                  <span>{isGift ? 'تحديد موقع مستلم الهدية على الخريطة:' : 'تحديد دقيق للموقع:'}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setShowMapPicker(!showMapPicker)}
                  className="text-[#113229] dark:text-emerald-400 text-[11px] hover:underline font-bold"
                >
                  {showMapPicker ? 'إخفاء الخريطة' : 'تغيير العنوان عبر الخريطة'}
                </button>
              </div>

              {showMapPicker && (
                <div className="mt-2">
                  <LocationMap
                    mode="PICKER"
                    lat={clientLat}
                    lng={clientLng}
                    address={activeDeliveryAddress}
                    onLocationSelect={handleLocationSelect}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Payment Method Selector & Linked Credentials - Screen 7 "طريقة الدفع" */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-[#11231D] dark:text-white text-xs">طريقة الدفع وبيانات الربط:</h4>
              {currentUser?.paymentInfo && (
                <span className="text-[10px] text-[#113229] dark:text-emerald-400 font-bold bg-[#113229]/10 px-2 py-0.5 rounded-full">
                  المحفوظة: {buildPaymentSummary(currentUser.paymentInfo)}
                </span>
              )}
            </div>

            <div className="space-y-2">
              <button
                type="button"
                onClick={() => handleSelectPaymentMethod('CARD')}
                className={`w-full p-3 rounded-2xl border flex items-center justify-between font-bold transition-all cursor-pointer ${
                  paymentMethod === 'CARD'
                    ? 'border-[#113229] bg-[#113229]/5 text-[#113229] dark:border-emerald-500 dark:text-emerald-300 ring-1 ring-[#113229]'
                    : 'border-[#EAE2D5] dark:border-slate-800 bg-white dark:bg-slate-900 text-[#5E6A64] hover:border-[#113229]/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === 'CARD' ? 'border-[#113229] bg-[#113229]' : 'border-slate-400'
                  }`}>
                    {paymentMethod === 'CARD' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                  <span className="text-xs">بطاقة بنكية (Visa / Mastercard)</span>
                </div>
                <CreditCard className="w-4 h-4 text-[#8C9791]" />
              </button>

              <button
                type="button"
                onClick={() => handleSelectPaymentMethod('MADA')}
                className={`w-full p-3 rounded-2xl border flex items-center justify-between font-bold transition-all cursor-pointer ${
                  paymentMethod === 'MADA'
                    ? 'border-[#113229] bg-[#113229]/5 text-[#113229] dark:border-emerald-500 dark:text-emerald-300 ring-1 ring-[#113229]'
                    : 'border-[#EAE2D5] dark:border-slate-800 bg-white dark:bg-slate-900 text-[#5E6A64] hover:border-[#113229]/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === 'MADA' ? 'border-[#113229] bg-[#113229]' : 'border-slate-400'
                  }`}>
                    {paymentMethod === 'MADA' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                  <span className="text-xs">مدى mada</span>
                </div>
                <span className="text-[11px] font-black tracking-wider text-[#113229] dark:text-emerald-400">mada</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPaymentMethod('APPLE_PAY')}
                className={`w-full p-3 rounded-2xl border flex items-center justify-between font-bold transition-all cursor-pointer ${
                  paymentMethod === 'APPLE_PAY'
                    ? 'border-[#113229] bg-[#113229]/5 text-[#113229] dark:border-emerald-500 dark:text-emerald-300 ring-1 ring-[#113229]'
                    : 'border-[#EAE2D5] dark:border-slate-800 bg-white dark:bg-slate-900 text-[#5E6A64] hover:border-[#113229]/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === 'APPLE_PAY' ? 'border-[#113229] bg-[#113229]' : 'border-slate-400'
                  }`}>
                    {paymentMethod === 'APPLE_PAY' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                  <span className="text-xs">Apple Pay</span>
                </div>
                <span className="text-sm font-semibold text-[#11231D] dark:text-white">Pay</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPaymentMethod('CASH')}
                className={`w-full p-3 rounded-2xl border flex items-center justify-between font-bold transition-all cursor-pointer ${
                  paymentMethod === 'CASH'
                    ? 'border-[#113229] bg-[#113229]/5 text-[#113229] dark:border-emerald-500 dark:text-emerald-300 ring-1 ring-[#113229]'
                    : 'border-[#EAE2D5] dark:border-slate-800 bg-white dark:bg-slate-900 text-[#5E6A64] hover:border-[#113229]/40'
                }`}
              >
                <div className="flex items-center gap-2">
                  <div className={`w-4 h-4 rounded-full border-2 flex items-center justify-center ${
                    paymentMethod === 'CASH' ? 'border-[#113229] bg-[#113229]' : 'border-slate-400'
                  }`}>
                    {paymentMethod === 'CASH' && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                  <span className="text-xs">الدفع عند الاستلام (نقداً / شبكة للمندوب)</span>
                </div>
                <span className="text-xs">💵</span>
              </button>
            </div>

            {/* Dynamic Payment Credentials Panel (Visa / Mada / Apple Pay) */}
            {(paymentMethod === 'CARD' || paymentMethod === 'MADA') && (
              <div className="bg-[#FAF6F0] dark:bg-slate-800/70 border border-[#EAE2D5] dark:border-slate-700 rounded-2xl p-3.5 space-y-3">
                {hasSavedCardForMethod(paymentMethod) && !isEditingPayment ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-7 rounded-lg bg-[#113229] text-[#D8B46C] font-black text-[9px] flex items-center justify-center">
                        {currentUser?.paymentInfo?.cardBrand || paymentMethod}
                      </div>
                      <div>
                        <p className="font-mono font-black text-xs text-[#11231D] dark:text-white" dir="ltr">
                          {currentUser?.paymentInfo?.cardNumberMasked}
                        </p>
                        <p className="text-[10px] text-[#5E6A64] dark:text-slate-400">
                          {currentUser?.paymentInfo?.cardHolderName} • تنتهي {currentUser?.paymentInfo?.cardExpiry}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditingPayment(true)}
                      className="flex items-center gap-1 text-[11px] font-bold text-[#113229] dark:text-emerald-300 bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 px-2.5 py-1.5 rounded-xl hover:bg-[#113229]/5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>تغيير / تعديل البطاقة</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold text-[#11231D] dark:text-white flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5 text-[#C5A059]" />
                        <span>
                          {paymentMethod === 'MADA'
                            ? 'بيانات بطاقة مدى mada للربط والدفع:'
                            : 'بيانات البطاقة البنكية (Visa / Mastercard):'}
                        </span>
                      </span>
                      {hasSavedCardForMethod(paymentMethod) && (
                        <button
                          type="button"
                          onClick={() => setIsEditingPayment(false)}
                          className="text-[10px] font-bold text-[#5E6A64] hover:underline cursor-pointer"
                        >
                          استخدام البطاقة المحفوظة
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div className="col-span-2">
                        <label className="block text-[10px] text-[#5E6A64] dark:text-slate-400 mb-1 font-semibold">
                          رقم البطاقة (16 رقم): <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          inputMode="numeric"
                          dir="ltr"
                          maxLength={19}
                          value={cardNumber}
                          onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                          placeholder="4532 0190 1234 5678"
                          className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none text-left"
                        />
                      </div>

                      <div className="col-span-2">
                        <label className="block text-[10px] text-[#5E6A64] dark:text-slate-400 mb-1 font-semibold">
                          الاسم المدون على البطاقة: <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          value={cardHolderName}
                          onChange={(e) => setCardHolderName(e.target.value)}
                          placeholder="ABDULLAH AL SULAIMAN"
                          className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-[#5E6A64] dark:text-slate-400 mb-1 font-semibold">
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
                          className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none text-center"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] text-[#5E6A64] dark:text-slate-400 mb-1 font-semibold">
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
                          className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-mono font-bold text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none text-center"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <label className="flex items-center gap-2 text-[11px] text-[#5E6A64] dark:text-slate-300 font-semibold pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={savePaymentToProfile}
                    onChange={(e) => setSavePaymentToProfile(e.target.checked)}
                    className="w-4 h-4 accent-[#113229] rounded cursor-pointer"
                  />
                  <span>حفظ / تحديث بيانات الدفع هذه في ملفي الشخصي للطلبات القادمة</span>
                </label>
              </div>
            )}

            {paymentMethod === 'APPLE_PAY' && (
              <div className="bg-[#FAF6F0] dark:bg-slate-800/70 border border-[#EAE2D5] dark:border-slate-700 rounded-2xl p-3.5 space-y-3">
                {hasSavedApplePay() && !isEditingPayment ? (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <div className="w-10 h-7 rounded-lg bg-black text-white font-bold text-[11px] flex items-center justify-center">
                        Pay
                      </div>
                      <div>
                        <p className="font-bold text-xs text-[#11231D] dark:text-white">
                          {currentUser?.paymentInfo?.applePayEmailOrPhone}
                        </p>
                        <p className="text-[10px] text-[#5E6A64] dark:text-slate-400">
                          {currentUser?.paymentInfo?.applePayDeviceName || 'Apple Wallet'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsEditingPayment(true)}
                      className="flex items-center gap-1 text-[11px] font-bold text-[#113229] dark:text-emerald-300 bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 px-2.5 py-1.5 rounded-xl hover:bg-[#113229]/5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>تعديل بيانات Apple Pay</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold text-[#11231D] dark:text-white flex items-center gap-1.5">
                        <Smartphone className="w-3.5 h-3.5 text-[#113229] dark:text-emerald-400" />
                        <span>بيانات الربط مع محفظة Apple Pay:</span>
                      </span>
                      {hasSavedApplePay() && (
                        <button
                          type="button"
                          onClick={() => setIsEditingPayment(false)}
                          className="text-[10px] font-bold text-[#5E6A64] hover:underline cursor-pointer"
                        >
                          استخدام الحساب المحفوظ
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[10px] text-[#5E6A64] dark:text-slate-400 mb-1 font-semibold">
                          حساب Apple ID (البريد أو الجوال المرتبط): <span className="text-rose-500">*</span>
                        </label>
                        <input
                          type="text"
                          dir="ltr"
                          value={applePayAccount}
                          onChange={(e) => setApplePayAccount(e.target.value)}
                          placeholder="name@icloud.com أو 05xxxxxxxx"
                          className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none text-left"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] text-[#5E6A64] dark:text-slate-400 mb-1 font-semibold">
                          اسم الجهاز / البطاقة في المحفظة:
                        </label>
                        <input
                          type="text"
                          value={applePayDevice}
                          onChange={(e) => setApplePayDevice(e.target.value)}
                          placeholder="iPhone - بطاقة مدى / فيزا"
                          className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                <label className="flex items-center gap-2 text-[11px] text-[#5E6A64] dark:text-slate-300 font-semibold pt-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={savePaymentToProfile}
                    onChange={(e) => setSavePaymentToProfile(e.target.checked)}
                    className="w-4 h-4 accent-[#113229] rounded cursor-pointer"
                  />
                  <span>حفظ ربط Apple Pay في ملفي الشخصي</span>
                </label>
              </div>
            )}
          </div>

          {/* Notes */}
          <div>
            <label className="block text-[11px] text-[#5E6A64] dark:text-slate-400 mb-1 font-semibold">ملاحظات للأسرة المنتجة (اختياري):</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="مثال: التغليف كهدية، بدون مكسرات..."
              className="w-full bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-700 rounded-xl px-3 py-2 text-[#11231D] dark:text-white focus:border-[#113229] focus:outline-none"
            />
          </div>

          {/* Detailed Order Financial Summary Box */}
          <div className="bg-[#FAF6F0] dark:bg-slate-800/60 p-3.5 rounded-2xl border border-[#EAE2D5] dark:border-slate-700 space-y-2">
            <div className="flex justify-between text-[#5E6A64] dark:text-slate-300">
              <span>المجموع الفرعي ({cartItems.length} منتجات):</span>
              <span className="font-mono font-bold text-[#11231D] dark:text-white">{subtotalAmount} ر.س</span>
            </div>
            
            <div className="flex justify-between text-[#5E6A64] dark:text-slate-300">
              <span className="flex items-center gap-1">
                <Receipt className="w-3.5 h-3.5 text-[#C5A059]" />
                <span>ضريبة القيمة المضافة ({taxRate}%):</span>
              </span>
              <span className="font-mono text-[#C5A059] font-bold">{taxAmount} ر.س</span>
            </div>

            <div className="flex justify-between text-[#5E6A64] dark:text-slate-300">
              <span className="flex items-center gap-1">
                <Navigation className="w-3.5 h-3.5 text-[#113229] dark:text-emerald-400" />
                <span>رسوم التوصيل ({distanceKm} كم):</span>
              </span>
              <span className="font-mono font-bold text-[#11231D] dark:text-white">{deliveryFee} ر.س</span>
            </div>

            <div className="flex justify-between font-black text-sm text-[#11231D] dark:text-white pt-2 border-t border-[#EAE2D5] dark:border-slate-700">
              <span>الإجمالي:</span>
              <span className="text-[#113229] dark:text-emerald-400 text-base">{grandTotal} ر.س</span>
            </div>
          </div>

          {/* Submit Order Button - Screen 7 "متابعة الطلب" */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-[#113229] hover:bg-[#0A1F19] text-white font-extrabold py-3.5 px-4 rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg shadow-[#113229]/20 transition-all active:scale-98 disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <span>جاري إرسال الطلب...</span>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5 text-[#C5A059]" />
                <span>متابعة الطلب ({grandTotal} ر.س)</span>
              </>
            )}
          </button>
        </form>
          </>
        )}
      </motion.div>
    </div>
  );
};

