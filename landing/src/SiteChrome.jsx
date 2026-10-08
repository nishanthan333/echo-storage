import Logo from './Logo.jsx';

// The sub-pages, so each one links to the others (the landing page keeps its own in-page nav)
const PAGES = [
  { href: '/experience', label: 'Experience' },
  { href: '/ask', label: 'Ask your archive' },
  { href: '/competitors', label: 'Compare' },
  { href: '/demo', label: 'Demo guide' },
];

export function SiteHeader({ current, cta = { href: '/?request=demo#request', label: 'Request demo access' } }) {
  return (
    <div className="nav-shell">
      <header className="nav glass">
        <Logo href="/" />
        <nav aria-label="Primary">
          <a href="/">Home</a>
          {PAGES.map(p => <a key={p.href} href={p.href} aria-current={p.href === current ? 'page' : undefined}>{p.label}</a>)}
        </nav>
        <a className="btn" href={cta.href}>{cta.label}</a>
      </header>
    </div>
  );
}

export function SiteFooter({ current }) {
  return (
    <footer>
      <div className="wrap">
        <span>&copy; 2026 Echo Spaces</span>
        <nav className="footer-links" aria-label="Pages">
          <a href="/">Main site</a>
          {PAGES.filter(p => p.href !== current).map(p => <a key={p.href} href={p.href}>{p.label}</a>)}
        </nav>
      </div>
    </footer>
  );
}
