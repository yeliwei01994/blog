import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { generateDiaryContent, isMainModule } from '../scripts/generate-diary-content';

const temporaryDirectories: string[] = [];

function createFixtureDirectory(): string {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), 'react-diary-'));
  temporaryDirectories.push(directory);
  return directory;
}

function writeDiary(directory: string, filename: string, content: string): void {
  fs.writeFileSync(path.join(directory, filename), content, 'utf8');
}

afterEach(() => {
  for (const directory of temporaryDirectories.splice(0)) {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});

describe('generateDiaryContent', () => {
  it('recognizes the TypeScript script when invoked through its relative command path', () => {
    const scriptPath = path.resolve('scripts/generate-diary-content.ts');
    const scriptUrl = new URL(`file:///${scriptPath.replace(/\\/g, '/')}`).href;

    expect(isMainModule(scriptUrl, 'scripts/generate-diary-content.ts')).toBe(true);
  });

  it('renders published articles, extracts visible headings, and excludes drafts', async () => {
    const sourceDirectory = createFixtureDirectory();
    const outputFile = path.join(sourceDirectory, 'generated-diary.ts');
    writeDiary(sourceDirectory, '2026-08-14.md', `---
title: Published
description: A published entry
publishedAt: 2026-08-14
draft: false
---

## Section

**Published** [body](https://example.org) 中文 2026.`);
    writeDiary(sourceDirectory, '2026-08-15-draft.md', `---
title: Draft
description: A hidden entry
publishedAt: 2026-08-15
draft: true
---

## Hidden`);

    const articles = await generateDiaryContent({ sourceDirectory, outputFile });

    expect(articles).toEqual([
      expect.objectContaining({
        id: '2026-08-14',
        title: 'Published',
        wordCount: 6,
        readingMinutes: 1,
        html: expect.stringContaining('<h2 id="section">Section</h2>'),
        headings: [{ depth: 2, slug: 'section', text: 'Section' }],
      }),
    ]);
    const index = fs.readFileSync(outputFile, 'utf8');
    expect(index).not.toContain('<h2');
    expect(index).toContain('import("./articles/2026-08-14")');
    expect(fs.readFileSync(path.join(sourceDirectory, 'articles', '2026-08-14.ts'), 'utf8')).toContain('<h2');
    expect(index).toContain('"id": "2026-08-14"');
  });

  it('extracts and anchors headings through level five for the article table of contents', async () => {
    const sourceDirectory = createFixtureDirectory();
    const outputFile = path.join(sourceDirectory, 'generated-diary.ts');
    writeDiary(sourceDirectory, '2026-08-14.md', `---
title: Nested headings
description: A published entry
publishedAt: 2026-08-14
draft: false
---

## 2 Section

### 2.1 Subsection

#### 2.1.1 Detail

##### 2.1.1.1 Deep detail`);

    const [article] = await generateDiaryContent({ sourceDirectory, outputFile });

    expect(article.headings).toEqual([
      { depth: 2, slug: '2-section', text: '2 Section' },
      { depth: 3, slug: '21-subsection', text: '2.1 Subsection' },
      { depth: 4, slug: '211-detail', text: '2.1.1 Detail' },
      { depth: 5, slug: '2111-deep-detail', text: '2.1.1.1 Deep detail' },
    ]);
    expect(article.html).toContain('<h4 id="211-detail">2.1.1 Detail</h4>');
    expect(article.html).toContain('<h5 id="2111-deep-detail">2.1.1.1 Deep detail</h5>');
  });

  it('copies article assets and preserves relative image references', async () => {
    const sourceDirectory = createFixtureDirectory();
    const outputFile = path.join(sourceDirectory, 'generated-diary.ts');
    const assetOutputDirectory = path.join(sourceDirectory, 'public', 'diary');
    writeDiary(sourceDirectory, '2026-08-18.md', `---
title: Images
description: An article with an image
publishedAt: 2026-08-18
draft: false
---

![Architecture diagram](./image.png "Architecture overview")`);
    fs.writeFileSync(path.join(sourceDirectory, 'image.png'), 'fake-png', 'utf8');

    writeDiary(sourceDirectory, 'other.md', '---\ntitle: Other\ndescription: Other\npublishedAt: 2026-08-17\ncover: cover.png\n---\n');
    fs.writeFileSync(path.join(sourceDirectory, 'cover.png'), 'cover');
    const [article] = await generateDiaryContent({ sourceDirectory, outputFile, assetOutputDirectory });
    expect(fs.existsSync(path.join(assetOutputDirectory, 'other', 'image.png'))).toBe(false);
    expect(fs.existsSync(path.join(assetOutputDirectory, 'other', 'cover.png'))).toBe(true);
    expect(fs.existsSync(path.join(assetOutputDirectory, article.id, 'cover.png'))).toBe(false);
    fs.unlinkSync(path.join(sourceDirectory, 'other.md'));
    await generateDiaryContent({ sourceDirectory, outputFile, assetOutputDirectory });
    expect(fs.existsSync(path.join(assetOutputDirectory, 'other'))).toBe(false);
    expect(fs.existsSync(path.join(sourceDirectory, 'articles', 'other.ts'))).toBe(false);

    expect(article.html).toContain('<img src="./image.png" alt="Architecture diagram" title="Architecture overview">');
    expect(article.html).toContain('<figcaption>Architecture overview</figcaption>');
    expect(fs.readFileSync(path.join(assetOutputDirectory, '2026-08-18', 'image.png'), 'utf8')).toBe('fake-png');
  });

  it('rejects invalid frontmatter with its source filename', async () => {
    const sourceDirectory = createFixtureDirectory();
    writeDiary(sourceDirectory, 'invalid.md', `---
title: Missing description
publishedAt: 2026-08-14
---

Body`);

    await expect(generateDiaryContent({
      sourceDirectory,
      outputFile: path.join(sourceDirectory, 'generated-diary.ts'),
    })).rejects.toThrow('invalid.md');
  });
});
