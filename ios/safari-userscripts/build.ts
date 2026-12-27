// Compiles the Rei Ayanami Stylus pack (Less UserCSS) into flat iOS Safari
// Userscripts-compatible .css UserStyles under ./userscripts/.
//
// Usage:
//   deno run --allow-read --allow-write --allow-env build.ts [path/to/rei-ayanami-stylus.json]

import less from 'npm:less@4.2.0';

interface StylusVar {
  type?: string;
  value?: string | number | null;
  default?: string | number | null;
  units?: string | null;
}

interface StylusEntry {
  name?: string;
  description?: string;
  enabled?: boolean;
  sourceCode?: string;
  usercssData?: {
    version?: string;
    description?: string;
    vars?: Record<string, StylusVar>;
  };
}

interface MozBlock {
  cond: string;
  normCond: string;
  body: string;
}

const SCRIPT_DIR = new URL('.', import.meta.url).pathname;
const INPUT_CANDIDATES = [
  new URL('../../macos/stylus/rei-ayanami-stylus.json', import.meta.url).pathname, // dotfiles repo layout
  new URL('../rei-ayanami-stylus/rei-ayanami-stylus.json', import.meta.url).pathname, // local scratch layout
];

function resolveDefaultInput(): string {
  for (const candidate of INPUT_CANDIDATES) {
    try {
      Deno.statSync(candidate);
      return candidate;
    } catch {
      // try next candidate
    }
  }
  return INPUT_CANDIDATES[0];
}

const INPUT_PATH = Deno.args[0] ? Deno.args[0] : resolveDefaultInput();
const OUT_DIR = `${SCRIPT_DIR}userscripts`;

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function stripComments(str: string): string {
  return str.replace(/\/\*[\s\S]*?\*\//g, '').trim();
}

function normalizeCondition(cond: string): string {
  return stripComments(cond).replace(/\s+/g, ' ');
}

function unescapeCssString(raw: string): string {
  return raw.replace(/\\(.)/g, (_, ch: string) => {
    if (ch === 'n') return '\n';
    if (ch === 'r') return '\r';
    if (ch === 't') return '\t';
    return ch;
  });
}

/**
 * Extracts all top-level @-moz-document blocks while preserving any CSS
 * outside them (keyframes, font-face, etc.).
 */
function splitMozDocument(css: string): { blocks: MozBlock[]; outside: string } {
  const blocks: MozBlock[] = [];
  const outsideParts: string[] = [];
  let i = 0;
  let lastEnd = 0;
  const n = css.length;

  while (i < n) {
    // Skip comments and strings at top level so we don't match @-moz-document inside them
    if (css[i] === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2);
      i = end === -1 ? n : end + 2;
      continue;
    }
    if (css[i] === '"' || css[i] === "'") {
      const quote = css[i];
      i++;
      while (i < n) {
        if (css[i] === '\\') {
          i += 2;
          continue;
        }
        if (css[i] === quote) {
          i++;
          break;
        }
        i++;
      }
      continue;
    }

    if (css.startsWith('@-moz-document', i)) {
      const after = css[i + '@-moz-document'.length];
      if (!after || /\s/.test(after)) {
        // Find the opening '{' outside strings and comments (regexps like [a-z]{2} contain '{')
        let brace = -1;
        let scan = i + '@-moz-document'.length;
        let scanStr: string | null = null;
        let scanComment = false;
        while (scan < n) {
          const sc = css[scan];
          const snext = css[scan + 1];
          if (scanComment) {
            if (sc === '*' && snext === '/') {
              scanComment = false;
              scan += 2;
              continue;
            }
          } else if (scanStr) {
            if (sc === '\\') {
              scan += 2;
              continue;
            }
            if (sc === scanStr) scanStr = null;
          } else {
            if (sc === '/' && snext === '*') {
              scanComment = true;
              scan += 2;
              continue;
            }
            if (sc === '"' || sc === "'") scanStr = sc;
            else if (sc === '{') {
              brace = scan;
              break;
            }
          }
          scan++;
        }
        if (brace === -1) break;

        outsideParts.push(css.slice(lastEnd, i));
        const rawCond = css.slice(i + '@-moz-document'.length, brace);
        let depth = 0;
        let j = brace;
        let inStr: string | null = null;
        let inComment = false;

        while (j < n) {
          const c = css[j];
          const next = css[j + 1];
          if (inComment) {
            if (c === '*' && next === '/') {
              inComment = false;
              j += 2;
              continue;
            }
          } else if (inStr) {
            if (c === '\\') {
              j += 2;
              continue;
            }
            if (c === inStr) inStr = null;
          } else {
            if (c === '/' && next === '*') {
              inComment = true;
              j += 2;
              continue;
            }
            if (c === '"' || c === "'") {
              inStr = c;
            } else if (c === '{') {
              depth++;
            } else if (c === '}') {
              depth--;
              if (depth === 0) {
                const body = css.slice(brace + 1, j).trim();
                blocks.push({
                  cond: stripComments(rawCond),
                  normCond: normalizeCondition(rawCond),
                  body,
                });
                i = j + 1;
                lastEnd = i;
                break;
              }
            }
          }
          j++;
        }

        if (depth !== 0) {
          throw new Error('Unclosed @-moz-document block');
        }
        continue;
      }
    }

    i++;
  }

  outsideParts.push(css.slice(lastEnd));
  const outside = outsideParts
    .map((s) => s.trim())
    .filter((s) => stripComments(s).length > 0)
    .join('\n\n');

  return { blocks, outside };
}

interface ParsedTargets {
  matches: string[];
  includes: string[];
}

function isHttpLikeUrl(u: string): boolean {
  return u.startsWith('http://') || u.startsWith('https://');
}

function enhanceMobileRegex(pattern: string): string {
  // Include m. / mobile subdomains for Google & Pinterest on iOS Safari
  let out = pattern;
  out = out.replace(
    /\(www\\\.(\|images\\\.)\?google\\\./g,
    '(www\\.|m\\.$1?google\\.'
  );
  // Simpler exact check in case regex differs slightly
  out = out.replace('(www\\.|images\\.)?google\\.', '(www\\.|m\\.|images\\.)?google\\.');
  out = out.replace('(www|[a-z]{2})\\.pinterest\\.', '(www|m|[a-z]{2})\\.pinterest\\.');
  out = out.replace('(www|[a-z]{2}).pinterest.', '(www|m|[a-z]{2}).pinterest.');
  return out;
}

function parseConditionTargets(cond: string): ParsedTargets {
  const matches: string[] = [];
  const includes: string[] = [];
  const seenMatch = new Set<string>();
  const seenInclude = new Set<string>();

  const addMatch = (val: string) => {
    if (!seenMatch.has(val)) {
      seenMatch.add(val);
      matches.push(val);
    }
  };
  const addInclude = (val: string) => {
    if (!seenInclude.has(val)) {
      seenInclude.add(val);
      includes.push(val);
    }
  };

  // Match domain(...), url-prefix(...), url(...), regexp(...) with quoted or unquoted args
  const fnRe = /\b(domain|url-prefix|url|regexp)\s*\(\s*(?:"((?:\\.|[^"\\])*)"|'((?:\\.|[^'\\])*)'|([^)]+?))\s*\)/g;
  let m: RegExpExecArray | null;
  while ((m = fnRe.exec(cond)) !== null) {
    const fn = m[1];
    const rawVal = m[2] ?? m[3] ?? m[4] ?? '';
    const val = (m[2] !== undefined || m[3] !== undefined)
      ? unescapeCssString(rawVal).trim()
      : rawVal.trim();

    if (fn === 'domain') {
      if (!val || val.includes('/')) continue;
      // Userscripts Safari compiles *.host to (.*\.)?host — matches bare, www, m, mobile, and subdomains
      addMatch(`*://*.${val}/*`);
    } else if (fn === 'url-prefix') {
      if (!isHttpLikeUrl(val)) continue;
      try {
        const parsed = new URL(val);
        if (parsed.pathname === '/' && !val.endsWith('/') && !parsed.search && !parsed.hash) {
          addMatch(`${parsed.protocol}//${parsed.host}/*`);
        } else if (val.endsWith('/')) {
          addMatch(`${val}*`);
        } else {
          addMatch(`${val}*`);
        }
      } catch {
        // Fallback if host contains unusual syntax
        addMatch(val.endsWith('*') ? val : `${val}*`);
      }
    } else if (fn === 'url') {
      if (!isHttpLikeUrl(val)) continue;
      addMatch(val);
    } else if (fn === 'regexp') {
      if (val.startsWith('moz-extension') || val.startsWith('chrome-extension')) continue;
      const enhanced = enhanceMobileRegex(val);
      addInclude(`/${enhanced}/`);
    }
  }

  return { matches, includes };
}

function inferBlockSuffix(baseName: string, normCond: string, blockIdx: number, allConds: string[]): string {
  const c = normCond.toLowerCase();
  if (blockIdx === 0 && allConds.length > 1) return '';

  // Specific well-known multi-block suffixes
  if (c.includes('markdown/mermaid')) return 'mermaid';
  if (c.includes('view/ipynb') || c.includes('notebooks.githubusercontent.com')) return 'notebooks';
  if (c.includes('interactive-examples.mdn.mozilla.net')) return 'examples';
  if (c.includes('api.twitter.com') || c.includes('api.x.com')) return 'api';
  if (c.includes('start.duckduckgo.com')) return 'start';
  if (c.includes('studio.youtube.com')) return 'studio';
  if (c.includes('m.youtube.com')) return 'mobile';
  if (c.includes('instagram.com/direct')) return 'direct';
  if (baseName.toLowerCase().includes('7tv') && c.includes('twitch.tv')) return 'twitch';
  if (c.includes('pkg.go.dev')) return 'pkg';
  if (c.includes('go.dev/tour')) return 'tour';
  if (c.includes('(raw|exists)') || c.includes('export3.rentry.co')) return 'raw';
  if (c.includes('docs.keyoxide.org')) return 'docs';
  if (c.includes('dashboard.twitch.tv')) return 'dashboard';
  if (c.includes('dev.twitch.tv')) return 'dev';
  if (baseName.toLowerCase().includes('vercel') && !c.includes('vercel.com') && c.includes('nextjs.org')) return 'nextjs';
  if (c.includes('ogs')) return 'ogs';
  if (baseName.toLowerCase().includes('anilist') && !c.includes('anilist.co') && c.includes('anichart.net')) return 'anichart';
  if (c.includes('/translate/')) return 'translate';
  if (c.includes('auth.alternativeto.net') || c.includes('auth.openai.com')) return 'auth';
  if (baseName.toLowerCase().includes('indie wiki buddy') && c.includes('fandom.com')) return 'wikis';

  return `part-${blockIdx + 1}`;
}

function buildDisplaySuffix(suffix: string): string {
  if (!suffix) return '';
  const labels: Record<string, string> = {
    mermaid: 'Mermaid',
    notebooks: 'Notebooks',
    examples: 'Examples',
    api: 'API',
    start: 'Start',
    studio: 'Studio',
    mobile: 'Mobile',
    direct: 'Direct',
    twitch: 'Twitch',
    pkg: 'pkg.go.dev',
    tour: 'Tour',
    raw: 'Raw',
    docs: 'Docs',
    dashboard: 'Dashboard',
    dev: 'Dev',
    nextjs: 'Next.js',
    ogs: 'OGS',
    anichart: 'AniChart',
    translate: 'Translate',
    auth: 'Auth',
    wikis: 'Wikis',
  };
  return labels[suffix] ?? suffix;
}

function formatUserStyle(
  displayName: string,
  description: string,
  version: string,
  targets: ParsedTargets,
  cssBody: string
): string {
  const lines = [
    '/* ==UserStyle==',
    `@name        ${displayName}`,
    `@description ${description.replace(/[\r\n]+/g, ' ').trim()}`,
    `@version     ${version}`,
  ];
  for (const m of targets.matches) {
    lines.push(`@match       ${m}`);
  }
  for (const inc of targets.includes) {
    lines.push(`@include     ${inc}`);
  }
  lines.push('==/UserStyle== */');

  return [
    lines.join('\n'),
    '',
    ':root {',
    '  --rei-ayanami-active: 1;',
    '  color-scheme: dark;',
    '}',
    '',
    cssBody.trim(),
    '',
  ].join('\n');
}

async function main() {
  const raw = await Deno.readTextFile(INPUT_PATH);
  const data = JSON.parse(raw) as StylusEntry[];
  const styles = data.slice(1);

  await Deno.mkdir(OUT_DIR, { recursive: true });

  // Clean old generated .css files (preserve .user.js companion script)
  for await (const entry of Deno.readDir(OUT_DIR)) {
    if (entry.isFile && entry.name.endsWith('.css')) {
      await Deno.remove(`${OUT_DIR}/${entry.name}`);
    }
  }

  let compiledCount = 0;
  let emittedFiles = 0;
  let skippedStyles: string[] = [];
  const usedFilenames = new Set<string>();
  const usedNames = new Set<string>();

  for (const item of styles) {
    const rawName = item.name ?? 'Unnamed';
    const baseName = rawName.replace(/\s+Rei Ayanami$/i, '').trim();
    const version = item.usercssData?.version ?? '1.0.0';
    const baseDesc = item.description ?? item.usercssData?.description ?? `Rei Ayanami theme for ${baseName}`;
    const vars = item.usercssData?.vars ?? {};

    const prepend: string[] = [];
    for (const [k, v] of Object.entries(vars)) {
      let val = v.value !== null && v.value !== undefined ? v.value : v.default;
      if (v.type === 'range' && v.units) val = `${val}${v.units}`;
      else if (v.type === 'text') val = JSON.stringify(String(val));
      else val = String(val);
      prepend.push(`@${k}: ${val};`);
    }

    const source = `${prepend.join('\n')}\n${item.sourceCode ?? ''}`;
    const rendered = await less.render(source, { javascriptEnabled: false });
    compiledCount++;

    const { blocks, outside } = splitMozDocument(rendered.css);
    // Merge blocks sharing identical normalized conditions
    const mergedMap = new Map<string, { cond: string; normCond: string; bodies: string[] }>();
    for (const b of blocks) {
      const existing = mergedMap.get(b.normCond);
      if (existing) {
        existing.bodies.push(b.body);
      } else {
        mergedMap.set(b.normCond, { cond: b.cond, normCond: b.normCond, bodies: [b.body] });
      }
    }

    // Keep only HTTP(S)-targetable blocks
    const mergedBlocks = Array.from(mergedMap.values())
      .map((b) => ({
        ...b,
        targets: parseConditionTargets(b.cond),
      }))
      .filter((b) => b.targets.matches.length > 0 || b.targets.includes.length > 0);

    if (mergedBlocks.length === 0) {
      skippedStyles.push(rawName);
      continue;
    }

    const allConds = mergedBlocks.map((b) => b.normCond);
    const baseSlug = slugify(baseName);

    mergedBlocks.forEach((b, idx) => {
      const suffix = mergedBlocks.length > 1 ? inferBlockSuffix(baseName, b.normCond, idx, allConds) : '';
      const suffixLabel = buildDisplaySuffix(suffix);

      let displayName = suffixLabel
        ? `Rei Ayanami - ${baseName} (${suffixLabel})`
        : `Rei Ayanami - ${baseName}`;
      if (usedNames.has(displayName)) {
        displayName = `Rei Ayanami - ${baseName} (${idx + 1})`;
      }
      usedNames.add(displayName);

      let fileName = suffix
        ? `rei-ayanami-${baseSlug}-${suffix}.css`
        : `rei-ayanami-${baseSlug}.css`;
      if (usedFilenames.has(fileName)) {
        fileName = `rei-ayanami-${baseSlug}-${idx + 1}.css`;
      }
      usedFilenames.add(fileName);

      const desc = suffixLabel ? `${baseDesc} (${suffixLabel})` : baseDesc;
      const bodyParts = outside ? [outside, ...b.bodies] : b.bodies;
      const combinedCss = bodyParts.filter(Boolean).join('\n\n');

      const outContent = formatUserStyle(displayName, desc, version, b.targets, combinedCss);
      Deno.writeTextFileSync(`${OUT_DIR}/${fileName}`, outContent);
      emittedFiles++;
    });
  }

  console.log(JSON.stringify({
    inputStyles: styles.length,
    compiledLess: compiledCount,
    emittedCssFiles: emittedFiles,
    skippedNonHttp: skippedStyles,
    outDir: OUT_DIR,
  }, null, 2));
}

if (import.meta.main) {
  await main();
}
