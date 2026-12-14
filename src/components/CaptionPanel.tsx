import React, { useEffect, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { BrandKit, CardContent, SocialPlatform } from '../types/vetCard';
import { generateSocialCaption } from '../utils/textFormatter';

interface CaptionPanelProps {
  content: CardContent;
  brand: BrandKit;
  onUpdateHashtags: (tags: string[]) => void;
}

const PLATFORMS: { id: SocialPlatform; label: string; limit: number }[] = [
  { id: 'instagram', label: 'Instagram', limit: 2200 },
  { id: 'facebook', label: 'Facebook', limit: 5000 },
  { id: 'telegram', label: 'Telegram', limit: 4096 },
];

export const CaptionPanel: React.FC<CaptionPanelProps> = ({
  content,
  brand,
  onUpdateHashtags,
}) => {
  const [platform, setPlatform] = useState<SocialPlatform>('instagram');
  const [isCustomEdited, setIsCustomEdited] = useState(false);
  const [captionText, setCaptionText] = useState('');
  const [copied, setCopied] = useState(false);

  const autoCaption = generateSocialCaption(content, brand, platform);

  useEffect(() => {
    if (!isCustomEdited) {
      setCaptionText(autoCaption);
    }
  }, [autoCaption, isCustomEdited]);

  const activePlatformMeta =
    PLATFORMS.find((p) => p.id === platform) ?? PLATFORMS[0];

  const handlePlatformSwitch = (nextPlatform: SocialPlatform) => {
    setPlatform(nextPlatform);
    setIsCustomEdited(false);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(captionText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const handleHashtagsInput = (raw: string) => {
    const parsed = raw
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));
    onUpdateHashtags(parsed);
    setIsCustomEdited(false);
  };

  return (
    <aside className="bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-3">
        <h2 className="text-sm font-bold text-slate-900">
          Супровідний текст допису
        </h2>
        {isCustomEdited && (
          <button
            type="button"
            onClick={() => {
              setIsCustomEdited(false);
              setCaptionText(autoCaption);
            }}
            className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Оновити автотекст</span>
          </button>
        )}
      </div>

      <div className="p-4 flex-1 flex flex-col gap-4">
        {/* Platform Tabs */}
        <div
          role="group"
          aria-label="Платформа публікації"
          className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg"
        >
          {PLATFORMS.map((p) => {
            const active = p.id === platform;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => handlePlatformSwitch(p.id)}
                className={`py-1.5 px-2 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {p.label}
              </button>
            );
          })}
        </div>

        {/* Editable Caption Area */}
        <div className="flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="social-caption-textarea"
              className="text-xs font-medium text-slate-600"
            >
              Готовий шаблон для {activePlatformMeta.label}
            </label>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {captionText.length} / {activePlatformMeta.limit}
            </span>
          </div>
          <textarea
            id="social-caption-textarea"
            rows={12}
            value={captionText}
            onChange={(e) => {
              setIsCustomEdited(true);
              setCaptionText(e.target.value);
            }}
            className="w-full flex-1 min-h-[260px] px-3 py-2.5 text-sm leading-relaxed bg-slate-50/70 border border-slate-200 rounded-lg text-slate-800 focus:bg-white focus:outline-none focus:border-teal-700 resize-y"
          />
        </div>

        {/* Hashtags editor */}
        {platform !== 'telegram' && (
          <div>
            <label
              htmlFor="caption-hashtags"
              className="block text-xs font-semibold text-slate-700 mb-1"
            >
              Хештеги (через пробіл)
            </label>
            <input
              id="caption-hashtags"
              type="text"
              value={content.hashtags.join(' ')}
              onChange={(e) => handleHashtagsInput(e.target.value)}
              className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-lg text-slate-700 focus:outline-none focus:border-teal-700"
            />
          </div>
        )}

        {/* Copy CTA */}
        <button
          type="button"
          onClick={handleCopy}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors duration-150 cursor-pointer"
        >
          {copied ? (
            <>
              <Check className="w-4 h-4 text-teal-400" />
              <span>Текст скопійовано</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4" />
              <span>Копіювати текст допису</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
};
