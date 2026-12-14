import React, { useRef, useState } from 'react';
import { Check, RotateCcw, Upload, X } from 'lucide-react';
import { DEFAULT_BRAND_KIT } from '../data/vetHandbook';
import { BrandKit } from '../types/vetCard';

interface BrandKitViewProps {
  brand: BrandKit;
  onSaveBrand: (next: BrandKit) => void;
}

export const BrandKitView: React.FC<BrandKitViewProps> = ({
  brand,
  onSaveBrand,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleField = (key: keyof BrandKit, value: string | null) => {
    onSaveBrand({ ...brand, [key]: value });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1500);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleField('logoDataUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleReset = () => {
    onSaveBrand(DEFAULT_BRAND_KIT);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1500);
  };

  return (
    <div className="max-w-[920px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1.5">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Підпис і логотип для карток
          </h1>
          <p className="text-sm sm:text-base text-slate-600">
            Задайте один раз назву проєкту, посилання на платформу та логотип — вони автоматично накладатимуться на рамку картки й додаватимуться до тексту дописів.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {savedNotice && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700">
              <Check className="w-3.5 h-3.5" />
              <span>Збережено локально</span>
            </span>
          )}
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Типові налаштування</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Form */}
        <div className="md:col-span-2 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div>
            <label
              htmlFor="brand-name"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Назва платформи, ферми або проєкту
            </label>
            <input
              id="brand-name"
              type="text"
              value={brand.clinicName}
              onChange={(e) => handleField('clinicName', e.target.value)}
              placeholder="Кролівництво від А до Я"
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-teal-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="brand-handle"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Посилання на платформу або @нікнейм
              </label>
              <input
                id="brand-handle"
                type="text"
                value={brand.handle}
                onChange={(e) => handleField('handle', e.target.value)}
                placeholder="https://rabbit-farming-from-a-to-z-react.vercel.app"
                className="w-full px-3.5 py-2.5 text-sm font-mono bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-teal-700"
              />
            </div>

            <div>
              <label
                htmlFor="brand-tagline"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Короткий опис або слоган
              </label>
              <input
                id="brand-tagline"
                type="text"
                value={brand.tagline}
                onChange={(e) => handleField('tagline', e.target.value)}
                placeholder="Практичний довідник, годівля, клітки та ветеринарія"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="brand-disclaimer"
              className="block text-xs font-semibold text-slate-700 mb-1.5"
            >
              Медичний дисклеймер у нижньому колонтитулі картки
            </label>
            <textarea
              id="brand-disclaimer"
              rows={2}
              value={brand.disclaimer}
              onChange={(e) => handleField('disclaimer', e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-teal-700 resize-none"
            />
          </div>
        </div>

        {/* Logo Upload & Preview */}
        <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900">
              Логотип для шапки картки
            </h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              Завантажте квадратний PNG, SVG або JPG (до 2 МБ). Якщо логотип не завантажено, на картці малюється обрана векторна емблема.
            </p>

            <div className="pt-2">
              {brand.logoDataUrl ? (
                <div className="flex items-center gap-4">
                  <img
                    src={brand.logoDataUrl}
                    alt="Логотип клініки"
                    className="w-16 h-16 rounded-xl object-cover border border-slate-200"
                  />
                  <button
                    type="button"
                    onClick={() => handleField('logoDataUrl', null)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 rounded-lg transition-colors cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>Прибрати лого</span>
                  </button>
                </div>
              ) : (
                <div className="h-24 border border-dashed border-slate-300 rounded-xl flex items-center justify-center text-xs text-slate-400">
                  Використовується векторний знак
                </div>
              )}
            </div>
          </div>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Завантажити логотип</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
