import React from 'react';
import { CheckCircle2, Circle, ShieldAlert, ShieldCheck } from 'lucide-react';
import { evaluatePasswordStrength } from '../../utils/passwordUtils';

interface PasswordStrengthMeterProps {
  password: string;
  className?: string;
  surface?: 'auto' | 'dark';
}

export const PasswordStrengthMeter: React.FC<PasswordStrengthMeterProps> = ({
  password,
  className = '',
  surface = 'auto',
}) => {
  const result = evaluatePasswordStrength(password);
  const isDarkSurface = surface === 'dark';

  const barColors = [
    'bg-rose-500',
    'bg-orange-500',
    'bg-amber-500',
    'bg-lime-500',
    'bg-emerald-500',
  ];

  const items = [
    { key: 'minLength', label: '8 أحرف فأكثر', ok: result.checks.minLength },
    { key: 'hasUppercase', label: 'حرف كبير (A-Z)', ok: result.checks.hasUppercase },
    { key: 'hasLowercase', label: 'حرف صغير (a-z)', ok: result.checks.hasLowercase },
    { key: 'hasNumber', label: 'رقم (0-9)', ok: result.checks.hasNumber },
    { key: 'hasSpecial', label: 'رمز خاص (!@#$)', ok: result.checks.hasSpecial },
    { key: 'noSpaces', label: 'بدون مسافات', ok: result.checks.noSpaces },
  ];

  return (
    <div
      className={`mt-2 p-2.5 rounded-xl border text-[11px] space-y-2 transition-colors ${
        !password
          ? isDarkSurface
            ? 'bg-slate-950/70 border-slate-700/80'
            : 'bg-slate-100/80 dark:bg-slate-900/50 border-slate-200 dark:border-slate-700/60'
          : result.isValid
          ? 'bg-emerald-500/10 border-emerald-500/35'
          : 'bg-amber-500/10 border-amber-500/30'
      } ${className}`}
    >
      {/* Strength Header & 5-Segment Progress Bar */}
      <div className="flex items-center justify-between gap-2">
        <span
          className={`flex items-center gap-1.5 font-bold ${
            isDarkSurface ? 'text-slate-200' : 'text-slate-700 dark:text-slate-300'
          }`}
        >
          {result.isValid ? (
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          ) : (
            <ShieldAlert className="w-3.5 h-3.5 text-amber-500 shrink-0" />
          )}
          <span>قوة كلمة المرور:</span>
        </span>
        <span className={`font-black ${password ? result.colorClass : 'text-slate-400'}`}>
          {password ? result.label : 'مطلوب كلمة مرور قوية'}
        </span>
      </div>

      <div className="grid grid-cols-5 gap-1">
        {[0, 1, 2, 3, 4].map((idx) => {
          const active = password.length > 0 && idx < result.score;
          const activeColor = barColors[Math.max(0, result.score - 1)] || 'bg-rose-500';
          return (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all ${
                active
                  ? activeColor
                  : isDarkSurface
                  ? 'bg-slate-700/80'
                  : 'bg-slate-200 dark:bg-slate-700/70'
              }`}
            />
          );
        })}
      </div>

      {/* Checklist */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-2 gap-y-1 pt-0.5">
        {items.map((item) => (
          <div
            key={item.key}
            className={`flex items-center gap-1 text-[10px] font-semibold ${
              item.ok
                ? isDarkSurface
                  ? 'text-emerald-400'
                  : 'text-emerald-600 dark:text-emerald-400'
                : isDarkSurface
                ? 'text-slate-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {item.ok ? (
              <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
            ) : (
              <Circle
                className={`w-3 h-3 shrink-0 ${
                  isDarkSurface ? 'text-slate-600' : 'text-slate-400 dark:text-slate-600'
                }`}
              />
            )}
            <span>{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
