import {
  ChangeDetectionStrategy, Component, Directive, ViewEncapsulation, booleanAttribute, computed, forwardRef, input, model,
} from '@angular/core';
import { NG_VALUE_ACCESSOR, type ControlValueAccessor } from '@angular/forms';
import { cx, nextId } from './core/core';
import { MIcon } from './icon';

/**
 * <m-field label="Email" for="email" help="We never share it" [error]="err" [required]="true">
 *   <input mInput id="email" />
 * </m-field>
 */
@Component({
  selector: 'm-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-field{display:block}'],
  host: { class: 'm-field' },
  template: `@if (label()) {
    @if (group()) { <span class="m-label">{{ label() }}@if (required()) { <span class="m-req">*</span> }</span> }
    @else { <label class="m-label" [attr.for]="for() ?? null">{{ label() }}@if (required()) { <span class="m-req">*</span> }<ng-content select="[mLabelExtra]" /></label> }
  }
  <ng-content />
  @if (error()) { <span class="m-help is-danger" role="alert">{{ error() }}</span> }
  @else if (success()) { <span class="m-help is-success">{{ success() }}</span> }
  @else if (help()) { <span class="m-help">{{ help() }}</span> }`,
})
export class MField {
  readonly label = input<string>();
  readonly for = input<string>();
  readonly help = input<string>();
  readonly error = input<string | null | undefined>();
  /** A success message (.m-help.is-success). */
  readonly success = input<string | null | undefined>();
  /** Renders the label as <span> (for a group of controls). */
  readonly group = input(false, { transform: booleanAttribute });
  readonly required = input(false, { transform: booleanAttribute });
}

/** <input mInput size="sm" [invalid]="…" />: works with ngModel and reactive forms as a native input. */
@Directive({
  selector: 'input[mInput]',
  host: { '[class]': 'cls()', '[attr.aria-invalid]': 'invalid() ? "true" : null' },
})
export class MInput {
  readonly size = input<'sm' | 'lg' | undefined>();
  readonly invalid = input(false, { transform: booleanAttribute });
  readonly valid = input(false, { transform: booleanAttribute });
  protected readonly cls = computed(() => cx('m-input', this.size() && `m-input-${this.size()}`, this.invalid() && 'is-danger', this.valid() && 'is-success'));
}

/** <textarea mTextarea></textarea>. */
@Directive({
  selector: 'textarea[mTextarea]',
  host: { '[class]': 'cls()', '[attr.aria-invalid]': 'invalid() ? "true" : null' },
})
export class MTextarea {
  readonly invalid = input(false, { transform: booleanAttribute });
  protected readonly cls = computed(() => cx('m-textarea', this.invalid() && 'is-danger'));
}

/** <select mSelect><option>…</option></select>: the native select, kit-styled. */
@Directive({
  selector: 'select[mSelect]',
  host: { '[class]': 'cls()', '[attr.aria-invalid]': 'invalid() ? "true" : null' },
})
export class MSelect {
  readonly invalid = input(false, { transform: booleanAttribute });
  protected readonly cls = computed(() => cx('m-select', this.invalid() && 'is-danger'));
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
  readonly disabled = model(false);
  protected onChange: (v: unknown) => void = () => {};
  protected onTouched: () => void = () => {};
  abstract writeValue(v: unknown): void;
  registerOnChange(fn: (v: unknown) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(d: boolean): void { this.disabled.set(d); }
}

/**
 * <m-checkbox label="Broadcast" description="Every replica handles it" [(ngModel)]="on" />
 * or without forms: [(checked)].
 */
@Component({
  selector: 'm-checkbox',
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

