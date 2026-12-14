export type CardFormatId = 'square_1_1' | 'portrait_4_5' | 'story_9_16';

export interface CardFormatSpec {
  id: CardFormatId;
  label: string;
  shortLabel: string;
  dimensionsLabel: string;
  platforms: string;
  width: number;
  height: number;
  maxBullets: number;
}

export type FrameStyleId =
  | 'clinical_double'
  | 'editorial_band'
  | 'modular_checklist'
  | 'matted_callout'
  | 'gallery_minimal';

export interface FrameStyleSpec {
  id: FrameStyleId;
  name: string;
  description: string;
}

export type FontHierarchyId = 'editorial_serif' | 'clinical_sans' | 'handbook_italic';

export interface FontHierarchySpec {
  id: FontHierarchyId;
  name: string;
  description: string;
  headlineFont: string;
  headlineWeight: string;
  headlineStyle: 'normal' | 'italic';
  bodyFont: string;
  monoFont: string;
}

export type EmblemType = 'rabbit' | 'cross' | 'shield' | 'leaf' | 'none';

export type TextAlignment = 'left' | 'center';

export type HeadlineScale = 'compact' | 'balanced' | 'impact';

export interface ColorScheme {
  id: string;
  name: string;
  background: string;
  surface: string;
  border: string;
  primaryText: string;
  secondaryText: string;
  accent: string;
  accentText: string;
  noteBg: string;
  noteText: string;
  isDark: boolean;
}

export interface CardContent {
  kicker: string;
  headline: string;
  summary: string;
  bullets: string[];
  clinicalNote: string;
  hashtags: string[];
  sourceArticleId?: string;
}

export interface CardDesign {
  format: CardFormatId;
  colorSchemeId: string;
  frameStyle: FrameStyleId;
  fontHierarchy: FontHierarchyId;
  alignment: TextAlignment;
  headlineScale: HeadlineScale;
  emblem: EmblemType;
  showIndexNumbers: boolean;
  showDisclaimer: boolean;
}

export interface BrandKit {
  clinicName: string;
  handle: string;
  tagline: string;
  disclaimer: string;
  logoDataUrl: string | null;
}

export type SocialPlatform = 'instagram' | 'facebook' | 'telegram';

export type RabbitryCategory =
  | 'Породи та селекція'
  | 'Годівля та раціон'
  | 'Утримання й клітки'
  | 'Розмноження та окріл'
  | 'Ветеринарія й вакцинація'
  | 'Сезонний догляд';

export interface VetArticle {
  id: string;
  letter: string;
  category: RabbitryCategory;
  stage: 'Молодняк' | 'Маточне стадо' | 'Усі вікові групи';
  urgency: 'Базове правило' | 'Профілактика' | 'Критично важливо';
  kicker: string;
  title: string;
  thesis: string;
  rawArticle: string;
  bullets: string[];
  clinicalNote: string;
  hashtags: string[];
  readMinutes: number;
}

export interface SavedCardDraft {
  id: string;
  savedAt: string;
  title: string;
  content: CardContent;
  design: CardDesign;
  thumbnailDataUrl?: string;
}

export type WorkspaceView = 'studio' | 'handbook' | 'brandkit' | 'saved';
