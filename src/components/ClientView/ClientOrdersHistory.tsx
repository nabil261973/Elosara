import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Clock,
  CheckCircle2,
  Package,
  Truck,
  Store,
  ChevronLeft,
  AlertCircle,
  MapPin,
  Navigation,
  Receipt,
  Gift,
  Phone,
  CreditCard
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { LocationMap } from '../Common/LocationMap';
import { getPaymentMethodLabel } from '../../utils/paymentUtils';

export const ClientOrdersHistory: React.FC = () => {
  const { getClientOrders } = useApp();
  const orders = getClientOrders();
  const [expandedMapOrderId, setExpandedMapOrderId] = useState<string | null>(null);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'PENDING':
        return (
          <span className="bg-amber-500/10 text-amber-500 border border-amber-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
            <Clock className="w-3 h-3" />
            <span>بانتظار موافقة الأسرة</span>
          </span>
        );
      case 'PREPARING':
        return (
          <span className="bg-sky-500/10 text-sky-400 border border-sky-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
            <Package className="w-3 h-3" />
            <span>جاري التحضير بالمطبخ</span>
          </span>
        );
      case 'DELIVERING':
        return (
          <span className="bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
            <Truck className="w-3 h-3 animate-bounce" />
            <span>مع مندوب التوصيل في الطريق</span>
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" />
            <span>تم التسليم بنجاح</span>
          </span>
        );
      default:
        return (
          <span className="bg-slate-500/10 text-slate-400 border border-slate-500/30 px-2.5 py-0.5 rounded-full text-[10px] font-bold">
            ملغي
          </span>
        );
    }
  };

  return (
    <div className="p-4 space-y-4 text-right max-w-3xl mx-auto">
      <div className="flex items-center justify-between border-b border-[#EAE2D5] dark:border-slate-800 pb-3">
        <div>
          <h2 className="font-extrabold text-base sm:text-lg text-[#11231D] dark:text-white flex items-center gap-2">
            <Truck className="w-5 h-5 text-[#113229] dark:text-emerald-400" />
            <span>متابعة الطلبات وتتبع الشحن</span>
          </h2>
          <p className="text-xs text-[#5E6A64] dark:text-slate-400">
            تتبع مسار المندوب وزمن الوصول المباشر إلى موقعك
          </p>
        </div>
        <span className="bg-[#113229]/10 text-[#113229] dark:text-emerald-300 font-extrabold text-xs px-3 py-1 rounded-full border border-[#113229]/20">
          {orders.length} طلب
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-800 p-8 rounded-3xl text-center space-y-3 shadow-sm">
          <div className="w-14 h-14 bg-[#FAF6F0] dark:bg-slate-800 rounded-full flex items-center justify-center mx-auto text-[#113229] dark:text-emerald-400">
            <Clock className="w-7 h-7" />
          </div>
          <h3 className="font-bold text-sm text-[#11231D] dark:text-white">
            لا توجد طلبات سابقة
          </h3>
          <p className="text-xs text-[#5E6A64] dark:text-slate-400 max-w-sm mx-auto">
            تسوق من منتجات الأسر المنتجة واستمتع بتوصيل فوري مباشر إلى بابك.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const isMapExpanded = expandedMapOrderId === order.id;
            const isDelivered = order.status === 'COMPLETED';

            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-slate-900 border border-[#EAE2D5] dark:border-slate-800 rounded-3xl p-4 shadow-sm space-y-3 text-[#11231D] dark:text-slate-100"
              >
                {/* Order Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE2D5] dark:border-slate-800 pb-2.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-xs sm:text-sm text-[#11231D] dark:text-white">
                      طلب #{order.id}
                    </span>
                    {order.isGift && (
                      <span className="bg-[#C5A059]/15 text-[#8A6928] dark:text-[#D8B46C] border border-[#C5A059]/40 px-2.5 py-0.5 rounded-full text-[10px] font-black inline-flex items-center gap-1">
                        <Gift className="w-3 h-3" />
                        <span>طلب هدية</span>
                      </span>
                    )}
                    <span className="text-[10px] text-[#8C9791]">
                      {new Date(order.createdAt).toLocaleDateString('ar-SA')}
                    </span>
                  </div>
                  {getStatusBadge(order.status)}
                </div>

                {/* Gift Recipient Summary for Client */}
                {order.isGift && (
                  <div className="bg-[#C5A059]/10 dark:bg-amber-950/30 border border-[#C5A059]/30 rounded-2xl p-3 text-xs space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-[#11231D] dark:text-amber-200">
                      <span className="flex items-center gap-1.5">
                        <Gift className="w-4 h-4 text-[#C5A059]" />
                        <span>مستلم الهدية: {order.recipientName || order.clientName}</span>
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-mono text-[#5E6A64] dark:text-amber-300" dir="ltr">
                        <Phone className="w-3 h-3 text-[#C5A059]" />
                        <span>{order.recipientPhone || order.clientPhone}</span>
                      </span>
                    </div>
                    {order.giftMessage && (
                      <p className="text-[11px] text-[#5E6A64] dark:text-slate-300">
                        💌 رسالة الإهداء: "{order.giftMessage}"
                      </p>
                    )}
                    <p className="text-[10px] text-[#8A6928] dark:text-amber-300 font-semibold">
                      📞 تم إشعار الأسرة المنتجة بضرورة الاتصال بالمستلم قبل التوصيل
                    </p>
                  </div>
                )}

                {/* Screen 9: Live Courier Tracking Card (when preparing or delivering) */}
                {!isDelivered && (
                  <div className="bg-[#FAF6F0] dark:bg-slate-800/70 p-3.5 rounded-2xl border border-[#EAE2D5] dark:border-slate-700 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-10 rounded-full bg-[#113229]/10 text-[#113229] dark:text-emerald-400 flex items-center justify-center font-bold text-sm border border-[#113229]/20">
                          🚴
                        </div>
                        <div>
                          <div className="text-xs font-black text-[#11231D] dark:text-white">
                            {order.status === 'DELIVERING' ? 'جاري التوصيل' : 'قيد التجهيز للطلب'}
                          </div>
                          <div className="text-[11px] text-[#5E6A64] dark:text-slate-400">
                            سيصل خلال <span className="font-bold text-[#113229] dark:text-emerald-400">{order.estimatedDeliveryMinutes || 20} دقيقة</span>
                          </div>
                        </div>
                      </div>

                      {/* Courier Profile Info */}
                      <div className="text-left">
                        <div className="text-xs font-bold text-[#11231D] dark:text-white">
                          أحمد محمد
                        </div>
                        <div className="text-[10px] text-[#C5A059] font-bold">
                          ★ 4.9 (مندوب معتمد)
                        </div>
                      </div>
                    </div>

                    {/* Timeline Stepper matching Screen 9 */}
                    <div className="flex items-center justify-between pt-1 px-1 text-[10px] font-bold text-[#8C9791]">
                      <div className="flex items-center gap-1 text-[#113229] dark:text-emerald-400">
                        <span className="w-2 h-2 rounded-full bg-[#113229] dark:bg-emerald-400" />
                        <span>تم الطلب</span>
                      </div>
                      <div className="flex-1 h-0.5 bg-[#113229] mx-2" />
                      <div className={`flex items-center gap-1 ${['PREPARING', 'DELIVERING', 'COMPLETED'].includes(order.status) ? 'text-[#113229] dark:text-emerald-400' : ''}`}>
                        <span className={`w-2 h-2 rounded-full ${['PREPARING', 'DELIVERING', 'COMPLETED'].includes(order.status) ? 'bg-[#113229] dark:bg-emerald-400' : 'bg-slate-300'}`} />
                        <span>قيد التجهيز</span>
                      </div>
                      <div className={`flex-1 h-0.5 mx-2 ${order.status === 'DELIVERING' ? 'bg-[#113229]' : 'bg-[#EAE2D5]'}`} />
                      <div className={`flex items-center gap-1 ${order.status === 'DELIVERING' ? 'text-[#113229] dark:text-emerald-400' : ''}`}>
                        <span className={`w-2 h-2 rounded-full ${order.status === 'DELIVERING' ? 'bg-[#113229] dark:bg-emerald-400 animate-pulse' : 'bg-slate-300'}`} />
                        <span>في الطريق</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Screen 10: Delivered State Celebration Box */}
                {isDelivered && (
                  <div className="bg-[#FAF6F0] dark:bg-slate-800/70 p-4 rounded-2xl border border-[#EAE2D5] dark:border-slate-700 text-center space-y-2">
                    <div className="w-10 h-10 rounded-full bg-[#113229] text-white flex items-center justify-center mx-auto shadow-sm">
                      <CheckCircle2 className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="font-black text-sm text-[#11231D] dark:text-white">
                        تم التسليم بنجاح
                      </h4>
                      <p className="text-[11px] text-[#5E6A64] dark:text-slate-400">
                        نتمنى أن تكون تجربتك رائعة مع منتجات الأسر المنتجة
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => alert('شكراً لتقييمك! نسعى دائماً لتقديم أفضل المنتجات لك.')}
                      className="bg-[#113229] hover:bg-[#0A1F19] text-white text-xs font-bold py-2 px-5 rounded-xl transition-all shadow-sm active:scale-98 cursor-pointer"
                    >
                      تقييم الطلب ★★★★★
                    </button>
                  </div>
                )}

                {/* Vendor Info & Distance Pill */}
                <div className="flex flex-wrap items-center justify-between gap-2 bg-[#FAF6F0]/60 dark:bg-slate-800/40 p-2.5 rounded-xl border border-[#EAE2D5] dark:border-slate-800 text-xs">
                  <div className="flex items-center gap-2">
                    <Store className="w-4 h-4 text-[#C5A059] shrink-0" />
                    <span className="font-bold text-[#11231D] dark:text-slate-200">
                      الأسرة المنتجة: {order.vendorName}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-[11px]">
                    <span className="bg-white dark:bg-slate-900 text-[#5E6A64] dark:text-slate-300 px-2 py-0.5 rounded-lg border border-[#EAE2D5] dark:border-slate-700">
                      📏 المسافة: <strong className="text-[#113229] dark:text-emerald-400">{order.distanceKm || 4.2} كم</strong>
                    </span>
                  </div>
                </div>

                {/* Items Summary */}
                <div className="space-y-1.5 text-xs bg-white dark:bg-slate-950/40 p-2.5 rounded-xl border border-[#EAE2D5] dark:border-slate-800">
                  {order.items.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-[#5E6A64] dark:text-slate-300"
                    >
                      <span>
                        • {item.productName} ({item.quantity} {item.unit})
                      </span>
                      <span className="font-bold font-mono text-[#11231D] dark:text-white">{item.price * item.quantity} ر.س</span>
                    </div>
                  ))}

                  {/* Financial Breakdown */}
                  <div className="pt-2 border-t border-[#EAE2D5] dark:border-slate-800 space-y-1 text-[11px] text-[#8C9791]">
                    <div className="flex justify-between">
                      <span>المجموع الفرعي:</span>
                      <span className="font-mono">{order.subtotalAmount || order.grandTotal - (order.deliveryFee || 15)} ر.س</span>
                    </div>
                    {order.taxAmount ? (
                      <div className="flex justify-between text-[#C5A059]">
                        <span>ضريبة القيمة المضافة ({order.taxRate || 15}%):</span>
                        <span className="font-mono">{order.taxAmount} ر.س</span>
                      </div>
                    ) : null}
                    <div className="flex justify-between">
                      <span>رسوم التوصيل:</span>
                      <span className="font-mono">{order.deliveryFee} ر.س</span>
                    </div>
                    <div className="flex justify-between items-center pt-1 text-[#11231D] dark:text-slate-300 font-semibold">
                      <span className="flex items-center gap-1">
                        <CreditCard className="w-3.5 h-3.5 text-[#113229] dark:text-emerald-400" />
                        <span>طريقة الدفع:</span>
                      </span>
                      <span className="font-bold text-[#113229] dark:text-emerald-300">
                        {order.paymentSummary || getPaymentMethodLabel(order.paymentMethod)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Map Toggle Button & Interactive Delivery Tracking Map */}
                <div className="pt-1">
                  <button
                    onClick={() => setExpandedMapOrderId(isMapExpanded ? null : order.id)}
                    className="w-full bg-[#113229]/10 hover:bg-[#113229]/15 text-[#113229] dark:text-emerald-300 font-bold py-2.5 px-3 rounded-2xl text-xs flex items-center justify-center gap-2 border border-[#113229]/20 transition-all cursor-pointer"
                  >
                    <Navigation className="w-4 h-4 text-[#113229] dark:text-emerald-400" />
                    <span>{isMapExpanded ? 'إخفاء مسار الخريطة' : '🗺️ فتح خريطة التتبع المباشر وموقع المندوب'}</span>
                  </button>

                  <AnimatePresence>
                    {isMapExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="pt-3 overflow-hidden"
                      >
                        <LocationMap
                          mode="TRACKING"
                          vendorName={order.vendorName}
                          vendorLat={order.vendorLat || 24.7950}
                          vendorLng={order.vendorLng || 46.6250}
                          vendorAddress={order.vendorAddress || 'الرياض - حي الملقا'}
                          clientName={order.isGift && order.recipientName ? order.recipientName : order.clientName}
                          clientLat={order.clientLat || 24.8100}
                          clientLng={order.clientLng || 46.6500}
                          clientAddress={order.deliveryAddress}
                          orderStatus={order.status}
                          prepTimeMinutes={15}
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Total & Delivery Address */}
                <div className="bg-[#FAF6F0] dark:bg-slate-950 p-2.5 rounded-2xl flex flex-wrap items-center justify-between text-xs font-bold gap-2 text-[#11231D] dark:text-slate-200 border border-[#EAE2D5] dark:border-slate-800">
                  <span className="text-[#5E6A64] dark:text-slate-400 text-[11px] font-normal truncate max-w-[220px]">
                    📍 {order.deliveryAddress}
                  </span>
                  <span className="text-[#113229] dark:text-emerald-400 text-sm font-black">
                    الإجمالي: {order.grandTotal} ر.س
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

