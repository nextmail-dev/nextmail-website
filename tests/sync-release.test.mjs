import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatChangelogTs,
  mergeBilingualChangelog,
  parseChangelogMarkdown,
} from '../scripts/sync-release.mjs';

test('parseChangelogMarkdown extracts version, date, and cleaned bullets across sections', () => {
  const parsed = parseChangelogMarkdown(`# Changelog

## [1.2.0] - 2026-11-28

### 改进

- 多文件夹并发同步，\`NextMail\` 列表滚动更流畅。

### 修复

- 修复 [macOS](https://example.com) 通知点击问题。

## [1.1.1] - 2026-10-29

### 修复

- 修复开发启动问题。
`);
  assert.deepEqual(parsed, [
    {
      version: '1.2.0',
      date: '2026-11-28',
      items: [
        '多文件夹并发同步，NextMail 列表滚动更流畅。',
        '修复 macOS 通知点击问题。',
      ],
    },
    {
      version: '1.1.1',
      date: '2026-10-29',
      items: ['修复开发启动问题。'],
    },
  ]);
});

test('mergeBilingualChangelog emits titleless bilingual entries and formats TypeScript cleanly', () => {
  const merged = mergeBilingualChangelog({
    zhMarkdown: `## [1.2.0] - 2026-11-28\n\n- 中文条目。\n`,
    enMarkdown: `## [1.2.0] - 2026-11-28\n\n- English entry.\n`,
  });
  assert.deepEqual(merged, [
    {
      version: '1.2.0',
      date: '2026-11-28',
      en: ['English entry.'],
      'zh-CN': ['中文条目。'],
    },
  ]);
  const ts = formatChangelogTs(merged);
  assert.ok(ts.includes('export const changelog: ChangelogEntry[] = ['));
  assert.ok(!ts.includes('title:'));
  assert.ok(ts.includes('"1.2.0"'));
});
