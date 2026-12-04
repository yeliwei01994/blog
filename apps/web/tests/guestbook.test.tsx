import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Guestbook } from '../src/features/guestbook/Guestbook';

describe('Guestbook', () => {
  afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
  it('loads messages from the existing API', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, json: async () => [{ id: 1, name: '叶厉为', message: '你好', createdAt: '2026-08-14T00:00:00Z' }] }));
    render(<Guestbook apiBaseUrl="https://api.example.com" />);
    expect(await screen.findByText('你好')).toBeInTheDocument();
  });

  it.each([true, false])('updates the list after POST (message returned: %s)', async (returned) => {
    const item = { id: 1, name: '叶厉为', message: '你好', createdAt: '2026-08-14T00:00:00Z' };
    const fetchMock = vi.fn().mockResolvedValueOnce({ ok: true, json: async () => [] }).mockResolvedValueOnce(returned ? { ok: true, json: async () => item } : new Response(null, { status: 204 }))
      .mockResolvedValueOnce({ ok: true, json: async () => [item] });
    vi.stubGlobal('fetch', fetchMock);
    const user = userEvent.setup();
    render(<Guestbook apiBaseUrl="https://api.example.com" />);
    await user.type(screen.getByLabelText('你的名字'), '叶厉为');
    await user.type(screen.getByLabelText('留言内容'), '你好');
    await user.click(screen.getByRole('button', { name: '提交留言' }));
    expect(await screen.findByText('留言已发布。')).toBeInTheDocument();
    expect(await screen.findByText('你好')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(returned ? 2 : 3);
    expect(fetchMock).toHaveBeenNthCalledWith(2, 'https://api.example.com/api/messages', expect.objectContaining({ method: 'POST' }));
  });

  it('stays offline without fetching when apiBaseUrl is empty', () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    render(<Guestbook apiBaseUrl="" />);
    expect(screen.getByText(/线上暂未接入留言服务/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: '提交留言' })).toBeDisabled();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
