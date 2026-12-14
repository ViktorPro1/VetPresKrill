import React, { useEffect, useRef, useState } from 'react';
import { Bookmark, Check, Copy, Download } from 'lucide-react';
import { CARD_FORMATS } from '../data/vetHandbook';
import { BrandKit, CardContent, CardDesign, CardFormatId } from '../types/vetCard';
import { renderVetCardToCanvas } from '../utils/canvasRenderer';

interface CanvasPreviewProps {
  content: CardContent;
  design: CardDesign;
  brand: BrandKit;
  onChangeFormat: (format: CardFormatId) => void;
  onExportPng: () => void;
  onExportJpeg: () => void;
  onCopyImage: () => Promise<boolean>;
  onSaveDraft: () => void;
  justSaved: boolean;
}

export const CanvasPreview: React.FC<CanvasPreviewProps> = ({
  content,
  design,
  brand,
  onChangeFormat,
  onExportPng,
  onExportJpeg,
  onCopyImage,
  onSaveDraft,
  justSaved,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [copiedImg, setCopiedImg] = useState(false);

  const activeFormat =
    CARD_FORMATS.find((f) => f.id === design.format) ?? CARD_FORMATS[0];

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    renderVetCardToCanvas({
      canvas,
      content,
      design,
      brand,
      scale: 1,
    }).catch(() => {
      if (!cancelled) {
        // Silent fallback if render interrupted
      }
    });

    return () => {
      cancelled = true;
    };
  }, [content, design, brand]);

  const handleCopyClick = async () => {
    const ok = await onCopyImage();
    if (ok) {
      setCopiedImg(true);
      setTimeout(() => setCopiedImg(false), 2000);
    }
  };

  // Determine container aspect framing so all 3 formats fit comfortably inside desktop viewport
  const stageMaxWidthClass =
    design.format === 'story_9_16'
      ? 'max-w-[300px] sm:max-w-[330px]'
      : design.format === 'portrait_4_5'
      ? 'max-w-[400px] sm:max-w-[420px]'
      : 'max-w-[460px] sm:max-w-[490px]';

  return (
    <section
      aria-label="Попередній перегляд картки на HTML5 Canvas"
      className="flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      {/* Studio format bar */}
      <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-white">
        <div
          role="group"
          aria-label="Формат картки"
          className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg"
        >
          {CARD_FORMATS.map((fmt) => {
            const active = fmt.id === design.format;
            return (
              <button
                key={fmt.id}
                type="button"
                onClick={() => onChangeFormat(fmt.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {fmt.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="text-xs text-slate-500 flex items-center gap-2 tabular-nums">
          <span className="font-mono font-medium text-slate-700">
            {activeFormat.dimensionsLabel}
          </span>
          <span aria-hidden="true">·</span>
          <span className="hidden sm:inline">{activeFormat.platforms}</span>
        </div>
      </div>

      {/* Live Canvas Stage */}
      <div className="canvas-stage-bg flex-1 flex items-center justify-center p-5 sm:p-8 min-h-[460px]">
        <div
          className={`w-full ${stageMaxWidthClass} transition-all duration-200 ease-out shadow-lg rounded-md overflow-hidden bg-white`}
        >
          <canvas
            ref={canvasRef}
            className="w-full h-auto block"
            aria-label={`Попередній перегляд картки: ${content.headline}`}
          />
        </div>
      </div>

      {/* Bottom Action Bar */}
      <div className="px-4 py-3 border-t border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onSaveDraft}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
        >
          {justSaved ? (
            <>
              <Check className="w-3.5 h-3.5 text-teal-700" />
              <span className="text-teal-800">Збережено</span>
            </>
          ) : (
            <>
              <Bookmark className="w-3.5 h-3.5" />
              <span>Зберегти макет</span>
            </>
          )}
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopyClick}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copiedImg ? (
              <>
                <Check className="w-3.5 h-3.5 text-teal-700" />
                <span className="text-teal-800">Скопійовано</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Копіювати PNG</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onExportJpeg}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>JPEG</span>
          </button>

          <button
            type="button"
            onClick={onExportPng}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>PNG</span>
          </button>
        </div>
      </div>
    </section>
  );
};
