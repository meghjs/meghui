import {
  computed,
  defineComponent,
  getCurrentInstance,
  mergeProps,
  nextTick,
  onBeforeUnmount,
  onUpdated,
  ref,
  shallowRef,
  type ExtractPublicPropTypes,
  type PropType,
  type VNodeChild,
} from 'vue';
import { cx, reducedMotion } from '../core/core.js';
import { MIcon, type IconName } from './icons.js';
import { useVModel, type BadgeVariant } from './util.js';

export interface BoardColumn {
  id: string;
  title: VNodeChild;
  /** Work-in-progress limit: the badge shows "2 / 3" and a full column refuses drops. */
  limit?: number;
  icon?: IconName;
  /** Your own element before the title instead of an icon (e.g. a dot). */
  lead?: VNodeChild;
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
  /** Puts the card back (same as returning false from the move handler). */
  revert: () => void;
}
type MoveHandler = (move: BoardMove<any>) => boolean | void | Promise<boolean | void>;

const boardProps = {
  columns: { type: Array as PropType<BoardColumn[]>, required: true as const },
  /** Cards in order; each names its column. v-model, or defaultCards. */
  modelValue: { type: Array as PropType<BoardCard[]>, default: undefined },
  defaultCards: { type: Array as PropType<BoardCard[]>, default: () => [] },
  /** Card content; or the `#card="{ card }"` slot. */
  renderCard: Function as PropType<(card: any) => VNodeChild>,
  cardClassName: Function as PropType<(card: any) => string | undefined>,
  /**
   * `@move`: after a drop. Return false (or a Promise of false) to put the card back, or call
   * `move.revert()`. A prop rather than an emit so the handler's return value is seen.
   */
  onMove: [Function, Array] as PropType<MoveHandler | MoveHandler[]>,
  /** "Add card" label under each column (shown when the parent listens to `@add`); or the `#addLabel` slot. */
  addLabel: { type: String, default: 'Add card' },
  /** Wrap the cards in .m-board-list (default true). */
  list: { type: Boolean, default: true },
};
export type MBoardProps<C extends BoardCard = BoardCard> = Omit<ExtractPublicPropTypes<typeof boardProps>, 'modelValue' | 'defaultCards' | 'renderCard' | 'cardClassName' | 'onMove'> & {
  modelValue?: C[];
  defaultCards?: C[];
  renderCard?: (card: C) => VNodeChild;
  cardClassName?: (card: C) => string | undefined;
  onMove?: (move: BoardMove<C>) => boolean | void | Promise<boolean | void>;
};

const BOARD_SKIP = 'button, a, input, select, textarea, label, summary, [contenteditable], [data-no-drag]';
type Rects = Map<string, DOMRect>;
interface DragState {
  id: string; pointerId: number; x0: number; y0: number; x: number; y: number; touch: boolean; started: boolean;
  dx: number; dy: number; from: { col: string; index: number }; ghost: HTMLElement | null; raf: number; timer: number;
}
type C = BoardCard;

/**
 * .m-board[data-board]: kanban in Vue state. Pointer drag with a ghost, edge
 * scroll, FLIP settle and WIP refusal; keyboard Space lifts, arrows move, Space
 * drops, Esc cancels, each step announced. Vue renders every move; the DOM
 * is never moved behind its back (the ghost is a detached copy).
 */
export const MBoard = defineComponent({
  name: 'MBoard',
  inheritAttrs: false,
  props: boardProps,
  emits: { 'update:modelValue': (_cards: C[]) => true, add: (_columnId: string) => true },
  setup(props, { emit, slots, attrs }) {
    const vm = getCurrentInstance();
    const items = useVModel<C[]>(props, 'modelValue', emit, props.defaultCards);
    const preview = shallowRef<C[] | null>(null);
    const shown = computed(() => preview.value ?? items.value ?? []);
    const placeholder = ref<string | null>(null);
    const lifted = ref<string | null>(null);
    const target = ref<{ col: string; refuse: boolean } | null>(null);
    const pulse = ref<Record<string, string>>({});
    const live = ref('');
    const board = ref<HTMLDivElement>();
    const els = new Map<string, HTMLElement>();
    let flipFrom: Rects | null = null;
    let drag: DragState | null = null;
    let kb: { id: string; from: { col: string; index: number } } | null = null;
    let swallowClick = false;
    let flipTimer: ReturnType<typeof setTimeout> | undefined;

    const inCol = (list: C[], col: string) => list.filter((c) => c.column === col);
    const colOf = (id: string) => shown.value.find((c) => c.id === id)?.column ?? '';
    const indexIn = (list: C[], id: string) => { const c = list.find((x) => x.id === id); return c ? inCol(list, c.column).indexOf(c) : -1; };
    const colById = (id: string) => props.columns.find((c) => c.id === id);
    const colName = (id: string) => { const c = colById(id); return c?.name ?? (typeof c?.title === 'string' ? c.title : id); };
    const cardName = (id: string) => {
      const c = shown.value.find((x) => x.id === id);
      return c?.name ?? els.get(id)?.querySelector('strong')?.textContent?.trim() ?? 'card';
    };
    const isFull = (col: string, id: string) => {
      const limit = colById(col)?.limit ?? 0;
      return limit > 0 && inCol(shown.value, col).filter((c) => c.id !== id).length >= limit;
    };
    /** list with card `id` moved to column `col` at `index` (among the other cards there). */
    const placed = (list: C[], id: string, col: string, index: number): C[] => {
      const card = list.find((c) => c.id === id);
      if (!card) return list;
      const rest = list.filter((c) => c.id !== id);
      const moved = { ...card, column: col };
      const others = inCol(rest, col);
      const at = others[index] ? rest.indexOf(others[index]) : others.length ? rest.indexOf(others[others.length - 1]) + 1 : rest.length;
      return [...rest.slice(0, at), moved, ...rest.slice(at)];
    };
    const announce = (text: string) => { live.value = text; };
    const flash = (id: string, cls: string) => {
      const n = { ...pulse.value }; delete n[id]; pulse.value = n;
      requestAnimationFrame(() => { pulse.value = { ...pulse.value, [id]: cls }; });
      setTimeout(() => { if (pulse.value[id] !== cls) return; const m = { ...pulse.value }; delete m[id]; pulse.value = m; }, 900);
    };
    // FLIP: measure before a change, invert + play after Vue patches the DOM
    const measure = () => {
      if (reducedMotion()) { flipFrom = null; return; }
      const m: Rects = new Map();
      els.forEach((el, id) => m.set(id, el.getBoundingClientRect()));
      flipFrom = m;
    };
    onUpdated(() => {
      els.forEach((el, id) => { if (!el.isConnected) els.delete(id); });
      const before = flipFrom;
      if (!before) return;
      flipFrom = null;
      const moved: Array<[HTMLElement, number, number]> = [];
      els.forEach((el, id) => {
        const a = before.get(id);
        if (!a) return;
        const b = el.getBoundingClientRect();
        const dx = a.left - b.left, dy = a.top - b.top;
        if (dx || dy) moved.push([el, dx, dy]);
      });
      if (!moved.length) return;
      for (const [el, dx, dy] of moved) { el.style.transition = 'none'; el.style.transform = `translate(${dx}px, ${dy}px)`; }
      void board.value?.offsetWidth;
      for (const [el] of moved) { el.style.transition = 'transform .2s cubic-bezier(.2, .7, .3, 1)'; el.style.transform = ''; }
      clearTimeout(flipTimer);
      flipTimer = setTimeout(() => moved.forEach(([el]) => { el.style.transition = ''; }), 220);
    });
    const showPreview = (next: C[]) => { measure(); preview.value = next; };

    const callMove = (move: BoardMove) => {
      const h = props.onMove;
      if (!h) return undefined;
      if (Array.isArray(h)) {
        const results = h.map((f) => f(move));
        return results.find((r) => r === false || (r && typeof (r as Promise<unknown>).then === 'function'));
      }
      return h(move);
    };

    // after a card lands: the move event and a revert for the app
    const settle = (id: string, from: { col: string; index: number }, next: C[]) => {
      const to = next.find((c) => c.id === id)!.column, index = indexIn(next, id);
      preview.value = null;
      if (to === from.col && index === from.index) { announce(`${cardName(id)} dropped where it was.`); return; }
      items.value = next;
      const card = next.find((c) => c.id === id)!;
      let reverted = false;
      const revert = () => {
        if (reverted) return;
        reverted = true;
        measure();
        items.value = placed(items.value ?? [], id, from.col, from.index);
        flash(id, 'is-reverted');
        announce(`${cardName(id)} moved back to ${colName(from.col)}.`);
      };
      const res = callMove({ id, card, from: from.col, to, fromIndex: from.index, index, revert });
      if (res === false) { revert(); return; }
      if (reverted) return;
      flash(id, 'is-dropped');
      announce(`${cardName(id)} dropped in ${colName(to)}, position ${index + 1} of ${inCol(next, to).length}.`);
      if (res && typeof (res as Promise<unknown>).then === 'function') (res as Promise<boolean | void>).then((ok) => { if (ok === false) revert(); }, revert);
    };

    // ---------- pointer drag ----------
    const stopTouchScroll = (e: TouchEvent) => { if (drag?.started) e.preventDefault(); };
    const moveGhost = () => { const d = drag; if (d?.ghost) d.ghost.style.transform = `translate(${d.x - d.dx}px, ${d.y - d.dy}px) rotate(2deg)`; };
    const retarget = () => {
      const d = drag;
      if (!d) return;
      const under = document.elementFromPoint(d.x, d.y);
      const colEl = under?.closest<HTMLElement>('.m-board-col');
      if (!colEl || colEl.closest('[data-board]') !== board.value) return;
      const col = colEl.dataset.column!;
      const refuse = col !== colOf(d.id) && isFull(col, d.id);
      const t = target.value;
      if (!(t?.col === col && t.refuse === refuse)) target.value = { col, refuse };
      if (refuse || under?.closest('.m-board-card') === els.get(d.id)) return;
      const list = shown.value;
      const others = inCol(list, col).filter((c) => c.id !== d.id);
      const beforeIdx = others.findIndex((c) => { const r = els.get(c.id)?.getBoundingClientRect(); return !!r && d.y < r.top + r.height / 2; });
      const index = beforeIdx < 0 ? others.length : beforeIdx;
      if (colOf(d.id) === col && indexIn(list, d.id) === index) return;
      showPreview(placed(list, d.id, col, index));
    };
    const edgeScroll = () => {
      const d = drag, b = board.value;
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
      const d = drag!;
      const el = els.get(d.id);
      if (!el) return;
      const r = el.getBoundingClientRect();
      d.started = true;
      d.dx = d.x0 - r.left;
      d.dy = d.y0 - r.top;
      d.from = { col: colOf(d.id), index: indexIn(shown.value, d.id) };
      const ghost = el.cloneNode(true) as HTMLElement;
      ghost.removeAttribute('id');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.classList.add('m-board-ghost');
      ghost.style.width = r.width + 'px';
      ghost.style.height = r.height + 'px';
      document.body.append(ghost);
      d.ghost = ghost;
      preview.value = shown.value;
      placeholder.value = d.id;
      document.documentElement.classList.add('is-dragging-card');
      document.addEventListener('touchmove', stopTouchScroll, { passive: false });
      if (d.touch) navigator.vibrate?.(8);
      announce(`Dragging ${cardName(d.id)}.`);
      moveGhost();
      d.raf = requestAnimationFrame(edgeScroll);
    };
    const onMoveDoc = (e: PointerEvent) => {
      const d = drag;
      if (!d || e.pointerId !== d.pointerId) return;
      d.x = e.clientX;
      d.y = e.clientY;
      if (!d.started) {
        const far = Math.hypot(d.x - d.x0, d.y - d.y0) > 6;
        if (d.touch) { if (far) { clearTimeout(d.timer); endListeners(); drag = null; } return; } // that was a scroll
        if (!far) return;
        startDrag();
      }
      e.preventDefault();
      moveGhost();
      retarget();
    };
    const onUpDoc = (e: PointerEvent) => { if (drag && e.pointerId === drag.pointerId) endDrag(true); };
    const onCancelDoc = (e: PointerEvent) => { if (drag && e.pointerId === drag.pointerId) endDrag(false); };
    const onKeyDoc = (e: KeyboardEvent) => { if (drag?.started && e.key === 'Escape') { e.preventDefault(); endDrag(false); } };
    const endListeners = () => {
      document.removeEventListener('pointermove', onMoveDoc);
      document.removeEventListener('pointerup', onUpDoc);
      document.removeEventListener('pointercancel', onCancelDoc);
      document.removeEventListener('keydown', onKeyDoc);
    };
    const endDrag = (commit: boolean) => {
      const d = drag;
      drag = null;
      endListeners();
      if (!d) return;
      clearTimeout(d.timer);
      if (!d.started) return;
      cancelAnimationFrame(d.raf);
      document.removeEventListener('touchmove', stopTouchScroll);
      document.documentElement.classList.remove('is-dragging-card');
      target.value = null;
      const next = shown.value;
      if (!commit) showPreview(placed(next, d.id, d.from.col, d.from.index));
      const done = () => { d.ghost?.remove(); if (placeholder.value === d.id) placeholder.value = null; };
      swallowClick = true; // the click that follows a drag
      setTimeout(() => { swallowClick = false; }, 0);
      if (commit) settle(d.id, d.from, next);
      else { preview.value = null; announce(`Cancelled. ${cardName(d.id)} is back in ${colName(d.from.col)}.`); }
      // land the ghost on the card's place once the DOM shows it
      nextTick(() => {
        const el = els.get(d.id);
        if (reducedMotion() || !el || !d.ghost) { done(); return; }
        const r = el.getBoundingClientRect();
        d.ghost.style.transition = 'transform .18s ease, box-shadow .18s';
        d.ghost.style.transform = `translate(${r.left}px, ${r.top}px)`;
        d.ghost.classList.add('is-landing');
        setTimeout(done, 180);
      });
    };
    onBeforeUnmount(() => {
      endListeners();
      if (drag) {
        cancelAnimationFrame(drag.raf);
        clearTimeout(drag.timer);
        drag.ghost?.remove();
        document.removeEventListener('touchmove', stopTouchScroll);
        document.documentElement.classList.remove('is-dragging-card');
      }
      clearTimeout(flipTimer);
    });

    const onPointerdown = (e: PointerEvent) => {
      if (e.button !== 0 || drag || kb) return;
      const t = e.target as Element;
      const cardEl = t.closest<HTMLElement>('.m-board-card');
      if (!cardEl || cardEl.closest('[data-board]') !== board.value || cardEl.hasAttribute('data-locked') || t.closest(BOARD_SKIP)) return;
      if (cardEl.querySelector('[data-drag-handle]') && !t.closest('[data-drag-handle]')) return;
      const id = cardEl.dataset.id!;
      drag = { id, pointerId: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, touch: e.pointerType === 'touch', started: false, dx: 0, dy: 0, from: { col: '', index: 0 }, ghost: null, raf: 0, timer: 0 };
      if (drag.touch) drag.timer = window.setTimeout(() => { if (drag && !drag.started) startDrag(); }, 230);
      document.addEventListener('pointermove', onMoveDoc);
      document.addEventListener('pointerup', onUpDoc);
      document.addEventListener('pointercancel', onCancelDoc);
      document.addEventListener('keydown', onKeyDoc);
    };

    // ---------- keyboard ----------
    const focusCard = (id: string) => {
      nextTick(() => { const el = els.get(id); el?.focus({ preventScroll: true }); el?.scrollIntoView({ block: 'nearest', inline: 'nearest' }); });
    };
    const kbEnd = (commit: boolean) => {
      const k = kb!;
      kb = null;
      lifted.value = null;
      if (commit) settle(k.id, k.from, shown.value);
      else {
        showPreview(placed(shown.value, k.id, k.from.col, k.from.index));
        preview.value = null;
        announce(`Cancelled. ${cardName(k.id)} is back in ${colName(k.from.col)}.`);
      }
      focusCard(k.id);
    };
    const onCardKey = (e: KeyboardEvent, card: C) => {
      if (e.target !== e.currentTarget) return;
      if (!kb) {
        if ((e.key === ' ' || e.key === 'Enter') && !card.locked) {
          e.preventDefault();
          kb = { id: card.id, from: { col: card.column, index: indexIn(shown.value, card.id) } };
          preview.value = shown.value;
          lifted.value = card.id;
          announce(`Picked up ${cardName(card.id)} in ${colName(card.column)}. Arrow keys move it, Space drops it, Escape cancels.`);
        }
        return;
      }
      if (kb.id !== card.id) return;
      const list = shown.value;
      const col = colOf(card.id), here = inCol(list, col), i = here.findIndex((c) => c.id === card.id);
      if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); kbEnd(true); return; }
      if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') e.preventDefault(); kbEnd(false); return; }
      let tcol: string | null = null, index = i;
      const ids = props.columns.map((c) => c.id);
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

    const hasAdd = () => { const raw = vm?.vnode.props ?? {}; return 'onAdd' in raw && !!raw.onAdd; };
    const renderCardContent = (card: C) => (slots.card ? slots.card({ card }) : props.renderCard?.(card));

    const renderCol = (col: BoardColumn, showAdd: boolean) => {
      const colCards = inCol(shown.value, col.id);
      const n = colCards.length, limit = col.limit ?? 0;
      const cardEls = colCards.map((card) => (
        <div
          key={card.id}
          ref={(el: unknown) => { if (el) els.set(card.id, el as HTMLElement); }}
          class={cx('m-board-card', props.cardClassName?.(card), placeholder.value === card.id && 'is-placeholder', lifted.value === card.id && 'is-lifted', pulse.value[card.id])}
          data-id={card.id}
          data-locked={card.locked ? '' : undefined}
          tabindex={0}
          aria-roledescription={card.locked ? 'card' : 'draggable card'}
          aria-pressed={card.locked ? undefined : lifted.value === card.id ? 'true' : 'false'}
          onKeydown={(e: KeyboardEvent) => onCardKey(e, card)}
          onBlur={() => { if (kb?.id === card.id && !document.hasFocus()) kbEnd(false); }}
        >
          {renderCardContent(card)}
        </div>
      ));
      const t = target.value;
      return (
        <div
          key={col.id}
          class={cx('m-board-col', limit > 0 && n >= limit && 'is-full', limit > 0 && n > limit && 'is-over', t?.col === col.id && (t.refuse ? 'is-refusing' : 'is-target'))}
          data-column={col.id}
          data-limit={limit || undefined}
        >
          <div class="m-board-col-head">
            {col.lead ?? (col.icon ? <MIcon name={col.icon} /> : null)} <span class="m-board-col-title">{col.title}</span>{' '}
            <span class={cx('m-badge', col.countVariant && `m-badge-${col.countVariant}`)} data-count="">{limit > 0 ? `${n} / ${limit}` : String(n)}</span>
          </div>
          {props.list ? <div class="m-board-list">{cardEls}</div> : cardEls}
          {showAdd && (
            <button type="button" class="m-board-add" data-board-add="" onClick={() => emit('add', col.id)}>
              <MIcon name="plus" /> {slots.addLabel?.() ?? props.addLabel}
            </button>
          )}
        </div>
      );
    };

    return () => {
      const showAdd = hasAdd();
      // ours first, so a swallowed click never reaches an @click.capture from the parent
      const rootProps = mergeProps({
        class: 'm-board',
        'data-board': '',
        onPointerdown,
        onClickCapture: (e: MouseEvent) => {
          if (swallowClick && (e.target as Element).closest('.m-board-card')) { e.preventDefault(); e.stopImmediatePropagation(); }
        },
      }, attrs);
      return [
        <div {...rootProps} ref={board}>{props.columns.map((c) => renderCol(c, showAdd))}</div>,
        <div class="m-sr-only" aria-live="assertive">{live.value}</div>,
      ];
    };
  },
});
