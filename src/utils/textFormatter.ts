import { CARD_FORMATS } from '../data/vetHandbook';
import {
  BrandKit,
  CardContent,
  CardFormatId,
  SocialPlatform,
  VetArticle,
} from '../types/vetCard';

export function normalizeUkrainianProse(input: string): string {
  return input
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/ - /g, ' — ')
    .replace(/ -- /g, ' — ')
    .trim();
}

export function formatRawTextToCardContent(
  rawText: string,
  formatId: CardFormatId,
  existingKicker?: string,
  existingHashtags?: string[]
): CardContent {
  const cleaned = normalizeUkrainianProse(rawText);
  const format = CARD_FORMATS.find((f) => f.id === formatId) ?? CARD_FORMATS[0];

  if (!cleaned) {
    return {
      kicker: existingKicker || 'Кролівництво від А до Я · Памʼятка',
      headline: 'Додайте тезу або оберіть тему з довідника А–Я',
      summary:
        'Вставте короткий текст чи статтю про догляд, годівлю або профілактику — локальний форматер автоматично створить структуру картки.',
      bullets: [
        'Сіно високої якості має бути в яслах цілодобово для здорового травлення.',
        'Вчасна вакцинація від міксоматозу та ВГХК захищає все поголів’я.',
      ],
      clinicalNote:
        'За відмови від корму понад 12 годин або виділень із носа невідкладно проконсультуйтеся з ветеринаром.',
      hashtags: existingHashtags?.length
        ? existingHashtags
        : ['#кролівництво', '#розведеннякролів', '#доглядзакролями'],
    };
  }

  const lines = cleaned
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const explicitBullets: string[] = [];
  const proseLines: string[] = [];

  for (const line of lines) {
    if (/^([•\-\*]|\d+[\.\)])\s+/.test(line)) {
      explicitBullets.push(line.replace(/^([•\-\*]|\d+[\.\)])\s+/, '').trim());
    } else {
      proseLines.push(line);
    }
  }

  const joinedProse = proseLines.join(' ');
  const sentences = joinedProse
    .split(/(?<=[.!?])\s+(?=[А-ЯІЇЄҐA-Z0-9«"])/)
    .map((s) => s.trim())
    .filter((s) => s.length > 6);

  let headline = '';
  let summary = '';
  let bullets: string[] = [];
  let clinicalNote = '';

  if (proseLines.length > 1 && proseLines[0].length <= 95 && !/[.!?]$/.test(proseLines[0])) {
    headline = proseLines[0];
    const remainingSentences = proseLines
      .slice(1)
      .join(' ')
      .split(/(?<=[.!?])\s+(?=[А-ЯІЇЄҐA-Z0-9«"])/)
      .map((s) => s.trim())
      .filter(Boolean);
    summary = remainingSentences[0] || '';
    bullets = explicitBullets.length > 0 ? explicitBullets : remainingSentences.slice(1);
  } else {
    const first = sentences[0] || cleaned;
    if (first.length <= 84) {
      headline = first.replace(/\.$/, '');
      summary = sentences[1] || '';
      bullets = explicitBullets.length > 0 ? explicitBullets : sentences.slice(2);
    } else {
      const splitMatch = first.match(/^(.{25,78}?)[,:—]\s+(.+)$/);
      if (splitMatch) {
        headline = splitMatch[1].trim();
        summary = capitalizeFirst(splitMatch[2].trim());
      } else {
        headline = truncateAtWord(first.replace(/\.$/, ''), 76);
        summary = sentences[1] || '';
      }
      bullets =
        explicitBullets.length > 0
          ? explicitBullets
          : sentences.slice(summary === sentences[1] ? 2 : 1);
    }
  }

  const warningIndex = bullets.findIndex((b) =>
    /(негайно|увага|важливо|терміново|заборонено|ризик|зверніться|небезпечно|не можна)/i.test(b)
  );
  if (warningIndex !== -1 && bullets.length > 2) {
    clinicalNote = bullets[warningIndex];
    bullets.splice(warningIndex, 1);
  }

  const trimmedBullets = bullets
    .slice(0, format.maxBullets)
    .map((b) => truncateAtWord(b, formatId === 'square_1_1' ? 128 : 150));

  if (!clinicalNote) {
    clinicalNote =
      'Спостерігайте за апетитом і активністю кролів щодня — раннє реагування рятує поголів’я.';
  }

  const autoMeta = detectTopicMetadata(cleaned);

  return {
    kicker: existingKicker || autoMeta.kicker,
    headline: truncateAtWord(headline, 92),
    summary: truncateAtWord(summary, 165),
    bullets: trimmedBullets,
    clinicalNote: truncateAtWord(clinicalNote, 130),
    hashtags: existingHashtags?.length ? existingHashtags : autoMeta.hashtags,
  };
}

export function articleToCardContent(article: VetArticle, formatId: CardFormatId): CardContent {
  const format = CARD_FORMATS.find((f) => f.id === formatId) ?? CARD_FORMATS[0];
  return {
    kicker: article.kicker,
    headline: article.title,
    summary: article.thesis,
    bullets: article.bullets.slice(0, format.maxBullets),
    clinicalNote: article.clinicalNote,
    hashtags: article.hashtags,
    sourceArticleId: article.id,
  };
}

export function generateSocialCaption(
  content: CardContent,
  brand: BrandKit,
  platform: SocialPlatform
): string {
  const cleanTitle = content.headline.trim();
  const cleanSummary = content.summary.trim();
  const cleanBullets = content.bullets.filter((b) => b.trim().length > 0);
  const cleanNote = content.clinicalNote.trim();
  const tags =
    content.hashtags.length > 0
      ? content.hashtags.join(' ')
      : '#кролівництво #доглядзакролями #ветпоради';

  if (platform === 'instagram') {
    const parts: string[] = [];
    parts.push(`${cleanTitle}`);
    if (cleanSummary) {
      parts.push('');
      parts.push(cleanSummary);
    }
    if (cleanBullets.length > 0) {
      parts.push('');
      parts.push('Ключові правила для крільчатника:');
      cleanBullets.forEach((b, idx) => {
        parts.push(`${idx + 1}. ${b}`);
      });
    }
    if (cleanNote) {
      parts.push('');
      parts.push(`Важливо: ${cleanNote}`);
    }
    parts.push('');
    parts.push(
      'Збережіть цю картку в закладки та поділіться з колегами-кролівниками.'
    );
    if (brand.clinicName || brand.handle) {
      parts.push(
        brand.handle.trim().startsWith('http')
          ? `${brand.clinicName ? `${brand.clinicName} — ` : ''}Платформа: ${brand.handle.trim()}`
          : `${[brand.clinicName, brand.handle].filter(Boolean).join(' · ')}`
      );
    }
    parts.push('');
    parts.push(tags);
    return parts.join('\n');
  }

  if (platform === 'facebook') {
    const parts: string[] = [];
    parts.push(`${cleanTitle}`);
    if (cleanSummary) {
      parts.push('');
      parts.push(cleanSummary);
    }
    if (cleanBullets.length > 0) {
      parts.push('');
      parts.push('Практичний чекліст:');
      cleanBullets.forEach((b) => {
        parts.push(`— ${b}`);
      });
    }
    if (cleanNote) {
      parts.push('');
      parts.push(`Примітка фахівця: ${cleanNote}`);
    }
    parts.push('');
    parts.push(
      'А як це організовано у вашому господарстві? Поділіться власним досвідом або ставте запитання в коментарях.'
    );
    if (brand.clinicName || brand.handle) {
      parts.push('');
      if (brand.clinicName) {
        parts.push(`${brand.clinicName}${brand.tagline ? ` — ${brand.tagline}` : ''}`);
      }
      if (brand.handle.trim()) {
        parts.push(
          brand.handle.trim().startsWith('http')
            ? `Повний довідник на платформі: ${brand.handle.trim()}`
            : brand.handle.trim()
        );
      }
    }
    if (brand.disclaimer) {
      parts.push(brand.disclaimer);
    }
    parts.push('');
    parts.push(tags);
    return parts.join('\n');
  }

  // Telegram
  const parts: string[] = [];
  parts.push(`**${cleanTitle}**`);
  if (content.kicker) {
    parts.push(`_${content.kicker}_`);
  }
  if (cleanSummary) {
    parts.push('');
    parts.push(cleanSummary);
  }
  if (cleanBullets.length > 0) {
    parts.push('');
    cleanBullets.forEach((b) => {
      parts.push(`• ${b}`);
    });
  }
  if (cleanNote) {
    parts.push('');
    parts.push(`**Зверніть увагу:** ${cleanNote}`);
  }
  if (brand.handle || brand.clinicName) {
    parts.push('');
    parts.push(
      brand.handle.trim().startsWith('http')
        ? `— ${brand.clinicName || 'Кролівництво від А до Я'}\n${brand.handle.trim()}`
        : `— ${[brand.clinicName, brand.handle].filter(Boolean).join(' | ')}`
    );
  }
  return parts.join('\n');
}

function capitalizeFirst(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

function truncateAtWord(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  const sliced = text.slice(0, maxLength - 1);
  const lastSpace = sliced.lastIndexOf(' ');
  const cut = lastSpace > maxLength * 0.6 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.replace(/[,:;—\-]+$/, '')}…`;
}

function detectTopicMetadata(text: string): { kicker: string; hashtags: string[] } {
  const lower = text.toLowerCase();
  if (/(сіно|корм|трава|комбікорм|раціон|вода|напуван)/.test(lower)) {
    return {
      kicker: 'Кролівництво А–Я · Годівля та раціон',
      hashtags: ['#годівлякролів', '#сінодлякролів', '#кролівництво', '#раціонкроля'],
    };
  }
  if (/(окріл|маточник|кроленя|відсаджен|самка|самець|пород)/.test(lower)) {
    return {
      kicker: 'Кролівництво А–Я · Розмноження й селекція',
      hashtags: ['#розведеннякролів', '#окріл', '#кроленята', '#породикролів'],
    };
  }
  if (/(клітк|вентиляц|зима|спека|температур|дезінфекц|трапик)/.test(lower)) {
    return {
      kicker: 'Кролівництво А–Я · Утримання й клітки',
      hashtags: ['#кліткидлякролів', '#крільчатник', '#кролівництво', '#біобезпека'],
    };
  }
  if (/(вакцин|міксоматоз|вгхк|кокцид|еймері|шкс|зуб|риніт|пододерматит)/.test(lower)) {
    return {
      kicker: 'Кролівництво А–Я · Ветеринарія',
      hashtags: ['#ветеринаріякролів', '#вакцинаціякролів', '#здоровякролів', '#кролівництво'],
    };
  }
  return {
    kicker: 'Кролівництво від А до Я · Практикум',
    hashtags: ['#кролівництво', '#доглядзакролями', '#фермерство', '#кролі'],
  };
}
