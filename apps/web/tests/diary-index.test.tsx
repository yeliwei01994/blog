import { beforeEach, describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { DiaryIndexPage } from '../src/app/pages/DiaryIndexPage';
import { diarySummaries } from '../src/generated/diary';
import { classifyDiariesByTome, TOME_DEFINITIONS } from '../src/features/library/library-engine';

function renderIndex() {
  render(
    <MemoryRouter>
      <DiaryIndexPage />
    </MemoryRouter>,
  );
}

function listedTitles(): string[] {
  return Array.from(document.querySelectorAll('.archive-item__title a'), (link) => link.textContent ?? '');
}

describe('diary archive search', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('lists every diary entry by default', () => {
    renderIndex();

    expect(listedTitles()).toHaveLength(diarySummaries.length);
    expect(screen.getByText(`共 ${diarySummaries.length} 篇，按年份排列`)).toBeInTheDocument();
  });

  it('filters as you type and can be cleared', async () => {
    const user = userEvent.setup();
    renderIndex();

    await user.type(screen.getByRole('searchbox', { name: '搜索日记' }), 'docker');

    const expected = diarySummaries.filter((entry) =>
      `${entry.title} ${entry.description}`.toLowerCase().includes('docker'),
    );
    expect(expected.length).toBeGreaterThan(0);
    expect(listedTitles()).toHaveLength(expected.length);
    expect(listedTitles()).toContain('8/14项目结构、Docker 与 Rust 的理解');
    expect(screen.getByText(`找到 ${expected.length} 篇`)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '清空搜索' }));
    expect(screen.getByRole('searchbox', { name: '搜索日记' })).toHaveValue('');
    expect(listedTitles()).toHaveLength(diarySummaries.length);
  });

  it('combines all five volume filters with search and clears them independently', async () => {
    const user = userEvent.setup();
    renderIndex();
    const volumes = classifyDiariesByTome(diarySummaries);
    const filters = within(screen.getByRole('group', { name: '按卷筛选' }));
    expect(filters.getAllByRole('button')).toHaveLength(6);
    for (const { id, title } of TOME_DEFINITIONS) {
      const button = filters.getByRole('button', { name: title });
      await user.click(button);
      expect(button).toHaveAttribute('aria-pressed', 'true');
      expect(listedTitles()).toEqual(volumes[id].map((entry) => entry.title));
    }

    const search = screen.getByRole('searchbox');
    await user.type(search, '2026-08-14');
    expect(listedTitles()).toEqual([]);
    await user.click(filters.getByRole('button', { name: 'Rust & React' }));
    expect(listedTitles()).toEqual(['8/14项目结构、Docker 与 Rust 的理解']);
    await user.click(screen.getByRole('button', { name: '清空搜索' }));
    expect(listedTitles()).toEqual(volumes.Tome_RustGo.map((entry) => entry.title));
    await user.click(filters.getByRole('button', { name: 'ALL' }));
    expect(listedTitles()).toHaveLength(diarySummaries.length);
  });

  it('matches several keywords together, including dates', async () => {
    const user = userEvent.setup();
    renderIndex();

    await user.type(screen.getByRole('searchbox', { name: '搜索日记' }), '2026-08-14 rust');

    expect(listedTitles()).toEqual(['8/14项目结构、Docker 与 Rust 的理解']);
  });

  it('shows an empty state that brings every entry back', async () => {
    const user = userEvent.setup();
    renderIndex();

    await user.type(screen.getByRole('searchbox', { name: '搜索日记' }), '完全不存在的关键词');

    const empty = screen.getByRole('status');
    expect(empty).toHaveTextContent('没有找到和「完全不存在的关键词」相关的日记');
    expect(listedTitles()).toHaveLength(0);

    await user.click(within(empty).getByRole('button', { name: '看全部日记' }));
    expect(listedTitles()).toHaveLength(diarySummaries.length);
  });
});
