// Showcase helpers (the HTML kit page's .kit-* classes). Demo only.
import type { HTMLAttributes, ReactNode } from 'react';

export function Section({ id, index, title, small, children }: { id: string; index: number; title: ReactNode; small?: ReactNode; children?: ReactNode }) {
  return (
    <section className="kit-section" id={id}>
      <h2><span className="kit-index">{String(index).padStart(2, '0')}</span> {title}{small != null && <> <small>{small}</small></>}</h2>
      {children}
    </section>
  );
}
export function Label({ className, ...rest }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={['kit-label', className].filter(Boolean).join(' ')} {...rest} />;
}
export function Cell(props: HTMLAttributes<HTMLDivElement>) {
  return <div {...props} className={['kit-cell', props.className].filter(Boolean).join(' ')} />;
}
/** A calendar date from local parts (never toISOString, which shifts by the timezone). */
export function localDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
