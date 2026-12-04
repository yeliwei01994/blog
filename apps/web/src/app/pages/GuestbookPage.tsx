import { Link } from 'react-router-dom';
import { BaseLayout } from '../components/BaseLayout';
import { Guestbook } from '../../features/guestbook/Guestbook';

export function GuestbookPage() {
  const configuredApiBaseUrl = import.meta.env.VITE_GUESTBOOK_API_BASE_URL?.trim();
  const apiBaseUrl = configuredApiBaseUrl || (import.meta.env.DEV ? 'http://localhost:3000' : '');

  return (
    <BaseLayout title="留言板" description="给 YE / blog 留言：问题、补充或者一句问候都行。">
      <section className="shell guestbook-page">
        <header className="page-hero">
          <div>
            <p className="eyebrow">来信</p>
            <h1>留言板</h1>
            <p className="page-hero__desc">
              读文章时有疑问、有补充，或者只是路过打声招呼，都可以写在这里。留言由博客自带的一个小后端保存在 PostgreSQL 里。
            </p>
          </div>
        </header>

        <div className="guestbook-layout">
          <aside className="guestbook-aside" aria-label="留言说明">
            <p className="eyebrow">写点什么</p>
            <h2>说什么都行</h2>
            <p>
              对某篇日记有不同看法、工作里遇到相似的问题，或者就想说句你好，都欢迎。
            </p>
            <div className="author-card__links">
              <Link to="/diary/">去看日记 →</Link>
              <Link to="/about/">关于我 →</Link>
            </div>
          </aside>

          <Guestbook apiBaseUrl={apiBaseUrl} />
        </div>
      </section>
    </BaseLayout>
  );
}
