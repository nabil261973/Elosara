import React, { useState, useRef } from 'react';
import {
  Upload,
  Globe,
  Sparkles,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Camera,
  RefreshCw,
  Image as ImageIcon,
  Check,
  Info
} from 'lucide-react';

interface ProductImageUploaderProps {
  currentImage: string;
  onImageChange: (newImageUrl: string) => void;
  label?: string;
}

// Preset food and artisan product categories for quick 1-click selection
const PRESET_GALLERIES = [
  {
    category: 'أطباق وأكلات شعبية',
    items: [
      {
        name: 'جريش نجدي بالمسمنة',
        url: 'https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'كبسة لحم حاشي بالزعفران',
        url: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'مرقوق بلدي بالخضار واللحم',
        url: 'https://images.unsplash.com/photo-1604382355076-af4b0eb60143?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'قرصان بالمرق واللحم الطازج',
        url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'سليق طائفي بالدجاج والمستكة',
        url: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=80',
      },
    ],
  },
  {
    category: 'حلويات ومعجنات بيتية',
    items: [
      {
        name: 'معمول بالتمر والسمسم الفاخر',
        url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'كليجا قصيمية بالدبس والهيل',
        url: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'بسبوسة بالقشطة واللوز',
        url: 'https://images.unsplash.com/photo-1579372786545-d24232daf58c?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'سينابون منزلي طري بالصوص',
        url: 'https://images.unsplash.com/photo-1509365465985-25d11c17e812?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'حنيني سكري مع الزبدة',
        url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
      },
    ],
  },
  {
    category: 'مقبلات ومفرزنات رمضانية',
    items: [
      {
        name: 'سمبوسة لحم وجبن مقرمشة',
        url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'ورق عنب بدبس الرمان والليمون',
        url: 'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'كبة شامية مقلية بالصنوبر',
        url: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'رولات مسخن دجاج بزيت الزيتون',
        url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?auto=format&fit=crop&w=800&q=80',
      },
    ],
  },
  {
    category: 'بهارات وعسل ومشروبات وحرف',
    items: [
      {
        name: 'عسل سدر بلدي طبيعي',
        url: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'بهارات مشكلة وتوابل القصيم',
        url: 'https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'قهوة سعودية بالهيل والزعفران',
        url: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
      },
      {
        name: 'بخور وعطور ومشغولات يدوية',
        url: 'https://images.unsplash.com/photo-1616949755610-8c9bbc08f138?auto=format&fit=crop&w=800&q=80',
      },
    ],
  },
];

export const ProductImageUploader: React.FC<ProductImageUploaderProps> = ({
  currentImage,
  onImageChange,
  label = 'صورة المنتج',
}) => {
  // Source tabs: 'DEVICE' | 'INTERNET' | 'PRESETS'
  const [activeTab, setActiveTab] = useState<'DEVICE' | 'INTERNET' | 'PRESETS'>(
    currentImage.startsWith('data:image') ? 'DEVICE' : 'INTERNET'
  );

  const [urlInput, setUrlInput] = useState(
    currentImage.startsWith('http') ? currentImage : ''
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [fileInfo, setFileInfo] = useState<{ name: string; sizeKb: number } | null>(null);
  const [imageLoadError, setImageLoadError] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Compress and convert image file to optimized Base64
  const processImageFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('يرجى اختيار ملف صورة صالح (JPG, PNG, WebP)');
      return;
    }

    setIsProcessing(true);
    setImageLoadError(false);

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (!result) {
        setIsProcessing(false);
        return;
      }

      // Resize/compress using canvas if the image is large
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 1200;
          let width = img.width;
          let height = img.height;

          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            // Export as JPEG with 82% quality for lightweight storage & fast load
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.82);
            onImageChange(compressedDataUrl);
            setFileInfo({
              name: file.name,
              sizeKb: Math.round(compressedDataUrl.length / 1024),
            });
          } else {
            onImageChange(result);
            setFileInfo({
              name: file.name,
              sizeKb: Math.round(file.size / 1024),
            });
          }
        } catch {
          onImageChange(result);
          setFileInfo({
            name: file.name,
            sizeKb: Math.round(file.size / 1024),
          });
        } finally {
          setIsProcessing(false);
        }
      };

      img.onerror = () => {
        setIsProcessing(false);
        alert('تعذر قراءة الصورة، يرجى المحاولة بصيغة أخرى.');
      };

      img.src = result;
    };

    reader.onerror = () => {
      setIsProcessing(false);
      alert('حدث خطأ أثناء قراءة ملف الصورة.');
    };

    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processImageFile(e.dataTransfer.files[0]);
    }
  };

  const handleApplyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    setImageLoadError(false);
    onImageChange(trimmed);
  };

  const handleSelectPreset = (url: string) => {
    setImageLoadError(false);
    setUrlInput(url);
    onImageChange(url);
  };

  const isBase64 = currentImage.startsWith('data:image');

  return (
    <div className="space-y-3 bg-slate-50 dark:bg-slate-800/60 p-3 sm:p-4 rounded-2xl border border-slate-200 dark:border-slate-700/80">
      {/* Header and Source Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-2.5">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-4 h-4 text-emerald-500" />
          <label className="text-xs font-black text-slate-900 dark:text-white">
            {label}
          </label>
          <span className="text-[10px] text-slate-400 bg-slate-200 dark:bg-slate-700 px-1.5 py-0.5 rounded-full font-bold">
            يمكنك التعديل في أي وقت
          </span>
        </div>

        {/* Source Switcher Buttons */}
        <div className="flex items-center gap-1 bg-white dark:bg-slate-900 p-1 rounded-xl border border-slate-200 dark:border-slate-700 text-[11px] font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('DEVICE')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all ${
              activeTab === 'DEVICE'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>رفع من جهازي</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('INTERNET')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all ${
              activeTab === 'INTERNET'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>رابط إنترنت</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('PRESETS')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg transition-all ${
              activeTab === 'PRESETS'
                ? 'bg-emerald-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>نماذج جاهزة</span>
          </button>
        </div>
      </div>

      {/* Main Container: Preview on one side, controls on the other */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-start">
        {/* Left/Preview Box */}
        <div className="md:col-span-5 flex flex-col gap-2">
          <div className="relative aspect-video sm:aspect-square w-full rounded-xl overflow-hidden bg-slate-900 border-2 border-slate-300 dark:border-slate-700 shadow-inner group">
            {currentImage ? (
              <img
                src={currentImage}
                alt="Product preview"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                referrerPolicy="no-referrer"
                onError={() => setImageLoadError(true)}
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 gap-1 p-4 text-center">
                <Camera className="w-8 h-8 opacity-40" />
                <span className="text-[11px]">لا توجد صورة محددة</span>
              </div>
            )}

            {/* Badges on top of preview */}
            <div className="absolute top-2 right-2 flex flex-col gap-1 items-end pointer-events-none">
              <span className="bg-slate-950/80 backdrop-blur-md text-white text-[9px] font-black px-2 py-0.5 rounded-full border border-white/20">
                {isBase64 ? '📁 مرفوعة من جهازك' : '🌐 رابط من الإنترنت'}
              </span>
              {imageLoadError && (
                <span className="bg-rose-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full flex items-center gap-1">
                  <AlertCircle className="w-2.5 h-2.5" />
                  تعذر تحميل الرابط
                </span>
              )}
            </div>

            {/* Overlay quick-action on preview */}
            <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
              <button
                type="button"
                onClick={() => {
                  if (activeTab === 'DEVICE') {
                    fileInputRef.current?.click();
                  } else {
                    setActiveTab('DEVICE');
                    setTimeout(() => fileInputRef.current?.click(), 50);
                  }
                }}
                className="bg-white hover:bg-slate-100 text-slate-900 text-[10px] font-bold px-2.5 py-1.5 rounded-lg flex items-center gap-1 shadow"
              >
                <RefreshCw className="w-3 h-3 text-emerald-600" />
                تغيير الصورة
              </button>
            </div>
          </div>

          {/* Image info bar */}
          <div className="flex items-center justify-between text-[10px] text-slate-500 px-1">
            <span>
              {isBase64
                ? fileInfo
                  ? `الحجم: ${fileInfo.sizeKb} ك.ب (${fileInfo.name})`
                  : 'تم الضغط والحفظ بنجاح'
                : 'رابط مباشر'}
            </span>
            <span className="text-emerald-600 dark:text-emerald-400 font-bold flex items-center gap-1">
              <Check className="w-3 h-3" /> جودة عالية
            </span>
          </div>
        </div>

        {/* Right/Inputs depending on activeTab */}
        <div className="md:col-span-7 space-y-2.5">
          {/* TAB 1: DEVICE UPLOAD */}
          {activeTab === 'DEVICE' && (
            <div className="space-y-2">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInputChange}
                className="hidden"
              />

              <div
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-2xl p-4 sm:p-5 text-center cursor-pointer transition-all ${
                  dragActive
                    ? 'border-emerald-500 bg-emerald-500/10 scale-[0.99]'
                    : 'border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/70 hover:border-emerald-500 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/20'
                }`}
              >
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-2">
                  {isProcessing ? (
                    <RefreshCw className="w-5 h-5 animate-spin" />
                  ) : (
                    <Upload className="w-5 h-5" />
                  )}
                </div>

                <p className="text-xs font-black text-slate-900 dark:text-white mb-1">
                  {isProcessing
                    ? 'جاري ضغط ومعالجة الصورة...'
                    : 'انقر لاختيار صورة من جهازك أو اسحبها هنا'}
                </p>
                <p className="text-[10px] text-slate-400">
                  يدعم صور الكاميرا وملفات الجوال والحاسوب (JPG, PNG, WebP) مع ضغط تلقائي للحفاظ على سرعة المتجر.
                </p>

                <div className="mt-3 flex items-center justify-center gap-2">
                  <span className="bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold px-3 py-1.5 rounded-xl inline-flex items-center gap-1.5 shadow-sm transition">
                    <Camera className="w-3.5 h-3.5" />
                    استعراض الصور بالجهاز
                  </span>
                </div>
              </div>

              {isBase64 && (
                <div className="bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/50 p-2.5 rounded-xl flex items-center justify-between text-xs text-emerald-900 dark:text-emerald-200">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    <span>تم تحميل الصورة بنجاح من جهازك وجاهزة للحفظ.</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[10px] text-emerald-700 dark:text-emerald-300 underline font-black hover:text-emerald-900"
                  >
                    استبدال بملف آخر
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: INTERNET URL */}
          {activeTab === 'INTERNET' && (
            <div className="space-y-2">
              <div>
                <label className="block text-[11px] text-slate-600 dark:text-slate-400 mb-1 font-bold">
                  أدخل رابط صورة المنتج المباشر من الإنترنت:
                </label>
                <div className="flex gap-1.5">
                  <input
                    type="url"
                    value={urlInput}
                    onChange={(e) => {
                      setUrlInput(e.target.value);
                      setImageLoadError(false);
                    }}
                    onBlur={handleApplyUrl}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyUrl();
                      }
                    }}
                    placeholder="https://example.com/food-image.jpg"
                    className="flex-1 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-slate-900 dark:text-white dir-ltr text-xs focus:ring-2 focus:ring-emerald-500 outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleApplyUrl}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-black px-3 py-2 rounded-xl text-xs flex items-center gap-1 shrink-0 transition"
                  >
                    <Check className="w-3.5 h-3.5" />
                    تطبيق
                  </button>
                </div>
              </div>

              {imageLoadError && (
                <div className="bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 p-2 rounded-xl text-[11px] text-rose-700 dark:text-rose-300 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
                  <span>
                    الرابط المدخل لا يستجيب كصورة أو يمنع التضمين، يرجى التأكد من صحة الرابط أو رفعها من جهازك مباشرة.
                  </span>
                </div>
              )}

              <div className="bg-sky-50 dark:bg-sky-950/20 border border-sky-200 dark:border-sky-800/40 p-2.5 rounded-xl text-[10px] text-sky-800 dark:text-sky-300 space-y-1">
                <div className="flex items-center gap-1 font-bold">
                  <Info className="w-3 h-3 text-sky-500" />
                  <span>نصيحة للحصول على أفضل جودة:</span>
                </div>
                <p>
                  يمكنك نسخ رابط أي صورة من الإنترنت (بصيغة jpg أو png أو webp) أو النقر على تبويب "نماذج جاهزة" لاختيار صور احترافية مناسبة للأسر المنتجة.
                </p>
              </div>
            </div>
          )}

          {/* TAB 3: PRESETS & GALLERY */}
          {activeTab === 'PRESETS' && (
            <div className="space-y-2.5">
              <p className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                اختر صورة فورية عالية الدقة بنقرة واحدة (يمكنك استبدالها في أي وقت):
              </p>

              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {PRESET_GALLERIES.map((group, gIdx) => (
                  <div key={gIdx} className="space-y-1">
                    <span className="text-[10px] font-black text-slate-500 block">
                      {group.category}:
                    </span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {group.items.map((item, iIdx) => {
                        const isSelected = currentImage === item.url;
                        return (
                          <button
                            key={iIdx}
                            type="button"
                            onClick={() => handleSelectPreset(item.url)}
                            className={`group relative text-right p-1 rounded-xl border flex items-center gap-1.5 transition-all ${
                              isSelected
                                ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 ring-1 ring-emerald-500'
                                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:border-emerald-400'
                            }`}
                          >
                            <img
                              src={item.url}
                              alt={item.name}
                              className="w-8 h-8 rounded-lg object-cover shrink-0"
                              referrerPolicy="no-referrer"
                            />
                            <span className="text-[10px] font-bold line-clamp-1 text-slate-800 dark:text-slate-200">
                              {item.name}
                            </span>
                            {isSelected && (
                              <div className="absolute top-1 left-1 bg-emerald-500 text-white rounded-full p-0.5">
                                <Check className="w-2.5 h-2.5" />
                              </div>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
