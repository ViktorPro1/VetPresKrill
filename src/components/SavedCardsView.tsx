import React from 'react';
import { ArrowUpRight, Copy, Trash2 } from 'lucide-react';
import { CARD_FORMATS } from '../data/vetHandbook';
import { SavedCardDraft } from '../types/vetCard';

interface SavedCardsViewProps {
  drafts: SavedCardDraft[];
  onLoadDraft: (draft: SavedCardDraft) => void;
  onDuplicateDraft: (draft: SavedCardDraft) => void;
  onDeleteDraft: (id: string) => void;
  onGoToStudio: () => void;
}

export const SavedCardsView: React.FC<SavedCardsViewProps> = ({
  drafts,
  onLoadDraft,
  onDuplicateDraft,
  onDeleteDraft,
  onGoToStudio,
}) => {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="border-b border-slate-200 pb-6 space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
          Збережені макети карток
        </h1>
        <p className="text-sm sm:text-base text-slate-600">
          Ваші шаблони та чернетки зберігаються локально у браузері для швидкого повторного використання.
        </p>
      </div>

      {drafts.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-12 text-center space-y-4">
          <div className="space-y-1">
            <h2 className="text-base font-bold text-slate-900">
              Поки що немає збережених макетів
            </h2>
            <p className="text-sm text-slate-500 max-w-md mx-auto">
              Налаштуйте текст та кольорову схему у студії і натисніть «Зберегти макет», щоб швидко повертатися до серійних публікацій.
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToStudio}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors cursor-pointer"
          >
            <span>Перейти до студії</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {drafts.map((draft) => {
            const fmt =
              CARD_FORMATS.find((f) => f.id === draft.design.format) ??
              CARD_FORMATS[0];
            const dateLabel = new Date(draft.savedAt).toLocaleDateString(
              'uk-UA',
              {
                day: '2-digit',
                month: 'short',
                hour: '2-digit',
                minute: '2-digit',
              }
            );

            return (
              <article
                key={draft.id}
                className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between"
              >
                <div className="aspect-square bg-slate-100 flex items-center justify-center overflow-hidden border-b border-slate-200 p-4">
                  {draft.thumbnailDataUrl ? (
                    <img
                      src={draft.thumbnailDataUrl}
                      alt={draft.title}
                      className="max-h-full max-w-full object-contain rounded shadow-sm"
                    />
                  ) : (
                    <div className="text-xs text-slate-400">
                      Мініатюра недоступна
                    </div>
                  )}
                </div>

                <div className="p-4 space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                      <span>{fmt.shortLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{dateLabel}</span>
                    </div>
                    <h2 className="text-sm font-bold text-slate-900 line-clamp-2">
                      {draft.title}
                    </h2>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => onLoadDraft(draft)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-teal-700 rounded-lg transition-colors cursor-pointer"
                    >
                      <span>Відкрити</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label="Дублювати макет"
                        onClick={() => onDuplicateDraft(draft)}
                        className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
                      >
                        <Copy className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Видалити макет"
                        onClick={() => onDeleteDraft(draft.id)}
                        className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
