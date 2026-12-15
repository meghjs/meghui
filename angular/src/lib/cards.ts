import { ChangeDetectionStrategy, Component, Directive, ViewEncapsulation, computed, input } from '@angular/core';
import { cx } from './core/core';
import { MIcon } from './icon';
import { MRating } from './inputs';

// ---------- card parts (class directives, so they combine with anything) ----------

/** <div mCardMedia square tone="violet"><m-icon name="watch" /> …</div>: the media panel of a product or room card. */
@Directive({ selector: '[mCardMedia]', host: { '[class]': 'cls()' } })
export class MCardMedia {
  readonly square = input(false, { transform: (v: unknown) => v === '' || v === true || v === 'true' });
  /** Colour: violet, teal, night, amber… (m-media-<tone>). */
  readonly tone = input<string>();
  protected readonly cls = computed(() => cx('m-card-media', this.square() && 'is-square', this.tone() && `m-media-${this.tone()}`));
}

@Directive({ selector: '[mMediaBadges]', host: { class: 'm-media-badges' } })
export class MMediaBadges {}

/** <button mToggle mMediaAction aria-label="Save">: the round save button on media. */
@Directive({ selector: '[mMediaAction]', host: { class: 'm-media-action' } })
export class MMediaAction {}

@Directive({ selector: '[mMediaCaption]', host: { class: 'm-media-caption' } })
export class MMediaCaption {}

@Directive({ selector: '[mCardContent]', host: { class: 'm-card-content' } })
export class MCardContent {}

@Directive({ selector: '[mCardEyebrow]', host: { class: 'm-card-eyebrow' } })
export class MCardEyebrow {}

@Directive({ selector: '[mCardCover]', host: { class: 'm-card-cover' } })
export class MCardCover {}

@Directive({ selector: '[mCardSide]', host: { class: 'm-card-side' } })
export class MCardSide {}

@Directive({ selector: '[mCardTileFooter]', host: { class: 'm-card-tile-footer' } })
export class MCardTileFooter {}

@Directive({ selector: '[mRatingRow]', host: { class: 'm-rating-row' } })
export class MRatingRow {}

/** <div mSwatches mToggleGroup aria-label="Colour"> <button mToggle mSwatch color="#1a8cff" value="blue" aria-label="Blue"> */
@Directive({ selector: '[mSwatches]', host: { class: 'm-swatches' } })
export class MSwatches {}

@Directive({ selector: '[mSwatch]', host: { class: 'm-swatch-dot', '[style.--c]': 'color()' } })
export class MSwatch {
  readonly color = input.required<string>();
}

@Directive({ selector: '[mSummaryLine]', host: { class: 'm-summary-line' } })
export class MSummaryLine {}

/** <div mAvatarStack> lives in elements; <span mDot> is the small status dot. */
@Directive({ selector: '[mDot]', host: { class: 'm-dot' } })
export class MDot {}

// ---------- small components ----------

/** <m-price price="$159" was="$199" per="/ night" />: .m-price with the old price struck. */
@Component({
  selector: 'm-price',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-price{display:flex}'],
  host: { class: 'm-price' },
  template: `@if (wasFirst()) { @if (was()) {<s>{{ was() }}</s>}<strong [class.m-muted]="muted()">{{ price() }}</strong> }
    @else { <strong [class.m-muted]="muted()">{{ price() }}</strong>@if (was()) {<s>{{ was() }}</s>} }
    @if (per()) {<small>{{ per() }}</small>}`,
})
export class MPrice {
  readonly price = input.required<string>();
  readonly was = input<string>();
  readonly per = input<string>();
  readonly muted = input(false, { transform: (v: unknown) => v === '' || v === true || v === 'true' });
  /** Old price before the new one (the side panel of a row card). */
  readonly wasFirst = input(false, { transform: (v: unknown) => v === '' || v === true || v === 'true' });
}

/** <m-score [value]="9.2" />: the review score badge, "Rated 9.2". */
@Component({
  selector: 'm-score',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'm-score', '[attr.aria-label]': '"Rated " + value()' },
  template: '{{ value() }}',
})
export class MScore {
  readonly value = input.required<string | number>();
}

export interface Amenity { icon: string; text: string; }

/** <m-amenities [items]="[{ icon: 'bed', text: '1 king' }]" />: the icon list of a room or event. */
@Component({
  selector: 'm-amenities',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-amenities{display:contents}'],
  imports: [MIcon],
  template: `<ul class="m-amenities">@for (a of items(); track $index) {<li><m-icon [name]="a.icon" /> {{ a.text }}</li>}</ul>`,
})
export class MAmenities {
  readonly items = input<Amenity[]>([]);
}

/** <m-card-stats [items]="[['214', 'Commits'], ['38', 'PRs']]" />. */
@Component({
  selector: 'm-card-stats',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-card-stats{display:grid}'],
  host: { class: 'm-card-stats' },
  template: `@for (s of items(); track $index) {<div><strong>{{ s[0] }}</strong><span>{{ s[1] }}</span></div>}`,
})
export class MCardStats {
  readonly items = input<Array<[string | number, string]>>([]);
}

export interface SummaryItem { label: string; value: string; tone?: 'success' | 'danger' | 'warning'; total?: boolean; }

/** <m-summary-totals [items]="[{ label: 'Subtotal', value: '$337.00' }, { label: 'Total', value: '$357.22', total: true }]" />. */
@Component({
  selector: 'm-summary-totals',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-summary-totals{display:contents}'],
  template: `<dl class="m-summary-totals">@for (it of items(); track $index) {
    <dt [class.is-total]="it.total">{{ it.label }}</dt><dd [class.is-total]="it.total" [class]="it.tone ? 'm-text-' + it.tone : ''">{{ it.value }}</dd>
  }</dl>`,
})
export class MSummaryTotals {
  readonly items = input<SummaryItem[]>([]);
}

/** <m-ticket-date month="Dec" day="18" weekday="Thu" />: the date block of an <article mCard ticket>. */
@Component({
  selector: 'm-ticket-date',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-ticket-date{display:flex}'],
  host: { class: 'm-ticket-date' },
  template: `<span>{{ month() }}</span><strong>{{ day() }}</strong><span>{{ weekday() }}</span>`,
})
export class MTicketDate {
  readonly month = input('');
  readonly day = input<string | number>('');
  readonly weekday = input('');
}

/** <m-ticket-stub text="GA · #0184" />: the tear-off stub with its code. */
@Component({
  selector: 'm-ticket-stub',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-ticket-stub{display:flex}'],
  host: { class: 'm-ticket-stub' },
  template: `<span class="m-ticket-code" role="img" [attr.aria-label]="codeLabel()"></span>{{ text() }}`,
})
export class MTicketStub {
  readonly text = input('');
  readonly codeLabel = input('Ticket code');
}

/**
 * <m-quote-card [rating]="5" name="Jin Song" role="Head of platform, Shopline" initials="JS" tone="dark">Quote…</m-quote-card>
 * A figure.m-card.m-quote-card: stars, the quote and who said it.
 */
@Component({
  selector: 'm-quote-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-quote-card{display:contents}'],
  imports: [MRating],
  template: `<figure class="m-card m-quote-card m-m-0">
    @if (rating() != null) { <m-rating [value]="rating()!" size="16px" /> }
    <blockquote><ng-content /></blockquote>
    <figcaption><span class="m-avatar" [class]="tone() ? 'm-avatar-' + tone() : ''">{{ initials() }}</span><span><strong>{{ name() }}</strong><span class="m-muted">{{ role() }}</span></span></figcaption>
  </figure>`,
})
export class MQuoteCard {
  readonly rating = input<number>();
  readonly name = input('');
  readonly role = input('');
  readonly initials = input('');
  readonly tone = input<'dark' | 'red' | 'muted' | undefined>();
}

export const M_CARDS = [
  MCardMedia, MMediaBadges, MMediaAction, MMediaCaption, MCardContent, MCardEyebrow, MCardCover, MCardSide, MCardTileFooter,
  MRatingRow, MSwatches, MSwatch, MSummaryLine, MDot, MPrice, MScore, MAmenities, MCardStats, MSummaryTotals, MTicketDate,
  MTicketStub, MQuoteCard,
] as const;
