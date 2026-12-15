import {
  ChangeDetectionStrategy, Component, DOCUMENT, Directive, ElementRef, Injector, TemplateRef, ViewEncapsulation,
  afterNextRender, booleanAttribute, computed, contentChild, inject, input, linkedSignal, model, output, signal, viewChild,
  type OnDestroy,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { MIcon } from './icon';

export interface BoardColumn {
  id: string;
  title: string;
  /** Sprite icon in the head; or `dot` (a class like "m-text-accent") for a status dot. */
  icon?: string;
  dot?: string;
  /** Work-in-progress limit: the badge shows "2 / 3" and a full column refuses drops. */
  limit?: number;
  /** Badge variant for the count, e.g. "success". */
  countVariant?: string;
}

export interface BoardCard {
  id: string;
  column: string;
  /** Read out by screen readers (defaults to title). */
  name?: string;
  title?: string;
  locked?: boolean;
  done?: boolean;
  /** Extra classes on the card, e.g. "is-active" or "is-danger". */
  class?: string;
  [key: string]: unknown;
}

export interface BoardMove {
  id: string;
  card: BoardCard;
  from: string;
  to: string;
  fromIndex: number;
  index: number;
  /** Puts the card back (call it later if the server says no). */
  revert: () => void;
}

/** <ng-template mBoardCard let-card>…</ng-template>: the inside of each card. */
@Directive({ selector: 'ng-template[mBoardCard]' })
export class MBoardCardTemplate {
  readonly template = inject<TemplateRef<{ $implicit: BoardCard }>>(TemplateRef);
}

const SKIP = 'button, a, input, select, textarea, label, summary, [contenteditable], [data-no-drag]';
const calm = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

interface DragState {
  id: string; pointer: number; x0: number; y0: number; x: number; y: number; dx: number; dy: number;
  touch: boolean; started: boolean; timer?: ReturnType<typeof setTimeout>; raf?: number; ghost?: HTMLElement;
  from: { col: string; index: number };
}

/**
 * <m-board [columns]="cols" [(cards)]="cards" [accept]="canMove" (move)="save($event)" addable (add)="newCard($event)">
 *   <ng-template mBoardCard let-card><strong>{{ card.title }}</strong></ng-template>
 * </m-board>
 * The .m-board markup of the kit. Pointer drag (ghost, edge scroll, FLIP settle,
 * WIP refusal) and keyboard (Space lifts, arrows move, Space drops, Escape
 * cancels, announced to screen readers) are ports of megh-ui-future.js. The
 * order lives in state; Angular moves the nodes. accept() may return false (or a
 * Promise of false) to put the card back.
 */
@Component({
  selector: 'm-board',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-board{display:contents}'],
  imports: [MIcon, NgTemplateOutlet],
  host: {
    '(document:pointermove)': 'onPointerMove($event)',
    '(document:pointerup)': 'onPointerUp($event, true)',
    '(document:pointercancel)': 'onPointerUp($event, false)',
    '(document:keydown)': 'onDocKey($event)',
  },
  template: `<div #board class="m-board" data-board (pointerdown)="onPointerDown($event)" (keydown)="onKey($event)" (click.capture)="onClickCapture($event)">
    @for (col of columns(); track col.id) {
      <div class="m-board-col" [attr.data-column]="col.id" [attr.data-limit]="col.limit ?? null"
        [class.is-full]="isFullCount(col)" [class.is-over]="isOver(col)" [class.is-target]="target() === col.id && !refusing()" [class.is-refusing]="target() === col.id && refusing()">
        <div class="m-board-col-head">
          @if (col.dot) { <span class="m-dot" [class]="col.dot"></span> } @else if (col.icon) { <m-icon [name]="col.icon" /> }
          <span class="m-board-col-title">{{ col.title }}</span>
          <span class="m-badge" [class]="col.countVariant ? 'm-badge-' + col.countVariant : ''">{{ countText(col) }}</span>
        </div>
        <div class="m-board-list">
          @for (card of cardsIn(col.id); track card.id) {
            <div class="m-board-card" [class]="card.class ?? ''" [attr.data-id]="card.id" tabindex="0" [attr.data-locked]="card.locked ? '' : null"
              [attr.aria-roledescription]="card.locked ? 'card' : 'draggable card'" [attr.aria-pressed]="card.locked ? null : lifted() === card.id"
              [class.is-done]="card.done" [class.is-lifted]="lifted() === card.id" [class.is-placeholder]="placeholder() === card.id">
              @if (tpl(); as t) { <ng-container [ngTemplateOutlet]="t.template" [ngTemplateOutletContext]="{ $implicit: card }" /> }
              @else { <strong>{{ card.title }}</strong> }
            </div>
          }
        </div>
        @if (addable()) { <button type="button" class="m-board-add" (click)="add.emit(col.id)"><m-icon name="plus" /> {{ addLabel() }}</button> }
      </div>
    }
  </div>
  <div class="m-sr-only" aria-live="assertive">{{ live() }}</div>`,
})
export class MBoard implements OnDestroy {
  readonly columns = input<BoardColumn[]>([]);
  readonly cards = model<BoardCard[]>([]);
  readonly addable = input(false, { transform: booleanAttribute });
  readonly addLabel = input('Add card');
  /** Return false (or a Promise of false) to refuse a move. */
  readonly accept = input<(move: Omit<BoardMove, 'revert'>) => boolean | Promise<boolean>>();
  readonly move = output<BoardMove>();
  readonly add = output<string>();

  protected readonly tpl = contentChild(MBoardCardTemplate);
  private readonly boardEl = viewChild.required<ElementRef<HTMLElement>>('board');
  private readonly injector = inject(Injector);
  private readonly doc = inject(DOCUMENT);
  /** The working order; follows [cards] and is emitted on settle. */
  private readonly order = linkedSignal(() => this.cards());
  protected readonly live = signal('');
  protected readonly lifted = signal<string | null>(null);
  protected readonly placeholder = signal<string | null>(null);
  protected readonly target = signal<string | null>(null);
  protected readonly refusing = signal(false);
  private drag: DragState | null = null;
  private kb: { id: string; from: { col: string; index: number } } | null = null;
  private flipping = false;

  protected cardsIn(col: string): BoardCard[] { return this.order().filter((c) => c.column === col); }
  private readonly counts = computed(() => {
    const m = new Map<string, number>();
    for (const c of this.order()) m.set(c.column, (m.get(c.column) ?? 0) + 1);
    return m;
  });
  protected countText(col: BoardColumn): string {
    const n = this.counts().get(col.id) ?? 0;
    return col.limit ? `${n} / ${col.limit}` : String(n);
  }
  protected isFullCount(col: BoardColumn): boolean { return !!col.limit && (this.counts().get(col.id) ?? 0) >= col.limit; }
  protected isOver(col: BoardColumn): boolean { return !!col.limit && (this.counts().get(col.id) ?? 0) > col.limit; }

  private colOf(id: string): BoardColumn | undefined { return this.columns().find((c) => c.id === id); }
  private card(id: string): BoardCard { return this.order().find((c) => c.id === id)!; }
  private nameOf(c: BoardCard): string { return c.name ?? c.title ?? 'card'; }
  private colName(id: string): string { return this.colOf(id)?.title ?? id; }
  private indexIn(id: string): number { const c = this.card(id); return this.cardsIn(c.column).findIndex((x) => x.id === id); }
  private isFull(col: string, cardId: string): boolean {
    const limit = this.colOf(col)?.limit;
    return !!limit && this.cardsIn(col).filter((c) => c.id !== cardId).length >= limit;
  }
  private el(id: string): HTMLElement | null {
    return this.boardEl().nativeElement.querySelector<HTMLElement>(`.m-board-card[data-id="${CSS.escape(id)}"]`);
  }

  /** Puts card id in column col at index (among the other cards there). */
  private placeAt(id: string, col: string, index: number): void {
    const moving = { ...this.card(id), column: col };
    const rest = this.order().filter((c) => c.id !== id);
    const inCol = rest.filter((c) => c.column === col);
    let at: number;
    if (inCol[index]) at = rest.indexOf(inCol[index]);
    else if (inCol.length) at = rest.indexOf(inCol[inCol.length - 1]) + 1;
    else at = rest.length;
    rest.splice(at, 0, moving);
    this.order.set(rest);
  }

  /** FLIP: measure, change state, and animate the cards from where they were once Angular has moved them. */
  private flip(fn: () => void, after?: () => void): void {
    const board = this.boardEl().nativeElement;
    const before = calm() ? null : new Map([...board.querySelectorAll<HTMLElement>('.m-board-card')].map((c) => [c.dataset['id']!, c.getBoundingClientRect()]));
    this.flipping = true;
    fn();
    afterNextRender(() => {
      this.flipping = false;
      after?.();
      if (!before) return;
      const moved: Array<[HTMLElement, number, number]> = [];
      for (const c of board.querySelectorAll<HTMLElement>('.m-board-card')) {
        const a = before.get(c.dataset['id']!);
        if (!a) continue;
        const b = c.getBoundingClientRect();
        const dx = a.left - b.left, dy = a.top - b.top;
        if (dx || dy) moved.push([c, dx, dy]);
      }
      for (const [c, dx, dy] of moved) { c.style.transition = 'none'; c.style.transform = `translate(${dx}px, ${dy}px)`; }
      if (!moved.length) return;
      void board.offsetWidth;
      for (const [c] of moved) { c.style.transition = 'transform .2s cubic-bezier(.2, .7, .3, 1)'; c.style.transform = ''; }
      setTimeout(() => moved.forEach(([c]) => { c.style.transition = ''; }), 220);
    }, { injector: this.injector });
  }

  private announce(text: string): void { this.live.set(text); }
  private pulse(id: string, cls: 'is-dropped' | 'is-reverted'): void {
    afterNextRender(() => {
      const c = this.el(id);
      if (!c) return;
      c.classList.remove('is-dropped', 'is-reverted');
      void c.offsetWidth;
      c.classList.add(cls);
      setTimeout(() => c.classList.remove(cls), 900);
    }, { injector: this.injector });
  }

  /** After a card lands: emit, ask accept(), and offer revert(). */
  private settle(id: string, from: { col: string; index: number }): void {
    const card = this.card(id);
    const to = card.column, index = this.indexIn(id);
    if (to === from.col && index === from.index) { this.announce(`${this.nameOf(card)} dropped where it was.`); return; }
    let reverted = false;
    const revert = () => {
      if (reverted || !this.order().some((c) => c.id === id)) return;
      reverted = true;
      this.flip(() => this.placeAt(id, from.col, from.index));
      this.cards.set(this.order());
      this.pulse(id, 'is-reverted');
      this.announce(`${this.nameOf(card)} moved back to ${this.colName(from.col)}.`);
    };
    const detail = { id, card, from: from.col, to, fromIndex: from.index, index };
    const verdict = this.accept()?.(detail);
    if (verdict === false) { revert(); return; }
    this.cards.set(this.order());
    this.move.emit({ ...detail, revert });
    this.pulse(id, 'is-dropped');
    this.announce(`${this.nameOf(card)} dropped in ${this.colName(to)}, position ${index + 1} of ${this.cardsIn(to).length}.`);
    if (verdict instanceof Promise) void verdict.then((ok) => { if (!ok) revert(); }, () => revert());
  }

  // ---------- pointer drag ----------

  protected onPointerDown(e: PointerEvent): void {
    if (e.button !== 0 || this.drag || this.kb) return;
    const t = e.target as Element;
    const el = t.closest<HTMLElement>('.m-board-card');
    if (!el || el.hasAttribute('data-locked') || t.closest(SKIP)) return;
    if (el.querySelector('[data-drag-handle]') && !t.closest('[data-drag-handle]')) return;
    const id = el.dataset['id']!;
    this.drag = { id, pointer: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, dx: 0, dy: 0, touch: e.pointerType === 'touch', started: false, from: { col: '', index: 0 } };
    if (this.drag.touch) this.drag.timer = setTimeout(() => { if (this.drag && !this.drag.started) this.start(); }, 230);
  }

  private readonly stopTouchScroll = (e: TouchEvent) => { if (this.drag?.started) e.preventDefault(); };

  private start(): void {
    const d = this.drag!;
    const el = this.el(d.id)!;
    const r = el.getBoundingClientRect();
    d.started = true;
    d.dx = d.x0 - r.left;
    d.dy = d.y0 - r.top;
    d.from = { col: this.card(d.id).column, index: this.indexIn(d.id) };
    const ghost = el.cloneNode(true) as HTMLElement; // a copy outside Angular, removed on drop
    ghost.removeAttribute('id');
    ghost.setAttribute('aria-hidden', 'true');
    ghost.classList.add('m-board-ghost');
    ghost.style.width = r.width + 'px';
    ghost.style.height = r.height + 'px';
    this.doc.body.append(ghost);
    d.ghost = ghost;
    this.placeholder.set(d.id);
    this.doc.documentElement.classList.add('is-dragging-card');
    this.doc.addEventListener('touchmove', this.stopTouchScroll, { passive: false });
    if (d.touch) navigator.vibrate?.(8);
    this.announce(`Dragging ${this.nameOf(this.card(d.id))}.`);
    this.moveGhost();
    d.raf = requestAnimationFrame(this.edgeScroll);
  }

  private moveGhost(): void {
    const d = this.drag!;
    d.ghost!.style.transform = `translate(${d.x - d.dx}px, ${d.y - d.dy}px) rotate(2deg)`;
  }

  private retarget(): void {
    const d = this.drag!;
    if (this.flipping) return; // wait for the last move to render
    const under = this.doc.elementFromPoint(d.x, d.y);
    const colEl = under?.closest<HTMLElement>('.m-board-col');
    if (!colEl || !this.boardEl().nativeElement.contains(colEl)) return;
    const col = colEl.dataset['column']!;
    const card = this.card(d.id);
    const refuse = col !== card.column && this.isFull(col, d.id);
    this.target.set(col);
    this.refusing.set(refuse);
    if (refuse || under!.closest<HTMLElement>('.m-board-card')?.dataset['id'] === d.id) return;
    const others = this.cardsIn(col).filter((c) => c.id !== d.id);
    const before = others.find((c) => { const r = this.el(c.id)?.getBoundingClientRect(); return !!r && d.y < r.top + r.height / 2; });
    const here = this.cardsIn(card.column);
    const myIndex = here.findIndex((c) => c.id === d.id);
    if (before ? card.column === col && here[myIndex + 1]?.id === before.id : card.column === col && myIndex === here.length - 1) return;
    this.flip(() => this.placeAt(d.id, col, before ? others.indexOf(before) : others.length));
  }

  private readonly edgeScroll = () => {
    const d = this.drag;
    if (!d?.started) return;
    const edge = 56, speed = (v: number) => Math.min(18, Math.ceil((edge - Math.max(v, 0)) / 3));
    const board = this.boardEl().nativeElement;
    const b = board.getBoundingClientRect();
    let moved = false;
    if (board.scrollWidth > board.clientWidth) {
      const before = board.scrollLeft;
      if (d.x < b.left + edge) board.scrollBy({ left: -speed(d.x - b.left), behavior: 'instant' });
      else if (d.x > b.right - edge) board.scrollBy({ left: speed(b.right - d.x), behavior: 'instant' });
      moved = board.scrollLeft !== before;
    }
    const y0 = scrollY;
    if (d.y < edge) scrollBy({ top: -speed(d.y), behavior: 'instant' });
    else if (d.y > innerHeight - edge) scrollBy({ top: speed(innerHeight - d.y), behavior: 'instant' });
    if (moved || scrollY !== y0) this.retarget();
    d.raf = requestAnimationFrame(this.edgeScroll);
  };

  protected onPointerMove(e: PointerEvent): void {
    const d = this.drag;
    if (!d || e.pointerId !== d.pointer) return;
    d.x = e.clientX;
    d.y = e.clientY;
    if (!d.started) {
      const far = Math.hypot(d.x - d.x0, d.y - d.y0) > 6;
      if (d.touch) { if (far) { clearTimeout(d.timer); this.drag = null; } return; } // that was a scroll
      if (!far) return;
      this.start();
    }
    e.preventDefault();
    this.moveGhost();
    this.retarget();
  }

  protected onPointerUp(e: PointerEvent, commit: boolean): void {
    if (this.drag && e.pointerId === this.drag.pointer) this.end(commit);
  }

  private end(commit: boolean): void {
    const d = this.drag!;
    this.drag = null;
    clearTimeout(d.timer);
    if (!d.started) return;
    cancelAnimationFrame(d.raf!);
    this.doc.removeEventListener('touchmove', this.stopTouchScroll);
    this.doc.documentElement.classList.remove('is-dragging-card');
    this.target.set(null);
    this.refusing.set(false);
    const land = () => {
      const done = () => { d.ghost!.remove(); this.placeholder.set(null); };
      const el = this.el(d.id);
      if (calm() || !el) { done(); return; }
      const r = el.getBoundingClientRect();
      d.ghost!.style.transition = 'transform .18s ease, box-shadow .18s';
      d.ghost!.style.transform = `translate(${r.left}px, ${r.top}px)`;
      d.ghost!.classList.add('is-landing');
      setTimeout(done, 180);
    };
    const el = this.el(d.id);
    if (el) { el.dataset['dragged'] = '1'; setTimeout(() => delete el.dataset['dragged'], 0); } // swallow the click after a drag
    if (commit) { land(); this.settle(d.id, d.from); }
    else {
      this.flip(() => this.placeAt(d.id, d.from.col, d.from.index), land);
      this.announce(`Cancelled. ${this.nameOf(this.card(d.id))} is back in ${this.colName(d.from.col)}.`);
    }
  }

  protected onClickCapture(e: Event): void {
    if ((e.target as Element).closest?.('.m-board-card[data-dragged]')) { e.preventDefault(); e.stopPropagation(); }
  }

  // ---------- keyboard ----------

  protected onDocKey(e: KeyboardEvent): void {
    if (this.drag?.started && e.key === 'Escape') { e.preventDefault(); this.end(false); }
  }

  private refocus(id: string): void {
    afterNextRender(() => {
      const c = this.el(id);
      c?.focus({ preventScroll: true });
      c?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }, { injector: this.injector });
  }

  private kbEnd(commit: boolean): void {
    const k = this.kb!;
    this.kb = null;
    this.lifted.set(null);
    if (commit) this.settle(k.id, k.from);
    else {
      this.flip(() => this.placeAt(k.id, k.from.col, k.from.index));
      this.announce(`Cancelled. ${this.nameOf(this.card(k.id))} is back in ${this.colName(k.from.col)}.`);
    }
    this.refocus(k.id);
  }

  protected onKey(e: KeyboardEvent): void {
    const el = e.target as HTMLElement;
    if (!el.classList?.contains('m-board-card')) return;
    const id = el.dataset['id']!;
    const card = this.card(id);
    if (!this.kb) {
      if ((e.key === ' ' || e.key === 'Enter') && !card.locked) {
        e.preventDefault();
        this.kb = { id, from: { col: card.column, index: this.indexIn(id) } };
        this.lifted.set(id);
        this.announce(`Picked up ${this.nameOf(card)} in ${this.colName(card.column)}. Arrow keys move it, Space drops it, Escape cancels.`);
      }
      return;
    }
    if (this.kb.id !== id) return;
    const cols = this.columns().map((c) => c.id);
    const here = this.cardsIn(card.column);
    const i = here.findIndex((c) => c.id === id);
    if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); this.kbEnd(true); return; }
    if (e.key === 'Escape' || e.key === 'Tab') { if (e.key === 'Escape') e.preventDefault(); this.kbEnd(false); return; }
    let target: string | null = null, index = i;
    if (e.key === 'ArrowUp' && i > 0) { target = card.column; index = i - 1; }
    else if (e.key === 'ArrowDown' && i < here.length - 1) { target = card.column; index = i + 1; }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      const step = e.key === 'ArrowLeft' ? -1 : 1;
      for (let c = cols.indexOf(card.column) + step; c >= 0 && c < cols.length; c += step) {
        if (!this.isFull(cols[c], id)) { target = cols[c]; index = Math.min(i, this.cardsIn(cols[c]).length); break; }
        this.announce(`${this.colName(cols[c])} is full.`);
      }
    } else if (e.key === 'Home') { target = card.column; index = 0; }
    else if (e.key === 'End') { target = card.column; index = here.length - 1; }
    if (!e.key.startsWith('Arrow') && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    if (!target) return;
    const to = target;
    this.flip(() => this.placeAt(id, to, index));
    this.refocus(id);
    const pos = this.cardsIn(to).findIndex((c) => c.id === id);
    this.announce(`${this.colName(to)}, position ${pos + 1} of ${this.cardsIn(to).length}.`);
  }

  ngOnDestroy(): void {
    if (this.drag?.ghost) this.drag.ghost.remove();
    if (this.drag?.raf) cancelAnimationFrame(this.drag.raf);
    this.doc.removeEventListener('touchmove', this.stopTouchScroll);
    this.doc.documentElement.classList.remove('is-dragging-card');
  }
}

export const M_BOARD = [MBoard, MBoardCardTemplate] as const;

