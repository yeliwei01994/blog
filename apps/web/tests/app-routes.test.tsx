import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { diarySummaries } from '../src/generated/diary';
import { App } from '../src/app/App';

function renderAt(pathname: string): void {
  window.history.replaceState(null, '', pathname);
  render(<App />);
}

describe('static React routes', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('renders the homepage in one main landmark', () => {
    renderAt('/');

    expect(screen.getByRole('heading', { level: 1, name: 'YE / ARCHIVE' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'LATEST ENTRY ↗' })).toHaveAttribute('href', '/diary/' + diarySummaries[0].id + '/');
    expect(document.querySelectorAll('main')).toHaveLength(1);
    expect(document.title).toBe('YE / blog');
  });

  it('renders the diary index', () => {
    renderAt('/diary/');

    expect(screen.getByRole('heading', { level: 1, name: '日记归档' })).toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: '搜索日记' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '8/14项目结构、Docker 与 Rust 的理解' })).toHaveAttribute('href', '/diary/2026-08-14/');
    expect(document.title).toBe('日记归档 — YE / blog');
  });

  it('renders the about page', () => {
    renderAt('/about/');

    expect(screen.getByRole('heading', { level: 1, name: '关于我' })).toBeInTheDocument();
    expect(screen.getByRole('main')).toHaveTextContent('你好，我是叶厉为');
    expect(screen.getByRole('main')).toHaveTextContent('Tokai University');
  });

  it('renders the guestbook page heading', () => {
    renderAt('/guestbook/');

    expect(screen.getByRole('heading', { level: 1, name: '留言板' })).toBeInTheDocument();
  });

  it('renders the not-found page for unknown routes and unknown diary ids', () => {
    renderAt('/no-such-page/');
    expect(screen.getByRole('heading', { level: 1, name: '这一页是空的' })).toBeInTheDocument();
    document.body.innerHTML = '';

    renderAt('/diary/no-such-entry/');
    expect(screen.getByRole('heading', { level: 1, name: '这一页是空的' })).toBeInTheDocument();
  });

  it('keeps the brand in the footer', () => {
    renderAt('/');

    expect(screen.getByRole('contentinfo')).toHaveTextContent('YE / blog');
  });
});
