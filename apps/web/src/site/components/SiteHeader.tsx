import { NavLink } from 'react-router-dom';
import { SITE } from '../site-config';

const labels = { '/': 'HOME', '/diary/': 'ARCHIVE', '/about/': 'ABOUT' };

export function SiteNavigation({ label }: { label: string }) {
  return (
    <div className="shell codex-bar">
      <NavLink className="codex-brand" to="/">{SITE.title}</NavLink>
      <nav aria-label={label}>
        {SITE.nav.map(({ href }) => (
          <NavLink key={href} to={href} end={href === '/'}>{labels[href]}</NavLink>
        ))}
        <NavLink to="/guestbook/">GUESTBOOK</NavLink>
        <a href={SITE.social[0].href} target="_blank" rel="noopener noreferrer">GITHUB ↗</a>
      </nav>
    </div>
  );
}

export function SiteHeader() {
  return <header className="codex-header"><SiteNavigation label="主导航" /></header>;
}
