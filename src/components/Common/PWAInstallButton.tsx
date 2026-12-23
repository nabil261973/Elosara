import React, { useState } from 'react';
import {
  Download,
  Share,
  PlusSquare,
  MoreVertical,
  CheckCircle2,
  Smartphone,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'header' | 'auth' | 'auth-dark' | 'compact';
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  variant = 'header',
  className = '',
}) => {
  const { isInstalled, isIOS, canPromptNatively, promptInstall } =
    usePWAInstall();
  const [showGuideModal, setShowGuideModal] = useState(false);

  // Hide completely when already running as an installed standalone mobile/desktop app
  if (isInstalled) return null;

  const handleClick = async () => {
    if (canPromptNatively) {
      const outcome = await promptInstall();
      if (outcome === 'unavailable') {
        setShowGuideModal(true);
      }
      return;
    }
    setShowGuideModal(true);
  };

  const isFullWidth = variant === 'auth' || variant === 'auth-dark';

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className={`inline-flex items-center justify-center gap-2 rounded-full bg-[#113229] hover:bg-[#0A1F19] border border-[#C5A059] text-[#FAF6F0] font-black shadow-sm transition-all active:scale-95 cursor-pointer whitespace-nowrap shrink-0 ${
          isFullWidth
            ? 'w-full py-2.5 px-5 text-xs sm:text-sm'
            : 'px-3.5 py-1.5 text-[11px]'
        } ${className}`}
        title="تحميل التطبيق وإضافة أيقونة على الشاشة الرئيسية"
      >
        <Download
          className={`${
            isFullWidth ? 'w-4 h-4' : 'w-3.5 h-3.5'
          } text-[#D8B46C] shrink-0`}
        />
        <span>تثبيت التطبيق</span>
      </button>

      {/* Guided Mobile Install Instructions Modal (iOS Safari + Android/Chrome fallback) */}
      {showGuideModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 text-right"
          onClick={() => setShowGuideModal(false)}
        >
          <div
            className="bg-[#FAF6F0] dark:bg-slate-900 border border-[#C5A059]/40 text-[#11231D] dark:text-slate-100 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/pwa-192x192.png"
                  alt="HOME SOURCE"
                  className="w-14 h-14 rounded-2xl shadow-lg border border-[#C5A059]/50 shrink-0"
                />
                <div>
                  <h3 className="font-black text-base text-[#113229] dark:text-white">
                    تثبيت تطبيق HOME SOURCE
                  </h3>
                  <p className="text-xs text-[#5E6A64] dark:text-slate-400 mt-0.5">
                    أضف أيقونة التطبيق إلى شاشة جوالك الرئيسية وافتحه كتطبيق مستقل
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGuideModal(false)}
                className="text-[#8C9791] hover:text-[#113229] dark:hover:text-white p-1 rounded-xl cursor-pointer"
                aria-label="إغلاق"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Steps based on platform */}
            {isIOS ? (
              <div className="bg-white dark:bg-slate-800/80 border border-[#EAE2D5] dark:border-slate-700 rounded-2xl p-4 space-y-3 text-xs">
                <p className="font-black text-[#113229] dark:text-amber-300 flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#C5A059]" />
                  <span>خطوات التثبيت على آيفون (Safari):</span>
                </p>

                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#113229] text-[#D8B46C] font-black flex items-center justify-center shrink-0">
                    1
                  </span>
                  <p className="leading-relaxed pt-0.5">
                    اضغط على أيقونة{' '}
                    <span className="inline-flex items-center gap-1 font-bold text-[#113229] dark:text-white bg-[#EAE2D5]/70 dark:bg-slate-700 px-1.5 py-0.5 rounded-md">
                      <Share className="w-3.5 h-3.5" />
                      مشاركة
                    </span>{' '}
                    في شريط متصفح Safari أسفل الشاشة.
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#113229] text-[#D8B46C] font-black flex items-center justify-center shrink-0">
                    2
                  </span>
                  <p className="leading-relaxed pt-0.5">
                    اختر{' '}
                    <span className="inline-flex items-center gap-1 font-bold text-[#113229] dark:text-white bg-[#EAE2D5]/70 dark:bg-slate-700 px-1.5 py-0.5 rounded-md">
                      <PlusSquare className="w-3.5 h-3.5" />
                      إضافة إلى الشاشة الرئيسية
                    </span>{' '}
                    من القائمة.
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#113229] text-[#D8B46C] font-black flex items-center justify-center shrink-0">
                    3
                  </span>
                  <p className="leading-relaxed pt-0.5">
                    اضغط <strong className="text-[#113229] dark:text-emerald-300">«إضافة»</strong>{' '}
                    أعلى الشاشة لتظهر أيقونة <strong>HOME SOURCE</strong> فوراً على جوالك.
                  </p>
                </div>
              </div>
            ) : (
              <div className="bg-white dark:bg-slate-800/80 border border-[#EAE2D5] dark:border-slate-700 rounded-2xl p-4 space-y-3 text-xs">
                <p className="font-black text-[#113229] dark:text-amber-300 flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-[#C5A059]" />
                  <span>خطوات التثبيت على أندرويد (Chrome):</span>
                </p>

                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#113229] text-[#D8B46C] font-black flex items-center justify-center shrink-0">
                    1
                  </span>
                  <p className="leading-relaxed pt-0.5">
                    افتح رابط التطبيق المباشر في متصفح <strong>Chrome</strong> (أو Edge / Samsung Internet).
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#113229] text-[#D8B46C] font-black flex items-center justify-center shrink-0">
                    2
                  </span>
                  <p className="leading-relaxed pt-0.5">
                    اضغط على قائمة المتصفح{' '}
                    <span className="inline-flex items-center font-bold bg-[#EAE2D5]/70 dark:bg-slate-700 px-1.5 py-0.5 rounded-md">
                      <MoreVertical className="w-3.5 h-3.5" />
                    </span>{' '}
                    ثم اختر{' '}
                    <strong className="text-[#113229] dark:text-emerald-300">
                      «تثبيت التطبيق»
                    </strong>{' '}
                    أو{' '}
                    <strong className="text-[#113229] dark:text-emerald-300">
                      «الإضافة إلى الشاشة الرئيسية»
                    </strong>
                    .
                  </p>
                </div>

                <div className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#113229] text-[#D8B46C] font-black flex items-center justify-center shrink-0">
                    3
                  </span>
                  <p className="leading-relaxed pt-0.5">
                    أكد التثبيت لتظهر أيقونة <strong>HOME SOURCE</strong> على شاشة جوالك ويعمل بدون شريط المتصفح.
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 bg-[#113229]/8 dark:bg-emerald-500/10 border border-[#113229]/15 dark:border-emerald-500/25 rounded-2xl px-3.5 py-2.5 text-[11px] text-[#113229] dark:text-emerald-200">
              <CheckCircle2 className="w-4 h-4 text-[#C5A059] shrink-0" />
              <span>
                يعمل بشاشة كاملة بدون شريط المتصفح وبسرعة تحميل أعلى عبر أيقونة مستقلة.
              </span>
            </div>

            <button
              type="button"
              onClick={() => setShowGuideModal(false)}
              className="w-full bg-[#113229] hover:bg-[#0A1F19] text-white font-extrabold py-3 rounded-2xl text-xs transition-all active:scale-98 cursor-pointer"
            >
              حسناً، فهمت
            </button>
          </div>
        </div>
      )}
    </>
  );
};
