import { Moon, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTheme } from '../lib/theme';

export function Brand({ to = '/' }: { to?: string }) {
  return (
    <Link to={to} className="inline-flex min-h-11 shrink-0 items-center gap-2 text-[1.5rem] font-semibold" aria-label="AuditMind home">
      <svg className="size-8 shrink-0" viewBox="0 0 32 32" aria-hidden="true">
        <circle cx="16" cy="16" r="15" fill="var(--accent)" />
        <path d="M11 8h10v16H11z M14.5 12.5h3m-3 3.5h3m-3 3.5h2" stroke="var(--on-accent)" strokeWidth="1.5" strokeLinejoin="round" fill="none" />
      </svg>
      AuditMind
    </Link>
  );
}

export function ThemeControl() {
  const { theme, toggleTheme } = useTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
      className="icon-control"
    >
      {theme === 'dark' ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
    </button>
  );
}

export function SiteHeader() {
  return (
    <header className="site-header">
      <div className="frame flex min-h-16 flex-wrap items-center justify-between gap-x-4 py-2">
        <Brand />
        <div className="flex items-center gap-2 sm:gap-4">
          <ThemeControl />
        </div>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="frame flex flex-wrap items-center justify-between gap-4 py-6 text-sm text-text-secondary">
        <div className="grid gap-1">
          <span className="footer-brand">AuditMind</span>
          <span className="footer-colophon">Contract review, with the wording in view. Photography on About: Unsplash.</span>
        </div>
        <nav className="flex gap-5" aria-label="Site">
          <Link className="text-link" to="/about">About</Link>
          <Link className="text-link" to="/privacy">Privacy</Link>
          <Link className="text-link" to="/terms">Terms of use</Link>
        </nav>
      </div>
    </footer>
  );
}
