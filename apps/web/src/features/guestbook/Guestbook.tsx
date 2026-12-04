import { FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import './guestbook.css';

export interface GuestbookMessage { id: number; name: string; message: string; createdAt: string; }
export function createMessagesUrl(apiBaseUrl: string) { return `${apiBaseUrl.replace(/\/+$/, '')}/api/messages`; }

function isMessage(value: unknown): value is GuestbookMessage {
  if (!value || typeof value !== 'object') return false;
  return 'id' in value && Number.isInteger(value.id) &&
    'name' in value && typeof value.name === 'string' &&
    'message' in value && typeof value.message === 'string' &&
    'createdAt' in value && typeof value.createdAt === 'string' && Number.isFinite(Date.parse(value.createdAt));
}

export function Guestbook({ apiBaseUrl }: { apiBaseUrl: string }) {
  const normalizedBaseUrl = apiBaseUrl.trim();
  const isConfigured = normalizedBaseUrl.length > 0;
  const [messages, setMessages] = useState<GuestbookMessage[]>([]);
  const [status, setStatus] = useState(
    isConfigured ? '正在加载留言……' : '线上暂未接入留言服务，目前只在本地开发时启用。',
  );
  const [formStatus, setFormStatus] = useState('');
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const posted = useRef<GuestbookMessage[]>([]);
  const refresh = useCallback(async (signal?: AbortSignal) => {
    if (!isConfigured) return;
    try {
      const response = await fetch(createMessagesUrl(normalizedBaseUrl), { signal });
      if (!response.ok) throw new Error();
      const items: GuestbookMessage[] = await response.json();
      if (signal?.aborted) return;
      const missing = posted.current.filter(item => !items.some(existing => existing.id === item.id));
      const list = [...missing, ...items];
      setMessages(list);
      setStatus(list.length ? '' : '还没有留言。');
    } catch {
      if (!signal?.aborted) setStatus('暂时无法加载留言，请确认本地 API 正在运行。');
    }
  }, [isConfigured, normalizedBaseUrl]);
  useEffect(() => {
    if (!isConfigured) {
      setStatus('线上暂未接入留言服务，目前只在本地开发时启用。');
      return;
    }
    const controller = new AbortController();
    posted.current = [];
    void refresh(controller.signal);
    return () => controller.abort();
  }, [isConfigured, refresh]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (!isConfigured) {
      setFormStatus('线上暂未接入留言服务，无法提交。');
      return;
    }
    setFormStatus('正在提交……');
    try {
      const response = await fetch(createMessagesUrl(normalizedBaseUrl), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, message }),
      });
      if (!response.ok) throw new Error();
      setName('');
      setMessage('');
      setFormStatus('留言已发布。');
      let created: unknown;
      try { created = await response.json(); } catch { /* Empty or non-JSON response. */ }
      if (isMessage(created)) {
        const item = created;
        posted.current.unshift(item);
        setMessages(items => [item, ...items.filter(existing => existing.id !== item.id)]);
        setStatus('');
      } else {
        await refresh();
      }
    } catch {
      setFormStatus('提交失败，请稍后再试。');
    }
  }
  return <section className="messages-panel" aria-live="polite"><form className="message-form" onSubmit={submit}><div className="message-field"><label htmlFor="guestbook-name">你的名字</label><input id="guestbook-name" value={name} onChange={e => setName(e.target.value)} maxLength={80} required disabled={!isConfigured} /></div><div className="message-field"><label htmlFor="guestbook-message">留言内容</label><textarea id="guestbook-message" value={message} onChange={e => setMessage(e.target.value)} maxLength={2000} required disabled={!isConfigured} /></div><button type="submit" disabled={!isConfigured}>提交留言</button><p className="form-status">{formStatus}</p></form><p>{status}</p><div className="messages-list">{messages.map(item => <article className="message-card" key={item.id}><div className="message-card__meta"><strong>{item.name}</strong><time>{new Date(item.createdAt).toLocaleString()}</time></div><p>{item.message}</p></article>)}</div></section>;
}
