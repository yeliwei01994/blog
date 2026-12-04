import { Link } from 'react-router-dom';
import { SITE } from '../site-config';

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="shell footer-grid">
        <div className="footer-brand">
          <p className="footer-title">
            YE<span aria-hidden="true">/</span>blog
          </p>
          <p className="footer-description">
            叶厉为的技术日记。写计算机视觉、后端开发和正在学的 Rust / Go，也记工作里的琐事和踩过的坑。
          </p>
        </div>
        <div>
          <p className="footer-heading">站内</p>
          <ul className="footer-list">
            {SITE.nav.map((item) => (
              <li key={item.href}>
                <Link to={item.href}>{item.label}</Link>
              </li>
            ))}
            <li>
              <Link to="/guestbook/">留言板</Link>
            </li>
          </ul>
        </div>
        <div>
          <p className="footer-heading">别处</p>
          <ul className="footer-list">
            {SITE.social.map((item) => (
              <li key={item.href}>
                <a href={item.href} target="_blank" rel="noopener noreferrer">
                  {item.label} <span aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="shell footer-meta">
        <span>
          © {new Date().getFullYear()} {SITE.author} · {SITE.title}
        </span>
        <span>还在继续写</span>
      </div>
    </footer>
  );
}
