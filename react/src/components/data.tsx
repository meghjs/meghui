import { Fragment, useEffect, useState, type HTMLAttributes, type ReactNode } from 'react';
import { THEME_NAMES, cx, cycleTheme, getTheme, onThemeChange, setTheme as applyTheme, type Theme } from '../core/core.js';
import { MIcon } from './icons.js';

export interface MKvProps extends HTMLAttributes<HTMLDListElement> {
  items: Array<[ReactNode, ReactNode]>;
}
export function MKv({ items, className, ...rest }: MKvProps) {
  return (
    <dl className={cx('m-kv', className)} {...rest}>
      {items.map(([k, v], i) => <Fragment key={i}><dt>{k}</dt><dd>{v}</dd></Fragment>)}
    </dl>
  );
}

// ---------- theme ----------
/** The current theme, kept in sync with every toggle on the page. */
export function useTheme() {
  const [theme, set] = useState<Theme>('system');
  useEffect(() => { set(getTheme()); return onThemeChange(set); }, []);
  return {
    theme,
    label: THEME_NAMES[theme],
    setTheme: (t: Theme) => applyTheme(t),
    cycle: () => cycleTheme(),
  };
}

export interface MThemeToggleProps extends HTMLAttributes<HTMLButtonElement> {
  /** Hide the "Theme / System" text (icon only). */
  compact?: boolean;
}
/** Header button: System → Light → Dark, saved to localStorage. */
export function MThemeToggle({ compact, className, ...rest }: MThemeToggleProps) {
  const { theme, label, cycle } = useTheme();
  const icon = theme === 'light' ? 'sun' : theme === 'dark' ? 'moon' : 'sun-moon';
  return (
    <button type="button" className={cx('m-header-box', className)} aria-label={`Theme: ${label}`} onClick={cycle} {...rest}>
      <MIcon name={icon} style={{ fontSize: 18 }} />
      {!compact && <span className="m-hide-mobile"><span className="m-line-1">Theme</span><span className="m-line-2">{label}</span></span>}
    </button>
  );
}

/** The pre-paint theme script, as a string for your index.html / root layout <head>. */
export const THEME_PREPAINT_SCRIPT =
  "try{const t=localStorage.getItem('megh-ui-future-theme');if(t==='light'||t==='dark')document.documentElement.setAttribute('data-theme',t)}catch{}";
