import {
  CARD_FORMATS,
  COLOR_SCHEMES,
  FONT_HIERARCHIES,
} from '../data/vetHandbook';
import {
  BrandKit,
  CardContent,
  CardDesign,
  ColorScheme,
  EmblemType,
  FontHierarchySpec,
} from '../types/vetCard';

interface RenderOptions {
  canvas: HTMLCanvasElement;
  content: CardContent;
  design: CardDesign;
  brand: BrandKit;
  scale?: number;
}

const imageCache = new Map<string, HTMLImageElement>();

function loadImage(src: string): Promise<HTMLImageElement | null> {
  if (imageCache.has(src)) {
    return Promise.resolve(imageCache.get(src)!);
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      imageCache.set(src, img);
      resolve(img);
    };
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];

  const words = cleaned.split(' ');
  const lines: string[] = [];
  let currentLine = '';

  for (const word of words) {
    const testLine = currentLine ? `${currentLine} ${word}` : word;
    if (ctx.measureText(testLine).width <= maxWidth) {
      currentLine = testLine;
    } else {
      if (currentLine) {
        lines.push(currentLine);
      }
      // Handle overly long single token gracefully
      if (ctx.measureText(word).width > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          if (ctx.measureText(chunk + ch).width <= maxWidth) {
            chunk += ch;
          } else {
            if (chunk) lines.push(chunk);
            chunk = ch;
          }
        }
        currentLine = chunk;
      } else {
        currentLine = word;
      }
    }
  }
  if (currentLine) {
    lines.push(currentLine);
  }
  return lines;
}

function drawEmblem(
  ctx: CanvasRenderingContext2D,
  emblem: EmblemType,
  cx: number,
  cy: number,
  size: number,
  color: string
) {
  if (emblem === 'none') return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;

  const s = size / 24;

  if (emblem === 'rabbit') {
    // Minimalist rabbit head + upright ears silhouette
    ctx.lineWidth = 2.1 * s;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    // Left ear
    ctx.beginPath();
    ctx.ellipse(-3.6 * s, -4.8 * s, 2.3 * s, 6.4 * s, -0.18, 0, Math.PI * 2);
    ctx.fill();
    // Right ear
    ctx.beginPath();
    ctx.ellipse(3.6 * s, -4.8 * s, 2.3 * s, 6.4 * s, 0.18, 0, Math.PI * 2);
    ctx.fill();
    // Head
    ctx.beginPath();
    ctx.ellipse(0, 4.5 * s, 6.4 * s, 5.2 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (emblem === 'cross') {
    const armW = 6 * s;
    const armL = 18 * s;
    roundRectPath(ctx, -armW / 2, -armL / 2, armW, armL, 2 * s);
    ctx.fill();
    roundRectPath(ctx, -armL / 2, -armW / 2, armL, armW, 2 * s);
    ctx.fill();
  } else if (emblem === 'leaf') {
    ctx.lineWidth = 2.2 * s;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-7 * s, 8 * s);
    ctx.quadraticCurveTo(-8 * s, -6 * s, 8 * s, -8 * s);
    ctx.quadraticCurveTo(6 * s, 8 * s, -7 * s, 8 * s);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-8 * s, 9 * s);
    ctx.quadraticCurveTo(-1 * s, 2 * s, 5 * s, -4 * s);
    ctx.stroke();
  } else if (emblem === 'shield') {
    ctx.lineWidth = 2.2 * s;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(0, -10 * s);
    ctx.lineTo(8.5 * s, -6.5 * s);
    ctx.lineTo(8.5 * s, 0.5 * s);
    ctx.quadraticCurveTo(8.5 * s, 7.5 * s, 0, 11 * s);
    ctx.quadraticCurveTo(-8.5 * s, 7.5 * s, -8.5 * s, 0.5 * s);
    ctx.lineTo(-8.5 * s, -6.5 * s);
    ctx.closePath();
    ctx.stroke();

    // Small check inside shield
    ctx.beginPath();
    ctx.moveTo(-3.5 * s, 0.5 * s);
    ctx.lineTo(-0.8 * s, 3.3 * s);
    ctx.lineTo(4.2 * s, -2.5 * s);
    ctx.stroke();
  }

  ctx.restore();
}

function buildFontString(
  family: string,
  weight: string,
  sizePx: number,
  style: 'normal' | 'italic' = 'normal'
) {
  return `${style} ${weight} ${Math.round(sizePx)}px "${family}", sans-serif`;
}

export async function renderVetCardToCanvas({
  canvas,
  content,
  design,
  brand,
  scale = 1,
}: RenderOptions): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness check fails
    }
  }

  const format =
    CARD_FORMATS.find((f) => f.id === design.format) ?? CARD_FORMATS[0];
  const scheme: ColorScheme =
    COLOR_SCHEMES.find((c) => c.id === design.colorSchemeId) ?? COLOR_SCHEMES[0];
  const fonts: FontHierarchySpec =
    FONT_HIERARCHIES.find((f) => f.id === design.fontHierarchy) ??
    FONT_HIERARCHIES[0];

  const W = format.width;
  const H = format.height;

  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.save();
  ctx.scale(scale, scale);

  const logoImg = brand.logoDataUrl ? await loadImage(brand.logoDataUrl) : null;

  // 1. Base Canvas Fill
  ctx.fillStyle = scheme.background;
  ctx.fillRect(0, 0, W, H);

  // Subtle architectural grid texture for clinical feel (very faint)
  if (design.frameStyle === 'clinical_double' || design.frameStyle === 'modular_checklist') {
    ctx.save();
    ctx.strokeStyle = scheme.border;
    ctx.globalAlpha = scheme.isDark ? 0.16 : 0.25;
    ctx.lineWidth = 1;
    const step = 90;
    for (let x = step; x < W; x += step) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = step; y < H; y += step) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Geometry metrics
  const isStory = design.format === 'story_9_16';
  const isPortrait = design.format === 'portrait_4_5';
  const outerPad = design.frameStyle === 'gallery_minimal' ? 76 : 54;
  const innerPad = design.frameStyle === 'matted_callout' ? 62 : 52;

  let cardX = outerPad;
  let cardY = outerPad;
  let cardW = W - outerPad * 2;
  let cardH = H - outerPad * 2;

  // 2. Render Branded Frame Background & Borders
  if (design.frameStyle === 'matted_callout') {
    // Rich accent mat border
    ctx.fillStyle = scheme.accent;
    ctx.fillRect(0, 0, W, H);

    // Subtle secondary mat frame
    ctx.fillStyle = scheme.surface;
    roundRectPath(ctx, outerPad, outerPad, cardW, cardH, 32);
    ctx.fill();
  } else if (design.frameStyle === 'clinical_double') {
    ctx.fillStyle = scheme.surface;
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 20);
    ctx.fill();

    // Outer hairline border
    ctx.strokeStyle = scheme.border;
    ctx.lineWidth = 2;
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 20);
    ctx.stroke();

    // Inner technical border
    ctx.strokeStyle = scheme.accent;
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.5;
    roundRectPath(ctx, cardX + 12, cardY + 12, cardW - 24, cardH - 24, 14);
    ctx.stroke();
    ctx.globalAlpha = 1;

    // Corner registration ticks
    const tick = 18;
    const inset = 24;
    ctx.strokeStyle = scheme.accent;
    ctx.lineWidth = 3;
    const corners = [
      [cardX + inset, cardY + inset, 1, 1],
      [cardX + cardW - inset, cardY + inset, -1, 1],
      [cardX + inset, cardY + cardH - inset, 1, -1],
      [cardX + cardW - inset, cardY + cardH - inset, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * tick);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * tick, cy);
      ctx.stroke();
    }
  } else if (design.frameStyle === 'editorial_band') {
    ctx.fillStyle = scheme.surface;
    ctx.fillRect(0, 0, W, H);
    cardX = 0;
    cardY = 0;
    cardW = W;
    cardH = H;

    // Top solid editorial band
    const bandH = isStory ? 176 : 136;
    ctx.fillStyle = scheme.accent;
    ctx.fillRect(0, 0, W, bandH);

    // Bottom thin accent bar
    ctx.fillStyle = scheme.accent;
    ctx.fillRect(0, H - 14, W, 14);
  } else if (design.frameStyle === 'modular_checklist') {
    ctx.fillStyle = scheme.background;
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = scheme.border;
    ctx.lineWidth = 2;
    roundRectPath(ctx, cardX, cardY, cardW, cardH, 24);
    ctx.stroke();
  } else if (design.frameStyle === 'gallery_minimal') {
    ctx.fillStyle = scheme.surface;
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.strokeStyle = scheme.primaryText;
    ctx.globalAlpha = 0.14;
    ctx.lineWidth = 2;
    ctx.strokeRect(cardX, cardY, cardW, cardH);
    ctx.globalAlpha = 1;
  }

  // Content safe area
  const contentX =
    design.frameStyle === 'editorial_band' ? 72 : cardX + innerPad;
  const contentW =
    design.frameStyle === 'editorial_band' ? W - 144 : cardW - innerPad * 2;
  const isCentered = design.alignment === 'center';
  const anchorX = isCentered ? contentX + contentW / 2 : contentX;

  // 3. Header Brand Zone
  const headerTop =
    design.frameStyle === 'editorial_band'
      ? isStory
        ? 50
        : 40
      : cardY + innerPad - 4;
  const isOnAccentBand = design.frameStyle === 'editorial_band';
  const headerTextColor = isOnAccentBand ? scheme.accentText : scheme.primaryText;
  const headerSubColor = isOnAccentBand ? scheme.accentText : scheme.secondaryText;

  // Draw logo or emblem on left
  let brandTextStartX = contentX;
  const brandBadgeSize = 54;

  if (logoImg) {
    const drawY = headerTop;
    ctx.save();
    roundRectPath(ctx, contentX, drawY, brandBadgeSize, brandBadgeSize, 12);
    ctx.clip();
    const ratio = Math.max(
      brandBadgeSize / logoImg.width,
      brandBadgeSize / logoImg.height
    );
    const dw = logoImg.width * ratio;
    const dh = logoImg.height * ratio;
    ctx.drawImage(
      logoImg,
      contentX + (brandBadgeSize - dw) / 2,
      drawY + (brandBadgeSize - dh) / 2,
      dw,
      dh
    );
    ctx.restore();
    brandTextStartX = contentX + brandBadgeSize + 18;
  } else if (design.emblem !== 'none') {
    ctx.save();
    ctx.fillStyle = isOnAccentBand
      ? 'rgba(255,255,255,0.18)'
      : scheme.noteBg;
    roundRectPath(ctx, contentX, headerTop, brandBadgeSize, brandBadgeSize, 14);
    ctx.fill();
    drawEmblem(
      ctx,
      design.emblem,
      contentX + brandBadgeSize / 2,
      headerTop + brandBadgeSize / 2,
      30,
      isOnAccentBand ? scheme.accentText : scheme.accent
    );
    ctx.restore();
    brandTextStartX = contentX + brandBadgeSize + 18;
  }

  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';

  if (brand.clinicName.trim()) {
    ctx.fillStyle = headerTextColor;
    ctx.font = buildFontString(fonts.bodyFont, '700', 25);
    ctx.fillText(
      brand.clinicName.trim(),
      brandTextStartX,
      headerTop + (brand.handle.trim() ? 3 : 14),
      contentW - (brandTextStartX - contentX) - 180
    );
  }
  if (brand.handle.trim()) {
    const trimmedHandle = brand.handle.trim();
    const handleFontSize = trimmedHandle.length > 28 ? 16 : 20;
    ctx.fillStyle = headerSubColor;
    ctx.globalAlpha = isOnAccentBand ? 0.88 : 0.85;
    ctx.font = buildFontString(fonts.monoFont, '500', handleFontSize);
    ctx.fillText(
      trimmedHandle,
      brandTextStartX,
      headerTop + (trimmedHandle.length > 28 ? 34 : 32),
      contentW - (brandTextStartX - contentX) - 165
    );
    ctx.globalAlpha = 1;
  }

  // Right-side format tag / issue marker
  const rightTag = format.id === 'story_9_16' ? 'ПАМʼЯТКА А–Я' : 'КРОЛІВНИЦТВО';
  ctx.textAlign = 'right';
  ctx.fillStyle = isOnAccentBand ? scheme.accentText : scheme.accent;
  ctx.font = buildFontString(fonts.monoFont, '600', 18);
  ctx.fillText(rightTag, contentX + contentW, headerTop + 17);

  // Header divider line
  const headerBottomY =
    design.frameStyle === 'editorial_band'
      ? (isStory ? 176 : 136) + (isStory ? 54 : 42)
      : headerTop + brandBadgeSize + 28;

  if (design.frameStyle !== 'editorial_band') {
    ctx.strokeStyle = scheme.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(contentX, headerBottomY - 12);
    ctx.lineTo(contentX + contentW, headerBottomY - 12);
    ctx.stroke();
  }

  // 4. Footer Reservation Calculation (so body never overlaps footer)
  const footerPadBottom =
    design.frameStyle === 'editorial_band' ? 52 : cardY + innerPad - 8;
  const footerLimitY = H - footerPadBottom;

  let footerHeight = 36;
  const showDisclaimer = design.showDisclaimer && brand.disclaimer.trim().length > 0;
  let disclaimerLines: string[] = [];
  if (showDisclaimer) {
    ctx.font = buildFontString(fonts.bodyFont, '400', 19);
    disclaimerLines = wrapLines(ctx, brand.disclaimer.trim(), contentW - 40);
    footerHeight += disclaimerLines.length * 26 + 18;
  }

  let clinicalNoteLines: string[] = [];
  const hasClinicalNote = content.clinicalNote.trim().length > 0;
  let noteBoxH = 0;
  if (hasClinicalNote) {
    ctx.font = buildFontString(fonts.bodyFont, '600', 22);
    clinicalNoteLines = wrapLines(
      ctx,
      content.clinicalNote.trim(),
      contentW - 56
    );
    noteBoxH = clinicalNoteLines.length * 31 + 36;
    footerHeight += noteBoxH + 26;
  }

  const bodyTopY = headerBottomY + (isStory ? 34 : 18);
  const bodyBottomLimitY = footerLimitY - footerHeight - 24;
  const availableBodyH = Math.max(240, bodyBottomLimitY - bodyTopY);

  // 5. Dynamic Typographic Layout Fit (ensures zero overflow)
  const scaleFactorMap = {
    compact: 0.88,
    balanced: 1.0,
    impact: 1.12,
  };
  let typoScale = scaleFactorMap[design.headlineScale] * (isStory ? 1.06 : isPortrait ? 1.02 : 0.96);

  const activeBullets = content.bullets
    .map((b) => b.trim())
    .filter(Boolean)
    .slice(0, format.maxBullets);

  interface MeasuredLayout {
    kickerSize: number;
    headlineSize: number;
    headlineLineH: number;
    headlineLines: string[];
    summarySize: number;
    summaryLineH: number;
    summaryLines: string[];
    bulletSize: number;
    bulletLineH: number;
    bulletLinesList: string[][];
    bulletGap: number;
    totalHeight: number;
  }

  function measureBody(
    context: CanvasRenderingContext2D,
    mult: number
  ): MeasuredLayout {
    const kickerSize = Math.max(18, Math.round(21 * Math.min(mult, 1.05)));
    const headlineSize = Math.max(32, Math.round(54 * mult));
    const headlineLineH = Math.round(headlineSize * 1.16);

    context.font = buildFontString(
      fonts.headlineFont,
      fonts.headlineWeight,
      headlineSize,
      fonts.headlineStyle
    );
    const headlineLines = wrapLines(context, content.headline.trim(), contentW);

    const summarySize = Math.max(21, Math.round(27 * Math.min(mult, 1.04)));
    const summaryLineH = Math.round(summarySize * 1.42);
    context.font = buildFontString(fonts.bodyFont, '500', summarySize);
    const summaryLines = content.summary.trim()
      ? wrapLines(context, content.summary.trim(), contentW)
      : [];

    const bulletSize = Math.max(20, Math.round(25 * Math.min(mult, 1.04)));
    const bulletLineH = Math.round(bulletSize * 1.4);
    const bulletTextWidth =
      design.frameStyle === 'modular_checklist'
        ? contentW - 104
        : isCentered
        ? contentW - 40
        : contentW - 62;

    context.font = buildFontString(fonts.bodyFont, '500', bulletSize);
    const bulletLinesList = activeBullets.map((b) =>
      wrapLines(context, b, bulletTextWidth)
    );

    const bulletGap = design.frameStyle === 'modular_checklist' ? 18 : 22;

    let total = 0;
    if (content.kicker.trim()) {
      total += kickerSize + 18;
    }
    total += headlineLines.length * headlineLineH + 22;
    if (summaryLines.length > 0) {
      total += summaryLines.length * summaryLineH + 28;
    }
    if (bulletLinesList.length > 0) {
      total += 12; // divider space
      for (const bLines of bulletLinesList) {
        const blockH =
          design.frameStyle === 'modular_checklist'
            ? bLines.length * bulletLineH + 34
            : bLines.length * bulletLineH;
        total += blockH + bulletGap;
      }
    }

    return {
      kickerSize,
      headlineSize,
      headlineLineH,
      headlineLines,
      summarySize,
      summaryLineH,
      summaryLines,
      bulletSize,
      bulletLineH,
      bulletLinesList,
      bulletGap,
      totalHeight: total,
    };
  }

  let measured = measureBody(ctx, typoScale);
  let attempts = 0;
  while (measured.totalHeight > availableBodyH && attempts < 10 && typoScale > 0.62) {
    typoScale -= 0.05;
    measured = measureBody(ctx, typoScale);
    attempts++;
  }

  // Center vertically inside available body zone if there's extra breathing room
  const verticalSlack = Math.max(0, availableBodyH - measured.totalHeight);
  let cursorY = bodyTopY + Math.min(verticalSlack * 0.35, isStory ? 90 : 40);

  // 6. Draw Body Typography
  ctx.textAlign = isCentered ? 'center' : 'left';
  ctx.textBaseline = 'top';

  // Kicker
  if (content.kicker.trim()) {
    ctx.fillStyle = scheme.accent;
    ctx.font = buildFontString(fonts.bodyFont, '700', measured.kickerSize);
    ctx.fillText(content.kicker.trim(), anchorX, cursorY, contentW);
    cursorY += measured.kickerSize + 18;
  }

  // Headline
  ctx.fillStyle = scheme.primaryText;
  ctx.font = buildFontString(
    fonts.headlineFont,
    fonts.headlineWeight,
    measured.headlineSize,
    fonts.headlineStyle
  );
  for (const line of measured.headlineLines) {
    ctx.fillText(line, anchorX, cursorY);
    cursorY += measured.headlineLineH;
  }
  cursorY += 20;

  // Summary / Thesis
  if (measured.summaryLines.length > 0) {
    ctx.fillStyle = scheme.secondaryText;
    ctx.font = buildFontString(fonts.bodyFont, '500', measured.summarySize);
    for (const line of measured.summaryLines) {
      ctx.fillText(line, anchorX, cursorY);
      cursorY += measured.summaryLineH;
    }
    cursorY += 26;
  }

  // Hairline rule before bullets
  if (measured.bulletLinesList.length > 0) {
    ctx.strokeStyle = scheme.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (isCentered) {
      ctx.moveTo(contentX + contentW * 0.25, cursorY - 10);
      ctx.lineTo(contentX + contentW * 0.75, cursorY - 10);
    } else {
      ctx.moveTo(contentX, cursorY - 10);
      ctx.lineTo(contentX + 120, cursorY - 10);
    }
    ctx.stroke();
    cursorY += 14;
  }

  // Bullets
  for (let i = 0; i < measured.bulletLinesList.length; i++) {
    const bLines = measured.bulletLinesList[i];
    const indexLabel = `0${i + 1}`;

    if (design.frameStyle === 'modular_checklist') {
      const boxH = bLines.length * measured.bulletLineH + 34;
      ctx.fillStyle = scheme.surface;
      roundRectPath(ctx, contentX, cursorY, contentW, boxH, 16);
      ctx.fill();

      ctx.strokeStyle = scheme.border;
      ctx.lineWidth = 1.5;
      roundRectPath(ctx, contentX, cursorY, contentW, boxH, 16);
      ctx.stroke();

      // Index or dot on left
      ctx.textAlign = 'left';
      if (design.showIndexNumbers) {
        ctx.fillStyle = scheme.accent;
        ctx.font = buildFontString(fonts.monoFont, '600', measured.bulletSize - 1);
        ctx.fillText(indexLabel, contentX + 24, cursorY + 18);
      } else {
        ctx.fillStyle = scheme.accent;
        ctx.beginPath();
        ctx.arc(contentX + 34, cursorY + 18 + measured.bulletLineH * 0.45, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = scheme.primaryText;
      ctx.font = buildFontString(fonts.bodyFont, '500', measured.bulletSize);
      let lineY = cursorY + 17;
      for (const line of bLines) {
        ctx.fillText(line, contentX + 74, lineY);
        lineY += measured.bulletLineH;
      }

      cursorY += boxH + measured.bulletGap;
    } else {
      if (isCentered) {
        ctx.textAlign = 'center';
        ctx.fillStyle = scheme.accent;
        if (design.showIndexNumbers) {
          ctx.font = buildFontString(fonts.monoFont, '600', measured.bulletSize - 2);
        }
        ctx.fillStyle = scheme.primaryText;
        ctx.font = buildFontString(fonts.bodyFont, '500', measured.bulletSize);
        for (let li = 0; li < bLines.length; li++) {
          const prefix =
            li === 0 ? (design.showIndexNumbers ? `${indexLabel} · ` : '• ') : '';
          ctx.fillText(`${prefix}${bLines[li]}`, anchorX, cursorY);
          cursorY += measured.bulletLineH;
        }
        cursorY += measured.bulletGap;
      } else {
        ctx.textAlign = 'left';
        if (design.showIndexNumbers) {
          ctx.fillStyle = scheme.accent;
          ctx.font = buildFontString(fonts.monoFont, '600', measured.bulletSize - 1);
          ctx.fillText(indexLabel, contentX, cursorY + 2);
        } else {
          ctx.fillStyle = scheme.accent;
          ctx.beginPath();
          ctx.arc(
            contentX + 10,
            cursorY + measured.bulletLineH * 0.48,
            5.5,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }

        ctx.fillStyle = scheme.primaryText;
        ctx.font = buildFontString(fonts.bodyFont, '500', measured.bulletSize);
        for (const line of bLines) {
          ctx.fillText(line, contentX + 48, cursorY);
          cursorY += measured.bulletLineH;
        }
        cursorY += measured.bulletGap;
      }
    }
  }

  // 7. Footer: Clinical Note + Disclaimer / Tagline
  let footerCursorY = footerLimitY;

  if (showDisclaimer) {
    ctx.textAlign = isCentered ? 'center' : 'left';
    ctx.fillStyle = scheme.secondaryText;
    ctx.globalAlpha = 0.78;
    ctx.font = buildFontString(fonts.bodyFont, '400', 19);
    const dHeight = disclaimerLines.length * 26;
    let dy = footerLimitY - dHeight;
    for (const dLine of disclaimerLines) {
      ctx.fillText(dLine, anchorX, dy);
      dy += 26;
    }
    ctx.globalAlpha = 1;
    footerCursorY = footerLimitY - dHeight - 22;
  } else if (brand.tagline.trim()) {
    ctx.textAlign = isCentered ? 'center' : 'left';
    ctx.fillStyle = scheme.secondaryText;
    ctx.globalAlpha = 0.78;
    ctx.font = buildFontString(fonts.bodyFont, '500', 19);
    ctx.fillText(brand.tagline.trim(), anchorX, footerLimitY - 24, contentW);
    ctx.globalAlpha = 1;
    footerCursorY = footerLimitY - 46;
  }

  if (hasClinicalNote) {
    const noteY = footerCursorY - noteBoxH;
    ctx.fillStyle = scheme.noteBg;
    roundRectPath(ctx, contentX, noteY, contentW, noteBoxH, 14);
    ctx.fill();

    ctx.strokeStyle = scheme.border;
    ctx.lineWidth = 1;
    roundRectPath(ctx, contentX, noteY, contentW, noteBoxH, 14);
    ctx.stroke();

    ctx.textAlign = isCentered ? 'center' : 'left';
    ctx.fillStyle = scheme.noteText;
    ctx.font = buildFontString(fonts.bodyFont, '600', 22);
    let ny = noteY + 18;
    for (const nLine of clinicalNoteLines) {
      ctx.fillText(
        nLine,
        isCentered ? contentX + contentW / 2 : contentX + 26,
        ny
      );
      ny += 31;
    }
  }

  ctx.restore();
}

export async function renderThumbnailDataUrl(
  content: CardContent,
  design: CardDesign,
  brand: BrandKit
): Promise<string> {
  const offscreen = document.createElement('canvas');
  await renderVetCardToCanvas({
    canvas: offscreen,
    content,
    design,
    brand,
    scale: 0.25,
  });
  return offscreen.toDataURL('image/jpeg', 0.82);
}

export async function exportCardBlob(
  content: CardContent,
  design: CardDesign,
  brand: BrandKit,
  mimeType: 'image/png' | 'image/jpeg' = 'image/png'
): Promise<Blob | null> {
  const offscreen = document.createElement('canvas');
  await renderVetCardToCanvas({
    canvas: offscreen,
    content,
    design,
    brand,
    scale: 1,
  });
  return new Promise((resolve) => {
    offscreen.toBlob((blob) => resolve(blob), mimeType, 0.95);
  });
}
