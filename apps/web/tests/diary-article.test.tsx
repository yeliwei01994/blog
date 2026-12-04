import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { App } from '../src/app/App';
import article from '../src/generated/articles/2026-08-14';

function firstRawCode(): string {
  const doc = new DOMParser().parseFromString(article.html, 'text/html');
  return (doc.querySelector('pre code')?.textContent ?? '').replace(/\n$/, '');
}

async function renderArticle() {
  render(<App />);
  return screen.findByRole('article');
}

describe('diary article route', () => {
  let writeText: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    document.body.innerHTML = '';
    window.history.replaceState(null, '', '/diary/2026-08-14/');
    writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows the header and a loading placeholder before the body arrives', async () => {
    render(<App />);

    expect(screen.getByRole('heading', { level: 1, name: article.title })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('正在翻开这一页');

    const body = await screen.findByRole('article');
    expect(body).toHaveTextContent('项目结构、Docker 与 Rust 的理解');
    expect(screen.queryByText('正在翻开这一页…')).not.toBeInTheDocument();
  });

  it('renders the back link and reading meta', async () => {
    await renderArticle();

    expect(screen.getByRole('link', { name: /日记归档/ })).toHaveAttribute('href', '/diary/');
    const meta = document.querySelector('.article-header__meta');
    expect(meta).toHaveTextContent('2026 年 8 月 14 日');
    expect(meta).toHaveTextContent(`约 ${article.readingMinutes} 分钟阅读`);
    expect(meta).toHaveTextContent(`${article.wordCount.toLocaleString('zh-CN')} 字`);
    expect(document.querySelector('.reading-progress')).toBeInTheDocument();
  });

  it('renders the table of contents with one current section', async () => {
    await renderArticle();

    const toc = screen.getByRole('navigation', { name: '文章目录' });
    const links = within(toc).getAllByRole('link');
    expect(links).toHaveLength(article.headings.length);
    expect(links[0]).toHaveAttribute('href', `#${article.headings[0].slug}`);
    expect(toc.querySelectorAll('a.is-active')).toHaveLength(1);
    expect(toc.querySelectorAll('a[aria-current="location"]')).toHaveLength(1);
  });

  it('wraps code in a paper window with language, line numbers and a copy button', async () => {
    await renderArticle();

    const windows = document.querySelectorAll('.article-body .code-window');
    expect(windows.length).toBe(document.querySelectorAll('.article-body pre').length);
    const first = windows[0];
    expect(first.querySelector('.code-window__header .code-window__dots')).toBeInTheDocument();
    expect(first.querySelector('.code-window__language')).toHaveTextContent('text');
    expect(first.querySelector('.code-window__body pre code .code-line')).toBeInTheDocument();
    expect(first.querySelectorAll('.code-line')).toHaveLength(firstRawCode().split('\n').length);

    const button = within(first as HTMLElement).getByRole('button', { name: /复制/ });
    vi.useFakeTimers();
    fireEvent.click(button);
    await act(async () => {
      await Promise.resolve();
    });

    expect(writeText).toHaveBeenCalledWith(firstRawCode());
    expect(button).toHaveClass('is-copied');
    expect(button).toHaveTextContent('已复制');

    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(button).not.toHaveClass('is-copied');
    expect(button).toHaveTextContent('复制');
  });

  it('opens external diary links in a new safe tab', async () => {
    await renderArticle();

    const external = document.querySelector('.article-body a[href^="https://docs.docker.com"]');
    expect(external).toHaveAttribute('target', '_blank');
    expect(external).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('keeps code windows, without re-wrapping, after an in-page table-of-contents jump', async () => {
    await renderArticle();
    const count = document.querySelectorAll('.code-window').length;
    expect(count).toBeGreaterThan(0);

    act(() => {
      window.history.pushState(null, '', '#21-packages-的职责');
      window.dispatchEvent(new PopStateEvent('popstate'));
    });

    expect(document.querySelectorAll('.code-window')).toHaveLength(count);
    expect(document.querySelectorAll('.code-window .code-window')).toHaveLength(0);
    const toc = screen.getByRole('navigation', { name: '文章目录' });
    expect(within(toc).getByRole('link', { name: '2.1 packages 的职责' })).toHaveAttribute('aria-current', 'location');

    fireEvent.click(document.querySelector('.code-copy') as HTMLElement);
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
  });
});
