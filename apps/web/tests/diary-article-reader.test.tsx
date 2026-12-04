import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import type { DiaryArticle, DiarySummary } from '../src/features/diary/diary-types';

const { summaries, articles, pending } = vi.hoisted(() => {
  const summaries: DiarySummary[] = ['newer', 'middle', 'older'].map((id, index) => ({
    id,
    title: `标题 ${id}`,
    description: `摘要 ${id}`,
    publishedAt: `2026-09-0${3 - index}`,
    draft: false,
    wordCount: 1200,
    readingMinutes: 5,
  }));
  const articles = new Map<string, DiaryArticle>(
    summaries.map((summary) => [
      summary.id,
      {
        ...summary,
        headings: [
          { depth: 2, slug: `${summary.id}-one`, text: '第一节' },
          { depth: 3, slug: `${summary.id}-two`, text: '第二节' },
        ],
        html: [
          `<h2 id="${summary.id}-one">第一节 ${summary.id}</h2>`,
          '<p><a href="#middle-two">页内锚点</a> <a href="/about/">站内相对</a>',
          ` <a href="${window.location.origin}/diary/">同源绝对</a>`,
          ' <a href="https://example.com/docs">外部文档</a></p>',
          '<pre><code class="language-html">&lt;div class="a"&gt;\n  &lt;script&gt;alert(1)&lt;/script&gt;\n&lt;/div&gt;\n</code></pre>',
          `<h3 id="${summary.id}-two">第二节</h3>`,
        ].join(''),
      },
    ]),
  );
  const pending = new Map<string, (article: DiaryArticle | undefined) => void>();
  return { summaries, articles, pending };
});

vi.mock('../src/generated/diary', () => ({
  diarySummaries: summaries,
  getDiarySummary: (id: string) => summaries.find((entry) => entry.id === id),
  loadDiaryArticle: (id: string) =>
    new Promise<DiaryArticle | undefined>((resolve) => {
      pending.set(id, resolve);
    }),
}));

import { App } from '../src/app/App';

async function resolveArticle(id: string) {
  await act(async () => {
    pending.get(id)?.(articles.get(id));
    await Promise.resolve();
  });
}

describe('diary article reader behaviour', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
    pending.clear();
    window.history.replaceState(null, '', '/diary/middle/');
  });

  it('only opens real external links in a new tab', async () => {
    render(<App />);
    await resolveArticle('middle');

    const link = (name: string) => screen.getByRole('link', { name });
    expect(link('外部文档')).toHaveAttribute('target', '_blank');
    expect(link('外部文档')).toHaveAttribute('rel', 'noopener noreferrer');
    for (const name of ['页内锚点', '站内相对', '同源绝对']) {
      expect(link(name)).not.toHaveAttribute('target');
      expect(link(name)).not.toHaveAttribute('rel');
    }
  });

  it('builds code lines as text so markup inside code stays inert', async () => {
    render(<App />);
    await resolveArticle('middle');

    const lines = Array.from(document.querySelectorAll('.code-line'), (line) => line.textContent);
    expect(lines).toEqual(['<div class="a">', '  <script>alert(1)</script>', '</div>']);
    expect(document.querySelector('.article-body script')).toBeNull();
    expect(document.querySelector('.code-window__language')).toHaveTextContent('html');
  });

  it('ignores a stale article that resolves after the route has moved on', async () => {
    render(<App />);
    await resolveArticle('middle');

    fireEvent.click(screen.getByRole('link', { name: /标题 newer/ }));
    expect(screen.getByRole('heading', { level: 1, name: '标题 newer' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /标题 middle/ }));
    // The old "newer" request finishes late; it must not replace the current page.
    await resolveArticle('newer');
    expect(screen.queryByRole('article')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: '标题 middle' })).toBeInTheDocument();

    await resolveArticle('middle');
    expect(screen.getByRole('article')).toHaveTextContent('第一节 middle');
  });

  it('shows a calm message when the article body cannot be loaded', async () => {
    render(<App />);
    await act(async () => {
      pending.get('middle')?.(undefined);
      await Promise.resolve();
    });

    expect(screen.getByRole('alert')).toHaveTextContent('正文没能加载出来');
  });

  it('tracks reading progress from 0 to 1 and stops listening after unmount', async () => {
    const root = document.documentElement;
    Object.defineProperty(root, 'scrollHeight', { value: 3000, configurable: true });
    Object.defineProperty(window, 'innerHeight', { value: 1000, configurable: true, writable: true });
    Object.defineProperty(window, 'scrollY', { value: 0, configurable: true, writable: true });

    const { unmount } = render(<App />);
    await resolveArticle('middle');
    const bar = document.querySelector<HTMLElement>('.reading-progress');
    expect(bar?.style.getPropertyValue('--reading-progress')).toBe('0.0000');

    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 1000, configurable: true, writable: true });
      window.dispatchEvent(new Event('scroll'));
    });
    expect(bar?.style.getPropertyValue('--reading-progress')).toBe('0.5000');

    act(() => {
      Object.defineProperty(window, 'scrollY', { value: 5000, configurable: true, writable: true });
      window.dispatchEvent(new Event('scroll'));
    });
    expect(bar?.style.getPropertyValue('--reading-progress')).toBe('1.0000');

    const removeSpy = vi.spyOn(window, 'removeEventListener');
    unmount();
    expect(removeSpy.mock.calls.filter(([type]) => type === 'scroll').length).toBeGreaterThan(0);
    removeSpy.mockRestore();
  });
});
