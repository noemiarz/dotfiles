// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: teal; icon-glyph: calendar-alt;

// Rei Ayanami / EVA-00 — Monday-First Monthly Calendar Widget
// Supports: small, medium, large

const PALETTE = {
  bgTop: '#141c27',
  bgBottom: '#0c1118',
  track: '#233040',
  accent: '#8bc4d9',
  text: '#dce6ee',
  subtext: '#92a7ba',
  muted: '#637688',
  outside: '#4c5e70',
  divider: '#253344',
  todayText: '#0c1118',
};

const WEEKDAYS = ['MO', 'TU', 'WE', 'TH', 'FR', 'SA', 'SU'];
const MONTHS_SHORT = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const QUOTES = [
  'Who am I? What am I?',
  'You only have to smile.',
  'I am not a doll.',
  'Thank you. Words of gratitude.',
  'Time stops for no one.',
  'Anywhere can be paradise.',
  'If I die, I can be replaced.',
  'Even in the coldest blue, a quiet smile changes everything.',
];

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

function getChrono() {
  const now = new Date();
  const y = now.getFullYear();
  const m = now.getMonth();
  const d = now.getDate();

  const todayUtc = Date.UTC(y, m, d);
  const startUtc = Date.UTC(y, 0, 1);
  const endUtc = Date.UTC(y, 11, 31);
  const totalDays = Math.round((endUtc - startUtc) / 86400000) + 1;
  const dayOfYear = Math.round((todayUtc - startUtc) / 86400000) + 1;
  const daysLeft = Math.max(0, Math.round((endUtc - todayUtc) / 86400000));
  const yearRatio = clamp(dayOfYear / totalDays, 0, 1);

  return {
    now,
    year: y,
    month: m,
    day: d,
    monthShort: MONTHS_SHORT[m],
    monthLong: now.toLocaleString('en-US', { month: 'long' }),
    weekdayLong: now.toLocaleString('en-US', { weekday: 'long' }).toUpperCase(),
    totalDays,
    dayOfYear,
    daysLeft,
    yearRatio,
  };
}

function applyBackground(widget) {
  const grad = new LinearGradient();
  grad.colors = [new Color(PALETTE.bgTop), new Color(PALETTE.bgBottom)];
  grad.locations = [0, 1];
  widget.backgroundGradient = grad;
}

function drawCalendarCanvas(year, month, today, width, height) {
  const ctx = new DrawContext();
  ctx.size = new Size(width, height);
  ctx.opaque = false;
  ctx.respectScreenScale = true;

  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const daysInPrev = new Date(year, month, 0).getDate();
  const rows = startOffset + daysInMonth > 35 ? 6 : 5;

  const headerH = Math.round(height * 0.14);
  const gridTop = headerH + 2;
  const cellW = width / 7;
  const cellH = (height - gridTop) / rows;

  // Weekday headers
  ctx.setTextAlignedCenter();
  ctx.setFont(Font.semiboldMonospacedSystemFont(Math.max(8, cellW * 0.34)));
  ctx.setTextColor(new Color(PALETTE.muted));
  for (let col = 0; col < 7; col++) {
    ctx.drawTextInRect(WEEKDAYS[col], new Rect(col * cellW, 0, cellW, headerH));
  }

  // Day cells
  const totalCells = rows * 7;
  const fontSize = Math.max(9.5, Math.min(cellW * 0.44, cellH * 0.56));
  const pillSize = Math.min(cellW * 0.84, cellH * 0.84);

  for (let i = 0; i < totalCells; i++) {
    const row = Math.floor(i / 7);
    const col = i % 7;
    const x = col * cellW;
    const y = gridTop + row * cellH;

    let num = 0;
    let outside = false;
    let isToday = false;

    if (i < startOffset) {
      num = daysInPrev - startOffset + i + 1;
      outside = true;
    } else if (i >= startOffset + daysInMonth) {
      num = i - startOffset - daysInMonth + 1;
      outside = true;
    } else {
      num = i - startOffset + 1;
      isToday = num === today;
    }

    if (isToday) {
      const px = x + (cellW - pillSize) / 2;
      const py = y + (cellH - pillSize) / 2;
      const p = new Path();
      p.addRoundedRect(new Rect(px, py, pillSize, pillSize), pillSize * 0.3, pillSize * 0.3);
      ctx.addPath(p);
      ctx.setFillColor(new Color(PALETTE.accent));
      ctx.fillPath();

      ctx.setFont(Font.boldMonospacedSystemFont(fontSize));
      ctx.setTextColor(new Color(PALETTE.todayText));
    } else {
      ctx.setFont(Font.mediumMonospacedSystemFont(fontSize));
      ctx.setTextColor(new Color(outside ? PALETTE.outside : PALETTE.text));
    }

    const textY = y + (cellH - fontSize * 1.15) / 2;
    ctx.drawTextInRect(String(num), new Rect(x, textY, cellW, fontSize * 1.3));
  }

  return ctx.getImage();
}

function drawProgressBar(width, height, ratio, fillHex) {
  const ctx = new DrawContext();
  ctx.size = new Size(width, height);
  ctx.opaque = false;
  ctx.respectScreenScale = true;
  const r = height / 2;

  const track = new Path();
  track.addRoundedRect(new Rect(0, 0, width, height), r, r);
  ctx.addPath(track);
  ctx.setFillColor(new Color(PALETTE.track));
  ctx.fillPath();

  const fillW = Math.max(ratio > 0 ? height : 0, Math.round(width * clamp(ratio, 0, 1)));
  if (fillW > 0) {
    const fill = new Path();
    fill.addRoundedRect(new Rect(0, 0, fillW, height), r, r);
    ctx.addPath(fill);
    ctx.setFillColor(new Color(fillHex));
    ctx.fillPath();
  }
  return ctx.getImage();
}

function buildSmall(c) {
  const w = new ListWidget();
  applyBackground(w);
  w.setPadding(12, 12, 10, 12);

  const hdr = w.addText(`CALENDAR // ${c.monthShort} ${c.year}`);
  hdr.font = Font.semiboldMonospacedSystemFont(9);
  hdr.textColor = new Color(PALETTE.accent);
  hdr.lineLimit = 1;

  w.addSpacer(6);

  const img = drawCalendarCanvas(c.year, c.month, c.day, 146, 114);
  const el = w.addImage(img);
  el.imageSize = new Size(134, 106);
  el.centerAlignImage();

  return w;
}

function buildMediumOrLarge(c, isLarge) {
  const w = new ListWidget();
  applyBackground(w);
  w.setPadding(isLarge ? 20 : 14, isLarge ? 18 : 16, isLarge ? 18 : 14, isLarge ? 18 : 16);

  const hdr = w.addText(`CALENDAR // ${c.monthShort} ${c.year}`);
  hdr.font = Font.semiboldMonospacedSystemFont(10);
  hdr.textColor = new Color(PALETTE.accent);
  hdr.lineLimit = 1;

  w.addSpacer(isLarge ? 14 : 8);

  if (isLarge) {
    const img = drawCalendarCanvas(c.year, c.month, c.day, 300, 198);
    const el = w.addImage(img);
    el.imageSize = new Size(292, 192);
    el.centerAlignImage();

    w.addSpacer(14);
    const div = w.addStack();
    div.size = new Size(0, 1);
    div.backgroundColor = new Color(PALETTE.divider);
    w.addSpacer(12);

    const row = w.addStack();
    row.layoutHorizontally();
    row.centerAlignContent();

    const bigDay = row.addText(String(c.day));
    bigDay.font = Font.boldMonospacedSystemFont(34);
    bigDay.textColor = new Color(PALETTE.text);

    row.addSpacer(10);

    const info = row.addStack();
    info.layoutVertically();
    info.spacing = 2;
    const wd = info.addText(`${c.weekdayLong} · ${c.monthLong.toUpperCase()}`);
    wd.font = Font.semiboldMonospacedSystemFont(10);
    wd.textColor = new Color(PALETTE.accent);
    const meta = info.addText(`Day ${c.dayOfYear}/${c.totalDays} · ${c.daysLeft} days left`);
    meta.font = Font.regularMonospacedSystemFont(9.5);
    meta.textColor = new Color(PALETTE.subtext);

    w.addSpacer(8);
    const barImg = drawProgressBar(292, 6, c.yearRatio, PALETTE.accent);
    const bar = w.addImage(barImg);
    bar.imageSize = new Size(292, 6);
    bar.cornerRadius = 3;

    w.addSpacer(8);
    const q = QUOTES[c.dayOfYear % QUOTES.length];
    const qEl = w.addText(`“${q}”`);
    qEl.font = Font.italicSystemFont(10.5);
    qEl.textColor = new Color(PALETTE.muted);
    qEl.lineLimit = 1;
    return w;
  }

  // Medium: split calendar + today summary
  const split = w.addStack();
  split.layoutHorizontally();
  split.centerAlignContent();

  const img = drawCalendarCanvas(c.year, c.month, c.day, 186, 118);
  const el = split.addImage(img);
  el.imageSize = new Size(176, 112);

  split.addSpacer(14);

  const div = split.addStack();
  div.size = new Size(1, 102);
  div.backgroundColor = new Color(PALETTE.divider);

  split.addSpacer(14);

  const right = split.addStack();
  right.layoutVertically();
  right.spacing = 3;

  const wd = right.addText(c.weekdayLong.slice(0, 3));
  wd.font = Font.semiboldMonospacedSystemFont(9.5);
  wd.textColor = new Color(PALETTE.accent);

  const bigDay = right.addText(String(c.day));
  bigDay.font = Font.boldMonospacedSystemFont(34);
  bigDay.textColor = new Color(PALETTE.text);

  const dMeta = right.addText(`Day ${c.dayOfYear}/${c.totalDays}`);
  dMeta.font = Font.regularMonospacedSystemFont(9);
  dMeta.textColor = new Color(PALETTE.subtext);

  const leftTxt = right.addText(`${c.daysLeft}d left`);
  leftTxt.font = Font.mediumMonospacedSystemFont(9);
  leftTxt.textColor = new Color(PALETTE.muted);

  right.addSpacer(4);
  const barImg = drawProgressBar(96, 5, c.yearRatio, PALETTE.accent);
  const bar = right.addImage(barImg);
  bar.imageSize = new Size(92, 5);
  bar.cornerRadius = 2.5;

  return w;
}

async function main() {
  const c = getChrono();
  const family = config.widgetFamily || 'medium';
  let widget;
  if (family === 'small') widget = buildSmall(c);
  else if (family === 'large') widget = buildMediumOrLarge(c, true);
  else widget = buildMediumOrLarge(c, false);

  widget.refreshAfterDate = new Date(Date.now() + 60 * 60 * 1000);
  Script.setWidget(widget);
  if (!config.runsInWidget) {
    await widget.presentMedium();
  }
  Script.complete();
}

main();
