import { Link } from 'react-router-dom';
import { BaseLayout } from '../components/BaseLayout';

export function NotFoundPage() {
  return (
    <BaseLayout title="页面未找到" description="这个地址没有对应的页面。">
      <section className="shell not-found-section" aria-labelledby="not-found-title">
        <div className="not-found-card">
          <p className="not-found-card__code">404</p>
          <h1 id="not-found-title">这一页是空的</h1>
          <p>可能是链接写错了，也可能这篇已经挪了地方。</p>
          <div className="not-found-card__actions">
            <Link className="button-primary" to="/">
              回到首页
            </Link>
            <Link className="button-secondary" to="/diary/">
              去日记归档找找
            </Link>
          </div>
        </div>
      </section>
    </BaseLayout>
  );
}
