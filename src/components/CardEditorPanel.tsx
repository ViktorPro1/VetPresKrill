import React, { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  BookOpen,
  Plus,
  Trash2,
  Wand2,
} from 'lucide-react';
import {
  CARD_FORMATS,
  COLOR_SCHEMES,
  FONT_HIERARCHIES,
  FRAME_STYLES,
  VET_HANDBOOK,
} from '../data/vetHandbook';
import {
  CardContent,
  CardDesign,
  EmblemType,
  HeadlineScale,
  VetArticle,
} from '../types/vetCard';
import { formatRawTextToCardContent } from '../utils/textFormatter';

interface CardEditorPanelProps {
  content: CardContent;
  design: CardDesign;
  onChangeContent: (next: CardContent) => void;
  onChangeDesign: (next: CardDesign) => void;
  onOpenHandbook: () => void;
}

const EMBLEM_OPTIONS: { id: EmblemType; label: string }[] = [
  { id: 'rabbit', label: 'Кролик' },
  { id: 'cross', label: 'Ветхрест' },
  { id: 'shield', label: 'Біобезпека' },
  { id: 'leaf', label: 'Раціон' },
  { id: 'none', label: 'Без знаку' },
];

const SCALE_OPTIONS: { id: HeadlineScale; label: string }[] = [
  { id: 'compact', label: 'Компакт' },
  { id: 'balanced', label: 'Баланс' },
  { id: 'impact', label: 'Акцент' },
];

export const CardEditorPanel: React.FC<CardEditorPanelProps> = ({
  content,
  design,
  onChangeContent,
  onChangeDesign,
  onOpenHandbook,
}) => {
  const [activeTab, setActiveTab] = useState<'content' | 'design'>('content');
  const [rawInput, setRawInput] = useState('');
  const [showFormatterBox, setShowFormatterBox] = useState(false);

  const activeFormat =
    CARD_FORMATS.find((f) => f.id === design.format) ?? CARD_FORMATS[0];

  const handleLoadQuickArticle = (articleId: string) => {
    const found: VetArticle | undefined = VET_HANDBOOK.find(
      (a) => a.id === articleId
    );
    if (!found) return;
    onChangeContent({
      kicker: found.kicker,
      headline: found.title,
      summary: found.thesis,
      bullets: found.bullets.slice(0, activeFormat.maxBullets),
      clinicalNote: found.clinicalNote,
      hashtags: found.hashtags,
      sourceArticleId: found.id,
    });
  };

  const handleFormatRawText = () => {
    if (!rawInput.trim()) return;
    const parsed = formatRawTextToCardContent(rawInput, design.format);
    onChangeContent(parsed);
    setShowFormatterBox(false);
  };

  const handleBulletChange = (idx: number, val: string) => {
    const nextBullets = [...content.bullets];
    nextBullets[idx] = val;
    onChangeContent({ ...content, bullets: nextBullets });
  };

  const handleAddBullet = () => {
    if (content.bullets.length >= activeFormat.maxBullets) return;
    onChangeContent({
      ...content,
      bullets: [...content.bullets, ''],
    });
  };

  const handleRemoveBullet = (idx: number) => {
    const nextBullets = content.bullets.filter((_, i) => i !== idx);
    onChangeContent({ ...content, bullets: nextBullets });
  };

  return (
    <aside className="bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden">
      {/* Segmented Switcher */}
      <div className="p-3 border-b border-slate-200 bg-white">
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('content')}
            className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer ${
              activeTab === 'content'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Текст і форматування
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('design')}
            className={`py-2 px-3 text-xs font-semibold rounded-md transition-colors duration-150 whitespace-nowrap cursor-pointer ${
              activeTab === 'design'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Схеми, шрифти й рамки
          </button>
        </div>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="p-4 space-y-5 overflow-y-auto max-h-[calc(100vh-180px)]">
        {activeTab === 'content' ? (
          <>
            {/* Quick Handbook Picker + Raw Text Formatter Toggle */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="quick-article-select"
                  className="text-xs font-semibold text-slate-700"
                >
                  Теза з довідника
                </label>
                <button
                  type="button"
                  onClick={onOpenHandbook}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Увесь довідник</span>
                </button>
              </div>
              <select
                id="quick-article-select"
                value={content.sourceArticleId || ''}
                onChange={(e) => handleLoadQuickArticle(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-teal-700"
              >
                <option value="" disabled>
                  Оберіть готову тему…
                </option>
                {VET_HANDBOOK.map((article) => (
                  <option key={article.id} value={article.id}>
                    {article.letter} · {article.category} — {article.title}
                  </option>
                ))}
              </select>

              <button
                type="button"
                onClick={() => setShowFormatterBox((prev) => !prev)}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-teal-800 bg-teal-50 hover:bg-teal-100 rounded-lg transition-colors duration-150 cursor-pointer"
              >
                <Wand2 className="w-3.5 h-3.5" />
                <span>
                  {showFormatterBox
                    ? 'Сховати локальний форматер'
                    : 'Вставити власний текст або статтю'}
                </span>
              </button>

              {showFormatterBox && (
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
                  <label
                    htmlFor="raw-article-input"
                    className="block text-xs font-medium text-slate-600"
                  >
                    Вставте абзац чи нотатку — програма автоматично виділить заголовок, тезу та пункти:
                  </label>
                  <textarea
                    id="raw-article-input"
                    rows={4}
                    value={rawInput}
                    onChange={(e) => setRawInput(e.target.value)}
                    placeholder="Наприклад: Чому кролям не можна давати мокру свіжоскошену траву. Підв’ялюйте зелень у тіні 4–6 годин..."
                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-teal-700 resize-y"
                  />
                  <button
                    type="button"
                    onClick={handleFormatRawText}
                    disabled={!rawInput.trim()}
                    className="w-full py-2 px-3 text-xs font-semibold text-white bg-teal-700 hover:bg-teal-800 disabled:opacity-50 rounded-lg transition-colors cursor-pointer"
                  >
                    Розкласти на картку локально
                  </button>
                </div>
              )}
            </div>

            <hr className="border-slate-200" />

            {/* Structured Content Fields */}
            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="card-kicker"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Надзаголовок (рубрика)
                </label>
                <input
                  id="card-kicker"
                  type="text"
                  value={content.kicker}
                  onChange={(e) =>
                    onChangeContent({ ...content, kicker: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-teal-700"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="card-headline"
                    className="text-xs font-semibold text-slate-700"
                  >
                    Головний заголовок
                  </label>
                  <span className="text-xs text-slate-400 tabular-nums">
                    {content.headline.length}/95
                  </span>
                </div>
                <textarea
                  id="card-headline"
                  rows={2}
                  value={content.headline}
                  onChange={(e) =>
                    onChangeContent({ ...content, headline: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm font-semibold bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-teal-700 resize-none"
                />
              </div>

              <div>
                <label
                  htmlFor="card-summary"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Ключова теза
                </label>
                <textarea
                  id="card-summary"
                  rows={2}
                  value={content.summary}
                  onChange={(e) =>
                    onChangeContent({ ...content, summary: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-teal-700 resize-y"
                />
              </div>

              {/* Dynamic Bullets */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">
                    Пункти памʼятки ({content.bullets.length}/{activeFormat.maxBullets})
                  </span>
                  {content.bullets.length < activeFormat.maxBullets && (
                    <button
                      type="button"
                      onClick={handleAddBullet}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Додати</span>
                    </button>
                  )}
                </div>

                {content.bullets.map((bullet, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    <span className="mt-2.5 text-xs font-mono font-semibold text-slate-400 tabular-nums w-5 shrink-0">
                      0{idx + 1}
                    </span>
                    <textarea
                      rows={2}
                      value={bullet}
                      onChange={(e) => handleBulletChange(idx, e.target.value)}
                      placeholder={`Пункт ${idx + 1}…`}
                      className="flex-1 px-3 py-1.5 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-teal-700 resize-none"
                    />
                    <button
                      type="button"
                      aria-label={`Видалити пункт ${idx + 1}`}
                      onClick={() => handleRemoveBullet(idx)}
                      className="mt-2 p-1.5 text-slate-400 hover:text-red-600 rounded-md transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label
                  htmlFor="card-note"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Клінічна примітка (акцентний блок унизу)
                </label>
                <textarea
                  id="card-note"
                  rows={2}
                  value={content.clinicalNote}
                  onChange={(e) =>
                    onChangeContent({
                      ...content,
                      clinicalNote: e.target.value,
                    })
                  }
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-teal-700 resize-none"
                />
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Color Schemes */}
            <div className="space-y-2.5">
              <span className="block text-xs font-semibold text-slate-700">
                Кольорова схема
              </span>
              <div className="grid grid-cols-2 gap-2">
                {COLOR_SCHEMES.map((scheme) => {
                  const active = scheme.id === design.colorSchemeId;
                  return (
                    <button
                      key={scheme.id}
                      type="button"
                      onClick={() =>
                        onChangeDesign({ ...design, colorSchemeId: scheme.id })
                      }
                      className={`p-2.5 text-left rounded-lg border transition-colors duration-150 cursor-pointer ${
                        active
                          ? 'border-teal-700 bg-teal-50/50'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <span
                          className="w-4 h-4 rounded-sm border border-black/10"
                          style={{ backgroundColor: scheme.background }}
                        />
                        <span
                          className="w-4 h-4 rounded-sm border border-black/10"
                          style={{ backgroundColor: scheme.accent }}
                        />
                        <span
                          className="w-4 h-4 rounded-sm border border-black/10"
                          style={{ backgroundColor: scheme.primaryText }}
                        />
                      </div>
                      <span className="block text-xs font-semibold text-slate-800 truncate">
                        {scheme.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <hr className="border-slate-200" />

            {/* Frame Styles */}
            <div className="space-y-2.5">
              <span className="block text-xs font-semibold text-slate-700">
                Брендована рамка (HTML5 Canvas)
              </span>
              <div className="space-y-1.5">
                {FRAME_STYLES.map((frame) => {
                  const active = frame.id === design.frameStyle;
                  return (
                    <button
                      key={frame.id}
                      type="button"
                      onClick={() =>
                        onChangeDesign({ ...design, frameStyle: frame.id })
                      }
                      className={`w-full px-3 py-2 text-left rounded-lg border transition-colors duration-150 cursor-pointer ${
                        active
                          ? 'border-teal-700 bg-teal-50/60'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <span className="block text-xs font-semibold text-slate-900">
                        {frame.name}
                      </span>
                      <span className="block text-xs text-slate-500 mt-0.5">
                        {frame.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <hr className="border-slate-200" />

            {/* Typography Hierarchy */}
            <div className="space-y-2.5">
              <span className="block text-xs font-semibold text-slate-700">
                Шрифтова ієрархія
              </span>
              <div className="space-y-1.5">
                {FONT_HIERARCHIES.map((font) => {
                  const active = font.id === design.fontHierarchy;
                  return (
                    <button
                      key={font.id}
                      type="button"
                      onClick={() =>
                        onChangeDesign({ ...design, fontHierarchy: font.id })
                      }
                      className={`w-full px-3 py-2 text-left rounded-lg border flex items-center justify-between gap-2 transition-colors duration-150 cursor-pointer ${
                        active
                          ? 'border-teal-700 bg-teal-50/60'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <span className="text-xs font-semibold text-slate-900">
                        {font.name}
                      </span>
                      <span className="text-xs text-slate-500 font-mono">
                        {font.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <hr className="border-slate-200" />

            {/* Alignment, Scale, Emblem, Toggles */}
            <div className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Вирівнювання
                  </span>
                  <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
                    <button
                      type="button"
                      onClick={() =>
                        onChangeDesign({ ...design, alignment: 'left' })
                      }
                      className={`py-1.5 flex items-center justify-center rounded-md text-xs font-medium cursor-pointer ${
                        design.alignment === 'left'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600'
                      }`}
                      aria-label="Вирівняти ліворуч"
                    >
                      <AlignLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeDesign({ ...design, alignment: 'center' })
                      }
                      className={`py-1.5 flex items-center justify-center rounded-md text-xs font-medium cursor-pointer ${
                        design.alignment === 'center'
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600'
                      }`}
                      aria-label="Вирівняти по центру"
                    >
                      <AlignCenter className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Масштаб заголовка
                  </span>
                  <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                    {SCALE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onChangeDesign({ ...design, headlineScale: opt.id })
                        }
                        className={`py-1.5 px-1 text-[11px] font-semibold rounded-md whitespace-nowrap cursor-pointer ${
                          design.headlineScale === opt.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Векторна емблема (якщо без власного лого)
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {EMBLEM_OPTIONS.map((em) => (
                    <button
                      key={em.id}
                      type="button"
                      onClick={() =>
                        onChangeDesign({ ...design, emblem: em.id })
                      }
                      className={`px-2.5 py-1.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                        design.emblem === em.id
                          ? 'border-teal-700 bg-teal-50 text-teal-800'
                          : 'border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      {em.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-xs font-medium text-slate-700">
                    Нумерація пунктів (01, 02, 03)
                  </span>
                  <input
                    type="checkbox"
                    checked={design.showIndexNumbers}
                    onChange={(e) =>
                      onChangeDesign({
                        ...design,
                        showIndexNumbers: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-teal-700 rounded cursor-pointer"
                  />
                </label>

                <label className="flex items-center justify-between gap-3 cursor-pointer">
                  <span className="text-xs font-medium text-slate-700">
                    Показувати медичний дисклеймер унизу
                  </span>
                  <input
                    type="checkbox"
                    checked={design.showDisclaimer}
                    onChange={(e) =>
                      onChangeDesign({
                        ...design,
                        showDisclaimer: e.target.checked,
                      })
                    }
                    className="w-4 h-4 accent-teal-700 rounded cursor-pointer"
                  />
                </label>
              </div>
            </div>
          </>
        )}
      </div>
    </aside>
  );
};
