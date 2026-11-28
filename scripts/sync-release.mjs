import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';
import { pathToFileURL } from 'node:url';
import { site } from '../src/config/brand.mjs';

const REPO_SLUG = site.repository.replace(/^https:\/\/github\.com\//, '');
const DEFAULT_MAX_ENTRIES = 10;

function cleanBullet(text) {
  return text
    .trim()
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\s+/g, ' ');
}

export function parseChangelogMarkdown(markdown) {
  if (!markdown || typeof markdown !== 'string') return [];
  const entries = [];
  let current = null;
  for (const rawLine of markdown.split(/\r?\n/)) {
    const heading = rawLine.match(
      /^##\s+\[([0-9]+\.[0-9]+\.[0-9]+(?:-[^\]]+)?)\]\s*-\s*(\d{4}-\d{2}-\d{2})\b/,
    );
    if (heading) {
      if (current) entries.push(current);
      current = { version: heading[1], date: heading[2], items: [] };
      continue;
    }
    if (!current) continue;
    const bullet = rawLine.match(/^\s*-\s+(.+)$/);
    if (bullet) {
      const cleaned = cleanBullet(bullet[1]);
      if (cleaned) current.items.push(cleaned);
    }
  }
  if (current) entries.push(current);
  return entries.filter((entry) => entry.items.length > 0);
}

export function mergeBilingualChangelog({
  zhMarkdown,
  enMarkdown,
  fallbackEntries = [],
  maxEntries = DEFAULT_MAX_ENTRIES,
}) {
  const zhEntries = parseChangelogMarkdown(zhMarkdown);
  const enByVersion = new Map(
    parseChangelogMarkdown(enMarkdown).map((entry) => [entry.version, entry]),
  );
  const fallbackByVersion = new Map(
    fallbackEntries.map((entry) => [entry.version, entry]),
  );

  const merged = [];
  for (const zh of zhEntries) {
    const en = enByVersion.get(zh.version);
    const fallback = fallbackByVersion.get(zh.version);
    const enItems = en?.items.length ? en.items : fallback?.en || [];
    const zhItems = zh.items.length ? zh.items : fallback?.['zh-CN'] || [];
    if (!enItems.length || !zhItems.length) continue;
    merged.push({
      version: zh.version,
      date: zh.date,
      en: enItems,
      'zh-CN': zhItems,
    });
    if (merged.length >= maxEntries) break;
  }
  return merged;
}

export function formatChangelogTs(entries) {
  const rendered = entries
    .map((entry) => {
      const enLines = entry.en
        .map((item) => `      ${JSON.stringify(item)},`)
        .join('\n');
      const zhLines = entry['zh-CN']
        .map((item) => `      ${JSON.stringify(item)},`)
        .join('\n');
      return [
        '  {',
        `    version: ${JSON.stringify(entry.version)},`,
        `    date: ${JSON.stringify(entry.date)},`,
        '    en: [',
        enLines,
        '    ],',
        "    'zh-CN': [",
        zhLines,
        '    ],',
        '  },',
      ].join('\n');
    })
    .join('\n');

  return [
    '/** Editorial summaries synced from upstream CHANGELOG.md and CHANGELOG_EN.md. */',
    'export interface ChangelogEntry {',
    '  version: string;',
    '  date: string;',
    '  en: string[];',
    "  'zh-CN': string[];",
    '}',
    '',
    'export const changelog: ChangelogEntry[] = [',
    rendered,
    '];',
    '',
  ].join('\n');
}

function parseArgs(argv) {
  const args = { tag: '', sha: '' };
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--tag' && argv[i + 1]) {
      args.tag = argv[i + 1].trim();
      i += 1;
    } else if (argv[i] === '--sha' && argv[i + 1]) {
      args.sha = argv[i + 1].trim();
      i += 1;
    }
  }
  return args;
}

function githubHeaders() {
  const headers = {
    Accept: 'application/vnd.github+json',
    'User-Agent': 'NextMail-Website',
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
}

async function fetchReleases(expectedTag) {
  const maxAttempts = expectedTag ? 6 : 1;
  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const response = await fetch(`${site.releasesApi}?per_page=100`, {
      headers: githubHeaders(),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      throw new Error(`GitHub Releases API returned ${response.status}`);
    }
    const raw = await response.json();
    if (!Array.isArray(raw)) {
      throw new Error('Unexpected GitHub Releases API payload');
    }
    const releases = raw
      .filter((r) => !r.draft)
      .map((r) => ({
        tag: r.tag_name,
        name: r.name,
        publishedAt: r.published_at,
        prerelease: r.prerelease,
        url: r.html_url,
        assets: r.assets
          .filter((a) => a.state === 'uploaded')
          .map((a) => ({
            name: a.name,
            url: a.browser_download_url,
            size: a.size,
          })),
      }));
    const hasExpected =
      !expectedTag || releases.some((r) => r.tag === expectedTag);
    if (releases.length > 0 && hasExpected) {
      return releases;
    }
    if (attempt < maxAttempts) {
      await delay(5000);
    }
  }
  throw new Error(
    expectedTag
      ? `Published release ${expectedTag} was not returned by GitHub Releases API`
      : 'No published releases found',
  );
}

async function fetchRawFile(ref, path, { optional = false } = {}) {
  const url = `https://raw.githubusercontent.com/${REPO_SLUG}/${encodeURIComponent(ref)}/${path}`;
  const response = await fetch(url, {
    headers: { 'User-Agent': 'NextMail-Website' },
    signal: AbortSignal.timeout(15000),
  });
  if (optional && response.status === 404) return null;
  if (!response.ok) {
    throw new Error(`Failed to fetch ${path} at ${ref}: ${response.status}`);
  }
  return response.text();
}

async function main() {
  const { tag, sha } = parseArgs(process.argv.slice(2));
  const upstreamDir = new URL('../src/data/upstream/', import.meta.url);
  await mkdir(upstreamDir, { recursive: true });

  const releases = await fetchReleases(tag);
  const targetRelease = tag
    ? releases.find((r) => r.tag === tag) || releases[0]
    : releases[0];
  const ref = tag || targetRelease.tag || 'main';
  const checkedAt = new Date().toISOString();
  const checkedDate = checkedAt.slice(0, 10);

  await writeFile(
    new URL('releases.json', upstreamDir),
    JSON.stringify({ checkedAt, releases }, null, 2) + '\n',
  );

  const [zhChangelog, enChangelog, readme, readmeZh] = await Promise.all([
    fetchRawFile(ref, 'CHANGELOG.md'),
    fetchRawFile(ref, 'CHANGELOG_EN.md', { optional: true }),
    fetchRawFile(ref, 'README.md'),
    fetchRawFile(ref, 'README_ZH.md'),
  ]);

  await Promise.all([
    writeFile(new URL('CHANGELOG.md', upstreamDir), zhChangelog),
    writeFile(new URL('README.md', upstreamDir), readme),
    writeFile(new URL('README_ZH.md', upstreamDir), readmeZh),
    ...(enChangelog
      ? [writeFile(new URL('CHANGELOG_EN.md', upstreamDir), enChangelog)]
      : []),
  ]);

  if (enChangelog) {
    const merged = mergeBilingualChangelog({
      zhMarkdown: zhChangelog,
      enMarkdown: enChangelog,
    });
    if (merged.length > 0) {
      await writeFile(
        new URL('../src/data/changelog.ts', import.meta.url),
        formatChangelogTs(merged),
      );
    }
  }

  const versionTag = targetRelease.tag;
  const contentSourcesUrl = new URL('../CONTENT_SOURCES.md', import.meta.url);
  try {
    const current = await readFile(contentSourcesUrl, 'utf8');
    const updated = current.replace(
      /^核实日期：\d{4}-\d{2}-\d{2}。主仓库：\[nextmail-dev\/nextmail\]\(https:\/\/github\.com\/nextmail-dev\/nextmail\)，产品资料依据提交 `[^`]+`（v[^）]+）。$/m,
      `核实日期：${checkedDate}。主仓库：[nextmail-dev/nextmail](https://github.com/nextmail-dev/nextmail)，产品资料依据提交 \`${sha || versionTag}\`（${versionTag}）。`,
    );
    if (updated !== current) {
      await writeFile(contentSourcesUrl, updated);
    }
  } catch {
    // Keep going if CONTENT_SOURCES.md is not present.
  }

  const readmeUrl = new URL('../README.md', import.meta.url);
  try {
    const current = await readFile(readmeUrl, 'utf8');
    const updated = current
      .replace(
        /^内容核实于 \d{4}-\d{2}-\d{2}，依据主仓库/m,
        `内容核实于 ${checkedDate}，依据主仓库`,
      )
      .replace(
        /^NextMail v[0-9]+\.[0-9]+\.[0-9]+ 正式版已发布/m,
        `NextMail ${versionTag} 正式版已发布`,
      );
    if (updated !== current) {
      await writeFile(readmeUrl, updated);
    }
  } catch {
    // Keep going if README.md is not present.
  }

  console.log(
    `Synced upstream release ${versionTag} (${releases.length} releases) from ${ref}.`,
  );
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  await main();
}
