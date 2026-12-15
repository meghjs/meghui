import {
  ChangeDetectionStrategy, Component, Directive, InjectionToken, ViewEncapsulation, booleanAttribute, computed, forwardRef, inject,
  input, model, signal, type Signal,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { cx, nextId } from './core/core';
import { MIcon } from './icon';

/** What an m-field shares with the control inside it (mInput, mTextarea, mSelect and the rich inputs). */
export interface FieldContext {
  /** The message under the control (help, error or success), for aria-describedby. */
  readonly describedBy: Signal<string | null>;
  readonly invalid: Signal<boolean>;
  readonly required: Signal<boolean>;
  /** The control tells the field its id, so the label points at it. The first control wins. */
  register(id: Signal<string | null | undefined>): void;
}
export const M_FIELD = new InjectionToken<FieldContext>('MField');

/**
 * <m-field label="Email" help="We never share it" [error]="err" required>
 *   <input mInput />
 * </m-field>
 * The control gets an id (or keeps its own), the label points at it, and the control is described by the
 * help / error text and marked invalid while there is an error. [for] still overrides the label's target.
 */
@Component({
  selector: 'm-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-field{display:block}'],
  host: { class: 'm-field' },
  providers: [{ provide: M_FIELD, useExisting: forwardRef(() => MField) }],
  template: `@if (label()) {
    @if (group()) { <span class="m-label">{{ label() }}@if (required()) { <span class="m-req">*</span> }</span> }
    @else { <label class="m-label" [attr.for]="labelFor()">{{ label() }}@if (required()) { <span class="m-req">*</span> } <ng-content select="[mLabelExtra]" /></label> }
  }
  <ng-content />
  @if (error()) { <span class="m-help is-danger" role="alert" [id]="helpId">{{ error() }}</span> }
  @else if (success()) { <span class="m-help is-success" [id]="helpId">{{ success() }}</span> }
  @else if (help()) { <span class="m-help" [id]="helpId">{{ help() }}</span> }`,
})
export class MField implements FieldContext {
  readonly label = input<string>();
  readonly for = input<string>();
  readonly help = input<string>();
  readonly error = input<string | null | undefined>();
  /** A success message (.m-help.is-success). */
  readonly success = input<string | null | undefined>();
  /** Renders the label as <span> (for a group of controls). */
  readonly group = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });

  protected readonly helpId = nextId('m-field') + '-help';
  private readonly control = signal<Signal<string | null | undefined> | null>(null);
  protected readonly labelFor = computed(() => this.for() ?? this.control()?.() ?? null);
  readonly describedBy = computed(() => (this.error() || this.success() || this.help() ? this.helpId : null));
  readonly invalid = computed(() => !!this.error());
  register(id: Signal<string | null | undefined>): void { if (!this.control()) this.control.set(id); }
}

/** A native control's id and a11y inside an m-field: its own id, or one made up when a field needs it. */
export function fieldControl(own: Signal<string | null | undefined>, prefix: string) {
  const field = inject(M_FIELD, { optional: true });
  const auto = nextId(prefix);
  const id = computed(() => own() ?? (field ? auto : null));
  field?.register(id);
  return { field, id };
}

const CONTROL_HOST = {
  '[class]': 'cls()',
  '[attr.id]': 'ctl.id()',
  '[attr.aria-invalid]': 'bad() ? "true" : null',
  '[attr.aria-describedby]': 'ctl.field?.describedBy() ?? null',
  '[attr.aria-required]': 'ctl.field?.required() ? "true" : null',
};

/** <input mInput size="sm" [invalid]="…" />: works with ngModel and reactive forms as a native input. */
@Directive({ selector: 'input[mInput]', host: CONTROL_HOST })
export class MInput {
  readonly size = input<'sm' | 'lg' | undefined>();
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly valid = input(false, { transform: booleanAttribute });
  /** The id: your own, or one made up inside an m-field. */
  readonly id = input<string>();
  protected readonly ctl = fieldControl(this.id, 'm-input');
  protected readonly bad = computed(() => this.invalid() || !!this.ctl.field?.invalid());
  protected readonly cls = computed(() => cx('m-input', this.size() && `m-input-${this.size()}`, this.bad() && 'is-danger', this.valid() && 'is-success'));
}

/** <textarea mTextarea></textarea>. */
@Directive({ selector: 'textarea[mTextarea]', host: CONTROL_HOST })
export class MTextarea {
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly id = input<string>();
  protected readonly ctl = fieldControl(this.id, 'm-textarea');
  protected readonly bad = computed(() => this.invalid() || !!this.ctl.field?.invalid());
  protected readonly cls = computed(() => cx('m-textarea', this.bad() && 'is-danger'));
}

/** <select mSelect size="sm"><option>…</option></select>: the native select, kit-styled. */
@Directive({ selector: 'select[mSelect]', host: { ...CONTROL_HOST, '[attr.size]': 'null' } })
export class MSelect {
  readonly invalid = input(false, { transform: booleanAttribute });
  /** The small control (the kit's m-input-sm), as in React and Vue. Not the native list-box size. */
  readonly size = input<'sm' | undefined>();
  readonly id = input<string>();
  protected readonly ctl = fieldControl(this.id, 'm-select');
  protected readonly bad = computed(() => this.invalid() || !!this.ctl.field?.invalid());
  protected readonly cls = computed(() => cx('m-select', this.size() === 'sm' && 'm-input-sm', this.bad() && 'is-danger'));
}

/** <input type="range" mRange />. */
@Directive({ selector: 'input[mRange]', host: { class: 'm-range' } })
export class MRange {}

/** <m-input-icon icon="mail"><input mInput /></m-input-icon>: an icon inside the field. */
@Component({
  selector: 'm-input-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-input-icon{display:block}'],
  imports: [MIcon],
  host: { class: 'm-input-icon' },
  template: `<m-icon [name]="icon()" /><ng-content />`,
})
export class MInputIcon {
  readonly icon = input.required<string>();
}

/** <div mInputGroup><span mInputAddon>https://</span><input mInput /></div>. */
@Directive({ selector: '[mInputGroup]', host: { class: 'm-input-group' } })
export class MInputGroup {}

@Directive({ selector: '[mInputAddon]', host: { class: 'm-input-addon' } })
export class MInputAddon {}

@Directive()
abstract class CheckLike implements ControlValueAccessor {
  /** A bare `disabled` attribute works; the form's disabled state also applies. */
  readonly disabledInput = input(false, { alias: 'disabled', transform: booleanAttribute });
  protected readonly formDisabled = signal(false);
  readonly disabled = computed(() => this.disabledInput() || this.formDisabled());
  protected onChange: (v: unknown) => void = () => {};
  protected onTouched: () => void = () => {};
  abstract writeValue(v: unknown): void;
  registerOnChange(fn: (v: unknown) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(d: boolean): void { this.formDisabled.set(d); }
}

/**
 * <m-checkbox label="Broadcast" description="Every replica handles it" [(ngModel)]="on" />
 * or without forms: [(checked)].
 */
@Component({
  selector: 'm-checkbox',
  host: { '[attr.id]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-checkbox{display:contents}'],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MCheckbox), multi: true }],
  template: `<label [class]="cls()">
    <input type="checkbox" [id]="inputId()" [attr.name]="name() ?? null" [checked]="checked()" [indeterminate]="indeterminate()"
      [disabled]="disabled()" [attr.aria-invalid]="invalid() ? 'true' : null" (change)="toggle($event)" (blur)="onTouched()" />
    @if (description()) { <span>{{ label() }}<ng-content /><span class="m-check-desc">{{ description() }}</span></span> }
    @else { {{ label() }}<ng-content /> }
  </label>`,
})
export class MCheckbox extends CheckLike {
  readonly label = input('');
  readonly description = input<string>();
  readonly name = input<string>();
  readonly inputId = input(nextId('m-check'), { alias: 'id' });
  readonly size = input<'sm' | 'lg' | undefined>();
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly indeterminate = input(false, { transform: booleanAttribute });
  readonly checked = model(false);
  protected readonly cls = computed(() => cx('m-check', this.size() && `m-check-${this.size()}`));
  writeValue(v: unknown): void { this.checked.set(!!v); }
  protected toggle(e: Event): void {
    const on = (e.target as HTMLInputElement).checked;
    this.checked.set(on);
    this.onChange(on);
  }
}

/** <m-radio name="plan" value="pro" label="Pro" [(ngModel)]="plan" />. */
@Component({
  selector: 'm-radio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-radio{display:contents}'],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MRadio), multi: true }],
  template: `<label class="m-check">
    <input type="radio" [attr.name]="name()" [value]="value()" [checked]="selected() === value()" [disabled]="disabled()" (change)="pick()" (blur)="onTouched()" />
    @if (description()) { <span>{{ label() }}<ng-content /><span class="m-check-desc">{{ description() }}</span></span> }
    @else { {{ label() }}<ng-content /> }
  </label>`,
})
export class MRadio extends CheckLike {
  readonly name = input.required<string>();
  readonly value = input.required<string>();
  readonly label = input('');
  readonly description = input<string>();
  /** The group's current value, for use without forms: [(selected)]. */
  readonly selected = model<unknown>(undefined);
  writeValue(v: unknown): void { this.selected.set(v); }
  protected pick(): void { this.selected.set(this.value()); this.onChange(this.value()); }
}

/** <m-switch label="Email notifications" [(ngModel)]="on" /> or [(checked)]. */
@Component({
  selector: 'm-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-switch{display:contents}'],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => MSwitch), multi: true }],
  template: `<label class="m-switch">
    <input type="checkbox" role="switch" [attr.name]="name() ?? null" [checked]="checked()" [disabled]="disabled()" (change)="toggle($event)" (blur)="onTouched()" />
    <span class="m-track"></span> {{ label() }}<ng-content />
  </label>`,
})
export class MSwitch extends CheckLike {
  readonly label = input('');
  readonly name = input<string>();
  readonly checked = model(false);
  writeValue(v: unknown): void { this.checked.set(!!v); }
  protected toggle(e: Event): void {
    const on = (e.target as HTMLInputElement).checked;
    this.checked.set(on);
    this.onChange(on);
  }
}

/** <div mFieldRow>: fields side by side, stacking on phones. */
@Directive({ selector: '[mFieldRow]', host: { class: 'm-field-row' } })
export class MFieldRow {}

export const M_FORMS = [
  MField, MFieldRow, MInput, MTextarea, MSelect, MRange, MInputIcon, MInputGroup, MInputAddon, MCheckbox, MRadio, MSwitch,
] as const;

