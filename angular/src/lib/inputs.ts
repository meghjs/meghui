import {
  ChangeDetectionStrategy, Component, DOCUMENT, Directive, ElementRef, Injector, ViewEncapsulation,
  afterNextRender, booleanAttribute, computed, forwardRef, inject, input, linkedSignal,
  model, numberAttribute, output, signal, viewChild, viewChildren,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import {
  STRENGTH_LABELS, checkPasswordRule, cx, fold, nextId, passwordStrength, stepValue, type PasswordRule,
} from './core/core';
import { MIcon } from './icon';
import { M_FIELD } from './forms';

const provideCva = (type: () => unknown) => ({ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(type), multi: true });

/** Shared ControlValueAccessor plumbing: disabled = the input OR the form's state. */
@Directive()
abstract class ValueControl<T> implements ControlValueAccessor {
  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });
  protected readonly formDisabled = signal(false);
  readonly isDisabled = computed(() => this.disabledInput() || this.formDisabled());
  protected onChange: (v: T) => void = () => {};
  protected onTouched: () => void = () => {};
  abstract writeValue(v: T | null): void;
  registerOnChange(fn: (v: T) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(d: boolean): void { this.formDisabled.set(d); }
}

// =====================================================================
// Searchable select: a port of meghSelect() (megh-ui-future.js).
// =====================================================================

export interface SelectOption {
  value: string;
  label: string;
  /** Grey text on the right; also searched. */
  hint?: string;
  /** Extra words to match. */
  keywords?: string;
  disabled?: boolean;
  /** Options with the same group are listed under one heading. */
  group?: string;
}

interface MsRow {
  kind: 'group' | 'option';
  label: string;
  /** option index in options() */
  i: number;
  id: string;
  group?: string;
  hidden: boolean;
  selected?: boolean;
  off?: boolean;
  pre?: string;
  mark?: string;
  post?: string;
  hint?: string;
}

/**
 * <m-search-select id="region" name="region" [options]="regions" [(ngModel)]="region" clearable placeholder="Pick a region" />
 * <m-search-select multiple [max]="2" [chips]="3" [options]="people" formControlName="owners" />
 * Renders the .m-ms markup exactly as meghSelect() builds it, with the combobox
 * and listbox ARIA, keyboard (arrows, Page, Home/End, Enter, Space, Esc,
 * type-ahead) and a hidden native <select> that posts with the form.
 * The value is a string (single) or string[] (multiple).
 */
@Component({
  selector: 'm-search-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-search-select{display:block}'],
  providers: [provideCva(() => MSearchSelect)],
  host: { '[attr.id]': 'null',
    '[class]': 'hostCls()',
    '(focusout)': 'onFocusOut($event)',
    '(document:click)': 'onDocClick($event)',
  },
  template: `
    <select class="m-ms-native" tabindex="-1" aria-hidden="true" [attr.id]="id() ?? null" [attr.name]="name() ?? null"
      [multiple]="multiple()" [required]="required()" [disabled]="isDisabled()">
      @if (!multiple()) { <option value=""></option> }
      @for (o of options(); track o.value) { <option [value]="o.value" [selected]="isSel(o.value)">{{ o.label }}</option> }
    </select>
    <div #trigger class="m-ms-trigger" role="combobox" [attr.tabindex]="isDisabled() ? -1 : 0" aria-haspopup="listbox"
      [attr.aria-expanded]="open()" [attr.aria-controls]="listId" [attr.aria-labelledby]="labelId()" [attr.aria-label]="labelId() ? null : (ariaLabel() ?? null)"
      [attr.aria-disabled]="isDisabled()" [attr.aria-required]="required() ? 'true' : null"
      (click)="onTriggerClick($event)" (keydown)="onTriggerKey($event)">
      <span class="m-ms-value">
        @if (!selectedOpts().length) { <span class="m-ms-placeholder">{{ placeholder() }}</span> }
        @else if (!multiple()) { <span>{{ selectedOpts()[0].label }}</span> }
        @else {
          @for (o of selectedOpts().slice(0, chips()); track o.value) {
            <span class="m-chip">{{ o.label }}<span class="m-chip-remove" [attr.data-ms-remove]="o.value" [title]="'Remove ' + o.label"><svg class="m-icon" width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></span></span>
          }
          @if (selectedOpts().length > chips()) { <span class="m-ms-more">+{{ selectedOpts().length - chips() }} more</span> }
        }
      </span>
    </div>
    @if (clearable()) {
      <button type="button" class="m-ms-clear" aria-label="Clear selection" [hidden]="!selectedOpts().length || isDisabled()" (click)="clearAll()"><svg class="m-icon" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg></button>
    }
    <div class="m-ms-menu" (keydown)="onMenuKey($event)">
      @if (searchable()) {
        <div class="m-ms-search"><svg class="m-icon" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 21l-4.3-4.3M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14z"/></svg><input #search type="text" [placeholder]="searchPlaceholder()" role="combobox" aria-label="Search options" aria-expanded="true" aria-autocomplete="list" [attr.aria-controls]="listId" autocomplete="off" spellcheck="false" [attr.aria-activedescendant]="activeId()" [value]="query()" (input)="onSearch($event)" /></div>
      }
      <ul #list class="m-ms-list" [id]="listId" tabindex="-1" role="listbox" [attr.aria-multiselectable]="multiple() ? 'true' : null"
        [attr.aria-labelledby]="labelId()" [attr.aria-activedescendant]="searchable() ? null : activeId()"
        (mousedown)="$event.preventDefault()" (click)="onListClick($event)" (mousemove)="onListMove($event)">
        @for (r of rows(); track r.id) {
          @if (r.kind === 'group') { <li class="m-ms-group" role="presentation" [hidden]="r.hidden">{{ r.label }}</li> }
          @else {
            <li class="m-ms-option" [id]="r.id" role="option" [attr.data-i]="r.i" [hidden]="r.hidden"
              [class.is-selected]="r.selected" [class.is-disabled]="r.off" [class.is-active]="active() === r.i"
              [attr.aria-selected]="r.selected" [attr.aria-disabled]="r.off ? 'true' : null">
              @if (multiple()) { <span class="m-ms-box"></span> }
              <span class="m-ms-text">@if (r.mark) {{{ r.pre }}<mark>{{ r.mark }}</mark>{{ r.post }}} @else {{{ r.label }}}</span>
              @if (r.hint) { <span class="m-ms-hint">{{ r.hint }}</span> }
              @if (!multiple()) { <svg class="m-icon m-ms-tick" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg> }
            </li>
          }
        }
      </ul>
      <div class="m-ms-empty" [hidden]="anyVisible()">{{ emptyText() }}</div>
      @if (multiple()) {
        <div class="m-ms-foot">
          <span class="m-ms-count" aria-live="polite">{{ countText() }}</span>
          <button type="button" class="m-btn m-btn-ghost m-btn-sm" (click)="selectAll()">Select all</button>
          <button type="button" class="m-btn m-btn-ghost m-btn-sm" (click)="clearAll(false)">Clear</button>
        </div>
      }
    </div>`,
})
export class MSearchSelect extends ValueControl<string | string[] | null> {
  readonly options = input<SelectOption[]>([]);
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly searchable = input(true, { transform: booleanAttribute });
  readonly clearable = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
  readonly placeholder = input('Select…');
  readonly searchPlaceholder = input('Search…');
  readonly emptyText = input('No matches');
  /** Most options a multiple select takes. */
  readonly max = input(Infinity, { transform: (v: unknown) => (v == null || v === '' ? Infinity : Number(v)) });
  /** Chips shown in the field before "+N more". */
  readonly chips = input(3, { transform: numberAttribute });
  /** On the hidden native select, so <label for> and form posts work. */
  readonly id = input<string>();
  readonly name = input<string>();
  readonly ariaLabel = input<string>();
  readonly size = input<'sm' | undefined>();
  /** Shows .is-danger (e.g. a failed required check). */
  readonly invalid = input(false, { transform: booleanAttribute });
  /** The value: string (single) or string[] (multiple). */
  readonly value = model<string | string[] | null>(null);

  protected readonly listId = nextId('ms') + '-list';
  protected readonly open = signal(false);
  protected readonly up = signal(false);
  protected readonly query = signal('');
  protected readonly active = signal<number | null>(null);
  protected readonly labelId = signal<string | null>(null);
  private readonly trigger = viewChild.required<ElementRef<HTMLElement>>('trigger');
  private readonly search = viewChild<ElementRef<HTMLInputElement>>('search');
  private readonly list = viewChild.required<ElementRef<HTMLElement>>('list');
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly injector = inject(Injector);
  private readonly doc = inject(DOCUMENT);

  protected readonly selectedValues = computed<string[]>(() => {
    const v = this.value();
    return v == null ? [] : Array.isArray(v) ? v : v === '' ? [] : [v];
  });
  protected readonly selectedOpts = computed(() => this.options().filter((o) => this.selectedValues().includes(o.value)));
  protected isSel(v: string): boolean { return this.selectedValues().includes(v); }

  protected readonly rows = computed<MsRow[]>(() => {
    const opts = this.options();
    const on = this.selectedValues();
    const full = this.multiple() && on.length >= this.max();
    const q = fold(this.query());
    const out: MsRow[] = [];
    let group: string | undefined;
    let groupRow: MsRow | null = null;
    opts.forEach((o, i) => {
      if (o.group !== group) {
        group = o.group;
        groupRow = group ? { kind: 'group', label: group, i: -1, id: `${this.listId}-g${i}`, hidden: true } : null;
        if (groupRow) out.push(groupRow);
      }
      const isOn = on.includes(o.value);
      const at = q ? fold(o.label).indexOf(q) : -1;
      const keys = fold(`${o.hint ?? ''} ${o.keywords ?? ''}`);
      const hidden = !!q && at < 0 && !keys.includes(q);
      const row: MsRow = {
        kind: 'option', label: o.label, i, id: `${this.listId}-o${i}`, group, hidden, hint: o.hint,
        selected: isOn, off: !!o.disabled || (full && !isOn),
      };
      if (at >= 0) { row.pre = o.label.slice(0, at); row.mark = o.label.slice(at, at + q.length); row.post = o.label.slice(at + q.length); }
      out.push(row);
      if (groupRow && !hidden) groupRow.hidden = false;
    });
    return out;
  });
  private readonly optionRows = computed(() => this.rows().filter((r) => r.kind === 'option'));
  private readonly visibleRows = computed(() => this.optionRows().filter((r) => !r.hidden && !r.off));
  protected readonly anyVisible = computed(() => this.optionRows().some((r) => !r.hidden));
  protected readonly activeId = computed(() => (this.active() == null ? null : `${this.listId}-o${this.active()}`));
  protected readonly countText = computed(() => {
    const n = this.selectedValues().length;
    return this.max() < Infinity ? `${n} of ${this.max()} selected` : `${n} selected`;
  });
  protected readonly hostCls = computed(() => cx(
    'm-ms', this.multiple() ? 'is-multiple' : 'is-single', this.size() === 'sm' && 'm-ms-sm',
    this.open() && 'is-open', this.up() && 'is-up', this.selectedValues().length > 0 && 'has-value',
    this.isDisabled() && 'is-disabled', this.invalid() && 'is-danger',
  ));

  constructor() {
    super();
    // <label for="id"> names the combobox, and a click on it focuses the trigger, as in the original.
    afterNextRender(() => {
      const id = this.id();
      const label = id ? this.doc.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(id)}"]`) : null;
      if (!label) return;
      label.id ||= `${this.listId}-label`;
      this.labelId.set(label.id);
      label.addEventListener('click', (e) => { e.preventDefault(); this.trigger().nativeElement.focus(); });
    });
  }

  writeValue(v: string | string[] | null): void { this.value.set(v); }

  private commit(next: string[]): void {
    const v = this.multiple() ? next : (next[0] ?? null);
    this.value.set(v);
    this.onChange(v);
  }

  openMenu(): void {
    if (this.isDisabled() || this.open()) return;
    this.query.set('');
    const r = this.trigger().nativeElement.getBoundingClientRect();
    const below = innerHeight - r.bottom;
    this.up.set(below < 340 && r.top > below);
    this.open.set(true);
    afterNextRender(() => {
      (this.search()?.nativeElement ?? this.list().nativeElement).focus({ preventScroll: true });
      const first = this.optionRows().find((row) => row.selected && !row.off);
      this.setActive(first ?? this.visibleRows()[0]);
    }, { injector: this.injector });
  }

  closeMenu(refocus: boolean): void {
    if (!this.open()) return;
    this.open.set(false);
    this.query.set('');
    this.active.set(null);
    this.onTouched();
    if (refocus) this.trigger().nativeElement.focus();
  }

  private setActive(row: MsRow | undefined, scroll = true): void {
    this.active.set(row ? row.i : null);
    if (!row || !scroll) return;
    afterNextRender(() => {
      const list = this.list().nativeElement;
      const li = list.querySelector<HTMLElement>(`#${CSS.escape(row.id)}`);
      if (!li) return;
      const { offsetTop: top, offsetHeight: h } = li;
      if (top < list.scrollTop) list.scrollTop = top - 4;
      else if (top + h > list.scrollTop + list.clientHeight) list.scrollTop = top + h - list.clientHeight + 4;
    }, { injector: this.injector });
  }

  private move(d: number): void {
    const v = this.visibleRows();
    if (!v.length) return;
    const i = v.findIndex((r) => r.i === this.active());
    this.setActive(v[i < 0 ? (d > 0 ? 0 : v.length - 1) : Math.min(v.length - 1, Math.max(0, i + d))]);
  }

  private choose(row: MsRow | undefined): void {
    if (!row || row.off) return;
    const value = this.options()[row.i].value;
    if (this.multiple()) {
      const on = this.selectedValues();
      this.commit(on.includes(value) ? on.filter((x) => x !== value) : [...on, value]);
      this.setActive(row, false);
    } else {
      this.commit([value]);
      this.closeMenu(true);
    }
  }

  protected onTriggerClick(e: MouseEvent): void {
    const rm = (e.target as Element).closest<HTMLElement>('[data-ms-remove]');
    if (rm) {
      e.stopPropagation();
      const o = this.options().find((x) => x.value === rm.dataset['msRemove']);
      if (o && !o.disabled) this.commit(this.selectedValues().filter((x) => x !== o.value));
      return;
    }
    this.open() ? this.closeMenu(true) : this.openMenu();
  }

  protected onTriggerKey(e: KeyboardEvent): void {
    if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) { e.preventDefault(); this.openMenu(); }
    else if (e.key === 'Backspace' && this.multiple()) {
      const last = this.selectedOpts().filter((o) => !o.disabled).at(-1);
      if (last) this.commit(this.selectedValues().filter((x) => x !== last.value));
    } else if (this.searchable() && e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      this.openMenu();
      this.query.set(e.key);
      this.setActive(this.visibleRows()[0]);
    }
  }

  protected onMenuKey(e: KeyboardEvent): void {
    const t = e.target as Element;
    if (t.closest('.m-ms-foot') && e.key !== 'Escape' && e.key !== 'Tab') return;
    const inSearch = t === this.search()?.nativeElement;
    const row = this.optionRows().find((r) => r.i === this.active());
    switch (e.key) {
      case 'ArrowDown': e.preventDefault(); this.move(1); break;
      case 'ArrowUp': e.preventDefault(); this.move(-1); break;
      case 'PageDown': e.preventDefault(); this.move(8); break;
      case 'PageUp': e.preventDefault(); this.move(-8); break;
      case 'Home': if (!inSearch) { e.preventDefault(); this.setActive(this.visibleRows()[0]); } break;
      case 'End': if (!inSearch) { e.preventDefault(); this.setActive(this.visibleRows().at(-1)); } break;
      case 'Enter': e.preventDefault(); this.choose(row); break;
      case ' ': if (!inSearch) { e.preventDefault(); this.choose(row); } break;
      case 'Escape': e.preventDefault(); e.stopPropagation(); this.closeMenu(true); break;
      case 'Tab': this.closeMenu(false); break;
    }
  }

  protected onSearch(e: Event): void {
    this.query.set((e.target as HTMLInputElement).value.trim());
    this.setActive(this.visibleRows()[0]);
  }

  private rowOf(e: Event): MsRow | undefined {
    const li = (e.target as Element).closest<HTMLElement>('.m-ms-option');
    return li ? this.optionRows().find((r) => r.i === Number(li.dataset['i'])) : undefined;
  }
  protected onListClick(e: MouseEvent): void { this.choose(this.rowOf(e)); }
  protected onListMove(e: MouseEvent): void {
    const row = this.rowOf(e);
    if (row && !row.off && row.i !== this.active()) this.setActive(row, false);
  }

  protected selectAll(): void {
    const on = [...this.selectedValues()];
    for (const r of this.optionRows()) {
      if (on.length >= this.max()) break;
      const v = this.options()[r.i].value;
      if (!r.hidden && !on.includes(v) && !this.options()[r.i].disabled) on.push(v);
    }
    this.commit(on);
  }

  protected clearAll(refocus = true): void {
    // disabled options keep their state, as in the original
    this.commit(this.selectedOpts().filter((o) => o.disabled).map((o) => o.value));
    if (refocus) this.trigger().nativeElement.focus();
  }

  protected onFocusOut(e: FocusEvent): void {
    const to = e.relatedTarget as Node | null;
    if (to && !this.host.contains(to)) this.closeMenu(false);
  }
  protected onDocClick(e: Event): void {
    if (this.open() && !this.host.contains(e.target as Node)) this.closeMenu(false);
  }
}

// =====================================================================
// Chip input (tags)
// =====================================================================

/**
 * <m-chip-input id="tags" placeholder="Add a tag" [(ngModel)]="tags" />
 * Enter or comma adds, Backspace on an empty field removes the last, × removes one.
 */
@Component({
  selector: 'm-chip-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-chip-input{display:flex}'],
  imports: [MIcon],
  providers: [provideCva(() => MChipInput)],
  host: { '[attr.id]': 'null', class: 'm-chip-input', '[class.is-disabled]': 'isDisabled()', '(click)': 'focusField($event)' },
  template: `@for (t of value(); track $index) {
      <span class="m-chip">{{ t }} @if (!isDisabled()) {<button type="button" class="m-chip-remove" [attr.aria-label]="'Remove ' + t" (click)="remove($index)"><m-icon name="x" /></button>}</span>
    }
    <input #field [attr.id]="fieldId()" [placeholder]="placeholder()" [disabled]="isDisabled()" [attr.aria-label]="ariaLabel() ?? null"
      [attr.aria-describedby]="mField?.describedBy() ?? null" [attr.aria-invalid]="mField?.invalid() ? 'true' : null"
      (keydown)="onKey($event)" (blur)="onBlur()" />
    @if (name()) { <input type="hidden" [attr.name]="name()" [value]="value().join(',')" /> }`,
})
export class MChipInput extends ValueControl<string[]> {
  readonly value = model<string[]>([]);
  readonly placeholder = input('');
  readonly inputId = input<string | undefined>(undefined, { alias: 'id' });
  readonly name = input<string>();
  readonly ariaLabel = input<string>();
  /** Refuse duplicates (default true). */
  readonly unique = input(true, { transform: booleanAttribute });
  private readonly field = viewChild.required<ElementRef<HTMLInputElement>>('field');
  /** The surrounding m-field: its label points at the text box. */
  protected readonly mField = inject(M_FIELD, { optional: true });
  private readonly autoId = nextId('m-chips');
  protected readonly fieldId = computed(() => this.inputId() ?? (this.mField ? this.autoId : null));
  constructor() { super(); this.mField?.register(this.fieldId); }

  writeValue(v: string[] | null): void { this.value.set(v ?? []); }
  private set(next: string[]): void { this.value.set(next); this.onChange(next); }

  add(text: string): void {
    const t = text.trim();
    if (!t || (this.unique() && this.value().includes(t))) return;
    this.set([...this.value(), t]);
  }
  remove(i: number): void { this.set(this.value().filter((_, k) => k !== i)); this.field().nativeElement.focus(); }

  protected onKey(e: KeyboardEvent): void {
    const el = e.target as HTMLInputElement;
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      this.add(el.value);
      el.value = '';
    } else if (e.key === 'Backspace' && !el.value && this.value().length) {
      this.set(this.value().slice(0, -1));
    }
  }
  protected onBlur(): void {
    const el = this.field().nativeElement;
    if (el.value.trim()) { this.add(el.value); el.value = ''; }
    this.onTouched();
  }
  protected focusField(e: Event): void { if (e.target === e.currentTarget) this.field().nativeElement.focus(); }
}

// =====================================================================
// Password: reveal, strength meter, rule list
// =====================================================================

/** The meter and its label, as siblings (no wrapper), like the kit: <m-strength [value]="pw" />. */
@Component({
  selector: 'm-strength',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-strength{display:contents}'],
  template: `<div class="m-strength" [attr.id]="meterId() ?? null" [attr.data-level]="level()"><i></i><i></i><i></i><i></i></div>@if (showLabel()) {<div class="m-strength-label"><span>{{ caption() }}</span><span aria-live="polite">{{ value() ? labels[level()] : '' }}</span></div>}`,
})
export class MStrength {
  readonly value = input('');
  readonly showLabel = input(true, { transform: booleanAttribute });
  readonly caption = input('Strength');
  readonly meterId = input<string>();
  protected readonly level = computed(() => passwordStrength(this.value()));
  protected readonly labels = STRENGTH_LABELS;
}

export interface PasswordRuleItem { rule: PasswordRule; text: string; }

/** <ul class="m-req-list">: <m-req-list [rules]="rules" [value]="pw" [matchValue]="confirm" />. */
@Component({
  selector: 'm-req-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-req-list{display:contents}'],
  template: `<ul class="m-req-list" [class.is-stacked]="stacked()">
    @for (r of state(); track r.text) { <li [class.is-met]="r.met" [attr.aria-label]="r.text + ': ' + (r.met ? 'done' : 'not yet')">{{ r.text }}</li> }
  </ul>`,
})
export class MReqList {
  readonly stacked = input(false, { transform: booleanAttribute });
  readonly rules = input<PasswordRuleItem[]>([]);
  readonly value = input('');
  readonly matchValue = input('');
  protected readonly state = computed(() => this.rules().map((r) => ({ ...r, met: checkPasswordRule(r.rule, this.value(), this.matchValue()) })));
}

/**
 * <m-password-input id="pw" [(ngModel)]="pw" strength [rules]="rules" />
 * The .m-input-action field with a reveal button, plus the optional meter and rules.
 */
@Component({
  selector: 'm-password-input',
  host: { '[attr.id]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-password-input{display:contents}'],
  imports: [MIcon, MStrength, MReqList],
  providers: [provideCva(() => MPasswordInput)],
  template: `<div class="m-input-action">
      <input class="m-input" [class.is-danger]="bad()" [attr.aria-invalid]="bad() ? 'true' : null" [attr.aria-describedby]="mField?.describedBy() ?? null" [id]="fieldId()" [attr.name]="name() ?? null" [type]="shown() ? 'text' : 'password'"
        [attr.autocomplete]="autocomplete()" [placeholder]="placeholder()" [required]="required()" [attr.minlength]="minlength() ?? null"
        [disabled]="isDisabled()" [value]="value()" (input)="onInput($event)" (blur)="onTouched()" />
      <button type="button" class="m-input-action-btn" [attr.aria-pressed]="shown()" [attr.aria-label]="shown() ? 'Hide password' : 'Show password'" [attr.aria-controls]="fieldId()" (click)="shown.set(!shown())"><m-icon name="eye" svgClass="m-icon-on" /><m-icon name="eye-off" svgClass="m-icon-off" /></button>
    </div>
    @if (strength()) {
      <!-- with rules below, the kit groups meter + label in a plain <div>; alone they sit in the field directly -->
      @if (rules().length) { <div><m-strength [value]="value()" /></div> } @else { <m-strength [value]="value()" /> }
    }
    @if (rules().length) { <m-req-list [rules]="rules()" [value]="value()" [matchValue]="matchValue()" [stacked]="stackedRules()" /> }`,
})
export class MPasswordInput extends ValueControl<string> {
  readonly value = model('');
  readonly inputId = input<string | undefined>(undefined, { alias: 'id' });
  readonly name = input<string>();
  readonly placeholder = input('');
  readonly autocomplete = input('current-password');
  readonly required = input(false, { transform: booleanAttribute });
  readonly minlength = input<number | undefined>();
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly strength = input(false, { transform: booleanAttribute });
  readonly rules = input<PasswordRuleItem[]>([]);
  /** Compared by the 'match' rule (the other password field). */
  readonly matchValue = input('');
  readonly stackedRules = input(false, { transform: booleanAttribute });
  protected readonly shown = signal(false);
  private readonly autoId = nextId('m-pw');
  protected readonly fieldId = computed(() => this.inputId() ?? this.autoId);
  /** The surrounding m-field: its label points at the input, and its error marks it invalid. */
  protected readonly mField = inject(M_FIELD, { optional: true });
  protected readonly bad = computed(() => this.invalid() || !!this.mField?.invalid());
  constructor() { super(); this.mField?.register(this.fieldId); }
  writeValue(v: string | null): void { this.value.set(v ?? ''); }
  protected onInput(e: Event): void { const v = (e.target as HTMLInputElement).value; this.value.set(v); this.onChange(v); }
}

// =====================================================================
// One-time code
// =====================================================================

/**
 * <m-otp [length]="6" [separator]="3" name="code" [(ngModel)]="code" (complete)="verify($event)" />
 * Auto-advance, paste or autofill fills every box, Backspace goes back, arrows move.
 */
@Component({
  selector: 'm-otp',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-otp{display:flex}'],
  providers: [provideCva(() => MOtp)],
  host: { class: 'm-otp', '[class.is-danger]': 'invalid() && !edited()', role: 'group', '[attr.aria-label]': 'ariaLabel()' },
  template: `@for (c of boxes(); track $index) {
      @if (separator() && $index === separator()) { <span class="m-otp-sep" aria-hidden="true">–</span> }
      <input #box [attr.inputmode]="numeric() ? 'numeric' : null" [attr.pattern]="numeric() ? '[0-9]*' : null" maxlength="1"
        [attr.autocomplete]="$index === 0 ? 'one-time-code' : 'off'" [attr.aria-label]="'Digit ' + ($index + 1)"
        [disabled]="isDisabled()" [value]="c" (input)="onInput($index, $event)" (paste)="onPaste($index, $event)"
        (keydown)="onKey($index, $event)" (focus)="select($event)" (blur)="onTouched()" />
    }
    @if (name()) { <input type="hidden" [attr.name]="name()" [value]="code()" /> }`,
})
export class MOtp extends ValueControl<string> {
  readonly length = input(6, { transform: numberAttribute });
  /** A dash after this many boxes (0 = none). */
  readonly separator = input(0, { transform: numberAttribute });
  readonly name = input<string>();
  readonly numeric = input(true, { transform: booleanAttribute });
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly ariaLabel = input('Verification code');
  readonly value = model('');
  /** Fires with the code once every box is filled. */
  readonly complete = output<string>();
  /** Typing clears the error state, as the original does. */
  protected readonly edited = linkedSignal({ source: this.invalid, computation: () => false });
  private readonly inputs = viewChildren<ElementRef<HTMLInputElement>>('box');
  protected readonly boxes = computed(() => Array.from({ length: this.length() }, (_, i) => this.value()[i] ?? ''));
  protected readonly code = computed(() => this.value().slice(0, this.length()));

  writeValue(v: string | null): void { this.value.set((v ?? '').slice(0, this.length())); }

  private els(): HTMLInputElement[] { return this.inputs().map((r) => r.nativeElement); }
  private sync(): void {
    const code = this.els().map((i) => i.value).join('');
    this.value.set(code);
    this.edited.set(true);
    this.onChange(code);
    if (code.length === this.length()) {
      // A finished code is checked again: show [invalid] once more, even when it stayed true
      // (a second wrong code). Typing after that hides it until the next finished code.
      this.edited.set(false);
      this.complete.emit(code);
    }
  }
  private fill(from: number, text: string): void {
    const boxes = this.els();
    let i = from;
    for (const ch of text.replace(/\s+/g, '').split('')) { if (i >= boxes.length) break; boxes[i++].value = ch; }
    boxes[Math.min(i, boxes.length - 1)].focus();
    this.sync();
  }
  protected onInput(i: number, e: Event): void {
    const box = e.target as HTMLInputElement;
    const v = box.value;
    if (v.length > 1) { box.value = ''; this.fill(i, v); return; } // autofill drops the whole code in one box
    if (v) { const next = this.els()[i + 1]; next?.focus(); next?.select(); }
    this.sync();
  }
  protected onPaste(i: number, e: ClipboardEvent): void { e.preventDefault(); this.fill(i, e.clipboardData?.getData('text') ?? ''); }
  protected onKey(i: number, e: KeyboardEvent): void {
    const boxes = this.els();
    const box = boxes[i];
    if (e.key === 'Backspace' && !box.value && i > 0) { e.preventDefault(); boxes[i - 1].value = ''; boxes[i - 1].focus(); this.sync(); }
    else if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); boxes[i - 1].focus(); }
    else if (e.key === 'ArrowRight' && i < boxes.length - 1) { e.preventDefault(); boxes[i + 1].focus(); }
  }
  protected select(e: Event): void { (e.target as HTMLInputElement).select(); }
  /** Clears the boxes and focuses the first. */
  reset(): void { this.value.set(''); this.edited.set(false); this.onChange(''); queueMicrotask(() => this.els()[0]?.focus()); }
}

// =====================================================================
// Stepper
// =====================================================================

/** <m-stepper [min]="1" [max]="5" [(ngModel)]="qty" ariaLabel="Quantity" />: − / + around a number input. */
@Component({
  selector: 'm-stepper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-stepper{display:inline-flex}'],
  imports: [MIcon],
  providers: [provideCva(() => MStepper)],
  host: { class: 'm-stepper' },
  template: `<button type="button" [attr.aria-label]="decLabel()" [disabled]="isDisabled() || atMin()" (click)="step(-1)"><m-icon name="minus" /></button>
    <input type="number" [attr.min]="min() ?? null" [attr.max]="max() ?? null" [attr.step]="stepSize()" [attr.name]="name() ?? null"
      [attr.aria-label]="ariaLabel()" [disabled]="isDisabled()" [value]="value()" (input)="onInput($event)" (blur)="onTouched()" />
    <button type="button" [attr.aria-label]="incLabel()" [disabled]="isDisabled() || atMax()" (click)="step(1)"><m-icon name="plus" /></button>`,
})
export class MStepper extends ValueControl<number> {
  readonly value = model(0);
  readonly min = input<number | undefined>();
  readonly max = input<number | undefined>();
  readonly stepSize = input(1, { alias: 'step', transform: numberAttribute });
  readonly name = input<string>();
  readonly ariaLabel = input('Quantity');
  readonly decLabel = input('Fewer');
  readonly incLabel = input('More');
  protected readonly atMin = computed(() => this.min() != null && this.value() <= this.min()!);
  protected readonly atMax = computed(() => this.max() != null && this.value() >= this.max()!);
  writeValue(v: number | null): void { this.value.set(Number(v) || 0); }
  private set(v: number): void { this.value.set(v); this.onChange(v); }
  step(dir: number): void { this.set(stepValue(this.value(), dir, this.stepSize(), this.min(), this.max())); }
  protected onInput(e: Event): void { this.set(Number((e.target as HTMLInputElement).value) || 0); }
}

// =====================================================================
// Pressed toggles (data-press / data-press-group)
// =====================================================================

/** Groups toggles so only one stays pressed: <div mToggleGroup [(value)]="color"> <button mToggle value="blue"> … */
@Directive({
  selector: '[mToggleGroup]',
  providers: [provideCva(() => MToggleGroup)],
  host: { role: 'group' },
})
export class MToggleGroup implements ControlValueAccessor {
  readonly value = model<string | null>(null);
  private onChange: (v: string | null) => void = () => {};
  private onTouched: () => void = () => {};
  select(v: string | null): void { this.value.set(v); this.onChange(v); this.onTouched(); }
  writeValue(v: string | null): void { this.value.set(v); }
  registerOnChange(fn: (v: string | null) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
}

/**
 * <button mToggle [(pressed)]="saved" aria-label="Save">: toggles aria-pressed.
 * Inside mToggleGroup give it a value; the group keeps one pressed.
 * iconOn / iconOff render .m-icon-on / .m-icon-off for a two-icon toggle.
 */
@Component({
  selector: 'button[mToggle], button[mToggleButton]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MIcon],
  host: { type: 'button', '[attr.aria-pressed]': 'isPressed()', '(click)': 'toggle($event)' },
  template: `@if (iconOff()) { <m-icon [name]="iconOff()!" svgClass="m-icon-off" /> }@if (iconOn()) { <m-icon [name]="iconOn()!" svgClass="m-icon-on" /> }<ng-content />`,
})
export class MToggle {
  readonly pressed = input(false, { transform: booleanAttribute });
  readonly pressedChange = output<boolean>();
  readonly value = input<string>();
  readonly iconOn = input<string>();
  readonly iconOff = input<string>();
  private readonly group = inject(MToggleGroup, { optional: true });
  private readonly own = linkedSignal(() => this.pressed());
  protected readonly isPressed = computed(() => (this.group && this.value() != null ? this.group.value() === this.value() : this.own()));
  constructor() {
    // A group with no value yet takes its initially pressed member.
    afterNextRender(() => { if (this.group && this.value() != null && this.pressed() && this.group.value() == null) this.group.value.set(this.value()!); });
  }
  protected toggle(e: Event): void {
    e.preventDefault();
    if (this.group && this.value() != null) { this.group.select(this.value()!); this.pressedChange.emit(true); return; }
    this.own.set(!this.own());
    this.pressedChange.emit(this.own());
  }
}

// =====================================================================
// Rating
// =====================================================================

/**
 * <m-rating [value]="4.6" />: read-only stars (role="img", "4.6 out of 5").
 * Interactive with [interactive] or a form binding: arrow keys, Home/End, click a star.
 */
@Component({
  selector: 'm-rating',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-rating{display:contents}'],
  providers: [provideCva(() => MRating)],
  template: `@if (isInteractive()) {
      <span class="m-rating" [style.--value]="current()" [style.--size]="size() ?? null" role="slider" tabindex="0" [attr.aria-label]="label()"
        aria-valuemin="0" [attr.aria-valuemax]="max()" [attr.aria-valuenow]="current()" [attr.aria-valuetext]="current() + ' out of ' + max()"
        [attr.aria-disabled]="isDisabled() || null" style="cursor:pointer" (click)="onClick($event)" (keydown)="onKey($event)" (blur)="onTouched()"></span>
    } @else {
      <span class="m-rating" [style.--value]="current()" [style.--size]="size() ?? null" role="img" [attr.aria-label]="current() + ' out of ' + max()"></span>
    }`,
})
export class MRating extends ValueControl<number> {
  readonly value = model(0);
  readonly max = input(5, { transform: numberAttribute });
  /** CSS size of one star, e.g. "16px". */
  readonly size = input<string>();
  readonly interactive = input(false, { transform: booleanAttribute });
  readonly label = input('Rating');
  private bound = false;
  protected readonly current = computed(() => this.value());
  protected readonly isInteractive = computed(() => this.interactive() || this.boundSig());
  private readonly boundSig = signal(false);
  writeValue(v: number | null): void { this.value.set(Number(v) || 0); }
  override registerOnChange(fn: (v: number) => void): void { super.registerOnChange(fn); this.bound = true; this.boundSig.set(this.bound); }
  private set(v: number): void {
    if (this.isDisabled()) return;
    const r = Math.max(0, Math.min(this.max(), v));
    this.value.set(r);
    this.onChange(r);
  }
  protected onClick(e: MouseEvent): void {
    const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
    this.set(Math.ceil(((e.clientX - r.left) / r.width) * this.max()));
  }
  protected onKey(e: KeyboardEvent): void {
    const map: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
    if (e.key in map) { e.preventDefault(); this.set(Math.round(this.value()) + map[e.key]); }
    else if (e.key === 'Home') { e.preventDefault(); this.set(0); }
    else if (e.key === 'End') { e.preventDefault(); this.set(this.max()); }
  }
}

// =====================================================================
// Selectable card, check list, drop zone
// =====================================================================

/** <div mCheckList [inline]>: a stack (or row) of choices. */
@Directive({ selector: '[mCheckList]', host: { class: 'm-check-list', '[class.is-inline]': 'inline()' } })
export class MCheckList {
  readonly inline = input(false, { transform: booleanAttribute });
}

/**
 * <m-check-card type="radio" name="plan" value="team" title="Team" description="5 workers" meta="$29" [(ngModel)]="plan" />
 * A selectable card around a radio (value = the chosen value) or checkbox (value = boolean).
 */
@Component({
  selector: 'm-check-card',
  host: { '[attr.title]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-check-card{display:contents}'],
  providers: [provideCva(() => MCheckCard)],
  template: `<label class="m-check-card">
    <input [type]="type()" [attr.name]="name() ?? null" [value]="value() ?? 'on'" [checked]="isChecked()" [disabled]="isDisabled()" (change)="onChangeEvt($event)" (blur)="onTouched()" />
    <span><strong>{{ title() }}</strong>@if (description()) {<span class="m-muted m-text-sm">{{ description() }}</span>}<ng-content /></span>
    @if (meta()) { <span class="m-check-meta">{{ meta() }}</span> }
  </label>`,
})
export class MCheckCard extends ValueControl<unknown> {
  readonly type = input<'radio' | 'checkbox'>('radio');
  readonly name = input<string>();
  readonly value = input<string>();
  readonly title = input('');
  readonly description = input<string>();
  readonly meta = input<string>();
  readonly checked = input(false, { transform: booleanAttribute });
  readonly checkedChange = output<boolean>();
  private readonly model = linkedSignal<unknown>(() => (this.type() === 'radio' ? (this.checked() ? this.value() : undefined) : this.checked()));
  protected readonly isChecked = computed(() => (this.type() === 'radio' ? this.model() === this.value() : !!this.model()));
  writeValue(v: unknown): void { this.model.set(v); }
  protected onChangeEvt(e: Event): void {
    const on = (e.target as HTMLInputElement).checked;
    const v = this.type() === 'radio' ? this.value() : on;
    this.model.set(v);
    this.onChange(v);
    this.checkedChange.emit(on);
  }
}

/**
 * <m-dropzone accept=".csv" title="Drop a CSV here" hint=".csv up to 10 MB" (files)="pick($event)" />
 * A label around a file input; dragging a file over it adds .is-dragover.
 */
@Component({
  selector: 'm-dropzone',
  host: { '[attr.title]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-dropzone{display:contents}'],
  imports: [MIcon],
  template: `<label class="m-dropzone" [class.is-compact]="compact()" [class.is-dragover]="over()" (dragenter)="drag($event, true)" (dragover)="drag($event, true)" (dragleave)="over.set(false)" (drop)="drop($event)">
    <m-icon [name]="icon()" />
    <span><strong>{{ title() }}</strong> {{ text() }}</span>
    @if (hint()) { <span class="m-text-xs m-mono">{{ hint() }}</span> }
    <ng-content />
    <input #file type="file" [attr.accept]="accept() ?? null" [multiple]="multiple()" [attr.name]="name() ?? null" (change)="picked($event)" />
  </label>`,
})
export class MDropzone {
  readonly icon = input('upload');
  readonly title = input('Drop a file here');
  readonly text = input('or click to choose one');
  readonly hint = input<string>();
  readonly accept = input<string>();
  readonly multiple = input(false, { transform: booleanAttribute });
  readonly name = input<string>();
  /** The one-line zone (.is-compact), e.g. for attachments in a form. */
  readonly compact = input(false, { transform: booleanAttribute });
  readonly files = output<File[]>();
  protected readonly over = signal(false);
  private readonly file = viewChild.required<ElementRef<HTMLInputElement>>('file');
  protected drag(e: DragEvent, on: boolean): void { e.preventDefault(); this.over.set(on); }
  protected drop(e: DragEvent): void {
    e.preventDefault();
    this.over.set(false);
    const list = e.dataTransfer?.files;
    if (!list?.length) return;
    this.file().nativeElement.files = list;
    this.files.emit([...list]);
  }
  protected picked(e: Event): void {
    const list = (e.target as HTMLInputElement).files;
    if (list?.length) this.files.emit([...list]);
  }
}

export const M_INPUTS = [
  MSearchSelect, MChipInput, MStrength, MReqList, MPasswordInput, MOtp, MStepper, MToggleGroup, MToggle, MRating,
  MCheckList, MCheckCard, MDropzone,
] as const;

