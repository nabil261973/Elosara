import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import { ThemeSettings } from '../../types';
import {
  THEME_PRESETS,
  DEFAULT_THEME,
  FONT_COLOR_PRESETS,
  FONT_SWATCHES,
  FontColorPreset,
  ThemePreset,
  calculateHoverColor,
  calculateLightColor,
  applyThemeToDom
} from '../../utils/themeUtils';
import {
  Palette,
  Sparkles,
  Check,
  RotateCcw,
  Save,
  Eye,
  Sun,
  Moon,
  Flame,
  Star,
  ShoppingBag,
  Store,
  CheckCircle2,
  Sliders,
  Layers,
  Square,
  Wand2,
  Maximize2,
  Paintbrush,
  Type,
  Baseline,
  FileText,
  AlignRight,
  CheckCheck
} from 'lucide-react';
import { motion } from 'motion/react';

const POPULAR_SWATCHES = [
  { name: 'الذهبي النجدي', hex: '#f59e0b' },
  { name: 'الأخضر الزمردي', hex: '#10b981' },
  { name: 'الأزرق الملكي', hex: '#0284c7' },
  { name: 'الوردي الفاخر', hex: '#e11d48' },
  { name: 'البنفسجي الإمبراطوري', hex: '#8b5cf6' },
  { name: 'الزعفران البرتقالي', hex: '#ea580c' },
  { name: 'التركوازي البحري', hex: '#0d9488' },
  { name: 'الفيروزي المنعش', hex: '#06b6d4' },
  { name: 'العنابي الأصيل', hex: '#9f1239' },
  { name: 'الخردلي التراثي', hex: '#d97706' }
];

const BORDER_SWATCHES = [
  { name: 'رمادي كلاسيكي (Slate)', hex: '#334155' },
  { name: 'رمادي داكن هادئ (Deep Slate)', hex: '#1e293b' },
  { name: 'رمادي محايد (Cool Slate)', hex: '#475569' },
  { name: 'ذهبي أصيل (Warm Amber)', hex: '#b45309' },
  { name: 'أخضر زمردي (Emerald)', hex: '#059669' },
  { name: 'أزرق ملكي (Royal Blue)', hex: '#0284c7' },
  { name: 'وردي أنيق (Rose)', hex: '#e11d48' },
  { name: 'بنفسجي ملكي (Purple)', hex: '#7c3aed' },
  { name: 'برتقالي زعفراني (Saffron)', hex: '#ea580c' },
  { name: 'تركوازي بحري (Teal)', hex: '#0d9488' },
  { name: 'كحلي ناعم (Navy)', hex: '#1e3a5f' },
  { name: 'فضي لامع (Silver Ice)', hex: '#94a3b8' }
];

const INNER_FRAME_SWATCHES = [
  { name: 'أسود كربوني فخم (Default Dark)', hex: '#0f172a' },
  { name: 'أسود حالك نقي (Midnight Pure)', hex: '#05070d' },
  { name: 'رمادي سلايت احترافي (Slate 850)', hex: '#1e293b' },
  { name: 'رمادي ليلي هادئ (Cool Dark)', hex: '#111827' },
  { name: 'كحلي ليلي عميق (Deep Navy)', hex: '#0b1329' },
  { name: 'زيتي زمردي داكن (Emerald Dark)', hex: '#061a14' },
  { name: 'عنابي داكن فاخر (Imperial Ruby)', hex: '#1a060d' },
  { name: 'بني تراثي نجد (Warm Amber Dark)', hex: '#1a1006' },
  { name: 'أرجواني ملكي داكن (Royal Purple Dark)', hex: '#170b29' },
  { name: 'تركوازي بحري داكن (Teal Dark)', hex: '#071818' },
  { name: 'أبيض ثلجي ناصع (Pure Light)', hex: '#ffffff' },
  { name: 'رمادي فاتح مريح (Soft Light)', hex: '#f8fafc' }
];

interface AdminThemeSettingsProps {
  onBackToOverview?: () => void;
}

export const AdminThemeSettings: React.FC<AdminThemeSettingsProps> = ({ onBackToOverview }) => {
  const { platformSettings, updateTheme, resetTheme } = useApp();
  const currentTheme: ThemeSettings = platformSettings.theme || DEFAULT_THEME;

  const [selectedPresetId, setSelectedPresetId] = useState<string>(currentTheme.presetId || 'amber-gold');
  const [primaryColor, setPrimaryColor] = useState<string>(currentTheme.primaryColor || '#f59e0b');
  const [accentColor, setAccentColor] = useState<string>(currentTheme.accentColor || '#f43f5e');
  const [borderColor, setBorderColor] = useState<string>(currentTheme.borderColor || '#334155');
  const [borderWidth, setBorderWidth] = useState<'thin' | 'normal' | 'thick'>(
    currentTheme.borderWidth || 'normal'
  );
  const [borderGlow, setBorderGlow] = useState<boolean>(Boolean(currentTheme.borderGlow));
  const [frameBgColor, setFrameBgColor] = useState<string>(currentTheme.frameBgColor || '#0f172a');
  
  // Font / Typography Colors (ألوان الخطوط على مستوى التطبيق)
  const [textColorPrimary, setTextColorPrimary] = useState<string>(
    currentTheme.textColorPrimary || '#ffffff'
  );
  const [textColorSecondary, setTextColorSecondary] = useState<string>(
    currentTheme.textColorSecondary || '#cbd5e1'
  );
  const [textColorMuted, setTextColorMuted] = useState<string>(
    currentTheme.textColorMuted || '#94a3b8'
  );
  const [selectedFontPresetId, setSelectedFontPresetId] = useState<string>('crisp-white');

  const [appearanceMode, setAppearanceMode] = useState<'dark' | 'light' | 'midnight'>(
    currentTheme.appearanceMode || 'dark'
  );
  const [isLivePreviewActive, setIsLivePreviewActive] = useState<boolean>(true);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  // Sync state when platform settings change
  useEffect(() => {
    if (platformSettings.theme) {
      setSelectedPresetId(platformSettings.theme.presetId);
      setPrimaryColor(platformSettings.theme.primaryColor);
      setAccentColor(platformSettings.theme.accentColor || '#f43f5e');
      setBorderColor(platformSettings.theme.borderColor || '#334155');
      setBorderWidth(platformSettings.theme.borderWidth || 'normal');
      setBorderGlow(Boolean(platformSettings.theme.borderGlow));
      setFrameBgColor(platformSettings.theme.frameBgColor || '#0f172a');
      setTextColorPrimary(platformSettings.theme.textColorPrimary || '#ffffff');
      setTextColorSecondary(platformSettings.theme.textColorSecondary || '#cbd5e1');
      setTextColorMuted(platformSettings.theme.textColorMuted || '#94a3b8');
      setAppearanceMode(platformSettings.theme.appearanceMode || 'dark');
    }
  }, [platformSettings.theme]);

  // Live preview effect on DOM while adjusting colors, borders, inner backgrounds, and font colors
  useEffect(() => {
    if (isLivePreviewActive) {
      const tempTheme: ThemeSettings = {
        presetId: selectedPresetId,
        primaryColor,
        primaryHoverColor: calculateHoverColor(primaryColor),
        primaryLightColor: calculateLightColor(primaryColor, 0.15),
        accentColor,
        borderColor,
        borderWidth,
        borderGlow,
        frameBgColor,
        textColorPrimary,
        textColorSecondary,
        textColorMuted,
        appearanceMode
      };
      applyThemeToDom(tempTheme);
    }
  }, [
    primaryColor,
    accentColor,
    borderColor,
    borderWidth,
    borderGlow,
    frameBgColor,
    textColorPrimary,
    textColorSecondary,
    textColorMuted,
    appearanceMode,
    selectedPresetId,
    isLivePreviewActive
  ]);

  const handleSelectPreset = (preset: ThemePreset) => {
    setSelectedPresetId(preset.id);
    setPrimaryColor(preset.primaryColor);
    setAccentColor(preset.accentColor);
    if (preset.borderColor) {
      setBorderColor(preset.borderColor);
    }
    if (preset.frameBgColor) {
      setFrameBgColor(preset.frameBgColor);
    }
    if (preset.textColorPrimary) {
      setTextColorPrimary(preset.textColorPrimary);
    }
    if (preset.textColorSecondary) {
      setTextColorSecondary(preset.textColorSecondary);
    }
    if (preset.textColorMuted) {
      setTextColorMuted(preset.textColorMuted);
    }
    setIsSaved(false);
  };

  const handleMatchBorderToPrimary = () => {
    setBorderColor(primaryColor);
    setIsSaved(false);
  };

  const handleSelectFontPreset = (preset: FontColorPreset) => {
    setSelectedFontPresetId(preset.id);
    setTextColorPrimary(preset.primary);
    setTextColorSecondary(preset.secondary);
    setTextColorMuted(preset.muted);
    setIsSaved(false);
  };

  const handleMatchFontToPrimary = () => {
    setTextColorPrimary('#ffffff');
    setTextColorSecondary(calculateLightColor(primaryColor, 0.85));
    setTextColorMuted(calculateLightColor(primaryColor, 0.65));
    setSelectedFontPresetId('custom');
    setIsSaved(false);
  };

  const handleSaveTheme = () => {
    updateTheme({
      presetId: selectedPresetId,
      primaryColor,
      primaryHoverColor: calculateHoverColor(primaryColor),
      primaryLightColor: calculateLightColor(primaryColor, 0.15),
      accentColor,
      borderColor,
      borderWidth,
      borderGlow,
      frameBgColor,
      textColorPrimary,
      textColorSecondary,
      textColorMuted,
      appearanceMode
    });
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
  };

  const handleResetToDefault = () => {
    resetTheme();
    setSelectedPresetId(DEFAULT_THEME.presetId);
    setPrimaryColor(DEFAULT_THEME.primaryColor);
    setAccentColor(DEFAULT_THEME.accentColor || '#f43f5e');
    setBorderColor(DEFAULT_THEME.borderColor || '#334155');
    setBorderWidth('normal');
    setBorderGlow(false);
    setFrameBgColor(DEFAULT_THEME.frameBgColor || '#0f172a');
    setTextColorPrimary(DEFAULT_THEME.textColorPrimary || '#ffffff');
    setTextColorSecondary(DEFAULT_THEME.textColorSecondary || '#cbd5e1');
    setTextColorMuted(DEFAULT_THEME.textColorMuted || '#94a3b8');
    setSelectedFontPresetId('crisp-white');
    setAppearanceMode(DEFAULT_THEME.appearanceMode || 'dark');
    setIsSaved(false);
  };

  const calculatedHover = calculateHoverColor(primaryColor);
  const calculatedLight = calculateLightColor(primaryColor, 0.15);
  const calculatedInnerSubBg = calculateHoverColor(frameBgColor);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-l from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 left-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0 shadow-lg">
              <Palette className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-black text-slate-100">
                  تخصيص ألوان وهوية التطبيق، الإطارات والخطوط
                </h2>
                <span className="bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[10px] font-black px-2 py-0.5 rounded-full">
                  صلاحية مدير النظام
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 mt-0.5 leading-relaxed">
                تحكم كامل في اللون الأساسي، ألوان الإطارات الخارجية، اللون الداخلي للإطارات، وألوان الخطوط والنصوص (Typography Colors) لجميع عناصر المنصة فورياً.
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
            <button
              onClick={handleResetToDefault}
              className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-3.5 py-2 rounded-2xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer border border-slate-700 active:scale-95"
              title="استعادة ألوان الذهب النجدي الافتراضية"
            >
              <RotateCcw className="w-4 h-4 text-slate-400" />
              <span>استعادة الافتراضي</span>
            </button>

            <button
              onClick={handleSaveTheme}
              className={`px-5 py-2 rounded-2xl text-xs font-black flex items-center gap-2 transition-all cursor-pointer shadow-lg active:scale-95 ${
                isSaved
                  ? 'bg-emerald-500 text-slate-950 shadow-emerald-500/30 font-bold'
                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/30'
              }`}
            >
              {isSaved ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>تم الحفظ والتطبيق!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>حفظ وتطبيق الألوان</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Grid: Left Column (Live Preview), Right Column (Controls) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Controls Section (7 Cols) */}
        <div className="lg:col-span-7 space-y-6">

          {/* 1. Theme Presets Selection */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <h3 className="font-extrabold text-sm text-slate-100">
                  قوالب الهوية الجاهزة (طوابع التراث والأصالة)
                </h3>
              </div>
              <span className="text-[11px] text-slate-400">
                {THEME_PRESETS.length} خيارات منسقة
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {THEME_PRESETS.map((preset) => {
                const isSelected = selectedPresetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    onClick={() => handleSelectPreset(preset)}
                    className={`text-right p-3.5 rounded-2xl border transition-all relative overflow-hidden group cursor-pointer ${
                      isSelected
                        ? 'border-amber-500 bg-amber-500/10 ring-2 ring-amber-500/30 shadow-md'
                        : 'border-slate-800 bg-slate-950/60 hover:bg-slate-850 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {/* Color Dot Swatch */}
                        <div
                          className="w-5 h-5 rounded-full shadow-md flex items-center justify-center shrink-0 border border-white/20"
                          style={{ backgroundColor: preset.primaryColor }}
                        >
                          {isSelected && <Check className="w-3 h-3 text-white stroke-[3]" />}
                        </div>
                        <div>
                          <span className="font-extrabold text-xs text-slate-100 block">
                            {preset.name}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono" dir="ltr">
                            {preset.primaryColor}
                          </span>
                        </div>
                      </div>

                      {isSelected && (
                        <span className="bg-amber-500 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded-full">
                          مفعل
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {preset.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. BORDERS & FRAMES CUSTOMIZATION (تخصيص ألوان الإطارات الخارجية) */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Square className="w-4 h-4 text-amber-400" />
                <h3 className="font-extrabold text-sm text-slate-100">
                  تخصيص لون وسماكة الإطار الخارجي (Border Color)
                </h3>
              </div>
              <span className="text-[10px] bg-amber-500/20 text-amber-400 px-2 py-0.5 rounded-full font-bold border border-amber-500/30">
                إطار خارجي 🖼️
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              تحكم في لون الإطار المحيط بالحاويات، كبسولة شريط التنقل العلوي، بطاقات المنتجات، وهيكل المحاكي.
            </p>

            {/* Border Color Picker Input */}
            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-200 flex items-center gap-2">
                  <span>لون الإطار الخارجي (Outer Border Color)</span>
                  <span
                    className="w-4 h-4 rounded-full border border-white/20 inline-block shadow-sm"
                    style={{ backgroundColor: borderColor }}
                  />
                </label>

                <button
                  type="button"
                  onClick={handleMatchBorderToPrimary}
                  className="text-[11px] font-bold text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 px-2.5 py-1 rounded-xl border border-amber-500/30 flex items-center gap-1 transition-all cursor-pointer"
                  title="جعل لون الإطار متطابقاً مع اللون الأساسي"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>مطابقة مع لون الهوية الأساسي</span>
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <input
                  type="color"
                  value={borderColor}
                  onChange={(e) => {
                    setBorderColor(e.target.value);
                    setSelectedPresetId('custom');
                    setIsSaved(false);
                  }}
                  className="w-11 h-11 rounded-xl bg-transparent border-0 cursor-pointer p-0 shrink-0"
                />
                <input
                  type="text"
                  value={borderColor}
                  onChange={(e) => {
                    setBorderColor(e.target.value);
                    setSelectedPresetId('custom');
                    setIsSaved(false);
                  }}
                  placeholder="#334155"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono uppercase focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  dir="ltr"
                />
              </div>

              {/* Quick Border Swatches */}
              <div className="space-y-2 pt-2">
                <span className="text-[11px] font-bold text-slate-400 block">
                  لوحة ألوان إطارات منتقاة:
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {BORDER_SWATCHES.map((swatch) => (
                    <button
                      key={`border-${swatch.hex}`}
                      type="button"
                      onClick={() => {
                        setBorderColor(swatch.hex);
                        setSelectedPresetId('custom');
                        setIsSaved(false);
                      }}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] border transition-all cursor-pointer active:scale-95 ${
                        borderColor.toLowerCase() === swatch.hex.toLowerCase()
                          ? 'bg-amber-500/15 border-amber-500 text-white font-bold'
                          : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shadow-sm border border-white/20"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span>{swatch.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Border Width & Glow Controls */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
              {/* Border Width Selection */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5 space-y-2">
                <label className="text-xs font-bold text-slate-300 block flex items-center gap-1.5">
                  <Maximize2 className="w-3.5 h-3.5 text-amber-400" />
                  <span>سماكة وبروز الإطارات (Border Width)</span>
                </label>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setBorderWidth('thin');
                      setIsSaved(false);
                    }}
                    className={`py-1.5 text-center rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      borderWidth === 'thin'
                        ? 'border-amber-500 bg-amber-500/15 text-white font-black'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    ناعم (1px)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBorderWidth('normal');
                      setIsSaved(false);
                    }}
                    className={`py-1.5 text-center rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      borderWidth === 'normal'
                        ? 'border-amber-500 bg-amber-500/15 text-white font-black'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    قياسي
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBorderWidth('thick');
                      setIsSaved(false);
                    }}
                    className={`py-1.5 text-center rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                      borderWidth === 'thick'
                        ? 'border-amber-500 bg-amber-500/15 text-white font-black'
                        : 'border-slate-800 bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    عريض (2px)
                  </button>
                </div>
              </div>

              {/* Border Glow Toggle */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5 space-y-2 flex flex-col justify-between">
                <div>
                  <label className="text-xs font-bold text-slate-300 block flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>توهج ناعم للإطارات (Glow Effect)</span>
                  </label>
                  <p className="text-[10px] text-slate-400 mt-1">
                    إضفاء لمسة جمالية مضيئة خفيفة حول الحاويات والبطاقات.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setBorderGlow(!borderGlow);
                    setIsSaved(false);
                  }}
                  className={`w-full py-2 px-3 rounded-xl text-xs font-bold flex items-center justify-between border transition-all cursor-pointer ${
                    borderGlow
                      ? 'bg-amber-500/20 border-amber-500 text-amber-300 font-black'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <span>{borderGlow ? 'التوهج مفعل ✨' : 'التوهج معطل'}</span>
                  <div
                    className={`w-4 h-4 rounded-full border transition-colors flex items-center justify-center ${
                      borderGlow ? 'bg-amber-500 border-amber-400' : 'border-slate-600'
                    }`}
                  >
                    {borderGlow && <Check className="w-2.5 h-2.5 text-slate-950 stroke-[3]" />}
                  </div>
                </button>
              </div>
            </div>
          </div>

          {/* 3. NEW: INNER FRAME BACKGROUND COLOR (تخصيص اللون الداخلي للإطار والكبسولة) */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Paintbrush className="w-4 h-4 text-amber-400" />
                <h3 className="font-extrabold text-sm text-slate-100">
                  تخصيص اللون الداخلي للإطار والكبسولة (Inner Background Color)
                </h3>
              </div>
              <span className="text-[10px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full font-bold border border-emerald-500/30">
                اللون الداخلي 🎨
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              تحكم في لون خلفية المحتوى الداخلي المحاط بالإطار (داخل كبسولة الحساب، أشرطة الأدوار، بطاقات الأطباق، وحاويات التطبيق).
            </p>

            <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-200 flex items-center gap-2">
                  <span>اللون الداخلي للإطار والحاويات (Inner Background)</span>
                  <span
                    className="w-4 h-4 rounded-full border border-white/20 inline-block shadow-sm"
                    style={{ backgroundColor: frameBgColor }}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => {
                    setFrameBgColor('#0f172a');
                    setIsSaved(false);
                  }}
                  className="text-[11px] font-bold text-slate-300 hover:text-white bg-slate-900 hover:bg-slate-800 px-2.5 py-1 rounded-xl border border-slate-700 flex items-center gap-1 transition-all cursor-pointer"
                  title="استعادة الأسود الكربوني الداكن"
                >
                  <RotateCcw className="w-3 h-3 text-slate-400" />
                  <span>الأسود الكربوني الافتراضي</span>
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <input
                  type="color"
                  value={frameBgColor}
                  onChange={(e) => {
                    setFrameBgColor(e.target.value);
                    setSelectedPresetId('custom');
                    setIsSaved(false);
                  }}
                  className="w-11 h-11 rounded-xl bg-transparent border-0 cursor-pointer p-0 shrink-0"
                />
                <input
                  type="text"
                  value={frameBgColor}
                  onChange={(e) => {
                    setFrameBgColor(e.target.value);
                    setSelectedPresetId('custom');
                    setIsSaved(false);
                  }}
                  placeholder="#0f172a"
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2.5 text-xs text-white font-mono uppercase focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  dir="ltr"
                />
              </div>

              {/* Quick Inner Background Swatches */}
              <div className="space-y-2 pt-2">
                <span className="text-[11px] font-bold text-slate-400 block">
                  لوحة الألوان الداخلية للإطارات والحاويات:
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {INNER_FRAME_SWATCHES.map((swatch) => (
                    <button
                      key={`inner-${swatch.hex}`}
                      type="button"
                      onClick={() => {
                        setFrameBgColor(swatch.hex);
                        setSelectedPresetId('custom');
                        setIsSaved(false);
                      }}
                      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-xl text-[11px] border transition-all cursor-pointer active:scale-95 ${
                        frameBgColor.toLowerCase() === swatch.hex.toLowerCase()
                          ? 'bg-amber-500/15 border-amber-500 text-white font-bold'
                          : 'bg-slate-900 hover:bg-slate-800 border-slate-800 text-slate-300'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full shadow-sm border border-white/20"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span>{swatch.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 4. NEW: APPLICATION FONT & TEXT COLORS CUSTOMIZATION (تخصيص ألوان الخطوط على مستوى التطبيق) */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Type className="w-4 h-4 text-amber-400" />
                <h3 className="font-extrabold text-sm text-slate-100">
                  تخصيص ألوان الخطوط والنصوص (Application Typography Colors)
                </h3>
              </div>
              <span className="text-[10px] bg-sky-500/20 text-sky-400 px-2.5 py-0.5 rounded-full font-bold border border-sky-500/30">
                ألوان الخطوط ✍️
              </span>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              تحكم كامل في ألوان الخطوط على مستوى المنصة ككل لضمان وضوح فائق وقراءة مريحة للنصوص، العناوين، والتلميحات متطابقة مع صورة وهوية التطبيق.
            </p>

            {/* Quick Coordinated Font Color Palettes */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>باقات ألوان خطوط منسقة جاهزة:</span>
                </span>
                <button
                  type="button"
                  onClick={handleMatchFontToPrimary}
                  className="text-[11px] font-bold text-amber-400 hover:text-amber-300 bg-amber-500/10 hover:bg-amber-500/20 px-2.5 py-1 rounded-xl border border-amber-500/30 flex items-center gap-1 transition-all cursor-pointer"
                  title="توليد تدرج ألوان خطوط ناعم متناسق مع لون الهوية"
                >
                  <Wand2 className="w-3 h-3" />
                  <span>تناغم الخط مع لون الهوية</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {FONT_COLOR_PRESETS.map((preset) => {
                  const isSelected =
                    textColorPrimary.toLowerCase() === preset.primary.toLowerCase() &&
                    textColorSecondary.toLowerCase() === preset.secondary.toLowerCase() &&
                    textColorMuted.toLowerCase() === preset.muted.toLowerCase();

                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleSelectFontPreset(preset)}
                      className={`p-3 rounded-2xl border text-right transition-all cursor-pointer relative overflow-hidden group ${
                        isSelected
                          ? 'border-sky-500 bg-sky-500/10 ring-2 ring-sky-500/30'
                          : 'border-slate-800 bg-slate-950/70 hover:bg-slate-800 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {/* Mini 3-dot color preview */}
                          <div className="flex items-center -space-x-1.5 rtl:space-x-reverse">
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-slate-900 shadow-sm z-30"
                              style={{ backgroundColor: preset.primary }}
                              title="لون الخط الأساسي"
                            />
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-slate-900 shadow-sm z-20"
                              style={{ backgroundColor: preset.secondary }}
                              title="لون الخط الثانوي"
                            />
                            <span
                              className="w-3.5 h-3.5 rounded-full border border-slate-900 shadow-sm z-10"
                              style={{ backgroundColor: preset.muted }}
                              title="لون الخط الخافت"
                            />
                          </div>
                          <span className="font-extrabold text-xs text-slate-100">
                            {preset.name}
                          </span>
                        </div>

                        {isSelected && (
                          <span className="bg-sky-500 text-slate-950 font-black text-[9px] px-1.5 py-0.5 rounded-full">
                            مفعل
                          </span>
                        )}
                      </div>

                      <div className="mt-2 text-[11px] flex items-center gap-2">
                        <span style={{ color: preset.primary }} className="font-bold">
                          عنوان بارز
                        </span>
                        <span className="text-slate-600">•</span>
                        <span style={{ color: preset.secondary }}>
                          وصف فرعي
                        </span>
                        <span className="text-slate-600">•</span>
                        <span style={{ color: preset.muted }} className="text-[10px]">
                          تلميح
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Granular Font Color Pickers */}
            <div className="space-y-3 pt-2">
              <span className="text-xs font-bold text-slate-300 block flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-amber-400" />
                <span>تخصيص ألوان الخطوط الدقيقة (Hex & Custom Pickers):</span>
              </span>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {/* 1. Primary Text Color */}
                <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                      <Baseline className="w-3 h-3 text-sky-400" />
                      <span>الخط الأساسي</span>
                    </label>
                    <span
                      className="w-3 h-3 rounded-full border border-white/20"
                      style={{ backgroundColor: textColorPrimary }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">
                    العناوين الكبرى، أسماء المنتجات والحسابات.
                  </p>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={textColorPrimary}
                      onChange={(e) => {
                        setTextColorPrimary(e.target.value);
                        setSelectedFontPresetId('custom');
                        setIsSaved(false);
                      }}
                      className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer p-0 shrink-0"
                    />
                    <input
                      type="text"
                      value={textColorPrimary}
                      onChange={(e) => {
                        setTextColorPrimary(e.target.value);
                        setSelectedFontPresetId('custom');
                        setIsSaved(false);
                      }}
                      placeholder="#ffffff"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-white font-mono uppercase focus:outline-none focus:ring-1 focus:ring-sky-500"
                      dir="ltr"
                    />
                  </div>
                </div>

                {/* 2. Secondary Text Color */}
                <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                      <FileText className="w-3 h-3 text-sky-400" />
                      <span>الخط الثانوي</span>
                    </label>
                    <span
                      className="w-3 h-3 rounded-full border border-white/20"
                      style={{ backgroundColor: textColorSecondary }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">
                    نصوص الوصف، التفاصيل، التصنيفات.
                  </p>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={textColorSecondary}
                      onChange={(e) => {
                        setTextColorSecondary(e.target.value);
                        setSelectedFontPresetId('custom');
                        setIsSaved(false);
                      }}
                      className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer p-0 shrink-0"
                    />
                    <input
                      type="text"
                      value={textColorSecondary}
                      onChange={(e) => {
                        setTextColorSecondary(e.target.value);
                        setSelectedFontPresetId('custom');
                        setIsSaved(false);
                      }}
                      placeholder="#cbd5e1"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-white font-mono uppercase focus:outline-none focus:ring-1 focus:ring-sky-500"
                      dir="ltr"
                    />
                  </div>
                </div>

                {/* 3. Muted Text Color */}
                <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-[11px] font-bold text-slate-200 flex items-center gap-1.5">
                      <AlignRight className="w-3 h-3 text-sky-400" />
                      <span>الخط الخافت والتلميحات</span>
                    </label>
                    <span
                      className="w-3 h-3 rounded-full border border-white/20"
                      style={{ backgroundColor: textColorMuted }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">
                    الملاحظات، التواريخ، @اسم_المستخدم، التلميحات.
                  </p>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={textColorMuted}
                      onChange={(e) => {
                        setTextColorMuted(e.target.value);
                        setSelectedFontPresetId('custom');
                        setIsSaved(false);
                      }}
                      className="w-8 h-8 rounded-lg bg-transparent border-0 cursor-pointer p-0 shrink-0"
                    />
                    <input
                      type="text"
                      value={textColorMuted}
                      onChange={(e) => {
                        setTextColorMuted(e.target.value);
                        setSelectedFontPresetId('custom');
                        setIsSaved(false);
                      }}
                      placeholder="#94a3b8"
                      className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 text-[11px] text-white font-mono uppercase focus:outline-none focus:ring-1 focus:ring-sky-500"
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>

              {/* Quick Font Swatches */}
              <div className="space-y-1.5 pt-1">
                <span className="text-[11px] font-bold text-slate-400 block">
                  لوحة ألوان خطوط سريعة مقترحة:
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {FONT_SWATCHES.map((swatch) => (
                    <button
                      key={`font-swatch-${swatch.hex}`}
                      type="button"
                      onClick={() => {
                        setTextColorPrimary(swatch.hex);
                        setSelectedFontPresetId('custom');
                        setIsSaved(false);
                      }}
                      className="flex items-center gap-1 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 px-2 py-0.5 rounded-lg text-[10px] text-slate-300 transition-all cursor-pointer active:scale-95"
                      title={`تعيين كخط أساسي: ${swatch.name}`}
                    >
                      <span
                        className="w-2 h-2 rounded-full shadow-sm border border-white/20"
                        style={{ backgroundColor: swatch.hex }}
                      />
                      <span>{swatch.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 5. Primary & Accent Colors (اللون الأساسي ولون التمييز) */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                <h3 className="font-extrabold text-sm text-slate-100">
                  اللون الأساسي ولون التمييز (Primary & Accent)
                </h3>
              </div>
              <span className="text-[11px] text-slate-400">
                أكواد هيكس (Hex) مخصصة
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Primary Color Picker */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
                <label className="text-xs font-bold text-slate-300 block flex items-center justify-between">
                  <span>اللون الأساسي للهوية (Primary)</span>
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/20 inline-block"
                    style={{ backgroundColor: primaryColor }}
                  />
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={primaryColor}
                    onChange={(e) => {
                      setPrimaryColor(e.target.value);
                      setSelectedPresetId('custom');
                      setIsSaved(false);
                    }}
                    className="w-10 h-10 rounded-xl bg-transparent border-0 cursor-pointer p-0 shrink-0"
                  />
                  <input
                    type="text"
                    value={primaryColor}
                    onChange={(e) => {
                      setPrimaryColor(e.target.value);
                      setSelectedPresetId('custom');
                      setIsSaved(false);
                    }}
                    placeholder="#f59e0b"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono uppercase focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                    dir="ltr"
                  />
                </div>
                <p className="text-[10px] text-slate-400">
                  يطبق على الأزرار الرئيسية، الأسعار، شارات الطلب، والتأكيدات.
                </p>
              </div>

              {/* Accent Color Picker */}
              <div className="bg-slate-950/70 border border-slate-800 rounded-2xl p-3.5 space-y-2.5">
                <label className="text-xs font-bold text-slate-300 block flex items-center justify-between">
                  <span>لون التمييز والتأكيد (Accent)</span>
                  <span
                    className="w-3.5 h-3.5 rounded-full border border-white/20 inline-block"
                    style={{ backgroundColor: accentColor }}
                  />
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={accentColor}
                    onChange={(e) => {
                      setAccentColor(e.target.value);
                      setSelectedPresetId('custom');
                      setIsSaved(false);
                    }}
                    className="w-10 h-10 rounded-xl bg-transparent border-0 cursor-pointer p-0 shrink-0"
                  />
                  <input
                    type="text"
                    value={accentColor}
                    onChange={(e) => {
                      setAccentColor(e.target.value);
                      setSelectedPresetId('custom');
                      setIsSaved(false);
                    }}
                    placeholder="#f43f5e"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-mono uppercase focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                    dir="ltr"
                  />
                </div>
                <p className="text-[10px] text-slate-400">
                  يطبق على اللهب الرائج، النجوم، التنبيهات، والرموز المميزة.
                </p>
              </div>
            </div>

            {/* Quick Swatches Bar */}
            <div className="space-y-2 pt-1">
              <span className="text-[11px] font-bold text-slate-400 block">
                ألوان سريعة مقترحة من التراث والضيافة:
              </span>
              <div className="flex items-center gap-2 flex-wrap">
                {POPULAR_SWATCHES.map((swatch) => (
                  <button
                    key={swatch.hex}
                    onClick={() => {
                      setPrimaryColor(swatch.hex);
                      setSelectedPresetId('custom');
                      setIsSaved(false);
                    }}
                    className="flex items-center gap-1.5 bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 px-2.5 py-1 rounded-xl text-[11px] text-slate-300 transition-all cursor-pointer active:scale-95"
                  >
                    <span
                      className="w-2.5 h-2.5 rounded-full shadow-sm"
                      style={{ backgroundColor: swatch.hex }}
                    />
                    <span>{swatch.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 5. Appearance Mode (الوضع والمظهر العام) */}
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2">
              <Moon className="w-4 h-4 text-amber-400" />
              <h3 className="font-extrabold text-sm text-slate-100">
                نمط المظهر والخلفيات (Appearance Theme)
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Dark Mode */}
              <button
                onClick={() => {
                  setAppearanceMode('dark');
                  setIsSaved(false);
                }}
                className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer ${
                  appearanceMode === 'dark'
                    ? 'border-amber-500 bg-amber-500/10 ring-2 ring-amber-500/30'
                    : 'border-slate-800 bg-slate-950/70 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Moon className="w-4 h-4 text-amber-400" />
                  {appearanceMode === 'dark' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <span className="font-extrabold text-xs text-white block">
                  الوضع الداكن الفاخر
                </span>
                <span className="text-[10px] text-slate-400">
                  الوضع الافتراضي الأنيق للمنصة
                </span>
              </button>

              {/* Light Mode */}
              <button
                onClick={() => {
                  setAppearanceMode('light');
                  setIsSaved(false);
                }}
                className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer ${
                  appearanceMode === 'light'
                    ? 'border-amber-500 bg-amber-500/10 ring-2 ring-amber-500/30'
                    : 'border-slate-800 bg-slate-950/70 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Sun className="w-4 h-4 text-amber-400" />
                  {appearanceMode === 'light' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <span className="font-extrabold text-xs text-white block">
                  الوضع الفاتح المريح
                </span>
                <span className="text-[10px] text-slate-400">
                  خلفيات بيضاء ناصعة ومريحة
                </span>
              </button>

              {/* Midnight Black */}
              <button
                onClick={() => {
                  setAppearanceMode('midnight');
                  setIsSaved(false);
                }}
                className={`p-3.5 rounded-2xl border text-right transition-all cursor-pointer ${
                  appearanceMode === 'midnight'
                    ? 'border-amber-500 bg-amber-500/10 ring-2 ring-amber-500/30'
                    : 'border-slate-800 bg-slate-950/70 hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <Layers className="w-4 h-4 text-amber-400" />
                  {appearanceMode === 'midnight' && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <span className="font-extrabold text-xs text-white block">
                  الوضع الليلي الحالك (OLED)
                </span>
                <span className="text-[10px] text-slate-400">
                  سواد تام وموفر للطاقة
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Live Interactive Preview Box (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="sticky top-20 space-y-4">
            
            {/* Live Preview Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <Eye className="w-4 h-4 text-amber-400" />
                  <h3 className="font-black text-sm text-slate-100">
                    معاينة حية ومباشرة للألوان والإطارات
                  </h3>
                </div>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  تحديث فوري
                </span>
              </div>

              {/* PREVIEW COMPONENT 1: Mock Header Pill (Exact Replica of User's Uploaded Screenshot!) */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px] text-slate-400">
                  <span className="font-bold">معاينة الإطار واللون الداخلي (كبسولة شريط التنقل):</span>
                  <div className="flex items-center gap-2 font-mono text-[10px]" dir="ltr">
                    <span title="لون الإطار">{borderColor}</span>
                    <span>•</span>
                    <span title="اللون الداخلي">{frameBgColor}</span>
                  </div>
                </div>

                <div
                  className="px-3.5 py-2 rounded-2xl flex items-center justify-between text-xs transition-all shadow-md relative overflow-hidden"
                  style={{
                    backgroundColor: frameBgColor,
                    borderColor: borderColor,
                    borderWidth: borderWidth === 'thick' ? '2px' : borderWidth === 'thin' ? '1px' : '1.5px',
                    borderStyle: 'solid',
                    boxShadow: borderGlow
                      ? `0 0 16px -2px ${calculateLightColor(borderColor, 0.45)}`
                      : undefined
                  }}
                >
                  {/* User info */}
                  <div className="flex items-center gap-2 text-right">
                    <span
                      className="font-black text-xs transition-colors"
                      style={{ color: textColorPrimary }}
                    >
                      مدير المنصة العام
                    </span>
                    <span
                      className="text-[9px] px-2 py-0.5 rounded-full font-bold border"
                      style={{
                        borderColor: borderColor,
                        backgroundColor: calculatedLight,
                        color: primaryColor
                      }}
                    >
                      مدير المنصة
                    </span>
                  </div>

                  {/* Role Switcher Pill with Inner Box & Border */}
                  <div className="flex items-center gap-1">
                    <div
                      className="flex items-center gap-1 p-0.5 rounded-xl border"
                      style={{
                        backgroundColor: calculatedInnerSubBg,
                        borderColor: borderColor
                      }}
                    >
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded-lg transition-colors font-medium"
                        style={{ color: textColorMuted }}
                      >
                        عميل
                      </span>
                      <span
                        className="text-[10px] px-1.5 py-0.5 rounded-lg transition-colors font-medium"
                        style={{ color: textColorMuted }}
                      >
                        مورد
                      </span>
                      <span
                        className="text-[10px] px-2 py-0.5 rounded-lg font-black text-slate-950 shadow-sm"
                        style={{ backgroundColor: primaryColor }}
                      >
                        مدير
                      </span>
                    </div>

                    <div
                      className="w-6 h-6 rounded-lg flex items-center justify-center border"
                      style={{
                        backgroundColor: calculatedInnerSubBg,
                        borderColor: borderColor
                      }}
                    >
                      <Palette className="w-3.5 h-3.5" style={{ color: primaryColor }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* PREVIEW COMPONENT 2: Mock Product Card with Custom Colors & Custom Border & Inner Background */}
              <div
                className="rounded-2xl overflow-hidden shadow-md space-y-3 p-3 transition-all"
                style={{
                  backgroundColor: frameBgColor,
                  borderColor: borderColor,
                  borderWidth: borderWidth === 'thick' ? '2px' : borderWidth === 'thin' ? '1px' : '1.5px',
                  borderStyle: 'solid',
                  boxShadow: borderGlow
                    ? `0 0 16px -2px ${calculateLightColor(borderColor, 0.45)}`
                    : undefined
                }}
              >
                {/* Mock Image Header */}
                <div className="relative h-28 rounded-xl overflow-hidden bg-slate-800">
                  <img
                    src="https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80"
                    alt="معاينة الصنف"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
                  
                  {/* Top Badge */}
                  <span
                    className="absolute top-2 right-2 text-slate-950 font-black text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 shadow"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <Flame className="w-3 h-3 fill-slate-950" />
                    <span>الأكثر طلباً ومبيعاً</span>
                  </span>

                  {/* Rating Badge */}
                  <span
                    className="absolute bottom-2 left-2 text-white font-black text-[10px] px-2 py-0.5 rounded-lg flex items-center gap-1 border"
                    style={{
                      backgroundColor: calculatedInnerSubBg,
                      borderColor: borderColor
                    }}
                  >
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>4.9</span>
                  </span>
                </div>

                {/* Product Title and Store */}
                <div>
                  <h4
                    className="font-extrabold text-xs transition-colors"
                    style={{ color: textColorPrimary }}
                  >
                    كبسة حاشي نجدية فاخرة بالزعفران
                  </h4>
                  <div className="flex items-center gap-1.5 text-[11px] mt-0.5">
                    <Store className="w-3 h-3" style={{ color: textColorMuted }} />
                    <span
                      className="transition-colors"
                      style={{ color: textColorSecondary }}
                    >
                      مطبخ أم خالد النجدي • مأكولات شعبية
                    </span>
                  </div>
                </div>

                {/* Pricing & CTA Button */}
                <div
                  className="pt-2 border-t flex items-center justify-between"
                  style={{ borderColor: borderColor }}
                >
                  <div>
                    <span
                      className="text-[10px] block transition-colors"
                      style={{ color: textColorMuted }}
                    >
                      السعر النهائي
                    </span>
                    <span
                      className="font-black text-sm"
                      style={{ color: primaryColor }}
                    >
                      65.00 ر.س
                    </span>
                  </div>

                  <button
                    className="text-slate-950 font-black text-xs px-3.5 py-2 rounded-xl flex items-center gap-1.5 shadow-md transition-all active:scale-95"
                    style={{ backgroundColor: primaryColor }}
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>أضف للسلة</span>
                  </button>
                </div>
              </div>

              {/* PREVIEW COMPONENT 3: Typography & Text Legibility Hierarchy Sample */}
              <div
                className="rounded-2xl p-3.5 space-y-2 border transition-all"
                style={{
                  backgroundColor: frameBgColor,
                  borderColor: borderColor
                }}
              >
                <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: borderColor }}>
                  <span className="text-[11px] font-bold flex items-center gap-1.5" style={{ color: textColorPrimary }}>
                    <Type className="w-3.5 h-3.5 text-sky-400" />
                    <span>معاينة تباين وتدرج الخطوط (Typography Sample)</span>
                  </span>
                  <span
                    className="text-[9px] px-2 py-0.5 rounded-full font-bold border"
                    style={{
                      borderColor: borderColor,
                      backgroundColor: calculatedInnerSubBg,
                      color: textColorSecondary
                    }}
                  >
                    تباين عالي وقراءة مريحة
                  </span>
                </div>

                <div className="space-y-1">
                  <div className="text-xs font-black" style={{ color: textColorPrimary }}>
                    عنوان رئيسي بارز (Heading 1) - وضوح تام
                  </div>
                  <div className="text-[11px] leading-relaxed" style={{ color: textColorSecondary }}>
                    نص فرعي للشرح والمكونات: كبسة محضرة بأجود أنواع اللحم البلدي والأرز البسمتي الفاخر.
                  </div>
                  <div className="text-[10px] flex items-center gap-2 pt-0.5" style={{ color: textColorMuted }}>
                    <span>تاريخ الطلب: اليوم</span>
                    <span>•</span>
                    <span>رقم المتابعة: #ORD-9824</span>
                    <span>•</span>
                    <span>الحالة: قيد التحضير</span>
                  </div>
                </div>
              </div>

              {/* Color & Border & Font Details Information Box */}
              <div
                className="rounded-2xl p-3 space-y-1.5 text-[11px] border"
                style={{
                  backgroundColor: calculatedInnerSubBg,
                  borderColor: borderColor
                }}
              >
                <div className="flex items-center justify-between text-slate-400">
                  <span>اللون الأساسي:</span>
                  <span className="font-mono text-white font-bold" dir="ltr">{primaryColor}</span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>لون الإطار الخارجي (Border):</span>
                  <div className="flex items-center gap-1.5 font-mono text-white font-bold" dir="ltr">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block border border-white/20"
                      style={{ backgroundColor: borderColor }}
                    />
                    <span>{borderColor}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>اللون الداخلي للإطار (Inner Bg):</span>
                  <div className="flex items-center gap-1.5 font-mono text-white font-bold" dir="ltr">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block border border-white/20"
                      style={{ backgroundColor: frameBgColor }}
                    />
                    <span>{frameBgColor}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>لون الخط الأساسي (Primary Text):</span>
                  <div className="flex items-center gap-1.5 font-mono text-white font-bold" dir="ltr">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block border border-white/20"
                      style={{ backgroundColor: textColorPrimary }}
                    />
                    <span>{textColorPrimary}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>لون الخط الثانوي (Secondary Text):</span>
                  <div className="flex items-center gap-1.5 font-mono text-white font-bold" dir="ltr">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block border border-white/20"
                      style={{ backgroundColor: textColorSecondary }}
                    />
                    <span>{textColorSecondary}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>لون الخط الخافت (Muted Text):</span>
                  <div className="flex items-center gap-1.5 font-mono text-white font-bold" dir="ltr">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block border border-white/20"
                      style={{ backgroundColor: textColorMuted }}
                    />
                    <span>{textColorMuted}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>سماكة الإطار:</span>
                  <span className="text-white font-bold">
                    {borderWidth === 'thin' ? 'ناعم (1px)' : borderWidth === 'thick' ? 'عريض (2px)' : 'قياسي (1.5px)'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-400">
                  <span>توهج الإطارات:</span>
                  <span className="text-white font-bold">
                    {borderGlow ? 'مفعل ومشع ✨' : 'غير مفعل'}
                  </span>
                </div>
              </div>

              {/* Big Save Button */}
              <button
                onClick={handleSaveTheme}
                className="w-full text-slate-950 font-black text-sm p-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer active:scale-98"
                style={{ backgroundColor: primaryColor }}
              >
                <Save className="w-4 h-4" />
                <span>حفظ وتثبيت الألوان والخطوط على النظام</span>
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
