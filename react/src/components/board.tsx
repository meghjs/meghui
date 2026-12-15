import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from 'react';
import { flushSync } from 'react-dom';
import { cx, reducedMotion } from '../core/core.js';
import { MIcon, type IconName } from './icons.js';
import { useControllable } from './layout.js';
import type { BadgeVariant } from './basics.js';

export interface BoardColumn {
  id: string;
  title: ReactNode;
  /** Work-in-progress limit: the badge shows "2 / 3" and a full column refuses drops. */
  limit?: number;
  icon?: IconName;
  /** Your own element before the title instead of an icon (e.g. a dot). */
  lead?: ReactNode;
  /** Badge colour of the count. */
  countVariant?: BadgeVariant;
  /** Name read out to screen readers (default: the title text). */
  name?: string;
}
export interface BoardCard {
  id: string;
  column: string;
  /** A card that can't move. */
  locked?: boolean;
  /** Name read out to screen readers (default: the card's <strong>). */
  name?: string;
  [key: string]: unknown;
}
export interface BoardMove<C extends BoardCard = BoardCard> {
  id: string;
  card: C;
  from: string;
  to: string;
  fromIndex: number;
  index: number;
}
export interface MBoardProps<C extends BoardCard = BoardCard> extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  columns: BoardColumn[];
  /** Cards in order; each names its column. Controlled with onCardsChange, or use defaultCards. */
  cards?: C[];
  defaultCards?: C[];
  onCardsChange?: (cards: C[]) => void;
  renderCard: (card: C) => ReactNode;
  cardClassName?: (card: C) => string | undefined;
  /** After a drop. Return false (or a Promise of false) to put the card back. */
  onMove?: (move: BoardMove<C>) => boolean | void | Promise<boolean | void>;
  /** Shows "Add card" under each column. */
  onAdd?: (columnId: string) => void;
  addLabel?: ReactNode;
  /** Wrap the cards in .m-board-list (default true). */
  list?: boolean;
}

const BOARD_SKIP = 'button, a, input, select, textarea, label, summary, [contenteditable], [data-no-drag]';
type Rects = Map<string, DOMRect>;
interface DragState {
  id: string; pointerId: number; x0: number; y0: number; x: number; y: number; touch: boolean; started: boolean;
  dx: number; dy: number; from: { col: string; index: number }; ghost: HTMLElement | null; raf: number; timer: number;
}

/**
 * .m-board[data-board]: kanban in React state. Pointer drag with a ghost, edge
 * scroll, FLIP settle and WIP refusal; keyboard Space lifts, arrows move, Space
 * drops, Esc cancels, each step announced. React renders every move; the DOM
 * is never moved behind its back (the ghost is a detached copy).
 */
export function MBoard<C extends BoardCard = BoardCard>({
  columns, cards, defaultCards = [], onCardsChange, renderCard, cardClassName, onMove, onAdd, addLabel = 'Add card', list = true, className, onClickCapture, ...rest
}: MBoardProps<C>) {
  const [items, setItems] = useControllable<C[]>(cards, defaultCards, onCardsChange);
  const [preview, setPreview] = useState<C[] | null>(null);
  const shown = preview ?? items;
  const [placeholder, setPlaceholder] = useState<string | null>(null);
  const [lifted, setLifted] = useState<string | null>(null);
  const [target, setTarget] = useState<{ col: string; refuse: boolean } | null>(null);
  const [pulse, setPulse] = useState<Record<string, string>>({});
  const [live, setLive] = useState('');
  const board = useRef<HTMLDivElement>(null);
  const els = useRef(new Map<string, HTMLDivElement>());
  const flipFrom = useRef<Rects | null>(null);
  const shownRef = useRef(shown);
  shownRef.current = shown;
  const itemsRef = useRef(items);
  itemsRef.current = items;
  const drag = useRef<DragState | null>(null);
  const kb = useRef<{ id: string; from: { col: string; index: number } } | null>(null);
  const swallowClick = useRef(false);

  const inCol = (list: C[], col: string) => list.filter((c) => c.column === col);
  const colOf = (id: string) => shownRef.current.find((c) => c.id === id)?.column ?? '';
  const indexIn = (list: C[], id: string) => { const c = list.find((x) => x.id === id); return c ? inCol(list, c.column).indexOf(c) : -1; };
  const colById = (id: string) => columns.find((c) => c.id === id);
  const colName = (id: string) => { const c = colById(id); return c?.name ?? (typeof c?.title === 'string' ? c.title : id); };
  const cardName = (id: string) => {
    const c = shownRef.current.find((x) => x.id === id);
    return c?.name ?? els.current.get(id)?.querySelector('strong')?.textContent?.trim() ?? 'card';
  };
  const isFull = (col: string, id: string) => {
    const limit = colById(col)?.limit ?? 0;
    return limit > 0 && inCol(shownRef.current, col).filter((c) => c.id !== id).length >= limit;
  };
  /** list with card `id` moved to column `col` at `index` (among the other cards there). */
  const placed = (list: C[], id: string, col: string, index: number): C[] => {
    const card = list.find((c) => c.id === id);
    if (!card) return list;
    const rest = list.filter((c) => c.id !== id);
    const moved = { ...card, column: col } as C;
    const others = inCol(rest, col);
    const at = others[index] ? rest.indexOf(others[index]) : others.length ? rest.indexOf(others[others.length - 1]) + 1 : rest.length;
    return [...rest.slice(0, at), moved, ...rest.slice(at)];
  };
  const announce = (text: string) => setLive(text);
  const flash = (id: string, cls: string) => {
    setPulse((p) => { const n = { ...p }; delete n[id]; return n; });
    requestAnimationFrame(() => setPulse((p) => ({ ...p, [id]: cls })));
    setTimeout(() => setPulse((p) => { if (p[id] !== cls) return p; const n = { ...p }; delete n[id]; return n; }), 900);
  };
  // FLIP: measure before a change, invert + play after React renders it
  const measure = () => {
    if (reducedMotion()) { flipFrom.current = null; return; }
    const m: Rects = new Map();
    els.current.forEach((el, id) => m.set(id, el.getBoundingClientRect()));
    flipFrom.current = m;
  };
  useLayoutEffect(() => {
    const before = flipFrom.current;
    flipFrom.current = null;
    if (!before) return;
    const moved: Array<[HTMLElement, number, number]> = [];
    els.current.forEach((el, id) => {
      const a = before.get(id);
      if (!a) return;
      const b = el.getBoundingClientRect();
      const dx = a.left - b.left, dy = a.top - b.top;
      if (dx || dy) moved.push([el, dx, dy]);
    });
    if (!moved.length) return;
    for (const [el, dx, dy] of moved) { el.style.transition = 'none'; el.style.transform = `translate(${dx}px, ${dy}px)`; }
    void board.current?.offsetWidth;
    for (const [el] of moved) { el.style.transition = 'transform .2s cubic-bezier(.2, .7, .3, 1)'; el.style.transform = ''; }
    const t = setTimeout(() => moved.forEach(([el]) => { el.style.transition = ''; }), 220);
    return () => clearTimeout(t);
  });
  const showPreview = (next: C[]) => { measure(); flushSync(() => setPreview(next)); };

  // after a card lands: the move callback and a revert for the app
  const settle = (id: string, from: { col: string; index: number }, next: C[]) => {
    const to = next.find((c) => c.id === id)!.column, index = indexIn(next, id);
    flushSync(() => { setPreview(null); });
    if (to === from.col && index === from.index) { announce(`${cardName(id)} dropped where it was.`); return; }
    flushSync(() => setItems(next));
    const card = next.find((c) => c.id === id)!;
    let reverted = false;
    const revert = () => {
      if (reverted) return;
      reverted = true;
      measure();
      flushSync(() => setItems(placed(itemsRef.current, id, from.col, from.index)));
      flash(id, 'is-reverted');
      announce(`${cardName(id)} moved back to ${colName(from.col)}.`);
    };
    const res = onMove?.({ id, card, from: from.col, to, fromIndex: from.index, index });
    if (res === false) { revert(); return; }
    flash(id, 'is-dropped');
    announce(`${cardName(id)} dropped in ${colName(to)}, position ${index + 1} of ${inCol(next, to).length}.`);
    if (res && typeof (res as Promise<unknown>).then === 'function') (res as Promise<boolean | void>).then((ok) => { if (ok === false) revert(); }, revert);
  };

  // ---------- pointer drag ----------
  const stopTouchScroll = (e: TouchEvent) => { if (drag.current?.started) e.preventDefault(); };
  const moveGhost = () => { const d = drag.current; if (d?.ghost) d.ghost.style.transform = `translate(${d.x - d.dx}px, ${d.y - d.dy}px) rotate(2deg)`; };
  const retarget = () => {
    const d = drag.current;
    if (!d) return;
    const under = document.elementFromPoint(d.x, d.y);
    const colEl = under?.closest<HTMLElement>('.m-board-col');
    if (!colEl || colEl.closest('[data-board]') !== board.current) return;
    const col = colEl.dataset.column!;
    const refuse = col !== colOf(d.id) && isFull(col, d.id);
    setTarget((t) => (t?.col === col && t.refuse === refuse ? t : { col, refuse }));
    if (refuse || under?.closest('.m-board-card') === els.current.get(d.id)) return;
    const list = shownRef.current;
    const others = inCol(list, col).filter((c) => c.id !== d.id);
    const beforeIdx = others.findIndex((c) => { const r = els.current.get(c.id)?.getBoundingClientRect(); return !!r && d.y < r.top + r.height / 2; });
    const index = beforeIdx < 0 ? others.length : beforeIdx;
    if (colOf(d.id) === col && indexIn(list, d.id) === index) return;
    showPreview(placed(list, d.id, col, index));
  };
  const edgeScroll = () => {
    const d = drag.current, b = board.current;
    if (!d?.started || !b) return;
    const edge = 56, speed = (dist: number) => Math.min(18, Math.ceil((edge - Math.max(dist, 0)) / 3));
    const r = b.getBoundingClientRect();
    let moved = false;
    if (b.scrollWidth > b.clientWidth) {
      const before = b.scrollLeft;
      if (d.x < r.left + edge) b.scrollBy({ left: -speed(d.x - r.left), behavior: 'instant' as ScrollBehavior });
      else if (d.x > r.right - edge) b.scrollBy({ left: speed(r.right - d.x), behavior: 'instant' as ScrollBehavior });
      moved = b.scrollLeft !== before;
    }
    const y0 = scrollY;
    if (d.y < edge) scrollBy({ top: -speed(d.y), behavior: 'instant' as ScrollBehavior });
    else if (d.y > innerHeight - edge) scrollBy({ top: speed(innerHeight - d.y), behavior: 'instant' as ScrollBehavior });
    if (moved || scrollY !== y0) retarget();
    d.raf = requestAnimationFrame(edgeScroll);
  };
  const startDrag = () => {
    const d = drag.current!;
    const el = els.current.get(d.id);
    if (!el) return;
    const r = el.getBoundingClientRect();
    d.started = true;
    d.dx = d.x0 - r.left;
    d.dy = d.y0 - r.top;
    d.from = { col: colOf(d.id), index: indexIn(shownRef.current, d.id) };
    const ghost = el.cloneNode(true) as HTMLElement;
    ghost.removeAttribute('id');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.classList.add('m-board-ghost');
    ghost.style.width = r.width + 'px';
    ghost.style.height = r.height + 'px';
    document.body.append(ghost);
    d.ghost = ghost;
    flushSync(() => { setPreview(shownRef.current); setPlaceholder(d.id); });
    document.documentElement.classList.add('is-dragging-card');
    document.addEventListener('touchmove', stopTouchScroll, { passive: false });
    if (d.touch) navigator.vibrate?.(8);
    announce(`Dragging ${cardName(d.id)}.`);
    moveGhost();
    d.raf = requestAnimationFrame(edgeScroll);
  };
  const onMoveDoc = (e: PointerEvent) => {
    const d = drag.current;
    if (!d || e.pointerId !== d.pointerId) return;
    d.x = e.clientX;
    d.y = e.clientY;
    if (!d.started) {
      const far = Math.hypot(d.x - d.x0, d.y - d.y0) > 6;
      if (d.touch) { if (far) { clearTimeout(d.timer); endListeners(); drag.current = null; } return; } // that was a scroll
      if (!far) return;
      startDrag();
    }
    e.preventDefault();
    moveGhost();
    retarget();
  };
  const onUpDoc = (e: PointerEvent) => { if (drag.current && e.pointerId === drag.current.pointerId) endDrag(true); };
  const onCancelDoc = (e: PointerEvent) => { if (drag.current && e.pointerId === drag.current.pointerId) endDrag(false); };
  const onKeyDoc = (e: KeyboardEvent) => { if (drag.current?.started && e.key === 'Escape') { e.preventDefault(); endDrag(false); } };
  const endListeners = () => {
    document.removeEventListener('pointermove', onMoveDoc);
    document.removeEventListener('pointerup', onUpDoc);
    document.removeEventListener('pointercancel', onCancelDoc);
    document.removeEventListener('keydown', onKeyDoc);
  };
  const endDrag = (commit: boolean) => {
    const d = drag.current;
    drag.current = null;
    endListeners();
    if (!d) return;
    clearTimeout(d.timer);
    if (!d.started) return;
    cancelAnimationFrame(d.raf);
    document.removeEventListener('touchmove', stopTouchScroll);
    document.documentElement.classList.remove('is-dragging-card');
    setTarget(null);
    const next = shownRef.current;
    if (!commit) showPreview(placed(next, d.id, d.from.col, d.from.index));
    const done = () => { d.ghost?.remove(); setPlaceholder((p) => (p === d.id ? null : p)); };
    const el = els.current.get(d.id);
    if (reducedMotion() || !el || !d.ghost) done();
    else {
      const r = el.getBoundingClientRect();
      d.ghost.style.transition = 'transform .18s ease, box-shadow .18s';
      d.ghost.style.transform = `translate(${r.left}px, ${r.top}px)`;
      d.ghost.classList.add('is-landing');
      setTimeout(done, 180);
    }
    swallowClick.current = true; // the click that follows a drag
    setTimeout(() => { swallowClick.current = false; }, 0);
    if (commit) settle(d.id, d.from, next);
    else { flushSync(() => setPreview(null)); announce(`Cancelled. ${cardName(d.id)} is back in ${colName(d.from.col)}.`); }
  };
  useEffect(() => () => { endListeners(); drag.current?.ghost?.remove(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 || drag.current || kb.current) return;
    const t = e.target as Element;
    const cardEl = t.closest<HTMLElement>('.m-board-card');
    if (!cardEl || cardEl.closest('[data-board]') !== board.current || cardEl.hasAttribute('data-locked') || t.closest(BOARD_SKIP)) return;
    if (cardEl.querySelector('[data-drag-handle]') && !t.closest('[data-drag-handle]')) return;
    const id = cardEl.dataset.id!;
    drag.current = { id, pointerId: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch', started: false, dx: 0, dy: 0, from: { col: '', index: 0 }, ghost: null, raf: 0, timer: 0 };
    if (drag.current.touch) drag.current.timer = window.setTimeout(() => { if (drag.current && !drag.current.started) startDrag(); }, 230);
    document.addEventListener('pointermove', onMoveDoc);
    document.addEventListener('pointerup', onUpDoc);
    document.addEventListener('pointercancel', onCancelDoc);
    document.addEventListener('keydown', onKeyDoc);
  };

  // ---------- keyboard ----------
  const focusCard = (id: string) => { const el = els.current.get(id); el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); };
  const kbEnd = (commit: boolean) => {
    const k = kb.current!;
    kb.current = null;
    setLifted(null);
    if (commit) settle(k.id, k.from, shownRef.current);
    else {
      showPreview(placed(shownRef.current, k.id, k.from.col, k.from.index));
      flushSync(() => setPreview(null));
      announce(`Cancelled. ${cardName(k.id)} is back in ${colName(k.from.col)}.`);
    }
    focusCard(k.id);
  };
  const onCardKey = (e: ReactKeyboardEvent<HTMLDivElement>, card: C) => {
    if (e.target !== e.currentTarget) return;
    if (!kb.current) {
      if ((e.key === ' ' || e.key === 'Enter') && !card.locked) {
        e.preventDefault();
        kb.current = { id: card.id, from: { col: card.column, index: indexIn(shownRef.current, card.id) } };
        flushSync(() => { setPreview(shownRef.current); setLifted(card.id); });
        announce(`Picked up ${cardName(card.id)} in ${colName(card.column)}. Arrow keys move it, Space drops it, Escape cancels.`);
      }
      return;
    }
    if (kb.current.id !== card.id) return;
    const list = shownRef.current;
    const col = colOf(card.id), here = inCol(list, col), i = here.findIndex((c) => c.id === card.id);
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); kbEnd(true); return; }
    if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') e.preventDefault(); kbEnd(false); return; }
    let tcol: string | null = null, index = i;
    const ids = columns.map((c) => c.id);
    if (e.key === 'ArrowUp' && i > 0) { tcol = col; index = i - 1; }
    else if (e.key === 'ArrowDown' && i < here.length - 1) { tcol = col; index = i + 1; }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const step = e.key === 'ArrowLeft' ? -1 : 1;
      for (let c = ids.indexOf(col) + step; c >= 0 && c < ids.length; c += step) {
        if (!isFull(ids[c], card.id)) { tcol = ids[c]; index = Math.min(i, inCol(list, ids[c]).length); break; }
        announce(`${colName(ids[c])} is full.`);
      }
    } else if (e.key === 'Home') { tcol = col; index = 0; }
    else if (e.key === 'End') { tcol = col; index = here.length - 1; }
    if (!e.key.startsWith('Arrow') && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    if (!tcol) return;
    const next = placed(list, card.id, tcol, index);
    showPreview(next);
    focusCard(card.id);
    announce(`${colName(tcol)}, position ${indexIn(next, card.id) + 1} of ${inCol(next, tcol).length}.`);
  };

  const renderCol = (col: BoardColumn) => {
    const colCards = inCol(shown, col.id);
    const n = colCards.length, limit = col.limit ?? 0;
    const cardEls = colCards.map((card) => (
      <div
        key={card.id}
        ref={(el) => { if (el) els.current.set(card.id, el); else if (els.current.get(card.id) && !els.current.get(card.id)!.isConnected) els.current.delete(card.id); }}
        className={cx('m-board-card', cardClassName?.(card), placeholder === card.id && 'is-placeholder', lifted === card.id && 'is-lifted', pulse[card.id])}
        data-id={card.id}
        data-locked={card.locked ? '' : undefined}
        tabIndex={0}
        aria-roledescription={card.locked ? 'card' : 'draggable card'}
        aria-pressed={card.locked ? undefined : lifted === card.id}
        onKeyDown={(e) => onCardKey(e, card)}
        onBlur={() => { if (kb.current?.id === card.id && !document.hasFocus()) kbEnd(false); }}
      >
        {renderCard(card)}
      </div>
    ));
    return (
      <div
        key={col.id}
        className={cx('m-board-col', limit > 0 && n >= limit && 'is-full', limit > 0 && n > limit && 'is-over', target?.col === col.id && (target.refuse ? 'is-refusing' : 'is-target'))}
        data-column={col.id}
        data-limit={limit || undefined}
      >
        <div className="m-board-col-head">
          {col.lead ?? (col.icon ? <MIcon name={col.icon} /> : null)} <span className="m-board-col-title">{col.title}</span>{' '}
          <span className={cx('m-badge', col.countVariant && `m-badge-${col.countVariant}`)} data-count="">{limit > 0 ? `${n} / ${limit}` : String(n)}</span>
        </div>
        {list ? <div className="m-board-list">{cardEls}</div> : cardEls}
        {onAdd && <button type="button" className="m-board-add" data-board-add="" onClick={() => onAdd(col.id)}><MIcon name="plus" /> {addLabel}</button>}
      </div>
    );
  };

  return (
    <>
      <div
        ref={board}
        className={cx('m-board', className)}
        data-board=""
        onPointerDown={onPointerDown}
        onClickCapture={(e) => {
          if (swallowClick.current && (e.target as Element).closest('.m-board-card')) { e.preventDefault(); e.stopPropagation(); }
          onClickCapture?.(e);
        }}
        {...rest}
      >
        {columns.map(renderCol)}
      </div>
      <div className="m-sr-only" aria-live="assertive">{live}</div>
    </>
  );
}
