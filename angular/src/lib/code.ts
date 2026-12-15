import {
  ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation,
  booleanAttribute, computed, inject, input, linkedSignal, numberAttribute, signal, viewChildren,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { codeLines, copyText, copyToClipboard, cx, highlight } from './core/core';
import { MIcon } from './icon';

export interface CodeFile { name: string; code: string; lang?: string; lines?: boolean; highlight?: string; collapse?: number; base?: string }

interface Panel { lang: string; html: string; lines: boolean; count: number; fold: number; code: string }

const trim = (t: string) => t.replace(/^\n/, '').replace(/\s+$/, '');

/**
 * <m-code-block lang="ts" filename="app.ts" dots lines highlight="10-11" [collapse]="10" [code]="src" />
 * <m-code-block [files]="[{ name: 'show.megh', lang: 'html', code }, …]" />
 * The kit's code block: highlighting (codeLines), line numbers, marked lines,
 * terminal (lang="console": copy takes only the $ commands), diff (base = inner
 * language), fold after N lines, file tabs with arrow keys, and a copy button
 * that shows is-copied for 1.2s. Extra head items (badges): <span mCodeHead>.
 */
@Component({
  selector: 'm-code-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-code-block{display:block}'],
  imports: [MIcon, NgTemplateOutlet],
  host: { '[class]': 'hostCls()' },
  template: `@if (hasHead()) {
    <div class="m-code-head">
      @if (dots()) {<span class="m-code-dots" aria-hidden="true"><i></i><i></i><i></i></span>}
      @if (files().length) {
        <nav class="m-code-tabs" role="tablist" aria-label="Files">
          @for (f of files(); track f.name; let i = $index) {
            <button #tab type="button" role="tab" [attr.aria-selected]="i === active()" [attr.tabindex]="i === active() ? 0 : -1" (click)="active.set(i)" (keydown)="onTabKey($event, i)">{{ f.name }}</button>
          }
        </nav>
      } @else if (filename()) {
        <span class="m-code-file">@if (fileIcon()) {<m-icon name="file" />} {{ filename() }}</span>
      }
      <ng-content select="[mCodeHead]" />
      @if (langLabel()) {<span class="m-code-lang">{{ langLabel() }}</span>}
      <ng-container [ngTemplateOutlet]="copyBtn" />
    </div>
  } @else {
    @if (langLabel()) {<span class="m-code-lang">{{ langLabel() }}</span>}
    <ng-container [ngTemplateOutlet]="copyBtn" />
  }
  <ng-template #copyBtn>
    @if (copy()) {
      <button type="button" class="m-btn m-btn-sm m-btn-icon m-code-copy m-tooltip" data-tip="Copy" [class.is-copied]="copied()" [attr.aria-label]="copyLabel()" (click)="doCopy()"><m-icon name="copy" /></button>
    }
  </ng-template>
  @for (p of panels(); track $index; let i = $index) {
    <pre class="m-code" [attr.data-lang]="p.lang || null" [class.has-lines]="p.lines" [class.is-collapsed]="isFolded(i)" [style.--fold]="isFolded(i) ? p.fold : null" [hidden]="i !== active()"><code [innerHTML]="p.html"></code></pre>
    @if (p.fold && p.count > p.fold + 2 && i === active()) {
      <button type="button" class="m-code-fold" [attr.aria-expanded]="!isFolded(i)" (click)="toggleFold(i, $event)">{{ isFolded(i) ? 'Show all ' + p.count + ' lines' : 'Show less' }}</button>
    }
  }`,
})
export class MCodeBlock {
  readonly code = input('');
  readonly lang = input('');
  readonly filename = input<string>();
  readonly fileIcon = input(true, { transform: booleanAttribute });
  readonly dots = input(false, { transform: booleanAttribute });
  readonly lines = input(false, { transform: booleanAttribute });
  readonly highlight = input<string>();
  readonly collapse = input(0, { transform: numberAttribute });
  /** Inner language of a diff. */
  readonly base = input<string>();
  /** Several files become tabs. */
  readonly files = input<CodeFile[]>([]);
  /** The lang badge text (default: the language; "" hides it). */
  readonly label = input<string | undefined>(undefined);
  /** Follows the page theme instead of staying dark. */
  readonly themed = input(false, { transform: booleanAttribute });
  readonly copy = input(true, { transform: booleanAttribute });
  readonly copyLabel = input('Copy code');
  /** Forces the head bar (dots / file / tabs show it anyway). */
  readonly head = input(false, { transform: booleanAttribute });

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly tabs = viewChildren<ElementRef<HTMLButtonElement>>('tab');
  protected readonly active = linkedSignal({ source: () => this.files().length, computation: () => 0 });
  protected readonly copied = signal(false);
  private readonly unfolded = signal(new Set<number>());
  private copyTimer: ReturnType<typeof setTimeout> | undefined;

  protected readonly hostCls = computed(() => cx('m-code-block', this.themed() && 'is-themed'));
  protected readonly hasHead = computed(() => this.head() || this.dots() || !!this.filename() || this.files().length > 0);

  private readonly sources = computed<CodeFile[]>(() => this.files().length
    ? this.files()
    : [{ name: '', code: this.code(), lang: this.lang(), lines: this.lines(), highlight: this.highlight(), collapse: this.collapse(), base: this.base() }]);

  protected readonly panels = computed<Panel[]>(() => this.sources().map((f) => {
    const lang = (f.lang ?? '').toLowerCase();
    const isDiff = lang === 'diff', isConsole = lang === 'console' || lang === 'terminal';
    const fold = f.collapse ?? 0;
    const needLines = !!f.lines || !!f.highlight || isDiff || isConsole || fold > 0;
    let html: string, count: number;
    if (!needLines) {
      const raw = trim(f.code);
      html = highlight(raw, lang);
      count = raw.split('\n').length;
    } else {
      const rows = codeLines(f.code, lang, { highlight: f.highlight, base: f.base });
      count = rows.length;
      html = rows.map((r) => `<span class="m-line${r.cls ? ' ' + r.cls : ''}${r.marked ? ' is-marked' : ''}">${r.html || ' '}</span>`).join('');
    }
    // Escaped text in <span class>: Angular's sanitizer keeps all of it.
    return { lang, html, lines: !!f.lines, count, fold, code: f.code };
  }));

  protected readonly langLabel = computed(() => this.label() ?? this.panels()[this.active()]?.lang ?? '');

  protected isFolded(i: number): boolean {
    const p = this.panels()[i];
    return !!p && p.fold > 0 && p.count > p.fold + 2 && !this.unfolded().has(i);
  }
  protected toggleFold(i: number, e: Event): void {
    const s = new Set(this.unfolded());
    const folding = s.has(i);
    folding ? s.delete(i) : s.add(i);
    this.unfolded.set(s);
    if (folding) (e.target as HTMLElement).previousElementSibling?.scrollIntoView({ block: 'nearest' });
  }

  protected onTabKey(e: KeyboardEvent, i: number): void {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const n = this.files().length;
    const next = (i + (e.key === 'ArrowRight' ? 1 : -1) + n) % n;
    this.active.set(next);
    this.tabs()[next]?.nativeElement.focus();
  }

  protected async doCopy(): Promise<void> {
    const p = this.panels()[this.active()];
    if (!p) return;
    if (await copyToClipboard(copyText(p.code, p.lang))) {
      this.copied.set(true);
      clearTimeout(this.copyTimer);
      this.copyTimer = setTimeout(() => this.copied.set(false), 1200);
    }
  }

  /** The element, e.g. for scrolling to it. */
  get element(): HTMLElement { return this.host.nativeElement; }
}

export const M_CODE = [MCodeBlock] as const;
