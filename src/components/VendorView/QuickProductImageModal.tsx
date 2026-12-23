import React, { useState } from 'react';
import { Product } from '../../types';
import { useApp } from '../../context/AppContext';
import { ProductImageUploader } from './ProductImageUploader';
import { Camera, X, CheckCircle2, Package, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface QuickProductImageModalProps {
  product: Product;
  onClose: () => void;
}

export const QuickProductImageModal: React.FC<QuickProductImageModalProps> = ({
  product,
  onClose,
}) => {
  const { activeVendor, updateProduct, addToast } = useApp();
  const [selectedImage, setSelectedImage] = useState(product.image);
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedImage.trim()) {
      addToast('error', 'الصورة مطلوبة', 'يرجى اختيار صورة للمنتج أولاً');
      return;
    }

    if (activeVendor && product.vendorId !== activeVendor.id) {
      addToast(
        'error',
        'ممنوع التعديل ⛔',
        'لا تملك صلاحية تعديل صورة منتج يتبع متجر مورد آخر.'
      );
      onClose();
      return;
    }

    setIsSaving(true);
    updateProduct(product.id, {
      image: selectedImage.trim(),
    });

    addToast(
      'success',
      'تم تحديث صورة المنتج',
      `تم حفظ وتحديث صورة "${product.name}" بنجاح وتحديث ظهورها في المتجر.`
    );
    setIsSaving(false);
    onClose();
  };

  const hasChanged = selectedImage !== product.image;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative text-right p-5 space-y-4"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-slate-900 dark:text-white">
                  تعديل صورة المنتج
                </h3>
                <span className="bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold text-[10px] px-2 py-0.5 rounded-full">
                  تعديل فوري
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                المنتج: <span className="font-bold text-slate-800 dark:text-slate-200">{product.name}</span> ({product.price} ر.س)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Product Brief Card */}
        <div className="bg-slate-50 dark:bg-slate-800/50 p-3 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 flex items-center justify-between text-xs">
          <div className="flex items-center gap-2.5">
            <img
              src={product.image}
              alt={product.name}
              className="w-10 h-10 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
              referrerPolicy="no-referrer"
            />
            <div>
              <span className="text-[10px] text-slate-400 block">الصورة الحالية في المتجر:</span>
              <span className="font-bold text-slate-700 dark:text-slate-300">
                {product.image.startsWith('data:image') ? 'مرفوعة من الجهاز' : 'رابط إنترنت'}
              </span>
            </div>
          </div>

          {hasChanged && (
            <span className="text-[11px] font-black text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 px-2 py-1 rounded-lg border border-amber-300 dark:border-amber-700/60 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              توجد تغييرات غير محفوظة
            </span>
          )}
        </div>

        {/* The Rich Image Uploader Component */}
        <ProductImageUploader
          currentImage={selectedImage}
          onImageChange={(newImg) => setSelectedImage(newImg)}
          label="اختر صورة جديدة من جهازك أو من الإنترنت"
        />

        {/* Actions */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className={`flex-1 font-extrabold py-3 px-4 rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-lg transition-all ${
              hasChanged
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-emerald-600 hover:text-white'
            }`}
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>حفظ الصورة الجديدة وتحديث المنتج</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="py-3 px-4 rounded-2xl text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
          >
            إلغاء
          </button>
        </div>
      </motion.div>
    </div>
  );
};
