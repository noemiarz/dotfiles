// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: blue; icon-glyph: tachometer-alt;

// Rei Ayanami / EVA-00 — Dashboard Widget (Weather + Battery + Evangelion Quote)
// Supports: small, medium, large
// Optional widgetParameter: "City|C" or "City|F" (e.g. "Tokyo|C" or "New York|F")

const CONFIG = {
  city: 'Frankfurt am Main',
  unit: 'C', // 'C' or 'F'
  cacheMinutes: 30,
};

const PALETTE = {
  bgTop: '#141c27',
  bgBottom: '#0c1118',
  track: '#233040',
  accent: '#8bc4d9',
  accentLight: '#9dd2e4',
  crimson: '#d96373',
  text: '#dce6ee',
  subtext: '#92a7ba',
  muted: '#637688',
  divider: '#253344',
};

const QUOTES = [
  { text: 'If I die, I can be replaced.', author: 'Rei Ayanami' },
  { text: 'I am not a doll.', author: 'Rei Ayanami' },
  { text: 'Because I have a bond with everyone through the Eva.', author: 'Rei Ayanami' },
  { text: 'Man fears the darkness, and so he scrapes away at the edges of it with fire.', author: 'Rei Ayanami' },
  { text: 'Those who hate themselves cannot love or trust others.', author: 'Rei Ayanami' },
  { text: 'Who am I? What am I?', author: 'Rei Ayanami' },
  { text: 'Thank you. Words of gratitude. The very first words.', author: 'Rei Ayanami' },
  { text: 'I don’t know what to feel in moments like this.', author: 'Rei Ayanami' },
  { text: 'You’re wrong. You don’t have to die. I’ll protect you.', author: 'Rei Ayanami' },
  { text: 'People cannot live without forgetting, yet they cannot forget without living.', author: 'Rei Ayanami' },
  { text: 'What is a human? A shadow cast in the light of another.', author: 'Rei Ayanami' },
  { text: 'If you know yourself, then you don’t need to pilot this anymore.', author: 'Rei Ayanami' },
  { text: 'Anywhere can be paradise as long as you have the will to live.', author: 'Yui Ikari' },
  { text: 'After all, you are alive, so you will always have the chance to be happy.', author: 'Yui Ikari' },
  { text: 'The only person who can sympathize with you and understand you is you.', author: 'Shinji Ikari' },
  { text: 'Sometimes you need a little wishful thinking just to keep on living.', author: 'Misato Katsuragi' },
  { text: 'Part of growing up means finding a way to interact with others while distancing pain.', author: 'Misato Katsuragi' },
  { text: 'Realizing that life is full of pain is the first step toward understanding others.', author: 'Misato Katsuragi' },
  { text: 'Understanding 100 percent of everything is impossible. That’s why we spend all our lives trying to understand.', author: 'Ryoji Kaji' },
  { text: 'People can only live with one another by hurting one another.', author: 'Kaworu Nagisa' },
  { text: 'Hope is the belief that people can understand each other someday.', author: 'Kaworu Nagisa' },
  { text: 'Music is wonderful. It gives humanity comfort and brings hearts together.', author: 'Kaworu Nagisa' },
  { text: 'I think I was born just to meet you.', author: 'Kaworu Nagisa' },
  { text: 'The human heart is the most fragile thing in the world, yet it endures.', author: 'Kozo Fuyutsuki' },
  { text: 'Humans are creatures who always live with loneliness.', author: 'Ritsuko Akagi' },
  { text: 'Every time we get closer, the Hedgehog’s Dilemma makes us afraid.', author: 'Ritsuko Akagi' },
  { text: 'Science is the power to reshape reality, but the heart decides why.', author: 'Ritsuko Akagi' },
  { text: 'God’s in his heaven. All’s right with the world.', author: 'NERV Motto' },
  { text: 'Time stops for no one, even when you wish you could stay in the quiet.', author: 'Misato Katsuragi' },
  { text: 'No one can justify life by linking its happy moments into a rosary.', author: 'Gendo Ikari' },
  { text: 'Even in the coldest blue, a single quiet smile changes everything.', author: 'Shinji Ikari' },
  { text: 'You only have to smile.', author: 'Shinji Ikari' },
];

const WMO_LABELS = {
  0: ['Clear', 'sun.max.fill'],
  1: ['Mainly clear', 'sun.max.fill'],
  2: ['Partly cloudy', 'cloud.sun.fill'],
  3: ['Overcast', 'cloud.fill'],
  45: ['Fog', 'cloud.fog.fill'],
  48: ['Rime fog', 'cloud.fog.fill'],
  51: ['Light drizzle', 'cloud.drizzle.fill'],
  53: ['Drizzle', 'cloud.drizzle.fill'],
  55: ['Dense drizzle', 'cloud.drizzle.fill'],
  61: ['Light rain', 'cloud.rain.fill'],
  63: ['Rain', 'cloud.rain.fill'],
  65: ['Heavy rain', 'cloud.heavyrain.fill'],
  71: ['Light snow', 'cloud.snow.fill'],
  73: ['Snow', 'cloud.snow.fill'],
  75: ['Heavy snow', 'cloud.snow.fill'],
  80: ['Rain showers', 'cloud.rain.fill'],
  81: ['Showers', 'cloud.rain.fill'],
  82: ['Heavy showers', 'cloud.heavyrain.fill'],
  95: ['Thunderstorm', 'cloud.bolt.rain.fill'],
  96: ['Hail storm', 'cloud.bolt.rain.fill'],
  99: ['Severe storm', 'cloud.bolt.rain.fill'],
};

function parseConfig() {
  let city = CONFIG.city;
  let unit = CONFIG.unit.toUpperCase() === 'F' ? 'F' : 'C';
  const raw = String(args.widgetParameter || '').trim();
  if (raw) {
    const parts = raw.split('|').map((s) => s.trim());
    if (parts[0]) city = parts[0];
    if (parts[1] && (parts[1].toUpperCase() === 'C' || parts[1].toUpperCase() === 'F')) {
      unit = parts[1].toUpperCase();
    }
  }
  return { city, unit };
}

function clamp(val, min, max) {
  return Math.min(Math.max(val, min), max);
}

function getFileManager() {
  try {
    return FileManager.iCloud();
  } catch {
    return FileManager.local();
  }
}

async function fetchWeather(city, unit) {
  const fm = getFileManager();
  const cachePath = fm.joinPath(fm.documentsDirectory(), 'rei-eva00-weather-cache.json');
  const cacheKey = `${city.toLowerCase()}|${unit}`;
  let cached = null;

  try {
    if (fm.fileExists(cachePath)) {
      const parsed = JSON.parse(fm.readString(cachePath));
      if (parsed && parsed.key === cacheKey) {
        cached = parsed;
        if (Date.now() - parsed.ts < CONFIG.cacheMinutes * 60 * 1000) {
          return parsed;
        }
      }
    }
  } catch {
    // ignore corrupt cache
  }

  try {
    const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;
    const geoReq = new Request(geoUrl);
    geoReq.timeoutInterval = 8;
    const geo = await geoReq.loadJSON();
    if (!geo || !Array.isArray(geo.results) || geo.results.length === 0) {
      return cached || { temp: null, label: 'Offline', symbol: 'cloud.fill', city };
    }
    const loc = geo.results[0];
    const tempUnit = unit === 'F' ? 'fahrenheit' : 'celsius';
    const wUrl = `https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&current=temperature_2m,weather_code&temperature_unit=${tempUnit}`;
    const wReq = new Request(wUrl);
    wReq.timeoutInterval = 8;
    const wData = await wReq.loadJSON();
    const current = wData && wData.current ? wData.current : null;
    if (!current) {
      return cached || { temp: null, label: 'Unavailable', symbol: 'cloud.fill', city: loc.name || city };
    }

    const code = Number(current.weather_code);
    const meta = WMO_LABELS[code] || ['Cloudy', 'cloud.fill'];
    const result = {
      key: cacheKey,
      ts: Date.now(),
      temp: Math.round(Number(current.temperature_2m)),
      label: meta[0],
      symbol: meta[1],
      city: loc.name || city,
      unit,
    };

    try {
      fm.writeString(cachePath, JSON.stringify(result));
    } catch {
      // ignore write errors
    }
    return result;
  } catch {
    return cached || { temp: null, label: 'Offline', symbol: 'cloud.fill', city, unit };
  }
}

function getBatteryInfo() {
  const raw = Device.batteryLevel();
  const valid = typeof raw === 'number' && raw >= 0;
  const pct = valid ? Math.round(raw * 100) : 100;
  const ratio = valid ? clamp(raw, 0, 1) : 1;
  const charging = Boolean(Device.isCharging() || Device.isFullyCharged());
  const status = charging ? 'UMBILICAL' : pct <= 20 ? 'LOW POWER' : 'INTERNAL';
  const colorHex = pct <= 20 && !charging ? PALETTE.crimson : charging ? PALETTE.accentLight : PALETTE.accent;
  return { pct, ratio, charging, status, colorHex, valid };
}

function getQuote(maxLen = 999) {
  const pool = QUOTES.filter((q) => q.text.length <= maxLen);
  const source = pool.length > 0 ? pool : QUOTES;
  const slot = Math.floor(Date.now() / (15 * 60 * 1000));
  return source[slot % source.length];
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

  const minsElapsed = now.getHours() * 60 + now.getMinutes();
  const dayRatio = clamp(minsElapsed / 1440, 0, 1);

  const wd = now.toLocaleString('en-US', { weekday: 'short' }).toUpperCase();
  const mo = now.toLocaleString('en-US', { month: 'short' }).toUpperCase();
  const dateLabel = `${wd}, ${now.getDate()} ${mo}`;
  return { year: y, dayOfYear, totalDays, daysLeft, yearRatio, dayRatio, dateLabel };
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

function applyBackground(widget) {
  const grad = new LinearGradient();
  grad.colors = [new Color(PALETTE.bgTop), new Color(PALETTE.bgBottom)];
  grad.locations = [0, 1];
  widget.backgroundGradient = grad;
}

function safeSymbol(name, size, colorHex) {
  const sym = SFSymbol.named(name);
  if (!sym) return null;
  sym.applyFont(Font.mediumSystemFont(size));
  return sym.image;
}

function addLabeledBar(parent, label, rightText, ratio, fillHex, width) {
  const row = parent.addStack();
  row.layoutHorizontally();
  const l = row.addText(label);
  l.font = Font.semiboldMonospacedSystemFont(9);
  l.textColor = new Color(PALETTE.subtext);
  row.addSpacer();
  const r = row.addText(rightText);
  r.font = Font.mediumMonospacedSystemFont(9);
  r.textColor = new Color(PALETTE.text, 0.9);

  parent.addSpacer(4);
  const img = drawProgressBar(width, 6, ratio, fillHex);
  const el = parent.addImage(img);
  el.imageSize = new Size(width, 6);
  el.cornerRadius = 3;
}

function buildSmall(weather, bat, chrono) {
  const w = new ListWidget();
  applyBackground(w);
  w.setPadding(13, 13, 13, 13);

  const top = w.addStack();
  top.layoutHorizontally();
  top.centerAlignContent();
  const hdr = top.addText('EVA-00');
  hdr.font = Font.boldMonospacedSystemFont(10);
  hdr.textColor = new Color(PALETTE.accent);
  top.addSpacer();
  const batText = top.addText(`${bat.charging ? '⚡' : ''}${bat.pct}%`);
  batText.font = Font.mediumMonospacedSystemFont(10);
  batText.textColor = new Color(bat.colorHex);

  w.addSpacer(8);

  const wRow = w.addStack();
  wRow.layoutHorizontally();
  wRow.centerAlignContent();
  wRow.spacing = 6;
  const tempStr = weather.temp !== null ? `${weather.temp}°` : '--°';
  const temp = wRow.addText(tempStr);
  temp.font = Font.boldMonospacedSystemFont(28);
  temp.textColor = new Color(PALETTE.text);
  const symImg = safeSymbol(weather.symbol, 18, PALETTE.accent);
  if (symImg) {
    const icon = wRow.addImage(symImg);
    icon.imageSize = new Size(19, 19);
    icon.tintColor = new Color(PALETTE.accent);
  }

  const city = w.addText(`${weather.city} · ${weather.label}`);
  city.font = Font.regularSystemFont(10);
  city.textColor = new Color(PALETTE.subtext);
  city.lineLimit = 1;

  w.addSpacer(6);

  const q = getQuote(54);
  const qText = w.addText(`“${q.text}”`);
  qText.font = Font.italicSystemFont(10);
  qText.textColor = new Color(PALETTE.text, 0.85);
  qText.lineLimit = 2;

  w.addSpacer();

  const foot = w.addText(`${chrono.dateLabel} · ${chrono.daysLeft}d left`);
  foot.font = Font.regularMonospacedSystemFont(8.5);
  foot.textColor = new Color(PALETTE.muted);
  foot.lineLimit = 1;

  return w;
}

function buildMediumOrLarge(weather, bat, chrono, isLarge) {
  const w = new ListWidget();
  applyBackground(w);
  w.setPadding(isLarge ? 20 : 15, isLarge ? 20 : 18, isLarge ? 20 : 15, isLarge ? 20 : 18);

  // Header
  const top = w.addStack();
  top.layoutHorizontally();
  top.centerAlignContent();

  const dot = top.addText('● ');
  dot.font = Font.semiboldMonospacedSystemFont(9);
  dot.textColor = new Color(bat.colorHex);

  const sys = top.addText(`EVA-00 // ${bat.status}`);
  sys.font = Font.semiboldMonospacedSystemFont(10);
  sys.textColor = new Color(PALETTE.accent);

  top.addSpacer();

  const dateBadge = top.addText(`${chrono.dateLabel}  ·  ${bat.charging ? '⚡' : ''}${bat.pct}%`);
  dateBadge.font = Font.mediumMonospacedSystemFont(10);
  dateBadge.textColor = new Color(PALETTE.subtext);

  w.addSpacer(isLarge ? 16 : 10);

  // Weather row
  const wRow = w.addStack();
  wRow.layoutHorizontally();
  wRow.centerAlignContent();
  wRow.spacing = 10;

  const tempStr = weather.temp !== null ? `${weather.temp}°` : '--°';
  const temp = wRow.addText(tempStr);
  temp.font = Font.boldMonospacedSystemFont(isLarge ? 42 : 34);
  temp.textColor = new Color(PALETTE.text);

  const metaCol = wRow.addStack();
  metaCol.layoutVertically();
  metaCol.spacing = 2;

  const condRow = metaCol.addStack();
  condRow.layoutHorizontally();
  condRow.centerAlignContent();
  condRow.spacing = 5;

  const symImg = safeSymbol(weather.symbol, 15, PALETTE.accent);
  if (symImg) {
    const ic = condRow.addImage(symImg);
    ic.imageSize = new Size(16, 16);
    ic.tintColor = new Color(PALETTE.accent);
  }
  const cond = condRow.addText(weather.label);
  cond.font = Font.semiboldSystemFont(13);
  cond.textColor = new Color(PALETTE.text);

  const city = metaCol.addText(weather.city);
  city.font = Font.regularMonospacedSystemFont(10.5);
  city.textColor = new Color(PALETTE.subtext);
  city.lineLimit = 1;

  wRow.addSpacer();

  const yearChip = wRow.addStack();
  yearChip.layoutVertically();
  yearChip.bottomAlignContent();
  const yd = yearChip.addText(`${chrono.daysLeft}d`);
  yd.font = Font.boldMonospacedSystemFont(18);
  yd.textColor = new Color(PALETTE.accentLight);
  yd.rightAlignText();
  const yl = yearChip.addText(`left in ${chrono.year}`);
  yl.font = Font.regularMonospacedSystemFont(9);
  yl.textColor = new Color(PALETTE.muted);
  yl.rightAlignText();

  w.addSpacer(isLarge ? 16 : 9);

  const div = w.addStack();
  div.size = new Size(0, 1);
  div.backgroundColor = new Color(PALETTE.divider);

  w.addSpacer(isLarge ? 14 : 8);

  // Quote
  const q = getQuote(isLarge ? 200 : 95);
  const qText = w.addText(`“${q.text}”`);
  qText.font = Font.italicSystemFont(isLarge ? 13.5 : 11.5);
  qText.textColor = new Color(PALETTE.text, 0.9);
  qText.lineLimit = isLarge ? 3 : 2;

  w.addSpacer(3);
  const qAuth = w.addText(`— ${q.author}`);
  qAuth.font = Font.regularMonospacedSystemFont(9.5);
  qAuth.textColor = new Color(PALETTE.muted);

  if (isLarge) {
    w.addSpacer(20);
    addLabeledBar(
      w,
      `YEAR // ${chrono.year}`,
      `Day ${chrono.dayOfYear}/${chrono.totalDays} · ${(chrono.yearRatio * 100).toFixed(1)}%`,
      chrono.yearRatio,
      PALETTE.accent,
      290
    );
    w.addSpacer(12);
    addLabeledBar(
      w,
      'TODAY // PROGRESS',
      `${(chrono.dayRatio * 100).toFixed(0)}% elapsed`,
      chrono.dayRatio,
      PALETTE.crimson,
      290
    );
    w.addSpacer(12);
    addLabeledBar(
      w,
      `POWER // ${bat.status}`,
      `${bat.pct}%${bat.charging ? ' (CHARGING)' : ''}`,
      bat.ratio,
      bat.colorHex,
      290
    );
    w.addSpacer();
    const foot = w.addText('REI AYANAMI // SYNC RATIO NOMINAL');
    foot.font = Font.regularMonospacedSystemFont(9);
    foot.textColor = new Color(PALETTE.muted);
  } else {
    w.addSpacer();
  }

  return w;
}

async function main() {
  const { city, unit } = parseConfig();
  const weather = await fetchWeather(city, unit);
  const bat = getBatteryInfo();
  const chrono = getChrono();

  const family = config.widgetFamily || 'medium';
  let widget;
  if (family === 'small') widget = buildSmall(weather, bat, chrono);
  else if (family === 'large') widget = buildMediumOrLarge(weather, bat, chrono, true);
  else widget = buildMediumOrLarge(weather, bat, chrono, false);

  widget.refreshAfterDate = new Date(Date.now() + CONFIG.cacheMinutes * 60 * 1000);
  Script.setWidget(widget);
  if (!config.runsInWidget) {
    await widget.presentMedium();
  }
  Script.complete();
}

main();
