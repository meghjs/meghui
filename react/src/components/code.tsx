import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type HTMLAttributes, type ReactNode } from 'react';
import { codeLines, copyText, copyToClipboard, cx } from '../core/core.js';
import { MIcon } from './icons.js';

export interface MCodeProps extends Omit<HTMLAttributes<HTMLPreElement>, 'children'> {
  /** Plain text; highlighted for ts js html css json sh diff console. */
  code: string;
  lang?: string;
  /** Line numbers (not copied). */
  lines?: boolean;
  /** Marked lines, e.g. "2,4-6". */
  highlight?: string;
  /** Fold code longer than this many lines behind "Show all N lines". */
  collapse?: number;
  /** For diff: the language of the +/- lines. */
  base?: string;
}
/** pre.m-code (and its fold button): highlighting, numbers, marked lines, diff, console, fold, rendered by React. */
export function MCode({ code, lang = '', lines, highlight, collapse, base, className, style, ...rest }: MCodeProps) {
  const l = lang.toLowerCase();
  const rows = useMemo(() => codeLines(code, l, { highlight, base }), [code, l, highlight, base]);
  const needLines = !!lines || !!highlight || l === 'diff' || l === 'console' || l === 'terminal' || !!collapse;
  const foldable = !!collapse && rows.length > collapse + 2;
  const [open, setOpen] = useState(false);
  const pre = useRef<HTMLPreElement>(null);
  const html = needLines
    ? rows.map((r) => `<span class="${cx('m-line', r.cls, r.marked && 'is-marked')}">${r.html || ' '}</span>`).join('')
    : rows.map((r) => r.html).join('\n');
  return (
    <>
      <pre
        ref={pre}
        className={cx('m-code', lines && 'has-lines', foldable && !open && 'is-collapsed', className)}
        data-lang={lang || undefined}
        style={foldable ? ({ ...style, '--fold': collapse } as CSSProperties) : style}
        {...rest}
      >
        <code dangerouslySetInnerHTML={{ __html: html }} />
      </pre>
      {foldable && (
        <button
          type="button"
          className="m-code-fold"
          aria-expanded={open}
          onClick={() => { setOpen(!open); if (open) pre.current?.scrollIntoView({ block: 'nearest' }); }}
        >
          {open ? 'Show less' : `Show all ${rows.length} lines`}
        </button>
      )}
    </>
  );
}

export interface MCopyButtonProps extends Omit<HTMLAttributes<HTMLButtonElement>, 'children'> {
  /** The text to copy, or a function that returns it. */
  text: string | (() => string);
  label?: string;
}
/** The code copy button: copies, then .is-copied for 1.2s. */
export function MCopyButton({ text, label = 'Copy code', className, ...rest }: MCopyButtonProps) {
  const [copied, setCopied] = useState(false);
  const timer = useRef(0);
  useEffect(() => () => clearTimeout(timer.current), []);
  return (
    <button
      type="button"
      className={cx('m-btn m-btn-sm m-btn-icon m-code-copy m-tooltip', copied && 'is-copied', className)}
      data-tip="Copy"
      data-copy=""
      aria-label={label}
      onClick={async () => {
        if (await copyToClipboard(typeof text === 'function' ? text() : text)) {
          setCopied(true);
          clearTimeout(timer.current);
          timer.current = window.setTimeout(() => setCopied(false), 1200);
        }
      }}
      {...rest}
    >
      <MIcon name="copy" />
    </button>
  );
}

export interface CodeFile {
  name: string;
  code: string;
  lang?: string;
  lines?: boolean;
  highlight?: string;
  collapse?: number;
  base?: string;
}
export interface MCodeBlockProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  code?: string;
  lang?: string;
  lines?: boolean;
  highlight?: string;
  collapse?: number;
  base?: string;
  /** File name in the head (with a file icon), or "Terminal". */
  filename?: ReactNode;
  /** Show the file icon before the name (default true). */
  fileIcon?: boolean;
  /** The three window dots. */
  dots?: boolean;
  /** The language label on the right (default lang; false hides it). */
  label?: ReactNode | false;
  /** Extra head content before the copy button (badges). */
  headExtra?: ReactNode;
  /** Several files as tabs; replaces code. */
  files?: CodeFile[];
  /** Light in light mode, without the head bar (.is-themed). */
  themed?: boolean;
  /** No head bar (label + copy float in the corner) while staying dark in both themes. */
  bare?: boolean;
  /** Hide the copy button. */
  noCopy?: boolean;
}
/**
 * div.m-code-block: head bar (dots, file or tabs, lang, copy) + MCode.
 * Copy takes only the commands of a console block. Tabs switch with a click or arrow keys.
 */
export function MCodeBlock({
  code = '', lang = '', lines, highlight, collapse, base, filename, fileIcon, dots, label, headExtra, files, themed, bare, noCopy, className, ...rest
}: MCodeBlockProps) {
  const uid = `cb${useId().replace(/:/g, '')}`;
  const [tab, setTab] = useState(0);
  const tabs = useRef<Array<HTMLButtonElement | null>>([]);
  const cur: CodeFile = files?.[tab] ?? { name: '', code, lang, lines, highlight, collapse, base };
  const shownLabel = label === false ? null : label ?? cur.lang ?? null;
  const copy = <MCopyButton text={() => copyText(cur.code, (cur.lang ?? '').toLowerCase())} />;
  const body = files
    ? files.map((f, i) => (
        <MCode key={i} id={`${uid}-p${i}`} code={f.code} lang={f.lang} lines={f.lines} highlight={f.highlight} collapse={f.collapse} base={f.base} data-code-panel={String(i + 1)} hidden={i !== tab} role="tabpanel" aria-labelledby={`${uid}-t${i}`} />
      ))
    : <MCode code={code} lang={lang} lines={lines} highlight={highlight} collapse={collapse} base={base} />;
  if (themed || bare) {
    return (
      <div className={cx('m-code-block', themed && 'is-themed', className)} {...rest}>
        {shownLabel != null && shownLabel !== '' && <span className="m-code-lang">{shownLabel}</span>}
        {!noCopy && copy}
        {body}
      </div>
    );
  }
  return (
    <div className={cx('m-code-block', className)} {...rest}>
      <div className="m-code-head">
        {dots && <span className="m-code-dots" aria-hidden="true"><i /><i /><i /></span>}
        {files ? (
          <nav className="m-code-tabs" role="tablist" aria-label="Files">
            {files.map((f, i) => (
              <button
                key={i}
                ref={(el) => { tabs.current[i] = el; }}
                id={`${uid}-t${i}`}
                type="button"
                role="tab"
                data-code-file={String(i + 1)}
                aria-selected={i === tab}
                aria-controls={`${uid}-p${i}`}
                tabIndex={i === tab ? 0 : -1}
                onClick={() => setTab(i)}
                onKeyDown={(e) => {
                  if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
                  e.preventDefault();
                  const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + files.length) % files.length;
                  setTab(n);
                  tabs.current[n]?.focus();
                }}
              >
                {f.name}
              </button>
            ))}
          </nav>
        ) : filename != null ? (
          <span className="m-code-file">{(fileIcon ?? true) && <><MIcon name="file" /> </>}{filename}</span>
        ) : null}
        {shownLabel != null && shownLabel !== '' && <span className="m-code-lang">{shownLabel}</span>}
        {headExtra}
        {!noCopy && copy}
      </div>
      {body}
    </div>
  );
}
