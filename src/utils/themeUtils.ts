import { ThemeSettings } from '../types';

export interface ThemePreset {
  id: string;
  name: string;
  primaryColor: string;
  primaryHoverColor: string;
  primaryLightColor: string;
  accentColor: string;
  borderColor?: string;
  frameBgColor?: string;
  textColorPrimary?: string;
  textColorSecondary?: string;
  textColorMuted?: string;
  description: string;
  gradientBadge: string;
}

export interface FontColorPreset {
  id: string;
  name: string;
  primary: string;
  secondary: string;
  muted: string;
  description: string;
}

export const FONT_COLOR_PRESETS: FontColorPreset[] = [
  {
    id: 'crisp-white',
    name: 'أبيض ناصع متناسق (الافتراضي)',
    primary: '#ffffff',
    secondary: '#cbd5e1',
    muted: '#94a3b8',
    description: 'تباين كلاسيكي فائق الوضوح ومريح للقراءة في الوضع الداكن.'
  },
  {
    id: 'warm-amber',
    name: 'ذهبي نجد الدافئ (تراثي فاخر)',
    primary: '#fef3c7',
    secondary: '#fde68a',
    muted: '#d97706',
    description: 'خطوط دافئة مستوحاة من رمال الذهب والضيافة التراثية.'
  },
  {
    id: 'fresh-emerald',
    name: 'أخضر واحة زمردي (طبيعي)',
    primary: '#ecfdf5',
    secondary: '#a7f3d0',
    muted: '#34d399',
    description: 'ألوان نضرة منعشة تعكس نقاء وخيرات المنتجات المنزلية المباركة.'
  },
  {
    id: 'cool-sky',
    name: 'أزرق سماوي كريستالي (عصري تقني)',
    primary: '#f0f9ff',
    secondary: '#bae6fd',
    muted: '#38bdf8',
    description: 'نقاء وتدرج هادئ مريح للعين بطابع تقني معاصر.'
  },
  {
    id: 'soft-rose',
    name: 'وردي ملكي ناعم (حلويات وضيافة)',
    primary: '#fff1f2',
    secondary: '#fecdd3',
    muted: '#fb7185',
    description: 'ألوان مشرقة وأنيقة للأسر المتخصصة في المخبوزات والحلويات.'
  },
  {
    id: 'platinum-silver',
    name: 'فضي بلاتيني فخم (Slate Ice)',
    primary: '#f8fafc',
    secondary: '#e2e8f0',
    muted: '#94a3b8',
    description: 'أناقة حيادية معاصرة تناسب كافة ألوان الخلفيات والإطارات.'
  },
  {
    id: 'ivory-classic',
    name: 'عاجي كريمي كلاسيكي (Ivory Warm)',
    primary: '#fefce8',
    secondary: '#fef08a',
    muted: '#ca8a04',
    description: 'طابع راقٍ وهادئ مع تباين فائق النعومة والوقار.'
  },
  {
    id: 'high-contrast-dark',
    name: 'داكن عالي التباين (للإطارات الفاتحة)',
    primary: '#0f172a',
    secondary: '#334155',
    muted: '#64748b',
    description: 'مخصص عند اختيار خلفيات أو إطارات بيضاء وفاتحة لضمان وضوح النص.'
  }
];

export const FONT_SWATCHES = [
  { name: 'أبيض ناصع', hex: '#ffffff' },
  { name: 'أبيض ثلجي', hex: '#f8fafc' },
  { name: 'ذهبي فاتح', hex: '#fef3c7' },
  { name: 'زمردي ناعم', hex: '#ecfdf5' },
  { name: 'سماوي بارد', hex: '#f0f9ff' },
  { name: 'وردي خفيف', hex: '#fff1f2' },
  { name: 'بنفسجي باهت', hex: '#f5f3ff' },
  { name: 'فضي محايد', hex: '#e2e8f0' },
  { name: 'رمادي فاتح', hex: '#cbd5e1' },
  { name: 'رمادي متوسط', hex: '#94a3b8' },
  { name: 'رمادي كحلي', hex: '#334155' },
  { name: 'أسود كربوني', hex: '#0f172a' }
];

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'velora-emerald',
    name: 'HOME SOURCE - أخضر زمردي وكريمي (هوية التطبيق الرسمية)',
    primaryColor: '#113229',
    primaryHoverColor: '#091f19',
    primaryLightColor: 'rgba(17, 50, 41, 0.08)',
    accentColor: '#c5a059',
    borderColor: '#eae2d5',
    frameBgColor: '#faf6f0',
    textColorPrimary: '#11231d',
    textColorSecondary: '#4a5550',
    textColorMuted: '#8c9791',
    description: 'الهوية الفاخرة لتطبيق HOME SOURCE: أخضر داكن عميق وأنيق مع درجات بيج كريمي دافئة ولمسات ذهبية راقية.',
    gradientBadge: 'from-[#113229] to-[#c5a059]'
  },
  {
    id: 'amber-gold',
    name: 'الذهبي النجدي والأصالة',
    primaryColor: '#f59e0b',
    primaryHoverColor: '#d97706',
    primaryLightColor: 'rgba(245, 158, 11, 0.15)',
    accentColor: '#f43f5e',
    borderColor: '#78350f',
    frameBgColor: '#0f172a',
    description: 'طابع نجد الأصيل المستوحى من رمال الذهب والقهوة والضيافة السعودية الفاخرة.',
    gradientBadge: 'from-amber-500 to-amber-700'
  },
  {
    id: 'emerald-green',
    name: 'الواحة الخضراء والنماء',
    primaryColor: '#10b981',
    primaryHoverColor: '#059669',
    primaryLightColor: 'rgba(16, 185, 129, 0.15)',
    accentColor: '#f59e0b',
    borderColor: '#065f46',
    frameBgColor: '#061a14',
    description: 'هوية طبيعية تعكس نضارة وخيرات الأسر والمأكولات الطازجة المباركة.',
    gradientBadge: 'from-emerald-500 to-emerald-700'
  },
  {
    id: 'royal-blue',
    name: 'الأزرق الملكي والاحترافية',
    primaryColor: '#0284c7',
    primaryHoverColor: '#0369a1',
    primaryLightColor: 'rgba(2, 132, 199, 0.15)',
    accentColor: '#f59e0b',
    borderColor: '#0369a1',
    frameBgColor: '#0b1329',
    description: 'طابع عصري تقني يرمز للثقة، الجودة، والحوكمة العالية للمنصة.',
    gradientBadge: 'from-sky-500 to-blue-700'
  },
  {
    id: 'ruby-rose',
    name: 'الوردي الفاخر والضيافة',
    primaryColor: '#e11d48',
    primaryHoverColor: '#be123c',
    primaryLightColor: 'rgba(225, 29, 72, 0.15)',
    accentColor: '#f59e0b',
    borderColor: '#9f1239',
    frameBgColor: '#1a060d',
    description: 'لمسة بهيجة وجذابة مخصصة للحلويات الفاخرة، المخبوزات والمناسبات.',
    gradientBadge: 'from-rose-500 to-rose-700'
  },
  {
    id: 'royal-purple',
    name: 'الأرجواني الملكي والابتكار',
    primaryColor: '#8b5cf6',
    primaryHoverColor: '#7c3aed',
    primaryLightColor: 'rgba(139, 92, 246, 0.15)',
    accentColor: '#ec4899',
    borderColor: '#6b21a8',
    frameBgColor: '#170b29',
    description: 'فخامة وأناقة ملكية تبرز المشغولات اليدوية الحرفية والإبداع المنزلي.',
    gradientBadge: 'from-violet-500 to-purple-800'
  },
  {
    id: 'saffron-orange',
    name: 'الزعفران والبهارات النجدية',
    primaryColor: '#ea580c',
    primaryHoverColor: '#c2410c',
    primaryLightColor: 'rgba(234, 88, 12, 0.15)',
    accentColor: '#eab308',
    borderColor: '#9a3412',
    frameBgColor: '#1a1006',
    description: 'ألوان مشبعة ومبهجة مستوحاة من بهارات الطهي السعودي وكرم التقديم.',
    gradientBadge: 'from-orange-500 to-amber-700'
  },
  {
    id: 'oceanic-teal',
    name: 'التركوازي البحري النقي',
    primaryColor: '#0d9488',
    primaryHoverColor: '#0f766e',
    primaryLightColor: 'rgba(13, 148, 136, 0.15)',
    accentColor: '#f43f5e',
    borderColor: '#115e59',
    frameBgColor: '#071818',
    description: 'هدوء وانتعاش يعكس المأكولات البحرية والنظافة الفائقة.',
    gradientBadge: 'from-teal-500 to-cyan-800'
  }
];

export const DEFAULT_THEME: ThemeSettings = {
  presetId: 'velora-emerald',
  primaryColor: '#113229',
  primaryHoverColor: '#091f19',
  primaryLightColor: 'rgba(17, 50, 41, 0.08)',
  accentColor: '#c5a059',
  borderColor: '#eae2d5',
  borderWidth: 'normal',
  borderGlow: false,
  frameBgColor: '#faf6f0',
  textColorPrimary: '#11231d',
  textColorSecondary: '#4a5550',
  textColorMuted: '#8c9791',
  appearanceMode: 'light'
};

/**
 * Calculates a slightly darker shade for hover actions from any hex code.
 */
export function calculateHoverColor(hex: string): string {
  try {
    let clean = hex.replace('#', '');
    if (clean.length === 3) {
      clean = clean.split('').map((c) => c + c).join('');
    }
    const num = parseInt(clean, 16);
    const r = Math.max(0, (num >> 16) - 25);
    const g = Math.max(0, ((num >> 8) & 0x00ff) - 25);
    const b = Math.max(0, (num & 0x0000ff) - 25);
    return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
  } catch {
    return hex;
  }
}

/**
 * Generates an rgba transparent string for subtle badge backgrounds and rings.
 */
export function calculateLightColor(hex: string, alpha = 0.15): string {
  try {
    let clean = hex.replace('#', '');
    if (clean.length === 3) {
      clean = clean.split('').map((c) => c + c).join('');
    }
    const num = parseInt(clean, 16);
    const r = (num >> 16);
    const g = ((num >> 8) & 0x00ff);
    const b = (num & 0x0000ff);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  } catch {
    return `rgba(245, 158, 11, ${alpha})`;
  }
}

/**
 * Injects dynamic CSS overrides into the DOM to immediately restyle the whole app.
 */
export function applyThemeToDom(theme: ThemeSettings) {
  if (typeof document === 'undefined') return;

  const primary = theme.primaryColor || '#f59e0b';
  const hover = theme.primaryHoverColor || calculateHoverColor(primary);
  const light = theme.primaryLightColor || calculateLightColor(primary, 0.15);
  const lightLighter = calculateLightColor(primary, 0.08);
  const accent = theme.accentColor || '#f43f5e';
  const borderColor = theme.borderColor || '#334155';
  const borderWidth = theme.borderWidth || 'normal';
  const borderGlow = Boolean(theme.borderGlow);
  const frameBgColor = theme.frameBgColor || '#0f172a';
  const mode = theme.appearanceMode || 'dark';

  const textPrimary = theme.textColorPrimary || (mode === 'light' ? '#0f172a' : '#ffffff');
  const textSecondary = theme.textColorSecondary || (mode === 'light' ? '#334155' : '#cbd5e1');
  const textMuted = theme.textColorMuted || (mode === 'light' ? '#64748b' : '#94a3b8');

  // Set CSS Root Variables
  const root = document.documentElement;
  const appBg = mode === 'midnight' ? '#000000' : mode === 'light' ? '#f8fafc' : '#020617';

  // Synchronize <html> element class so Tailwind's dark: variant operates across all client and vendor screens
  if (mode === 'dark' || mode === 'midnight') {
    root.classList.add('dark');
    root.classList.remove('light');
  } else {
    root.classList.remove('dark');
    root.classList.add('light');
  }

  root.style.setProperty('--theme-primary', primary);
  root.style.setProperty('--theme-hover', hover);
  root.style.setProperty('--theme-light', light);
  root.style.setProperty('--theme-accent', accent);
  root.style.setProperty('--theme-light-bg', lightLighter);
  root.style.setProperty('--theme-border', borderColor);
  root.style.setProperty('--theme-frame-bg', frameBgColor);
  root.style.setProperty('--theme-app-bg', appBg);
  root.style.setProperty('--theme-text-primary', textPrimary);
  root.style.setProperty('--theme-text-secondary', textSecondary);
  root.style.setProperty('--theme-text-muted', textMuted);

  let styleTag = document.getElementById('app-dynamic-theme-style');
  if (!styleTag) {
    styleTag = document.createElement('style');
    styleTag.id = 'app-dynamic-theme-style';
    document.head.appendChild(styleTag);
  }

  let modeRules = '';
  if (mode === 'light') {
    modeRules = `
      body, #root, .min-h-screen {
        background-color: ${frameBgColor || '#faf6f0'} !important;
        color: ${textPrimary} !important;
      }
      .bg-slate-950, .dark\\:bg-slate-950 {
        background-color: ${frameBgColor || '#faf6f0'} !important;
      }
      .bg-slate-900, .dark\\:bg-slate-900, .bg-slate-900\\/90 {
        background-color: #ffffff !important;
      }
      .bg-white {
        background-color: #ffffff !important;
      }
      .border-slate-800, .border-slate-700, .border-slate-200, .border-slate-300, .dark\\:border-slate-800 {
        border-color: ${borderColor !== '#334155' ? borderColor : '#eae2d5'} !important;
      }
      .text-slate-900, .text-slate-800 {
        color: ${textPrimary} !important;
      }
      .text-slate-700, .text-slate-600 {
        color: ${textSecondary} !important;
      }
      .text-slate-500, .text-slate-400 {
        color: ${textMuted} !important;
      }
    `;
  } else if (mode === 'midnight') {
    modeRules = `
      body, #root, .min-h-screen, .bg-slate-950, .dark\\:bg-slate-950, .bg-slate-50, .bg-slate-100 {
        background-color: #000000 !important;
        color: ${textPrimary} !important;
      }
      .bg-slate-900, .dark\\:bg-slate-900, .bg-white {
        background-color: ${frameBgColor !== '#0f172a' ? frameBgColor : '#0c0e14'} !important;
      }
      .border-slate-800, .border-slate-700, .border-slate-200, .border-slate-100, .dark\\:border-slate-800 {
        border-color: ${borderColor} !important;
      }
    `;
  } else {
    // dark mode (default)
    modeRules = `
      body, #root, .min-h-screen {
        background-color: #020617 !important;
        color: ${textPrimary} !important;
      }
      .bg-slate-50, .bg-slate-100 {
        background-color: #020617 !important;
      }
      .dark .bg-white, .dark .bg-slate-900, .dark\\:bg-slate-900 {
        background-color: ${frameBgColor} !important;
      }
      .dark .border-slate-200, .dark\\:border-slate-800 {
        border-color: ${borderColor} !important;
      }
      .dark .text-slate-900 {
        color: ${textPrimary} !important;
      }
    `;
  }

  styleTag.innerHTML = `
    /* Selection */
    ::selection, .selection\\:bg-amber-500::selection {
      background-color: ${primary} !important;
      color: #020617 !important;
    }

    /* Primary solid backgrounds */
    .bg-amber-500, .bg-amber-600, .bg-amber-400,
    button.bg-amber-500, button.bg-amber-600 {
      background-color: ${primary} !important;
      color: #ffffff !important;
    }
    .bg-amber-500 *, .bg-amber-600 *, button.bg-amber-500 * {
      color: #ffffff !important;
    }
    .hover\\:bg-amber-400:hover, .hover\\:bg-amber-500:hover, .hover\\:bg-amber-600:hover {
      background-color: ${hover} !important;
      color: #ffffff !important;
    }

    /* Primary text colors */
    .text-amber-300, .text-amber-400, .text-amber-500, .text-amber-600,
    .dark\\:text-amber-400, .dark\\:text-amber-300, .dark .text-amber-600 {
      color: ${primary} !important;
    }

    /* Application Font Colors (ألوان الخطوط على مستوى التطبيق الشاملة) */
    .text-white:not(button, button *, .bg-amber-500 *, .bg-emerald-500, .bg-emerald-500 *, [data-keep-white]),
    .text-slate-100:not(button, button *, .bg-amber-500 *, [data-keep-white]),
    .text-slate-50:not(button, button *, .bg-amber-500 *, [data-keep-white]),
    .text-gray-100:not(button, button *, .bg-amber-500 *, [data-keep-white]),
    .text-gray-50:not(button, button *, .bg-amber-500 *, [data-keep-white]),
    .dark\\:text-white:not(button, button *, .bg-amber-500 *, [data-keep-white]),
    .dark\\:text-slate-100:not(button, button *, .bg-amber-500 *, [data-keep-white]),
    .dark .text-slate-900:not(button, button *, .bg-amber-500 *, [data-keep-white]),
    .dark .text-white:not(button, button *, .bg-amber-500 *, [data-keep-white]),
    [data-font-level="primary"] {
      color: ${textPrimary} !important;
    }

    .text-slate-200,
    .text-slate-300,
    .text-gray-200,
    .text-gray-300,
    .dark\\:text-slate-200,
    .dark\\:text-slate-300,
    .dark .text-slate-800,
    .dark .text-slate-700,
    [data-font-level="secondary"] {
      color: ${textSecondary} !important;
    }

    .text-slate-400,
    .text-slate-500,
    .text-gray-400,
    .text-gray-500,
    .dark\\:text-slate-400,
    .dark\\:text-slate-500,
    .dark .text-slate-500,
    .dark .text-slate-400,
    [data-font-level="muted"] {
      color: ${textMuted} !important;
    }

    /* Borders */
    .border-amber-500, .border-amber-500\\/50, .border-amber-500\\/40, .border-amber-500\\/30, .border-amber-500\\/20 {
      border-color: ${primary} !important;
    }

    /* Transparent / Badge Backgrounds */
    .bg-amber-500\\/10, .bg-amber-500\\/15, .bg-amber-500\\/20, .bg-amber-500\\/5, .bg-amber-500\\/25, .bg-amber-500\\/30,
    .dark\\:bg-amber-500\\/10, .dark\\:bg-amber-500\\/20 {
      background-color: ${light} !important;
    }

    /* Icons and fills */
    .fill-amber-400, .fill-amber-500 {
      fill: ${primary} !important;
    }

    /* Gradients */
    .from-amber-600, .from-amber-500 {
      --tw-gradient-from: ${primary} var(--tw-gradient-from-position, ) !important;
    }
    .to-amber-700, .to-amber-600, .to-amber-500 {
      --tw-gradient-to: ${hover} var(--tw-gradient-to-position, ) !important;
    }

    /* Shadows and rings */
    .shadow-amber-500\\/20, .shadow-amber-500\\/25, .shadow-amber-500\\/30 {
      --tw-shadow-color: ${light} !important;
    }
    .ring-amber-500, .ring-amber-500\\/50 {
      --tw-ring-color: ${primary} !important;
    }

    /* Accent color overrides */
    .text-rose-500, .text-rose-400 {
      color: ${accent} !important;
    }
    .fill-rose-500 {
      fill: ${accent} !important;
    }

    /* Frames and Borders Customization (إطارات وحدود البطاقات والحاويات وشريط التنقل) */
    .border-slate-800,
    .border-slate-700,
    .border-slate-700\\/50,
    .border-slate-700\\/60,
    .border-slate-700\\/80,
    .border-slate-600,
    .dark\\:border-slate-800,
    .dark\\:border-slate-700,
    .dark\\:border-slate-800\\/80,
    .dark .border-slate-200,
    .dark .border-slate-200\\/80,
    .dark .border-slate-100 {
      border-color: ${borderColor} !important;
    }

    /* Device frame simulator & role switcher ring */
    .ring-slate-700\\/50, .ring-slate-700 {
      --tw-ring-color: ${borderColor} !important;
    }

    header.border-slate-800,
    nav.border-slate-800 {
      border-color: ${borderColor} !important;
    }

    ${borderWidth === 'thick' ? `
      .border-slate-800:not([class*="border-[10px]"]),
      .border-slate-700,
      .dark\\:border-slate-800,
      .dark\\:border-slate-700,
      .rounded-2xl.border,
      .rounded-3xl.border,
      .rounded-xl.border {
        border-width: 2px !important;
      }
    ` : borderWidth === 'thin' ? `
      .border-slate-800:not([class*="border-[10px]"]),
      .border-slate-700,
      .dark\\:border-slate-800,
      .dark\\:border-slate-700 {
        border-width: 1px !important;
      }
    ` : ''}

    ${borderGlow ? `
      .border-slate-800,
      .border-slate-700,
      .rounded-2xl.border,
      .rounded-3xl.border {
        box-shadow: 0 0 16px -2px ${calculateLightColor(borderColor, 0.45)} !important;
      }
    ` : ''}

    /* Inner Background of Frames, Cards and Containers (اللون الداخلي للإطارات والكبسولات والبطاقات) */
    .bg-slate-900,
    .bg-slate-800,
    .bg-slate-800\\/90,
    [class*="bg-slate-800/90"],
    .bg-slate-850,
    .bg-slate-850\\/90,
    [class*="bg-slate-850"],
    .dark\\:bg-slate-900,
    .dark\\:bg-slate-800,
    .dark .bg-slate-900,
    .dark .bg-slate-800,
    .dark .bg-white {
      background-color: ${frameBgColor} !important;
    }

    /* Sub-containers like the role switcher box inside the pill, image placeholders, etc. */
    .bg-slate-900\\/60,
    [class*="bg-slate-900/60"],
    .bg-slate-900\\/80,
    [class*="bg-slate-900/80"],
    .bg-slate-950\\/60,
    .bg-slate-950\\/70,
    .bg-slate-950\\/80,
    .dark\\:bg-slate-950\\/60,
    .dark\\:bg-slate-950\\/70,
    .dark\\:bg-slate-950\\/80,
    .dark .bg-slate-100,
    .dark .bg-slate-50\\/80 {
      background-color: ${calculateHoverColor(frameBgColor)} !important;
    }

    ${modeRules}
  `;
}
