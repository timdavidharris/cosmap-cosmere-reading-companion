const IMAGE_WIDTH = 1200;
const IMAGE_SCALE = 0.855;
const HORIZONTAL_PADDING = 88;
const CONTENT_WIDTH = IMAGE_WIDTH - HORIZONTAL_PADDING * 2;
const FONT_STACK = 'Arial, "Helvetica Neue", sans-serif';
const EXTRAS_SECTION_HEIGHT = 220;

const PALETTES = Object.freeze({
  light: {
    background: "#f3eee4",
    surface: "#fffdf8",
    surfaceAlt: "#eee7da",
    border: "#d9cfbf",
    text: "#292d29",
    muted: "#6e756d",
    accent: "#a9653f",
    accentSoft: "#f1e4d9",
    celebration: "#c49a55",
    green: "#426b55",
    greenSoft: "#e4ece6",
    header: "#171e2c",
    headerMuted: "#c6cbd1",
    white: "#ffffff",
  },
  dark: {
    background: "#111722",
    surface: "#1b2432",
    surfaceAlt: "#263244",
    border: "#354256",
    text: "#f0eee8",
    muted: "#aab3bd",
    accent: "#d28b61",
    accentSoft: "#3a2d29",
    celebration: "#e0b96e",
    green: "#8db69a",
    greenSoft: "#263a31",
    header: "#0b1019",
    headerMuted: "#b9c1ca",
    white: "#ffffff",
  },
});

const safeText = (value) => typeof value === "string" ? value.trim() : "";

function wrapText(context, text, maxWidth) {
  const words = safeText(text).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const lines = [];
  let line = "";

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word;
    if (line && context.measureText(candidate).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = candidate;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function measureLines(context, text, maxWidth, font) {
  context.font = font;
  return wrapText(context, text, maxWidth);
}

/**
 * Calculate a deterministic image height before drawing. Kept independent of
 * the DOM so layout behavior can be unit-tested without a browser canvas.
 */
export function getShareImageDimensions(data, { includeCurrentlyReading = true, includeExtras = false } = {}) {
  const journey = Array.isArray(data?.journey) ? data.journey : [];
  const currentReads = includeCurrentlyReading && Array.isArray(data?.currentlyReading) ? data.currentlyReading : [];
  const journeyHeight = journey.length
    ? journey.reduce((sum, entry) => {
      const title = safeText(entry?.type === "series" ? entry.label : entry?.title);
      const lines = Math.max(1, Math.ceil(title.length / 42));
      return sum + Math.max(132, 58 + lines * 40) + 20;
    }, 0)
    : 130;
  const currentHeight = currentReads.length
    ? 16 + 28 + currentReads.reduce((sum, entry) => (
      sum + Math.max(112, 56 + Math.ceil(safeText(entry?.title).length / 58) * 30) + 12
    ), 0) + 8
    : 0;
  let contentBottom = 590 + 32 + journeyHeight + (includeExtras ? EXTRAS_SECTION_HEIGHT : 0);
  if (currentHeight) contentBottom += currentHeight;
  const footerY = contentBottom + 42;
  const logicalHeight = Math.max(920, footerY + 36);
  return {
    width: Math.round(IMAGE_WIDTH * IMAGE_SCALE),
    height: Math.round(logicalHeight * IMAGE_SCALE),
  };
}

function roundedRect(context, x, y, width, height, radius, fill, stroke) {
  context.beginPath();
  context.roundRect(x, y, width, height, radius);
  if (fill) {
    context.fillStyle = fill;
    context.fill();
  }
  if (stroke) {
    context.strokeStyle = stroke;
    context.lineWidth = 2;
    context.stroke();
  }
}

function drawWrapped(context, text, x, y, maxWidth, lineHeight, color, font) {
  context.font = font;
  context.fillStyle = color;
  const lines = wrapText(context, text, maxWidth);
  lines.forEach((line, index) => context.fillText(line, x, y + index * lineHeight));
  return lines.length;
}

function drawSectionLabel(context, label, x, y, palette) {
  context.font = `700 20px ${FONT_STACK}`;
  context.fillStyle = palette.muted;
  context.letterSpacing = "2px";
  context.fillText(label.toUpperCase(), x, y);
  context.letterSpacing = "0px";
}

/**
 * Draw a share-ready PNG canvas entirely in the browser. No network requests,
 * remote assets, DOM screenshots, or server-side image processing are used.
 */
export function drawShareProgressImage(canvas, data, { theme = "light", includeCurrentlyReading = true, includeExtras = false, displayName = "" } = {}) {
  if (!canvas || typeof canvas.getContext !== "function") {
    throw new TypeError("A browser canvas is required to draw the share image.");
  }
  if (!data || typeof data !== "object" || !data.progress || !Array.isArray(data.journey)) {
    throw new TypeError("Valid share progress data is required.");
  }

  const palette = PALETTES[theme] ?? PALETTES.light;
  const safeDisplayName = safeText(displayName).replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 40).trim();
  const currentReads = includeCurrentlyReading && Array.isArray(data.currentlyReading)
    ? data.currentlyReading.filter((item) => safeText(item?.title))
    : [];
  const journey = data.journey.filter((entry) => (
    entry?.type === "series" ? safeText(entry.label) : safeText(entry?.title)
  ));
  const dimensions = getShareImageDimensions({ ...data, journey, currentlyReading: currentReads }, { includeCurrentlyReading, includeExtras });
  canvas.width = dimensions.width;
  canvas.height = dimensions.height;

  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D rendering is unavailable.");

  // Scale the complete composition uniformly so the exported image is less wide
  // without changing the relative layout, typography, or spacing.
  context.scale(IMAGE_SCALE, IMAGE_SCALE);
  const logicalCanvasHeight = dimensions.height / IMAGE_SCALE;

  context.fillStyle = palette.background;
  context.fillRect(0, 0, IMAGE_WIDTH, logicalCanvasHeight);

  // Brand header.
  context.fillStyle = palette.header;
  context.fillRect(0, 0, IMAGE_WIDTH, 480);
  context.fillStyle = palette.accent;
  context.beginPath();
  context.arc(1090, 58, 170, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 0.16;
  context.fillStyle = palette.white;
  context.beginPath();
  context.arc(1090, 58, 112, 0, Math.PI * 2);
  context.fill();
  context.globalAlpha = 1;

  context.font = `700 28px ${FONT_STACK}`;
  context.fillStyle = palette.accent;
  context.fillText("✧  THE COSMAP", HORIZONTAL_PADDING, 82);
  context.font = `700 58px ${FONT_STACK}`;
  context.fillStyle = palette.white;
  context.fillText("My Cosmere Reading Journey", HORIZONTAL_PADDING, 166);
  context.font = `400 25px ${FONT_STACK}`;
  context.fillStyle = palette.headerMuted;
  const progress = data.progress;
  const completed = Math.max(0, Number(progress.completed) || 0);
  const total = Math.max(0, Number(progress.total) || 0);
  const isJourneyComplete = total > 0 && completed >= total;
  const subtitle = safeDisplayName
    ? `Shared by ${safeDisplayName}`
    : isJourneyComplete
      ? "The journey so far: complete."
      : "A personal reading snapshot";
  context.fillText(subtitle, HORIZONTAL_PADDING, 216);

  // Match the app's paired progress and achievement controls: equal-sized
  // cards, with the same surface treatment and a centered visual in each.
  const percentage = Math.max(0, Math.min(100, Number(progress.percentage) || 0));
  const achievementCount = Math.max(0, Number(data.unlockedAchievementCount) || 0);
  const summaryY = 294;
  const summaryHeight = 166;
  const summaryWidth = 490;
  const leftSummaryX = HORIZONTAL_PADDING;
  const rightSummaryX = IMAGE_WIDTH - HORIZONTAL_PADDING - summaryWidth;

  const summaryBorder = isJourneyComplete ? palette.celebration : palette.border;
  roundedRect(context, leftSummaryX, summaryY, summaryWidth, summaryHeight, 18, palette.surfaceAlt, summaryBorder);
  roundedRect(context, rightSummaryX, summaryY, summaryWidth, summaryHeight, 18, palette.surfaceAlt, summaryBorder);

  const gaugeX = leftSummaryX + 142;
  const gaugeY = 426;
  const gaugeRadius = 76;
  context.font = `700 19px ${FONT_STACK}`;
  context.fillStyle = palette.muted;
  context.textAlign = "center";
  context.fillText("OVERALL PROGRESS", leftSummaryX + summaryWidth / 2, 328);
  context.beginPath();
  context.arc(gaugeX, gaugeY, gaugeRadius, Math.PI, Math.PI * 2);
  context.strokeStyle = palette.border;
  context.lineWidth = 15;
  context.lineCap = "round";
  context.stroke();
  if (percentage > 0) {
    context.beginPath();
    context.arc(gaugeX, gaugeY, gaugeRadius, Math.PI, Math.PI + Math.PI * percentage / 100);
    context.strokeStyle = palette.green;
    context.lineWidth = 15;
    context.lineCap = "round";
    context.stroke();
  }
  // Keep the percentage comfortably clear of the semicircular progress
  // stroke, especially at the narrowest point near the top of the gauge.
  context.font = `700 36px ${FONT_STACK}`;
  context.fillStyle = palette.text;
  context.fillText(`${percentage}%`, gaugeX, 416);

  // Put the completed-works counter beside the gauge instead of beneath it.
  const completedCounterX = leftSummaryX + 366;
  context.font = `700 36px ${FONT_STACK}`;
  context.fillStyle = palette.text;
  context.fillText(`${completed} / ${total}`, completedCounterX, 402);
  context.font = `400 18px ${FONT_STACK}`;
  context.fillStyle = palette.muted;
  context.fillText("works completed", completedCounterX, 434);

  // Reuse the medal-and-ribbon mark shown by the app's achievements control.
  const medalX = rightSummaryX + 116;
  const medalY = 380;
  context.beginPath();
  context.arc(medalX, medalY - 10, 25, 0, Math.PI * 2);
  context.strokeStyle = palette.accent;
  context.lineWidth = 3;
  context.stroke();
  context.beginPath();
  context.moveTo(medalX - 14, medalY + 9);
  context.lineTo(medalX - 19, medalY + 49);
  context.lineTo(medalX, medalY + 38);
  context.lineTo(medalX + 19, medalY + 49);
  context.lineTo(medalX + 14, medalY + 9);
  context.stroke();
  const achievementTextCenterX = rightSummaryX + 316;
  context.textAlign = "center";
  context.font = `700 19px ${FONT_STACK}`;
  context.fillStyle = palette.muted;
  context.fillText("ACHIEVEMENTS", achievementTextCenterX, 350);
  context.font = `700 43px ${FONT_STACK}`;
  context.fillStyle = palette.text;
  context.fillText(String(achievementCount), achievementTextCenterX, 404);
  context.font = `400 19px ${FONT_STACK}`;
  context.fillStyle = palette.muted;
  context.fillText("unlocked", achievementTextCenterX, 442);
  context.textAlign = "left";

  let y = 590;
  drawSectionLabel(context, "My reading journey", HORIZONTAL_PADDING, y, palette);
  y += 32;

  if (!journey.length) {
    roundedRect(context, HORIZONTAL_PADDING, y, CONTENT_WIDTH, 104, 18, palette.surface, palette.border);
    context.font = `400 25px ${FONT_STACK}`;
    context.fillStyle = palette.muted;
    context.fillText("Your completed milestones will appear here.", HORIZONTAL_PADDING + 28, y + 62);
    y += 130;
  } else {
    for (const entry of journey) {
      const isSeries = entry.type === "series";
      const title = isSeries ? safeText(entry.label) : safeText(entry.title);
      context.font = `600 29px ${FONT_STACK}`;
      const titleLines = wrapText(context, title, CONTENT_WIDTH - 350);
      const rowHeight = Math.max(132, 58 + titleLines.length * 40);
      roundedRect(context, HORIZONTAL_PADDING, y, CONTENT_WIDTH, rowHeight, 18, palette.surface, palette.border);
      drawWrapped(
        context,
        title,
        HORIZONTAL_PADDING + 30,
        y + 48,
        CONTENT_WIDTH - 350,
        36,
        palette.text,
        `600 29px ${FONT_STACK}`,
      );

      const status = isSeries
        ? `${Math.max(0, Number(entry.completedCount) || 0)} / ${Math.max(0, Number(entry.totalCount) || 0)} works`
        : "Completed";
      const statusColor = entry.status === "Complete" ? palette.green : palette.accent;
      const pillWidth = isSeries ? 190 : 150;
      roundedRect(context, IMAGE_WIDTH - HORIZONTAL_PADDING - pillWidth - 20, y + 28, pillWidth, 48, 22,
        entry.status === "Complete" ? palette.greenSoft : palette.accentSoft);
      context.font = `700 18px ${FONT_STACK}`;
      context.fillStyle = statusColor;
      context.textAlign = "center";
      context.fillText(status, IMAGE_WIDTH - HORIZONTAL_PADDING - pillWidth / 2 - 20, y + 58, pillWidth - 16);
      context.textAlign = "left";

      context.font = `400 17px ${FONT_STACK}`;
      context.fillStyle = palette.muted;

      y += rowHeight + 20;
    }
  }

  // Extras are an opt-in addition to the shared image.
  if (includeExtras) {
    // Keep supplementary works visible as a distinct collection, without
    // mixing them into the main reading journey or its completion percentage.
    y += 12;
    drawSectionLabel(context, "Beyond the main journey", HORIZONTAL_PADDING, y, palette);
    y += 26;
    const extras = data.extrasProgress ?? { completed: 0, total: 0 };
    const extrasCompleted = Math.max(0, Number(extras.completed) || 0);
    const extrasTotal = Math.max(0, Number(extras.total) || 0);
    const extrasPercentage = extrasTotal > 0
      ? Math.max(0, Math.min(100, extrasCompleted / extrasTotal * 100))
      : 0;
    const extrasCardY = y;
    const extrasCardHeight = 144;
    const isExtrasComplete = extrasTotal > 0 && extrasCompleted >= extrasTotal;
    const extrasBorder = isExtrasComplete ? palette.celebration : palette.border;
    roundedRect(context, HORIZONTAL_PADDING, extrasCardY, CONTENT_WIDTH, extrasCardHeight, 18, palette.surface, extrasBorder);
    context.font = `700 27px ${FONT_STACK}`;
    context.fillStyle = palette.text;
    context.fillText("Extras collection", HORIZONTAL_PADDING + 28, extrasCardY + 42);
    context.font = `700 23px ${FONT_STACK}`;
    context.fillStyle = palette.green;
    context.textAlign = "right";
    context.fillText(`${extrasCompleted} of ${extrasTotal} complete`, IMAGE_WIDTH - HORIZONTAL_PADDING - 28, extrasCardY + 42);
    context.textAlign = "left";
    const extrasBarX = HORIZONTAL_PADDING + 28;
    const extrasBarY = extrasCardY + 62;
    const extrasBarWidth = CONTENT_WIDTH - 56;
    roundedRect(context, extrasBarX, extrasBarY, extrasBarWidth, 12, 6, palette.surfaceAlt);
    if (extrasPercentage > 0) {
      roundedRect(context, extrasBarX, extrasBarY, extrasBarWidth * extrasPercentage / 100, 12, 6, palette.green);
    }
    context.font = `400 18px ${FONT_STACK}`;
    context.fillStyle = palette.muted;
    context.fillText("Stories, essays, and other supplementary works", HORIZONTAL_PADDING + 28, extrasCardY + 116);
    y += extrasCardHeight + 20;
  }

  if (currentReads.length) {
    y += 16;
    drawSectionLabel(context, "Currently reading", HORIZONTAL_PADDING, y, palette);
    y += 28;
    for (const item of currentReads) {
      const title = safeText(item.title);
      // Keep active reads close in height to journey milestones while using
      // lighter title typography to preserve the section's secondary emphasis.
      const titleWidth = CONTENT_WIDTH - 270;
      context.font = `400 25px ${FONT_STACK}`;
      const titleLines = wrapText(context, title, titleWidth);
      const cardHeight = Math.max(112, 56 + titleLines.length * 30);
      roundedRect(context, HORIZONTAL_PADDING, y, CONTENT_WIDTH, cardHeight, 18, palette.surface, palette.border);
      drawWrapped(
        context,
        title,
        HORIZONTAL_PADDING + 30,
        y + Math.max(42, (cardHeight - titleLines.length * 30) / 2 + 24),
        titleWidth,
        30,
        palette.text,
        `400 25px ${FONT_STACK}`,
      );

      const pillWidth = 140;
      const pillHeight = 44;
      const pillX = IMAGE_WIDTH - HORIZONTAL_PADDING - pillWidth - 20;
      const pillY = y + (cardHeight - pillHeight) / 2;
      roundedRect(context, pillX, pillY, pillWidth, pillHeight, 22, palette.accentSoft);
      context.font = `700 18px ${FONT_STACK}`;
      context.fillStyle = palette.accent;
      context.textAlign = "center";
      context.fillText("Reading", pillX + pillWidth / 2, pillY + 28);
      context.textAlign = "left";
      y += cardHeight + 12;
    }
    y += 8;
  }

  context.strokeStyle = palette.border;
  context.lineWidth = 2;
  context.beginPath();
  context.moveTo(HORIZONTAL_PADDING, y);
  context.lineTo(IMAGE_WIDTH - HORIZONTAL_PADDING, y);
  context.stroke();
  y += 42;

  const footerY = y;
  const generatedDate = new Intl.DateTimeFormat(undefined, { dateStyle: "long" })
    .format(new Date()).toUpperCase();
  const footerText = `THECOSMAP.NETLIFY.APP  ·  A SPOILER-SAFE COSMERE COMPANION  ·  GENERATED ${generatedDate}`;
  context.font = `700 17px ${FONT_STACK}`;
  context.fillStyle = palette.accent;
  context.textAlign = "center";
  context.fillText(footerText, IMAGE_WIDTH / 2, footerY, CONTENT_WIDTH);
  context.textAlign = "left";

  return canvas;
}

export function createShareProgressImage(data, options = {}) {
  if (typeof document === "undefined" || typeof document.createElement !== "function") {
    return Promise.reject(new Error("Share images can only be generated in a browser."));
  }
  const canvas = document.createElement("canvas");
  drawShareProgressImage(canvas, data, options);
  return new Promise((resolve, reject) => {
    if (typeof canvas.toBlob !== "function") {
      reject(new Error("PNG export is not supported in this browser."));
      return;
    }
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("The share image could not be generated."));
    }, "image/png");
  });
}
