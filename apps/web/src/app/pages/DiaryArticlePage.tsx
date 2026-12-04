import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { MouseEvent, Ref } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import type { DiaryArticle, DiaryHeading, DiarySummary } from '../../features/diary/diary-types';
import { diarySummaries, getDiarySummary, loadDiaryArticle } from '../../generated/diary';
import { getAdjacentEntries } from '../../features/diary/diary-utils';
import { BaseLayout } from '../components/BaseLayout';
import { NotFoundPage } from './NotFoundPage';

const COPY_RESET_MS = 2000;
const HEADING_ACTIVE_OFFSET = 120;
const COPY_LABEL = '复制';
const COPIED_LABEL = '已复制';

type LoadState =
  | { id: string; status: 'loading' }
  | { id: string; status: 'ready'; article: DiaryArticle }
  | { id: string; status: 'error' };

function formatChineseDate(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(dateStr);
  if (match) return `${match[1]} 年 ${Number(match[2])} 月 ${Number(match[3])} 日`;
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? dateStr : new Intl.DateTimeFormat('zh-CN', { dateStyle: 'long' }).format(parsed);
}

function decodeHash(hash: string): string {
  const raw = hash.replace(/^#/, '');
  try {
    return decodeURIComponent(raw);
  } catch {
    return raw;
  }
}

function isExternalHref(href: string | null): boolean {
  if (!href || !/^https?:\/\//i.test(href)) return false;
  try {
    return new URL(href).origin !== window.location.origin;
  } catch {
    return false;
  }
}

/** Wraps every bare <pre> inside the article in a paper code window. Safe to call repeatedly. */
function enhanceCodeBlocks(article: HTMLElement): void {
  for (const pre of Array.from(article.querySelectorAll('pre'))) {
    if (pre.closest('.code-window')) continue;

    const code = pre.querySelector('code');
    const language =
      Array.from(code?.classList ?? [])
        .find((name) => name.startsWith('language-'))
        ?.slice('language-'.length) || 'text';

    // Plain-text code only: rebuild it line by line through textContent, never innerHTML.
    if (code && code.children.length === 0) {
      const lines = (code.textContent ?? '').replace(/\n$/, '').split('\n');
      const fragment = document.createDocumentFragment();
      for (const line of lines) {
        const span = document.createElement('span');
        span.className = 'code-line';
        span.textContent = line;
        fragment.append(span);
      }
      code.replaceChildren(fragment);
    }

    const windowElement = document.createElement('div');
    windowElement.className = 'code-window';

    const header = document.createElement('div');
    header.className = 'code-window__header';

    const dots = document.createElement('span');
    dots.className = 'code-window__dots';
    dots.setAttribute('aria-hidden', 'true');
    dots.append(document.createElement('span'), document.createElement('span'), document.createElement('span'));

    const label = document.createElement('span');
    label.className = 'code-window__language';
    label.textContent = language;

    const copyButton = document.createElement('button');
    copyButton.type = 'button';
    copyButton.className = 'code-copy';
    copyButton.setAttribute('aria-label', `复制 ${language} 代码`);
    copyButton.textContent = COPY_LABEL;

    header.append(dots, label, copyButton);

    const body = document.createElement('div');
    body.className = 'code-window__body';

    pre.parentNode?.insertBefore(windowElement, pre);
    body.append(pre);
    windowElement.append(header, body);
  }
}

function enhanceLinks(article: HTMLElement): void {
  for (const link of Array.from(article.querySelectorAll('a'))) {
    if (isExternalHref(link.getAttribute('href'))) {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  }
}

function readRawCode(windowElement: Element): string {
  const code = windowElement.querySelector('pre code') ?? windowElement.querySelector('pre');
  if (!code) return '';
  const lines = code.querySelectorAll('.code-line');
  return lines.length > 0 ? Array.from(lines, (line) => line.textContent ?? '').join('\n') : (code.textContent ?? '');
}

async function writeClipboard(text: string): Promise<void> {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.append(textarea);
  textarea.select();
  try {
    if (!document.execCommand('copy')) throw new Error('copy command was rejected');
  } finally {
    textarea.remove();
  }
}

interface ArticleBodyProps {
  html: string;
  articleRef: Ref<HTMLElement>;
  onClick: (event: MouseEvent<HTMLElement>) => void;
}

/**
 * Memoised so the injected HTML (and the DOM enhancements applied to it) survive
 * unrelated re-renders such as in-page #hash navigation.
 */
const ArticleBody = memo(function ArticleBody({ html, articleRef, onClick }: ArticleBodyProps) {
  const markup = useMemo(() => ({ __html: html }), [html]);
  return <article ref={articleRef} className="article-body" onClick={onClick} dangerouslySetInnerHTML={markup} />;
});

function ArticleToc({ headings, activeSlug }: { headings: DiaryHeading[]; activeSlug?: string }) {
  const minDepth = Math.min(...headings.map((heading) => heading.depth));
  return (
    <nav className="toc" aria-label="文章目录">
      <p className="eyebrow">本文目录</p>
      <ul>
        {headings.map((heading) => {
          const isActive = heading.slug === activeSlug;
          return (
            <li key={heading.slug} style={{ paddingLeft: `${(heading.depth - minDepth) * 0.85}rem` }}>
              <a
                href={`#${heading.slug}`}
                className={isActive ? 'is-active' : undefined}
                aria-current={isActive ? 'location' : undefined}
              >
                {heading.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function ArticleHeader({ summary }: { summary: DiarySummary }) {
  return (
    <header className="article-header shell">
      <div className="article-header__content">
        <Link className="article-back" to="/diary/">
          <span aria-hidden="true">←</span> 日记归档
        </Link>
        <p className="article-header__meta">
          <time dateTime={summary.publishedAt}>{formatChineseDate(summary.publishedAt)}</time>
          <span aria-hidden="true">·</span>
          <span>约 {summary.readingMinutes} 分钟阅读</span>
          <span aria-hidden="true">·</span>
          <span>{summary.wordCount.toLocaleString('zh-CN')} 字</span>
        </p>
        <h1>{summary.title}</h1>
        <p className="article-summary">{summary.description}</p>
      </div>
    </header>
  );
}

export function DiaryArticlePage() {
  const { id = '' } = useParams();
  const { hash } = useLocation();
  const summary = getDiarySummary(id);

  const articleRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const copyTimers = useRef(new Map<HTMLButtonElement, number>());

  const [loadState, setLoadState] = useState<LoadState>();
  const [activeSlug, setActiveSlug] = useState<string>();

  // Load the article body; a stale request never overwrites a newer route.
  useEffect(() => {
    if (!getDiarySummary(id)) return;
    let cancelled = false;
    setLoadState({ id, status: 'loading' });
    loadDiaryArticle(id).then(
      (article) => {
        if (cancelled) return;
        setLoadState(article ? { id, status: 'ready', article } : { id, status: 'error' });
      },
      () => {
        if (!cancelled) setLoadState({ id, status: 'error' });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [id]);

  const current = loadState?.id === id ? loadState : undefined;
  const entry = current?.status === 'ready' ? current.article : undefined;
  const headings = entry?.headings ?? [];

  // Enhance code blocks and external links once the HTML is in the DOM. Idempotent.
  useEffect(() => {
    const article = articleRef.current;
    if (!article || !entry) return;
    enhanceCodeBlocks(article);
    enhanceLinks(article);
  }, [entry, hash]);

  // Clear pending "已复制" timers on unmount.
  useEffect(() => {
    const timers = copyTimers.current;
    return () => {
      for (const timer of timers.values()) window.clearTimeout(timer);
      timers.clear();
    };
  }, []);

  // Reading progress (0 → 1) written straight to a CSS variable, no re-render per scroll.
  useEffect(() => {
    const update = () => {
      const root = document.documentElement;
      const scrollable = root.scrollHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0;
      progressRef.current?.style.setProperty('--reading-progress', progress.toFixed(4));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [entry]);

  // Scroll spy for the table of contents.
  useEffect(() => {
    if (!entry || entry.headings.length === 0) {
      setActiveSlug(undefined);
      return;
    }
    const update = () => {
      const article = articleRef.current;
      let next = entry.headings[0].slug;
      for (const heading of entry.headings) {
        const element = document.getElementById(heading.slug);
        if (!element || (article && !article.contains(element))) continue;
        if (element.getBoundingClientRect().top <= HEADING_ACTIVE_OFFSET) next = heading.slug;
        else break;
      }
      setActiveSlug(next);
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [entry]);

  // A #hash jump marks its heading as current and scrolls to it once async content mounts.
  useEffect(() => {
    if (!entry || !hash) return;
    const slug = decodeHash(hash);
    if (entry.headings.some((heading) => heading.slug === slug)) setActiveSlug(slug);
    const target = document.getElementById(slug);
    if (target && (!articleRef.current || articleRef.current.contains(target)) && typeof target.scrollIntoView === 'function') {
      target.scrollIntoView();
    }
  }, [entry, hash]);

  // One delegated listener survives any DOM rewrites inside the article.
  const handleArticleClick = useCallback((event: MouseEvent<HTMLElement>) => {
    const target = event.target as Element | null;
    const button = target?.closest<HTMLButtonElement>('.code-copy');
    const windowElement = button?.closest('.code-window');
    if (!button || !windowElement) return;

    const flash = (label: string, copied: boolean) => {
      const timers = copyTimers.current;
      const pending = timers.get(button);
      if (pending) window.clearTimeout(pending);
      button.classList.toggle('is-copied', copied);
      button.textContent = label;
      timers.set(
        button,
        window.setTimeout(() => {
          button.classList.remove('is-copied');
          button.textContent = COPY_LABEL;
          timers.delete(button);
        }, COPY_RESET_MS),
      );
    };

    writeClipboard(readRawCode(windowElement)).then(
      () => flash(COPIED_LABEL, true),
      () => flash('复制失败', false),
    );
  }, []);

  if (!summary) return <NotFoundPage />;

  const { previous, next } = getAdjacentEntries(diarySummaries, id);
  const meta = entry ?? summary;
  const currentSlug = headings.some((heading) => heading.slug === activeSlug) ? activeSlug : headings[0]?.slug;

  return (
    <BaseLayout title={meta.title} description={meta.description}>
      <div className="reading-progress" ref={progressRef} aria-hidden="true" />
      <ArticleHeader summary={meta} />

      <div className="article-reading-shell shell">
        {entry ? (
          <>
            {headings.length > 0 && (
              <div className="article-toc">
                <ArticleToc headings={headings} activeSlug={currentSlug} />
              </div>
            )}
            <ArticleBody html={entry.html} articleRef={articleRef} onClick={handleArticleClick} />
          </>
        ) : current?.status === 'error' ? (
          <div className="article-loading" role="alert">
            <p className="article-loading__text">正文没能加载出来，刷新一下页面再试试。</p>
          </div>
        ) : (
          <div className="article-loading" role="status" aria-live="polite">
            <span className="article-loading__line" />
            <span className="article-loading__line" />
            <span className="article-loading__line article-loading__line--short" />
            <p className="article-loading__text">正在翻开这一页…</p>
          </div>
        )}
      </div>

      <nav className="article-nav shell" aria-label="相邻日记">
        {previous ? (
          <Link to={`/diary/${previous.id}/`}>
            <span>较新一篇</span>
            <strong>{previous.title}</strong>
          </Link>
        ) : (
          <span />
        )}
        {next ? (
          <Link to={`/diary/${next.id}/`}>
            <span>较早一篇</span>
            <strong>{next.title}</strong>
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </BaseLayout>
  );
}
