// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: cyan; icon-glyph: clock;

// Rei Ayanami / EVA-00 — Year & Day Progress Widget
// Supports: small, medium, large, accessoryRectangular, accessoryCircular, accessoryInline
// Optional widgetParameter: "year" or "day" (focuses small widget on one metric)

const PALETTE = {
  bgTop: '#141c27',
  bgBottom: '#0c1118',
  track: '#233040',
  accent: '#8bc4d9',
  accentLight: '#9dd2e4',
  accentDeep: '#5e9ec0',
  crimson: '#d96373',
  text: '#dce6ee',
  subtext: '#92a7ba',
  muted: '#637688',
  divider: '#253344',
};

const PARAM = String(args.widgetParameter || '').trim().toLowerCase();
const FAMILY = config.widgetFamily || 'medium';

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

function getChrono() {
  const now = new Date();
  const y = now.getFullYear();
  const todayUtc = Date.UTC(y, now.getMonth(), now.getDate());
  const startUtc = Date.UTC(y, 0, 1);
  const endUtc = Date.UTC(y, 11, 31);

  const totalDays = Math.round((endUtc - startUtc) / 86400000) + 1;
  const dayOfYear = Math.round((todayUtc - startUtc) / 86400000) + 1;
  const daysLeft = Math.max(0, Math.round((endUtc - todayUtc) / 86400000));
  const yearRatio = clamp(dayOfYear / totalDays, 0, 1);
  const yearPct = yearRatio * 100;

  const minsElapsed = now.getHours() * 60 + now.getMinutes();
  const minsLeft = Math.max(0, 1440 - minsElapsed);
  const hoursLeft = Math.floor(minsLeft / 60);
  const remMins = minsLeft % 60;
  const dayRatio = clamp(minsElapsed / 1440, 0, 1);
  const dayPct = dayRatio * 100;

  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');

  return {
    now,
    year: y,
    totalDays,
    dayOfYear,
    daysLeft,
    yearRatio,
    yearPct,
    hoursLeft,
    remMins,
    dayRatio,
    dayPct,
    timeLabel: `${hh}:${mm}`,
  };
}

function applyBackground(widget) {
  const grad = new LinearGradient();
  grad.colors = [new Color(PALETTE.bgTop), new Color(PALETTE.bgBottom)];
  grad.locations = [0, 1];
  widget.backgroundGradient = grad;
}

function drawProgressBar(width, height, ratio, fillHex, trackHex = PALETTE.track) {
  const ctx = new DrawContext();
  ctx.size = new Size(width, height);
  ctx.opaque = false;
  ctx.respectScreenScale = true;

  const r = height / 2;

  const trackPath = new Path();
  trackPath.addRoundedRect(new Rect(0, 0, width, height), r, r);
  ctx.addPath(trackPath);
  ctx.setFillColor(new Color(trackHex));
  ctx.fillPath();

  const fillW = Math.max(ratio > 0 ? height : 0, Math.round(width * clamp(ratio, 0, 1)));
  if (fillW > 0) {
    const fillPath = new Path();
    fillPath.addRoundedRect(new Rect(0, 0, fillW, height), r, r);
    ctx.addPath(fillPath);
    ctx.setFillColor(new Color(fillHex));
    ctx.fillPath();
  }

  return ctx.getImage();
}

function drawProgressRing(size, strokeWidth, ratio, textTop, textBottom) {
  const ctx = new DrawContext();
  ctx.size = new Size(size, size);
  ctx.opaque = false;
  ctx.respectScreenScale = true;

  const cx = size / 2;
  const cy = size / 2;
  const radius = cx - strokeWidth / 2 - 2;
  const steps = 90;

  // Full background track ring
  const track = new Path();
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2 - Math.PI / 2;
    const pt = new Point(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
    if (i === 0) track.move(pt);
    else track.addLine(pt);
  }
  ctx.addPath(track);
  ctx.setStrokeColor(new Color('#ffffff', 0.28));
  ctx.setLineWidth(strokeWidth);
  ctx.strokePath();

  // Active progress arc
  const clamped = clamp(ratio, 0, 1);
  if (clamped > 0.005) {
    const arc = new Path();
    const arcSteps = Math.max(2, Math.round(steps * clamped));
    for (let i = 0; i <= arcSteps; i++) {
      const a = (i / steps) * Math.PI * 2 - Math.PI / 2;
      const pt = new Point(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
      if (i === 0) arc.move(pt);
      else arc.addLine(pt);
    }
    ctx.addPath(arc);
    ctx.setStrokeColor(new Color('#ffffff', 1));
    ctx.setLineWidth(strokeWidth);
    ctx.strokePath();
  }

  // Centered value
  ctx.setTextColor(new Color('#ffffff', 1));
  ctx.setTextAlignedCenter();
  ctx.setFont(Font.boldMonospacedSystemFont(size * 0.27));
  ctx.drawTextInRect(textTop, new Rect(0, cy - size * 0.22, size, size * 0.34));

  ctx.setTextColor(new Color('#ffffff', 0.72));
  ctx.setFont(Font.mediumMonospacedSystemFont(size * 0.14));
  ctx.drawTextInRect(textBottom, new Rect(0, cy + size * 0.09, size, size * 0.2));

  return ctx.getImage();
}

function addMetricColumn(parent, title, bigText, unitText, ratio, fillHex, leftMeta, rightMeta, barWidth, barHeight, isCompact) {
  const col = parent.addStack();
  col.layoutVertically();
  col.spacing = isCompact ? 3 : 5;

  const hdr = col.addText(title);
  hdr.font = Font.semiboldMonospacedSystemFont(isCompact ? 9 : 10);
  hdr.textColor = new Color(PALETTE.accent);
  hdr.lineLimit = 1;

  const numRow = col.addStack();
  numRow.layoutHorizontally();
  numRow.bottomAlignContent();
  numRow.spacing = 4;

  const big = numRow.addText(bigText);
  big.font = Font.boldMonospacedSystemFont(isCompact ? 26 : 30);
  big.textColor = new Color(PALETTE.text);
  big.minimumScaleFactor = 0.7;
  big.lineLimit = 1;

  const unit = numRow.addText(unitText);
  unit.font = Font.regularSystemFont(isCompact ? 10 : 11);
  unit.textColor = new Color(PALETTE.subtext);
  unit.lineLimit = 1;

  col.addSpacer(isCompact ? 2 : 3);

  const barImg = drawProgressBar(barWidth, barHeight, ratio, fillHex);
  const bar = col.addImage(barImg);
  bar.imageSize = new Size(barWidth, barHeight);
  bar.cornerRadius = barHeight / 2;

  const meta = col.addStack();
  meta.layoutHorizontally();

  const left = meta.addText(leftMeta);
  left.font = Font.regularMonospacedSystemFont(isCompact ? 9 : 10);
  left.textColor = new Color(PALETTE.subtext);
  left.lineLimit = 1;

  meta.addSpacer();

  const right = meta.addText(rightMeta);
  right.font = Font.mediumMonospacedSystemFont(isCompact ? 9 : 10);
  right.textColor = new Color(PALETTE.text, 0.85);
  right.lineLimit = 1;

  return col;
}

function buildLockInline(c) {
  const w = new ListWidget();
  const txt = w.addText(`EVA-00 · ${c.daysLeft}d left (${c.yearPct.toFixed(0)}%)`);
  txt.font = Font.mediumMonospacedSystemFont(12);
  return w;
}

function buildLockCircular(c) {
  const w = new ListWidget();
  w.setPadding(0, 0, 0, 0);
  const ring = drawProgressRing(120, 11, c.yearRatio, String(c.daysLeft), 'DAYS');
  const img = w.addImage(ring);
  img.imageSize = new Size(54, 54);
  img.centerAlignImage();
  return w;
}

function buildLockRectangular(c) {
  const w = new ListWidget();
  w.setPadding(2, 2, 2, 2);

  const title = w.addText(`YEAR ${c.year} · ${c.daysLeft}d left`);
  title.font = Font.boldMonospacedSystemFont(11);
  title.lineLimit = 1;

  w.addSpacer(4);

  const barImg = drawProgressBar(150, 7, c.yearRatio, '#ffffff', '#ffffff44');
  const bar = w.addImage(barImg);
  bar.imageSize = new Size(146, 6);
  bar.cornerRadius = 3;

  w.addSpacer(4);

  const sub = w.addText(`${c.yearPct.toFixed(1)}% · ${c.hoursLeft}h ${String(c.remMins).padStart(2, '0')}m left`);
  sub.font = Font.regularMonospacedSystemFont(10);
  sub.textOpacity = 0.8;
  sub.lineLimit = 1;

  return w;
}

function buildSmall(c) {
  const w = new ListWidget();
  applyBackground(w);
  w.setPadding(14, 14, 14, 14);

  if (PARAM === 'day') {
    addMetricColumn(
      w,
      'TODAY // LEFT',
      `${c.hoursLeft}h${String(c.remMins).padStart(2, '0')}`,
      'left',
      c.dayRatio,
      PALETTE.accentLight,
      `Now ${c.timeLabel}`,
      `${c.dayPct.toFixed(0)}%`,
      126,
      7,
      true
    );
    w.addSpacer();
    const foot = w.addText(`YEAR ${c.year} · ${c.daysLeft}d left`);
    foot.font = Font.regularMonospacedSystemFont(9);
    foot.textColor = new Color(PALETTE.muted);
    return w;
  }

  if (PARAM === 'year') {
    addMetricColumn(
      w,
      `YEAR // ${c.year}`,
      String(c.daysLeft),
      c.daysLeft === 1 ? 'day left' : 'days left',
      c.yearRatio,
      PALETTE.accent,
      `Day ${c.dayOfYear}/${c.totalDays}`,
      `${c.yearPct.toFixed(1)}%`,
      126,
      7,
      true
    );
    w.addSpacer();
    const foot = w.addText(`TODAY · ${c.hoursLeft}h ${String(c.remMins).padStart(2, '0')}m left`);
    foot.font = Font.regularMonospacedSystemFont(9);
    foot.textColor = new Color(PALETTE.muted);
    return w;
  }

  // Default combined small HUD
  addMetricColumn(
    w,
    `YEAR // ${c.year}`,
    String(c.daysLeft),
    c.daysLeft === 1 ? 'day' : 'days',
    c.yearRatio,
    PALETTE.accent,
    `${c.dayOfYear}/${c.totalDays}`,
    `${c.yearPct.toFixed(1)}%`,
    126,
    6,
    true
  );

  w.addSpacer(10);

  const dayHdr = w.addStack();
  dayHdr.layoutHorizontally();
  const dt = dayHdr.addText('TODAY');
  dt.font = Font.semiboldMonospacedSystemFont(9);
  dt.textColor = new Color(PALETTE.subtext);
  dayHdr.addSpacer();
  const dl = dayHdr.addText(`${c.hoursLeft}h ${String(c.remMins).padStart(2, '0')}m`);
  dl.font = Font.mediumMonospacedSystemFont(9);
  dl.textColor = new Color(PALETTE.text);

  w.addSpacer(3);

  const dayBarImg = drawProgressBar(126, 5, c.dayRatio, PALETTE.crimson);
  const dayBar = w.addImage(dayBarImg);
  dayBar.imageSize = new Size(126, 5);
  dayBar.cornerRadius = 2.5;

  w.addSpacer(2);

  const dayMeta = w.addStack();
  dayMeta.layoutHorizontally();
  const mLeft = dayMeta.addText(`EVA-00 // ${c.timeLabel}`);
  mLeft.font = Font.regularMonospacedSystemFont(8);
  mLeft.textColor = new Color(PALETTE.muted);
  dayMeta.addSpacer();
  const mRight = dayMeta.addText(`${c.dayPct.toFixed(0)}%`);
  mRight.font = Font.regularMonospacedSystemFont(8);
  mRight.textColor = new Color(PALETTE.muted);

  return w;
}

function buildMediumOrLarge(c, isLarge) {
  const w = new ListWidget();
  applyBackground(w);
  w.setPadding(isLarge ? 20 : 15, isLarge ? 20 : 18, isLarge ? 20 : 15, isLarge ? 20 : 18);

  // Top status bar
  const top = w.addStack();
  top.layoutHorizontally();
  top.centerAlignContent();

  const dot = top.addText('● ');
  dot.font = Font.semiboldMonospacedSystemFont(9);
  dot.textColor = new Color(PALETTE.accent);

  const sys = top.addText('EVA-00 // CHRONO');
  sys.font = Font.semiboldMonospacedSystemFont(10);
  sys.textColor = new Color(PALETTE.subtext);

  top.addSpacer();

  const clock = top.addText(c.timeLabel);
  clock.font = Font.mediumMonospacedSystemFont(10);
  clock.textColor = new Color(PALETTE.muted);

  w.addSpacer(isLarge ? 20 : 12);

  // Two-column HUD
  const grid = w.addStack();
  grid.layoutHorizontally();
  grid.topAlignContent();

  const barW = isLarge ? 132 : 126;

  addMetricColumn(
    grid,
    `YEAR // ${c.year}`,
    String(c.daysLeft),
    c.daysLeft === 1 ? 'day left' : 'days left',
    c.yearRatio,
    PALETTE.accent,
    `Day ${c.dayOfYear}/${c.totalDays}`,
    `${c.yearPct.toFixed(1)}%`,
    barW,
    7,
    false
  );

  grid.addSpacer(14);

  const divider = grid.addStack();
  divider.size = new Size(1, isLarge ? 100 : 80);
  divider.backgroundColor = new Color(PALETTE.divider);

  grid.addSpacer(14);

  addMetricColumn(
    grid,
    'TODAY // LEFT',
    `${c.hoursLeft}h${String(c.remMins).padStart(2, '0')}`,
    'left',
    c.dayRatio,
    PALETTE.crimson,
    '00:00 → 24:00',
    `${c.dayPct.toFixed(0)}%`,
    barW,
    7,
    false
  );

  if (isLarge) {
    w.addSpacer(24);
    const sep = w.addStack();
    sep.size = new Size(0, 1);
    sep.backgroundColor = new Color(PALETTE.divider);
    w.addSpacer(16);

    const monthStart = new Date(c.year, c.now.getMonth(), 1);
    const daysInMonth = new Date(c.year, c.now.getMonth() + 1, 0).getDate();
    const monthName = monthStart.toLocaleString('en-US', { month: 'long' }).toUpperCase();
    const monthDay = c.now.getDate();
    const monthLeft = Math.max(0, daysInMonth - monthDay);
    const monthRatio = clamp(monthDay / daysInMonth, 0, 1);

    addMetricColumn(
      w,
      `MONTH // ${monthName}`,
      String(monthLeft),
      monthLeft === 1 ? 'day left' : 'days left',
      monthRatio,
      PALETTE.accentDeep,
      `Day ${monthDay} / ${daysInMonth}`,
      `${(monthRatio * 100).toFixed(1)}%`,
      284,
      8,
      false
    );

    w.addSpacer();

    const footer = w.addText('NERV TELEMETRY // TEMPORAL SYNC NOMINAL');
    footer.font = Font.regularMonospacedSystemFont(9);
    footer.textColor = new Color(PALETTE.muted);
  } else {
    w.addSpacer();
  }

  return w;
}

async function main() {
  const chrono = getChrono();
  let widget;
  if (FAMILY === 'accessoryInline') widget = buildLockInline(chrono);
  else if (FAMILY === 'accessoryCircular') widget = buildLockCircular(chrono);
  else if (FAMILY === 'accessoryRectangular') widget = buildLockRectangular(chrono);
  else if (FAMILY === 'small') widget = buildSmall(chrono);
  else if (FAMILY === 'large') widget = buildMediumOrLarge(chrono, true);
  else widget = buildMediumOrLarge(chrono, false);

  widget.refreshAfterDate = new Date(Date.now() + 15 * 60 * 1000);
  Script.setWidget(widget);
  if (!config.runsInWidget) {
    await widget.presentMedium();
  }
  Script.complete();
}

main();
