// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: pink; icon-glyph: quote-right;

// Rei Ayanami / NERV Archive — Evangelion Quote Widget
// Supports: small, medium, large, accessoryRectangular, accessoryInline

const PALETTE = {
  bgTop: '#141c27',
  bgBottom: '#0c1118',
  accent: '#8bc4d9',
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

function pickQuote(maxLen) {
  const pool = maxLen ? QUOTES.filter((q) => q.text.length <= maxLen) : QUOTES;
  const list = pool.length > 0 ? pool : QUOTES;
  return list[Math.floor(Math.random() * list.length)];
}

function applyBackground(widget) {
  const grad = new LinearGradient();
  grad.colors = [new Color(PALETTE.bgTop), new Color(PALETTE.bgBottom)];
  grad.locations = [0, 1];
  widget.backgroundGradient = grad;
}

function buildLockInline() {
  const w = new ListWidget();
  const q = pickQuote(42);
  const txt = w.addText(`“${q.text}”`);
  txt.font = Font.italicSystemFont(12);
  return w;
}

function buildLockRectangular() {
  const w = new ListWidget();
  w.setPadding(2, 2, 2, 2);
  const q = pickQuote(78);

  const text = w.addText(`“${q.text}”`);
  text.font = Font.italicSystemFont(11.5);
  text.lineLimit = 3;

  w.addSpacer(3);

  const auth = w.addText(`— ${q.author}`);
  auth.font = Font.mediumMonospacedSystemFont(9.5);
  auth.textOpacity = 0.78;
  auth.lineLimit = 1;
  return w;
}

function buildHome(family) {
  const isSmall = family === 'small';
  const isLarge = family === 'large';

  const w = new ListWidget();
  applyBackground(w);
  w.setPadding(isLarge ? 24 : 16, isLarge ? 22 : 16, isLarge ? 22 : 16, isLarge ? 22 : 16);

  const top = w.addStack();
  top.layoutHorizontally();
  top.centerAlignContent();

  const dot = top.addText('● ');
  dot.font = Font.semiboldMonospacedSystemFont(9);
  dot.textColor = new Color(PALETTE.crimson);

  const hdr = top.addText('NERV // ARCHIVE');
  hdr.font = Font.semiboldMonospacedSystemFont(isSmall ? 9 : 10);
  hdr.textColor = new Color(PALETTE.accent);

  top.addSpacer();

  if (!isSmall) {
    const tag = top.addText('EVA-00');
    tag.font = Font.regularMonospacedSystemFont(9.5);
    tag.textColor = new Color(PALETTE.muted);
  }

  w.addSpacer();

  const q = pickQuote(isSmall ? 72 : isLarge ? 200 : 120);
  const body = w.addText(`“${q.text}”`);
  body.font = Font.italicSystemFont(isSmall ? 12.5 : isLarge ? 20 : 15);
  body.textColor = new Color(PALETTE.text);
  body.minimumScaleFactor = 0.75;
  body.lineLimit = isSmall ? 5 : isLarge ? 8 : 4;

  w.addSpacer();

  const div = w.addStack();
  div.size = new Size(0, 1);
  div.backgroundColor = new Color(PALETTE.divider);

  w.addSpacer(isSmall ? 6 : 8);

  const foot = w.addStack();
  foot.layoutHorizontally();
  foot.centerAlignContent();

  const auth = foot.addText(`— ${q.author}`);
  auth.font = Font.mediumMonospacedSystemFont(isSmall ? 9 : 10.5);
  auth.textColor = new Color(PALETTE.subtext);
  auth.lineLimit = 1;

  foot.addSpacer();

  if (isSmall) {
    const unit = foot.addText('00');
    unit.font = Font.semiboldMonospacedSystemFont(9);
    unit.textColor = new Color(PALETTE.muted);
  } else {
    const unit = foot.addText('TOKYO-3');
    unit.font = Font.regularMonospacedSystemFont(9.5);
    unit.textColor = new Color(PALETTE.muted);
  }

  return w;
}

async function main() {
  const family = config.widgetFamily || 'medium';
  let widget;
  if (family === 'accessoryInline') widget = buildLockInline();
  else if (family === 'accessoryRectangular') widget = buildLockRectangular();
  else widget = buildHome(family);

  widget.refreshAfterDate = new Date(Date.now() + 30 * 60 * 1000);
  Script.setWidget(widget);
  if (!config.runsInWidget) {
    await widget.presentMedium();
  }
  Script.complete();
}

main();
