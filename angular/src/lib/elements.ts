import {
  ChangeDetectionStrategy, Component, Directive, ElementRef, ViewEncapsulation,
  booleanAttribute, computed, inject, input, numberAttribute, output, signal,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { cx } from './core/core';
import { MIcon } from './icon';

// ---------- actions ----------

export type ButtonVariant = 'primary' | 'solid' | 'accent' | 'dark' | 'success' | 'danger' | 'light' | 'outline' | 'ghost' | 'danger-light';

/**
 * <button mButton variant="primary" size="sm" [loading]="saving">Save</button>
 * Also on <a mButton href>. [icon] makes a square icon-only button (give it an aria-label).
 */
@Directive({
  selector: 'button[mButton], a[mButton]',
  host: {
    '[class]': 'cls()',
    '[attr.aria-busy]': 'loading() ? "true" : null',
    '[attr.disabled]': 'isButton && (loading() || disabled()) ? "" : null',
    '[attr.aria-disabled]': '!isButton && disabled() ? "true" : null',
    '[attr.type]': 'isButton ? type() : null',
  },
})
export class MButton {
  readonly variant = input<ButtonVariant | undefined>();
  readonly size = input<'sm' | 'lg' | undefined>();
  readonly block = input(false, { transform: booleanAttribute });
  readonly icon = input(false, { transform: booleanAttribute });
  readonly loading = input(false, { transform: booleanAttribute });
  readonly disabled = input(false, { transform: booleanAttribute });
  readonly type = input<'button' | 'submit' | 'reset'>('button');
  protected readonly isButton = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement.tagName === 'BUTTON';
  protected readonly cls = computed(() => cx(
    'm-btn', this.variant() && `m-btn-${this.variant()}`, this.size() && `m-btn-${this.size()}`,
    this.block() && 'm-btn-block', this.icon() && 'm-btn-icon', this.loading() && 'is-loading',
  ));
}

/** <div mButtonGroup>: buttons joined into one control. */
@Directive({ selector: '[mButtonGroup]', host: { class: 'm-btn-group', role: 'group' } })
export class MButtonGroup {}

export type SpinnerVariant = 'ring' | 'arc' | 'dual' | 'comet' | 'pulse' | 'orbit' | 'radar' | 'flip' | 'hud' | 'dots' | 'bars' | 'wave' | 'spokes' | 'grid';
const SPINNER_DOTS: Partial<Record<SpinnerVariant, number>> = { dots: 3, bars: 5, wave: 5, spokes: 8, grid: 9 };

/** <m-spinner variant="dots" size="lg" tone="green" label="Loading" />. */
@Component({
  selector: 'm-spinner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-spinner{display:inline-flex;vertical-align:middle}'],
  template: `@if (variant() === 'arc') {<svg [class]="cls()" viewBox="0 0 50 50" role="status" [attr.aria-label]="label()"><circle cx="25" cy="25" r="20" /></svg>}
    @else {<span [class]="cls()" role="status" [attr.aria-label]="label()">@for (i of dots(); track $index) {<i></i>}</span>}`,
})
export class MSpinner {
  readonly variant = input<SpinnerVariant>('ring');
  readonly size = input<'sm' | 'lg' | 'xl' | undefined>();
  readonly tone = input<'green' | 'amber' | 'red' | 'white' | 'current' | undefined>();
  readonly label = input('Loading');
  protected readonly dots = computed(() => Array.from({ length: SPINNER_DOTS[this.variant()] ?? 0 }));
  protected readonly cls = computed(() => cx(
    this.variant() === 'ring' ? 'm-spinner' : `m-spinner-${this.variant()}`,
    this.size() && `m-spinner-${this.size()}`, this.tone() && `is-${this.tone()}`,
  ));
}

// ---------- containers ----------

/** <m-card [hoverable] [selected] [tile] [dark]> <m-card-header>…</m-card-header> <m-card-body>…</m-card-body> </m-card>. */
@Component({
  selector: 'm-card, [mCard]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-card{display:block}'],
  host: {
    class: 'm-card', '[class.is-hoverable]': 'hoverable()', '[class.is-selected]': 'selected()',
    '[class.m-card-tile]': 'tile()', '[class.m-card-dark]': 'dark()', '[class.m-card-brand]': 'brand()',
    '[class.m-card-stack]': 'stack()', '[class.m-card-row]': 'row()', '[class.m-card-profile]': 'profile()', '[class.m-ticket]': 'ticket()',
  },
  imports: [NgTemplateOutlet],
  template: `<ng-template #c><ng-content /></ng-template>
  @if (body()) { <div class="m-card-body"><ng-container [ngTemplateOutlet]="c" /></div> } @else { <ng-container [ngTemplateOutlet]="c" /> }`,
})
export class MCard {
  /** Wraps the content in .m-card-body (padding) for simple cards. */
  readonly body = input(false, { transform: booleanAttribute });
  readonly hoverable = input(false, { transform: booleanAttribute });
  readonly selected = input(false, { transform: booleanAttribute });
  readonly tile = input(false, { transform: booleanAttribute });
  readonly dark = input(false, { transform: booleanAttribute });
  /** The blue gradient card. */
  readonly brand = input(false, { transform: booleanAttribute });
  /** Layouts: media on top (stack), media left with a side panel (row), profile, event ticket. */
  readonly stack = input(false, { transform: booleanAttribute });
  readonly row = input(false, { transform: booleanAttribute });
  readonly profile = input(false, { transform: booleanAttribute });
  readonly ticket = input(false, { transform: booleanAttribute });
}

@Component({
  selector: 'm-card-header, [mCardHeader]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-card-header{display:block}'],
  host: { '[attr.title]': 'null', class: 'm-card-header' },
  template: `@if (title()) { <h3>{{ title() }}</h3> }<ng-content />`,
})
export class MCardHeader {
  readonly title = input<string>();
}

/** <div mCardActions>: right-aligned controls in a card header. */
@Directive({ selector: '[mCardActions]', host: { class: 'm-card-actions' } })
export class MCardActions {}

@Component({
  selector: 'm-card-body, [mCardBody]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-card-body{display:block}'],
  host: { class: 'm-card-body' },
  template: '<ng-content />',
})
export class MCardBody {}

@Component({
  selector: 'm-card-footer, [mCardFooter]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-card-footer{display:block}'],
  host: { class: 'm-card-footer' },
  template: '<ng-content />',
})
export class MCardFooter {}

/** <m-stat label="Users" value="1,284" icon="users" tone="green" delta="▲ 12%" trend="up" />. */
@Component({
  selector: 'm-stat',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-stat{display:block}'],
  imports: [MIcon],
  host: { class: 'm-card m-stat' },
  template: `@if (icon()) { <span class="m-stat-icon" [class]="tone() ? 'is-' + tone() : ''"><m-icon [name]="icon()!" /></span> }
  <div>
    <div class="m-stat-value">{{ value() }}</div>
    <div class="m-stat-label">{{ label() }} @if (delta()) { <span class="m-trend" [class.m-up]="trend() === 'up'" [class.m-down]="trend() === 'down'">{{ trend() === 'down' ? '▼' : '▲' }} {{ delta() }}</span> }</div>
    <ng-content />
  </div>`,
})
export class MStat {
  readonly label = input('');
  readonly value = input<string | number>('');
  readonly icon = input<string>();
  readonly tone = input<'green' | 'red' | 'amber' | undefined>();
  readonly delta = input<string>();
  /** e.g. "12%"; shown with ▲ / ▼ by trend. */
  readonly trend = input<'up' | 'down'>('up');
}

/** <m-empty icon="inbox" title="No orders yet">Text and actions</m-empty>. */
@Component({
  selector: 'm-empty',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-empty{display:block}'],
  imports: [MIcon],
  host: { '[attr.title]': 'null', class: 'm-empty', '[class.m-card]': 'card()' },
  template: `@if (icon()) { <span class="m-stat-icon"><m-icon [name]="icon()!" /></span> }
  @if (title()) { <h3>{{ title() }}</h3> }
  @if (text()) { <p class="m-muted">{{ text() }}</p> }
  <ng-content />`,
})
export class MEmpty {
  readonly icon = input<string>();
  readonly title = input<string>();
  readonly text = input<string>();
  /** Also a card (div.m-card.m-empty). */
  readonly card = input(false, { transform: booleanAttribute });
}

/** <m-accordion summary="Where do listeners run?" icon="server" [(open)]>…</m-accordion>. */
@Component({
  selector: 'm-accordion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-accordion{display:contents}'],
  imports: [MIcon],
  template: `<details class="m-accordion" [open]="open()" (toggle)="onToggle($event)">
    <summary>@if (icon()) { <m-icon [name]="icon()!" svgClass="m-text-accent" /> } {{ summary() }}</summary>
    <div><ng-content /></div>
  </details>`,
})
export class MAccordion {
  readonly summary = input('');
  readonly icon = input<string>();
  /** Bare `open` works; [(open)] keeps it in sync with the user's toggles. */
  readonly open = input(false, { transform: booleanAttribute });
  readonly openChange = output<boolean>();
  protected onToggle(e: Event): void {
    const open = (e.target as HTMLDetailsElement).open;
    if (open !== this.open()) this.openChange.emit(open);
  }
}

// ---------- status ----------

/** <m-badge variant="success">paid</m-badge>; [solid], [count]. */
@Component({
  selector: 'm-badge, [mBadge]',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'cls()' },
  template: '<ng-content />',
})
export class MBadge {
  readonly variant = input<'brand' | 'success' | 'warning' | 'danger' | 'accent' | undefined>();
  readonly solid = input(false, { transform: booleanAttribute });
  readonly count = input(false, { transform: booleanAttribute });
  protected readonly cls = computed(() => cx('m-badge', this.variant() && `m-badge-${this.variant()}`, this.solid() && 'm-badge-solid', this.count() && 'm-badge-count'));
}

const ALERT_ICONS = { info: 'info', success: 'check-circle', warning: 'alert', danger: 'x-circle' } as const;

/** <m-alert variant="success" [dismissible] (dismiss)="…">User saved.</m-alert>. */
@Component({
  selector: 'm-alert',
  host: { '[attr.title]': 'null' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-alert{display:contents}'],
  imports: [MIcon],
  template: `@if (!dismissed()) {
    <div [class]="'m-alert m-alert-' + variant()" [attr.role]="variant() === 'danger' ? 'alert' : 'status'">
      @if (showIcon()) { <m-icon [name]="icon() ?? alertIcons[variant()]" /> }
      <div>@if (title()) { <strong>{{ title() }} </strong> }<ng-content /></div>
      @if (dismissible()) {
        <button class="m-alert-close" type="button" aria-label="Dismiss" (click)="close()"><m-icon name="x" /></button>
      }
    </div>
  }`,
})
export class MAlert {
  readonly variant = input<'info' | 'success' | 'warning' | 'danger'>('info');
  readonly icon = input<string>();
  readonly title = input<string>();
  readonly showIcon = input(true, { transform: booleanAttribute });
  readonly dismissible = input(false, { transform: booleanAttribute });
  readonly dismiss = output<void>();
  protected readonly dismissed = signal(false);
  protected readonly alertIcons = ALERT_ICONS;
  protected close(): void { this.dismissed.set(true); this.dismiss.emit(); }
}

/** <m-progress [value]="42" tone="green" />, or [indeterminate]. */
@Component({
  selector: 'm-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-progress{display:block}'],
  host: {
    class: 'm-progress', role: 'progressbar', '[attr.aria-valuemin]': '0', '[attr.aria-valuemax]': '100',
    '[attr.aria-valuenow]': 'indeterminate() ? null : clamped()', '[attr.aria-label]': 'label()',
    '[class.is-indeterminate]': 'indeterminate()', '[class.is-green]': 'tone() === "green"', '[class.is-red]': 'tone() === "red"',
  },
  template: `<span [style.width.%]="indeterminate() ? null : clamped()"></span>`,
})
export class MProgress {
  readonly value = input(0, { transform: numberAttribute });
  readonly indeterminate = input(false, { transform: booleanAttribute });
  readonly tone = input<'green' | 'red' | undefined>();
  readonly label = input<string>();
  protected readonly clamped = computed(() => Math.max(0, Math.min(100, this.value())));
}

/** <m-skeleton variant="text|title|circle|block" width="40%" />: a text line by default, as in React and Vue. */
@Component({
  selector: 'm-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'cls()', '[style.width]': 'width() ?? null', 'aria-hidden': 'true' },
  template: '',
})
export class MSkeleton {
  /** block: the plain .m-skeleton box (set its size yourself). */
  readonly variant = input<'text' | 'title' | 'circle' | 'block'>('text');
  readonly width = input<string>();
  protected readonly cls = computed(() => cx('m-skeleton', this.variant() !== 'block' && `m-skeleton-${this.variant()}`));
}

/** <m-avatar initials="HI" status="online" size="sm" /> or [src]. */
@Component({
  selector: 'm-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'cls()' },
  template: `@if (src()) { <img [src]="src()" [alt]="alt()" /> } @else { {{ initials() }} }<ng-content />@if (status()) { <span class="m-status" [class]="'is-' + status()"></span> }`,
})
export class MAvatar {
  readonly initials = input('');
  readonly src = input<string>();
  readonly alt = input('');
  readonly size = input<'sm' | 'lg' | undefined>();
  readonly tone = input<'dark' | 'red' | 'muted' | undefined>();
  readonly status = input<'online' | 'away' | 'busy' | undefined>();
  protected readonly cls = computed(() => cx('m-avatar', this.size() && `m-avatar-${this.size()}`, this.tone() && `m-avatar-${this.tone()}`));
}

/** <m-chip [removable] (remove)="…">billing</m-chip>. */
@Component({
  selector: 'm-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MIcon],
  host: { class: 'm-chip' },
  template: `<ng-content />@if (removable()) { <button class="m-chip-remove" type="button" [attr.aria-label]="'Remove ' + (label() ?? '')" (click)="remove.emit()"><m-icon name="x" /></button> }`,
})
export class MChip {
  readonly removable = input(false, { transform: booleanAttribute });
  readonly label = input<string>();
  readonly remove = output<void>();
}

/** <m-ring [value]="72" [small] />: a circular progress gauge; content replaces the % label. */
@Component({
  selector: 'm-ring',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-ring{display:inline-grid}'],
  host: { class: 'm-ring', role: 'img', '[class.m-ring-sm]': 'small()', '[class.is-green]': 'tone() === "green"', '[class.is-red]': 'tone() === "red"', '[style.--value]': 'value()', '[attr.aria-label]': 'value() + "%"' },
  template: '<span><ng-content>{{ value() }}%</ng-content></span>',
})
export class MRing {
  readonly value = input(0, { transform: numberAttribute });
  readonly small = input(false, { transform: booleanAttribute });
  readonly tone = input<'green' | 'red' | undefined>();
}

/** <div mAvatarStack><m-avatar …/>…</div>: overlapping avatars. */
@Directive({ selector: '[mAvatarStack]', host: { class: 'm-avatar-stack' } })
export class MAvatarStack {}

export const M_ELEMENTS = [
  MButton, MButtonGroup, MSpinner, MCard, MCardHeader, MCardActions, MCardBody, MCardFooter, MStat, MEmpty, MAccordion,
  MBadge, MAlert, MProgress, MRing, MSkeleton, MAvatar, MAvatarStack, MChip,
] as const;
