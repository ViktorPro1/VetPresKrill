import React, { useCallback, useEffect, useState } from 'react';
import { BrandKitView } from './components/BrandKitView';
import { CanvasPreview } from './components/CanvasPreview';
import { CaptionPanel } from './components/CaptionPanel';
import { CardEditorPanel } from './components/CardEditorPanel';
import { HandbookView } from './components/HandbookView';
import { SavedCardsView } from './components/SavedCardsView';
import { TopBar } from './components/TopBar';
import { DEFAULT_BRAND_KIT, VET_HANDBOOK } from './data/vetHandbook';
import {
  BrandKit,
  CardContent,
  CardDesign,
  CardFormatId,
  SavedCardDraft,
  VetArticle,
  WorkspaceView,
} from './types/vetCard';
import { exportCardBlob, renderThumbnailDataUrl } from './utils/canvasRenderer';
import { articleToCardContent } from './utils/textFormatter';

const BRAND_STORAGE_KEY = 'krilpress_brand_kit_v2';
const DRAFTS_STORAGE_KEY = 'krilpress_saved_drafts_v1';

const INITIAL_DESIGN: CardDesign = {
  format: 'square_1_1',
  colorSchemeId: 'clinical_sage',
  frameStyle: 'clinical_double',
  fontHierarchy: 'editorial_serif',
  alignment: 'left',
  headlineScale: 'balanced',
  emblem: 'rabbit',
  showIndexNumbers: true,
  showDisclaimer: true,
};

export function App() {
  const [activeView, setActiveView] = useState<WorkspaceView>('studio');
  const [design, setDesign] = useState<CardDesign>(INITIAL_DESIGN);
  const [content, setContent] = useState<CardContent>(() =>
    articleToCardContent(VET_HANDBOOK[0], INITIAL_DESIGN.format)
  );

  const [brand, setBrand] = useState<BrandKit>(() => {
    try {
      const raw = localStorage.getItem(BRAND_STORAGE_KEY);
      if (raw) return { ...DEFAULT_BRAND_KIT, ...JSON.parse(raw) };
    } catch {
      // Ignore storage error
    }
    return DEFAULT_BRAND_KIT;
  });

  const [drafts, setDrafts] = useState<SavedCardDraft[]>(() => {
    try {
      const raw = localStorage.getItem(DRAFTS_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      // Ignore storage error
    }
    return [];
  });

  const [isExporting, setIsExporting] = useState(false);
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(BRAND_STORAGE_KEY, JSON.stringify(brand));
    } catch {
      // Ignore quota error
    }
  }, [brand]);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(drafts));
    } catch {
      // Ignore quota error
    }
  }, [drafts]);

  const handleChangeFormat = useCallback((format: CardFormatId) => {
    setDesign((prev) => ({ ...prev, format }));
  }, []);

  const handleSelectArticle = useCallback(
    (article: VetArticle) => {
      setContent(articleToCardContent(article, design.format));
      setActiveView('studio');
    },
    [design.format]
  );

  const handleExport = useCallback(
    async (mimeType: 'image/png' | 'image/jpeg') => {
      setIsExporting(true);
      try {
        const blob = await exportCardBlob(content, design, brand, mimeType);
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        const ext = mimeType === 'image/png' ? 'png' : 'jpg';
        const slug = (content.headline || 'kril-card')
          .toLowerCase()
          .replace(/[^a-zа-яіїєґ0-9]+/gi, '-')
          .replace(/^-|-$/g, '')
          .slice(0, 40);
        link.href = url;
        link.download = `krilpress-${slug || 'card'}-${design.format}.${ext}`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
      } finally {
        setIsExporting(false);
      }
    },
    [content, design, brand]
  );

  const handleCopyImage = useCallback(async (): Promise<boolean> => {
    try {
      if (!navigator.clipboard || typeof ClipboardItem === 'undefined') {
        return false;
      }
      const blob = await exportCardBlob(content, design, brand, 'image/png');
      if (!blob) return false;
      await navigator.clipboard.write([
        new ClipboardItem({ 'image/png': blob }),
      ]);
      return true;
    } catch {
      return false;
    }
  }, [content, design, brand]);

  const handleSaveDraft = useCallback(async () => {
    const thumb = await renderThumbnailDataUrl(content, design, brand);
    const newDraft: SavedCardDraft = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      savedAt: new Date().toISOString(),
      title: content.headline || 'Без назви',
      content,
      design,
      thumbnailDataUrl: thumb,
    };
    setDrafts((prev) => [newDraft, ...prev]);
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 2000);
  }, [content, design, brand]);

  const handleLoadDraft = useCallback((draft: SavedCardDraft) => {
    setContent(draft.content);
    setDesign(draft.design);
    setActiveView('studio');
  }, []);

  const handleDuplicateDraft = useCallback((draft: SavedCardDraft) => {
    const copy: SavedCardDraft = {
      ...draft,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      savedAt: new Date().toISOString(),
      title: `${draft.title} (копія)`,
    };
    setDrafts((prev) => [copy, ...prev]);
  }, []);

  const handleDeleteDraft = useCallback((id: string) => {
    setDrafts((prev) => prev.filter((d) => d.id !== id));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onExportPng={() => handleExport('image/png')}
        isExporting={isExporting}
        savedCount={drafts.length}
      />

      <main className="flex-1">
        {activeView === 'studio' && (
          <div className="max-w-[1520px] mx-auto px-4 sm:px-6 py-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              <div className="lg:col-span-4 xl:col-span-3">
                <CardEditorPanel
                  content={content}
                  design={design}
                  onChangeContent={setContent}
                  onChangeDesign={setDesign}
                  onOpenHandbook={() => setActiveView('handbook')}
                />
              </div>

              <div className="lg:col-span-8 xl:col-span-6">
                <CanvasPreview
                  content={content}
                  design={design}
                  brand={brand}
                  onChangeFormat={handleChangeFormat}
                  onExportPng={() => handleExport('image/png')}
                  onExportJpeg={() => handleExport('image/jpeg')}
                  onCopyImage={handleCopyImage}
                  onSaveDraft={handleSaveDraft}
                  justSaved={justSaved}
                />
              </div>

              <div className="lg:col-span-12 xl:col-span-3">
                <CaptionPanel
                  content={content}
                  brand={brand}
                  onUpdateHashtags={(hashtags) =>
                    setContent((prev) => ({ ...prev, hashtags }))
                  }
                />
              </div>
            </div>
          </div>
        )}

        {activeView === 'handbook' && (
          <HandbookView onSelectArticle={handleSelectArticle} />
        )}

        {activeView === 'brandkit' && (
          <BrandKitView brand={brand} onSaveBrand={setBrand} />
        )}

        {activeView === 'saved' && (
          <SavedCardsView
            drafts={drafts}
            onLoadDraft={handleLoadDraft}
            onDuplicateDraft={handleDuplicateDraft}
            onDeleteDraft={handleDeleteDraft}
            onGoToStudio={() => setActiveView('studio')}
          />
        )}
      </main>
    </div>
  );
}

export default App;
