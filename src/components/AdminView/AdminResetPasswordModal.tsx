import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { PasswordResetRequest, UserAccount } from '../../types';
import {
  KeyRound,
  X,
  CheckCircle2,
  AlertTriangle,
  User,
  Phone,
  ShieldCheck,
  RefreshCw,
  Copy,
  Check
} from 'lucide-react';
import { evaluatePasswordStrength, generateStrongPassword } from '../../utils/passwordUtils';
import { PasswordStrengthMeter } from '../Common/PasswordStrengthMeter';

interface AdminResetPasswordModalProps {
  request?: PasswordResetRequest | null;
  user?: UserAccount | null;
  onClose: () => void;
}

export const AdminResetPasswordModal: React.FC<AdminResetPasswordModalProps> = ({
  request,
  user,
  onClose
}) => {
  const { resolvePasswordResetRequest, adminResetUserPassword, addToast } = useApp();

  const [newPassword, setNewPassword] = useState(() => generateStrongPassword(12));
  const [adminNotes, setAdminNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [copied, setCopied] = useState(false);

  const targetName = request ? request.name : user ? user.name : 'المستخدم';
  const targetUsername = request ? request.username : user ? user.username : '';
  const targetRole = request ? request.userRole : user ? user.role : 'CLIENT';
  const targetPhone = request ? request.phone : user ? user.phone : '';

  const generateRandomPassword = () => {
    setNewPassword(generateStrongPassword(12));
  };

  const handleCopyPassword = () => {
    navigator.clipboard.writeText(newPassword);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    addToast('info', 'تم النسخ', 'تم نسخ كلمة المرور إلى الحافظة');
  };

  const handleApproveReset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword.trim()) {
      addToast('error', 'كلمة المرور مطلوبة', 'يرجى إدخال كلمة المرور الجديدة');
      return;
    }

    const strength = evaluatePasswordStrength(newPassword.trim());
    if (!strength.isValid) {
      addToast(
        'error',
        'كلمة المرور غير قوية 🔒',
        strength.errorMessage || 'يرجى إدخال كلمة مرور قوية.'
      );
      return;
    }

    setIsSubmitting(true);
    if (request) {
      const res = await resolvePasswordResetRequest({
        requestId: request.id,
        action: 'APPROVE',
        newPassword: newPassword.trim(),
        adminNotes: adminNotes.trim() || undefined,
      });
      setIsSubmitting(false);
      if (res.success) {
        onClose();
      }
    } else if (user) {
      const res = await adminResetUserPassword({
        userId: user.id,
        newPassword: newPassword.trim(),
      });
      setIsSubmitting(false);
      if (res.success) {
        onClose();
      }
    }
  };

  const handleRejectRequest = async () => {
    if (!request) return;
    setIsRejecting(true);
    const res = await resolvePasswordResetRequest({
      requestId: request.id,
      action: 'REJECT',
      adminNotes: adminNotes.trim() || 'تم رفض الطلب لعدم تطابق البيانات',
    });
    setIsRejecting(false);
    if (res.success) {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm text-right dir-rtl animate-in fade-in duration-200">
      <div className="bg-slate-900 border border-slate-700 w-full max-w-lg rounded-3xl p-5 sm:p-6 shadow-2xl space-y-4">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center font-bold">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">
                {request ? 'معالجة طلب استعادة كلمة المرور' : 'تعيين كلمة مرور جديدة'}
              </h3>
              <p className="text-xs text-slate-400">
                إعادة ضبط بيانات الدخول وتزويد العميل أو المورد بكلمة مرور جديدة
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-xl transition-all"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Target User Info Card */}
        <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-3.5 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-slate-400" />
              <span className="font-black text-white text-sm">{targetName}</span>
              <span className="font-mono text-slate-400">(@{targetUsername})</span>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border ${
                targetRole === 'VENDOR'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                  : targetRole === 'ADMIN'
                  ? 'bg-sky-500/20 text-sky-300 border-sky-500/30'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/30'
              }`}
            >
              {targetRole === 'VENDOR' ? 'أسرة منتجة (مورد)' : targetRole === 'ADMIN' ? 'مدير' : 'عميل'}
            </span>
          </div>

          {targetPhone && (
            <div className="flex items-center gap-2 text-slate-300 text-[11px]">
              <Phone className="w-3.5 h-3.5 text-slate-400" />
              <span>الجوال: <strong className="font-mono text-amber-400">{targetPhone}</strong></span>
            </div>
          )}

          {request?.userNote && (
            <div className="bg-slate-900/80 p-2.5 rounded-xl border border-slate-800 text-[11px] text-amber-200">
              <span className="font-bold block text-slate-400 mb-0.5">ملاحظة المستخدم في الطلب:</span>
              <p className="leading-relaxed">"{request.userNote}"</p>
            </div>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleApproveReset} className="space-y-4 text-xs">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-slate-300 font-bold">
                كلمة المرور الجديدة المراد تعيينها:
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={generateRandomPassword}
                  className="text-sky-400 hover:text-sky-300 text-[11px] font-bold flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <RefreshCw className="w-3 h-3" />
                  <span>توليد كلمة قوية جديدة</span>
                </button>
              </div>
            </div>

            <div className="relative">
              <input
                type="text"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="أدخل كلمة مرور قوية"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2.5 text-white font-mono text-sm tracking-wider focus:outline-none focus:ring-2 focus:ring-amber-500/50 pr-3 pl-10"
              />
              <button
                type="button"
                onClick={handleCopyPassword}
                title="نسخ كلمة المرور"
                className="absolute left-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-amber-300 bg-slate-800 rounded-lg transition-all"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <PasswordStrengthMeter password={newPassword} surface="dark" />
            <span className="text-[10px] text-slate-400 mt-1 block">
              سيتم حفظ كلمة المرور القوية هذه فوراً في قاعدة البيانات السحابية ويمكن للمستخدم الدخول بها في أي وقت
            </span>
          </div>

          <div>
            <label className="block text-slate-300 font-bold mb-1.5">
              ملاحظة الإدارة وسجل القرار (اختياري):
            </label>
            <textarea
              rows={2}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="مثال: تم التواصل مع العميل هاتفياً وتزويده ببيانات الدخول الجديدة"
              className="w-full bg-slate-950 border border-slate-700 rounded-xl p-2.5 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50 text-xs"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
            <button
              type="submit"
              disabled={isSubmitting || isRejecting}
              className="flex-1 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black py-2.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer disabled:opacity-50"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>{isSubmitting ? 'جاري الحفظ والتعيين...' : 'تأكيد وحفظ كلمة المرور'}</span>
            </button>

            {request && request.status === 'PENDING' && (
              <button
                type="button"
                onClick={handleRejectRequest}
                disabled={isSubmitting || isRejecting}
                className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 py-2.5 px-3 rounded-xl text-xs font-bold transition-all disabled:opacity-50 cursor-pointer"
              >
                <span>{isRejecting ? 'جاري الرفض...' : 'رفض الطلب'}</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 py-2.5 px-4 rounded-xl text-xs font-bold transition-all"
            >
              إلغاء
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
