import { ChangeDetectionStrategy, Component, ElementRef, ViewEncapsulation, afterNextRender, inject, input } from '@angular/core';
import { SPRITE_SYMBOLS, type IconName } from './core/sprite';

/**
 * <m-icon name="users" /> → <svg class="m-icon"><use href="#i-users"/></svg>.
 * Needs <m-icon-sprite> once on the page.
 */
@Component({
  selector: 'm-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  // The kit styles some icons with a child combinator (.m-card-media > .m-icon);
  // the host element sits in between, so these rules repeat them one level down.
  styles: [`m-icon{display:contents}
.m-card-media > m-icon > .m-icon { width: 46px; height: 46px; stroke-width: 1.4; filter: drop-shadow(0 0 14px rgba(255, 255, 255, .55)); transition: transform .5s ease; }
.m-card:hover .m-card-media > m-icon > .m-icon { transform: scale(1.06); }
.m-summary-line .m-card-media > m-icon > .m-icon { width: 22px; height: 22px; }
.m-sidebar-account > m-icon:last-child > .m-icon { margin-left: auto; color: var(--muted); }
.m-sidebar-search > m-icon > .m-icon { position: absolute; left: .65rem; top: 50%; transform: translateY(-50%); color: var(--muted); pointer-events: none; }
.m-dp-trigger > m-icon > .m-icon { flex-shrink: 0; color: var(--accent); }
@media (min-width: 769px) { .m-sidebar.is-collapsed .m-sidebar-account > m-icon:last-child > .m-icon { display: none; } }`],
  template: `<svg class="m-icon" [class]="extraClass()" aria-hidden="true" [attr.style]="size() ? 'font-size:' + size() : null"><use [attr.href]="'#i-' + name()" /></svg>`,
})
export class MIcon {
  readonly name = input.required<IconName | (string & {})>();
  /** CSS font-size for the icon, e.g. "18px". */
  readonly size = input<string>();
  /** Extra classes on the <svg>, e.g. "m-text-accent". */
  readonly extraClass = input<string>('', { alias: 'svgClass' });
}

/**
 * Renders the kit's icon sprite (hidden). Put it once in the root component.
 * The markup is inserted with DOM APIs on the client, so Angular's sanitizer
 * never strips the <symbol> elements; on the server it renders empty.
 */
@Component({
  selector: 'm-icon-sprite',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  styles: ['m-icon-sprite{display:contents}'],
  template: '',
})
export class MIconSprite {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  constructor() {
    afterNextRender(() => {
      const el = this.host.nativeElement;
      if (el.querySelector('svg')) return;
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('width', '0');
      svg.setAttribute('height', '0');
      svg.setAttribute('style', 'position:absolute');
      svg.setAttribute('aria-hidden', 'true');
      svg.innerHTML = SPRITE_SYMBOLS;
      el.appendChild(svg);
    });
  }
}
