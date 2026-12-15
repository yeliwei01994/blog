import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';

vi.mock('../src/generated/diary', () => ({
  diarySummaries: Array.from({ length: 10 }, (_, index) => ({
    id: `entry-${index}`,
    title: `日记 ${index + 1}`,
    description: '日记摘要',
    publishedAt: `2026-08-${String(20 - index).padStart(2, '0')}`,
    draft: false,
    cover: undefined,
    wordCount: 10,
    readingMinutes: 1,
  })),
}));

import { HomePage } from '../src/app/pages/HomePage';

describe('homepage diary list', () => {
  beforeEach(() => { document.body.innerHTML = ''; });

  it('opens a tome, switches entries and returns to the library', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<MemoryRouter><HomePage /></MemoryRouter>);
    expect(screen.getByText(/10 ENTRIES/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /LATEST ENTRY/ })).toHaveAttribute('href', '/diary/entry-0/');
    await user.click(screen.getByRole('button', { name: /SCROLL TO ENTER/ }));
    expect(screen.getByText('Tokai University')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'PageDown' });
    expect(screen.getAllByRole('button', { name: /ENTRIES ·/ })).toHaveLength(5);
    await user.click(screen.getByRole('button', { name: /排障手记/ }));
    expect(fireEvent.wheel(screen.getByRole('dialog'), { deltaY: -80 })).toBe(true);
    fireEvent.keyDown(window, { key: 'PageUp' });
    expect(screen.getByText('SELECT A TOME')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /日记/ })).toHaveLength(10);
    expect(screen.getByRole('article')).toHaveTextContent('日记 1');
    await user.click(screen.getByRole('button', { name: /日记 2$/ }));
    expect(screen.getByRole('article')).toHaveTextContent('日记 2');
    expect(screen.getByRole('link', { name: /OPEN FULL PAGE/ })).toHaveAttribute('href', '/diary/entry-1/');
    await user.click(screen.getByRole('button', { name: /BACK TO LIBRARY/ }));
    expect(screen.queryByRole('dialog')).toBeNull();
    unmount();
  });

  it('advances once per wheel gesture and supports keys, dots and swipes', () => {
    const { unmount } = render(<MemoryRouter><HomePage /></MemoryRouter>);
    fireEvent.wheel(window, { deltaY: 1 });
    fireEvent.wheel(window, { deltaY: 1 });
    expect(screen.getByText('Tokai University')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'ArrowUp' });
    expect(screen.getByText('YE / ARCHIVE')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Scene 3' }));
    expect(screen.getByText('SELECT A TOME')).toBeInTheDocument();
    fireEvent.touchStart(window, { touches: [{ clientX: 40, clientY: 40 }] });
    fireEvent.touchEnd(window, { changedTouches: [{ clientX: 40, clientY: 100 }] });
    expect(screen.getByText('Tokai University')).toBeInTheDocument();
    unmount();
  });
});
