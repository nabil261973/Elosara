import React, { useEffect } from 'react';
import { LogOut, Power, X, ArrowRight } from 'lucide-react';
import { HomeSourceLogo } from './VeloraLogo';

export const isMobileDevice = (): boolean => {
  if (typeof window === 'undefined') return false;
  return (
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      window.navigator.userAgent
    ) ||
    window.matchMedia('(max-width: 768px)').matches ||
    window.matchMedia('(pointer: coarse)').matches
  );
};

export type ExitModalPhase = 'CONFIRM' | 'CLOSING' | 'MANUAL_CLOSE';

interface ExitAppModalProps {
  isOpen: boolean;
  mode: 'LOGOUT_AND_EXIT' | 'EXIT_ONLY';
  phase: ExitModalPhase;
  onPhaseChange: (phase: ExitModalPhase) => void;
  onCancel: () => void;
  onLogoutOnly?: () => void;
  onConfirmClose: () => void;
  onReturnToApp: () => void;
}

const attemptCloseMobileApp = () => {
  let isInIframe = false;
  try {
    isInIframe = window.self !== window.top;
  } catch {
    isInIframe = true;
  }
  if (isInIframe) return;

  try {
    window.close();
  } catch {
    // Browser may block programmatic close
  }

  try {
    const isStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true;
    if (isStandalone && window.history.length > 1) {
      window.history.go(-window.history.length);
    } else if (isStandalone) {
      window.history.back();
    }
  } catch {
    // Fallback handled by farewell UI below
  }
};

export const ExitAppModal: React.FC<ExitAppModalProps> = ({
  isOpen,
  mode,
  phase,
  onPhaseChange,
  onCancel,
  onLogoutOnly,
  onConfirmClose,
  onReturnToApp,
}) => {
  useEffect(() => {
    if (!isOpen || phase !== 'CLOSING') return;

    const closeTimer = window.setTimeout(() => {
      attemptCloseMobileApp();
    }, 1100);

    const fallbackTimer = window.setTimeout(() => {
      onPhaseChange('MANUAL_CLOSE');
    }, 1800);

    return () => {
      window.clearTimeout(closeTimer);
      window.clearTimeout(fallbackTimer);
    };
  }, [isOpen, phase, onPhaseChange]);

  if (!isOpen) return null;

  const handleCloseClick = () => {
    onPhaseChange('CLOSING');
    onConfirmClose();
  };

  if (phase === 'CLOSING' || phase === 'MANUAL_CLOSE') {
    return (
      <div className="fixed inset-0 z-[100] bg-[#113229] text-[#FAF6F0] flex items-center justify-center p-6 text-center">
        <div className="max-w-sm w-full space-y-6">
          <div className="flex justify-center">
            <HomeSourceLogo
              variant="gold"
              size="lg"
              showOrnament={true}
              showSubtitle={false}
            />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-black text-[#D8B46C]">
              {phase === 'CLOSING'
                ? 'جاري إغلاق التطبيق…'
                : 'شكراً لاستخدامك HOME SOURCE'}
            </h2>
            <p className="text-sm text-[#DCE6E1] leading-relaxed">
              {phase === 'CLOSING'
                ? mode === 'LOGOUT_AND_EXIT'
                  ? 'تم تسجيل الخروج بنجاح. نتطلع لرؤيتك قريباً.'
                  : 'يتم الآن إنهاء الجلسة وإغلاق التطبيق.'
                : 'تم الخروج بأمان. يمكنك الآن إغلاق التطبيق بسحبه للأعلى أو الضغط على زر العودة للشاشة الرئيسية في جهازك.'}
            </p>
          </div>

          {phase === 'CLOSING' ? (
            <div className="flex justify-center pt-2">
              <div className="w-8 h-8 rounded-full border-2 border-[#C5A059]/30 border-t-[#D8B46C] animate-spin" />
            </div>
          ) : (
            <button
              type="button"
              onClick={onReturnToApp}
              className="w-full bg-[#C5A059] hover:bg-[#D8B46C] text-[#113229] font-black py-3 px-4 rounded-2xl text-sm flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
              <span>
                {mode === 'LOGOUT_AND_EXIT'
                  ? 'العودة لتسجيل الدخول'
                  : 'العودة إلى التطبيق'}
              </span>
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[100] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 text-right"
      onClick={onCancel}
    >
      <div
        className="bg-[#FAF6F0] dark:bg-slate-900 border border-[#C5A059]/50 text-[#11231D] dark:text-slate-100 rounded-3xl max-w-sm w-full p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-[#113229] text-[#D8B46C] flex items-center justify-center shrink-0">
              {mode === 'LOGOUT_AND_EXIT' ? (
                <LogOut className="w-5 h-5" />
              ) : (
                <Power className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="font-black text-base text-[#113229] dark:text-white">
                {mode === 'LOGOUT_AND_EXIT'
                  ? 'تسجيل الخروج وإغلاق التطبيق'
                  : 'إغلاق التطبيق'}
              </h3>
              <p className="text-xs text-[#5E6A64] dark:text-slate-400 mt-0.5">
                {mode === 'LOGOUT_AND_EXIT'
                  ? 'هل تريد تسجيل الخروج وإغلاق تطبيق HOME SOURCE نهائياً؟'
                  : 'هل أنت متأكد من رغبتك في إغلاق تطبيق HOME SOURCE نهائياً؟'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="text-[#8C9791] hover:text-[#113229] dark:hover:text-white p-1 rounded-xl cursor-pointer"
            aria-label="إلغاء"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-2.5">
          <button
            type="button"
            onClick={handleCloseClick}
            className="w-full bg-rose-600 hover:bg-rose-500 text-white font-black py-3 px-4 rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-98 cursor-pointer"
          >
            <Power className="w-4 h-4" />
            <span>
              {mode === 'LOGOUT_AND_EXIT'
                ? 'نعم، خروج وإغلاق التطبيق'
                : 'نعم، إغلاق التطبيق'}
            </span>
          </button>

          {mode === 'LOGOUT_AND_EXIT' && onLogoutOnly && (
            <button
              type="button"
              onClick={onLogoutOnly}
              className="w-full bg-[#113229] hover:bg-[#0A1F19] text-[#FAF6F0] font-bold py-2.5 px-4 rounded-2xl text-xs flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-[#D8B46C]" />
              <span>تسجيل الخروج والعودة للدخول</span>
            </button>
          )}

          <button
            type="button"
            onClick={onCancel}
            className="w-full bg-white hover:bg-[#F1EAE0] dark:bg-slate-800 dark:hover:bg-slate-700 border border-[#EAE2D5] dark:border-slate-700 text-[#113229] dark:text-slate-200 font-bold py-2.5 px-4 rounded-2xl text-xs transition-all cursor-pointer"
          >
            إلغاء والبقاء في التطبيق
          </button>
        </div>
      </div>
    </div>
  );
};
