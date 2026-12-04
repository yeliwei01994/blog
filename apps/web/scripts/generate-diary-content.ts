import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import matter from 'gray-matter';
import { marked, Renderer } from 'marked';
import type { DiaryArticle, DiaryHeading } from '../src/features/diary/diary-types';

export interface GenerateDiaryContentOptions {
  sourceDirectory: string;
  outputFile: string;
  assetOutputDirectory?: string;
}

export function isMainModule(moduleUrl: string, commandPath: string | undefined): boolean {
  return commandPath !== undefined && moduleUrl === pathToFileURL(path.resolve(commandPath)).href;
}

function getRequiredString(value: unknown, field: string, filename: string): string {
  if (typeof value !== 'string' || !value.trim()) {
    throw new Error(`${filename}: frontmatter field \"${field}\" must be a non-empty string.`);
  }
  return value;
}

function getDate(value: unknown, field: string, filename: string): string {
  const date = value instanceof Date ? value : new Date(String(value));
  if (Number.isNaN(date.getTime())) {
    throw new Error(`${filename}: frontmatter field \"${field}\" must be a valid date.`);
  }
  return date.toISOString().slice(0, 10);
}

function slugify(value: string, usedSlugs: Map<string, number>): string {
  const base = value
    .replace(/<[^>]+>/g, '')
    .trim()
    .toLocaleLowerCase()
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/[\s-]+/g, '-') || 'section';
  const occurrence = usedSlugs.get(base) ?? 0;
  usedSlugs.set(base, occurrence + 1);
  return occurrence === 0 ? base : `${base}-${occurrence + 1}`;
}

function extractHeadings(markdown: string): DiaryHeading[] {
  const usedSlugs = new Map<string, number>();
  const headings: DiaryHeading[] = [];
  let activeFence: { char: '`' | '~'; length: number } | null = null;

  for (const line of markdown.split(/\r?\n/)) {
    const fenceMatch = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
    if (fenceMatch) {
      const marker = fenceMatch[1];
      const char = marker[0] as '`' | '~';
      if (!activeFence) {
        activeFence = { char, length: marker.length };
      } else if (activeFence.char === char && marker.length >= activeFence.length && /^\s{0,3}(`{3,}|~{3,})\s*$/.test(line)) {
        activeFence = null;
      }
      continue;
    }
    if (activeFence) continue;

    const match = /^(#{2,5})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) continue;
    const depth = match[1].length as 2 | 3 | 4 | 5;
    const text = match[2].replace(/[`*_]/g, '').trim();
    headings.push({ depth, slug: slugify(text, usedSlugs), text });
  }

  return headings;
}

function addHeadingIds(html: string, headings: DiaryHeading[]): string {
  let headingIndex = 0;
  return html.replace(/<h([2-5])>([\s\S]*?)<\/h\1>/g, (match, depth: string) => {
    const heading = headings[headingIndex++];
    if (!heading || heading.depth !== Number(depth)) return match;
    return `<h${depth} id="${heading.slug}">${match.slice(4, -5)}</h${depth}>`;
  });
}

function renderMarkdown(markdown: string, assets: Set<string>): string {
  const renderer = new Renderer();
  renderer.image = ({ href, title, text }) => {
    assets.add(href);
    const image = `<img src="${href}" alt="${text}"${title ? ` title="${title}"` : ''}>`;
    return title ? `<figure>${image}<figcaption>${title}</figcaption></figure>` : image;
  };
  return marked.parse(markdown, { renderer }) as string;
}

function toArticle(filename: string, markdown: string, assets: Set<string>): DiaryArticle | undefined {
  const parsed = matter(markdown);
  const title = getRequiredString(parsed.data.title, 'title', filename);
  const description = getRequiredString(parsed.data.description, 'description', filename);
  const publishedAt = getDate(parsed.data.publishedAt, 'publishedAt', filename);
  const draft = parsed.data.draft === true;
  if (parsed.data.draft !== undefined && typeof parsed.data.draft !== 'boolean') {
    throw new Error(`${filename}: frontmatter field \"draft\" must be a boolean.`);
  }
  if (draft) return undefined;

  const headings = extractHeadings(parsed.content);
  const id = path.basename(filename, path.extname(filename));
  const html = renderMarkdown(parsed.content, assets);
  const text = html.replace(/<[^>]*>/g, ' ').replace(/&(?:#\d+|#x[\da-f]+|\w+);/gi, ' ');
  const wordCount = text.match(/\p{Script=Han}|[a-z\d]+/giu)?.length ?? 0;
  const cover = typeof parsed.data.cover === 'string' ? parsed.data.cover : undefined;
  if (cover) assets.add(cover);
  return {
    wordCount,
    readingMinutes: Math.max(1, Math.ceil(wordCount / 300)),
    id,
    title,
    description,
    publishedAt,
    ...(parsed.data.updatedAt ? { updatedAt: getDate(parsed.data.updatedAt, 'updatedAt', filename) } : {}),
    ...(cover ? { cover } : {}),
    draft,
    html: addHeadingIds(html, headings),
    headings,
  };
}

function generatedModule(articles: DiaryArticle[]): string {
  const summaries = articles.map(({ html, headings, ...summary }) => summary);
  const imports = articles.map(({ id }) =>
    `  [${JSON.stringify(id)}, () => import(${JSON.stringify('./articles/' + id)}).then(module => module.default)],`
  );
  return `// Generated by scripts/generate-diary-content.ts.
import type { DiaryArticle, DiarySummary } from '../features/diary/diary-types';

export const diarySummaries: DiarySummary[] = ${JSON.stringify(summaries, null, 2)};

const loaders = new Map<string, () => Promise<DiaryArticle>>([
${imports.join('\n')}
]);

export function getDiarySummary(id: string): DiarySummary | undefined {
  return diarySummaries.find(entry => entry.id === id);
}

export async function loadDiaryArticle(id: string): Promise<DiaryArticle | undefined> {
  return loaders.get(id)?.();
}
`;
}

async function copyArticleAssets(source: string, target: string, assets: Set<string>) {
  const files = new Set<string>();
  for (const href of assets) {
    const pathname = href.split(/[?#]/, 1)[0];
    if (!pathname || /^(?:[a-z][\w+.-]*:|[/\\])/i.test(pathname)) continue;
    const relative = path.normalize(decodeURIComponent(pathname));
    if (relative.split(path.sep).includes('..') || path.isAbsolute(relative)) continue;
    files.add(relative);
  }
  for (const file of files) {
    const destination = path.join(target, file);
    await fs.mkdir(path.dirname(destination), { recursive: true });
    await fs.copyFile(path.join(source, file), destination);
  }
}

export async function generateDiaryContent({ sourceDirectory, outputFile, assetOutputDirectory }: GenerateDiaryContentOptions): Promise<DiaryArticle[]> {
  const filenames = (await fs.readdir(sourceDirectory))
    .filter((filename) => /\.mdx?$/i.test(filename) && filename !== '_template.md')
    .sort();
  const references = new Map<string, Set<string>>();
  const candidates = await Promise.all(filenames.map(async (filename) => {
    const assets = new Set<string>();
    const article = toArticle(filename, await fs.readFile(path.join(sourceDirectory, filename), 'utf8'), assets);
    if (article) references.set(article.id, assets);
    return article;
  }));
  const articles = candidates
    .filter((article): article is DiaryArticle => article !== undefined)
    .sort((left, right) => right.publishedAt.localeCompare(left.publishedAt));

  const directory = path.join(path.dirname(outputFile), 'articles');
  await fs.rm(directory, { recursive: true, force: true });
  await fs.mkdir(directory, { recursive: true });
  if (assetOutputDirectory) await fs.rm(assetOutputDirectory, { recursive: true, force: true });
  await Promise.all(articles.map(async article => {
    if (assetOutputDirectory) {
      await copyArticleAssets(sourceDirectory, path.join(assetOutputDirectory, article.id), references.get(article.id)!);
    }
    const module = `import type { DiaryArticle } from '../../features/diary/diary-types';\n\nexport default ${JSON.stringify(article, null, 2)} satisfies DiaryArticle;\n`;
    await fs.writeFile(path.join(directory, article.id + '.ts'), module);
  }));
  await fs.writeFile(outputFile, generatedModule(articles), 'utf8');
  return articles;
}

if (isMainModule(import.meta.url, process.argv[1])) {
  const rootDirectory = path.resolve(import.meta.dirname, '..');
  await generateDiaryContent({
    sourceDirectory: path.join(rootDirectory, 'src/content/diary'),
    outputFile: path.join(rootDirectory, 'src/generated/diary.ts'),
    assetOutputDirectory: path.join(rootDirectory, 'public/diary'),
  });
}
