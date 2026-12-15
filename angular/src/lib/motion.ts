import {
  ChangeDetectionStrategy, Component, DestroyRef, Directive, ElementRef, PLATFORM_ID,
  afterNextRender, inject, input, numberAttribute, signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { countUp, enableMotionClass, formatCount, onceVisible, replayClass } from './core/core';

/** Restarts an animation class on an element (meghAnimate). */
export const replay = replayClass;

/**
 * <div mAnimate="up" [delay]="100">: plays once when scrolled into view
 * ([data-animate] + is-in). Values: up, left, right, fade, scale, blur.
 * reveal() plays it again.
 */
@Directive({
  selector: '[mAnimate]',
  exportAs: 'mAnimate',
  host: { '[attr.data-animate]': 'animate() || "up"', '[class.is-in]': 'shown()', '[style.--anim-delay]': 'delay() ? delay() / 1000 + "s" : null' },
})
export class MAnimate {
  readonly animate = input<string>('up', { alias: 'mAnimate' });
  readonly delay = input(0, { transform: numberAttribute });
  protected readonly shown = signal(false);
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private stop = () => {};

  constructor() {
    afterNextRender(() => { enableMotionClass(); this.watch(); });
    inject(DestroyRef).onDestroy(() => this.stop());
  }

  private watch(): void {
    this.stop();
    this.stop = onceVisible(this.el, () => this.shown.set(true));
  }

  /** Hides it and plays it again the next time it is visible. */
  reveal(): void {
    this.shown.set(false);
    void this.el.offsetWidth;
    this.watch();
  }
}

/**
 * <strong mCountUp [to]="48.2" [decimals]="1" prefix="$" suffix="K"></strong>:
 * counts from 0 when it scrolls into view ([data-count-to]). replay() counts again.
 */
@Component({
  selector: '[mCountUp]',
  exportAs: 'mCountUp',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '{{ text() }}',
})
export class MCountUp {
  readonly to = input(0, { transform: numberAttribute });
  readonly decimals = input(0, { transform: numberAttribute });
  readonly prefix = input('');
  readonly suffix = input('');
  readonly duration = input(1200, { transform: numberAttribute });
  protected readonly text = signal('0');
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private stopWatch = () => {};
  private stopCount = () => {};

  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  constructor() {
    afterNextRender(() => this.watch());
    inject(DestroyRef).onDestroy(() => { this.stopWatch(); this.stopCount(); });
  }

  ngOnInit(): void {
    // the server renders the final figure; the browser starts from a formatted zero ("$0.0K")
    this.text.set(formatCount(this.browser ? 0 : this.to(), this.opts()));
  }

  private opts() { return { decimals: this.decimals(), prefix: this.prefix(), suffix: this.suffix(), duration: this.duration() }; }

  private watch(): void {
    this.stopWatch();
    this.stopWatch = onceVisible(this.el, () => { this.stopCount(); this.stopCount = countUp(this.to(), (t) => this.text.set(t), this.opts()); });
  }

  /** Back to 0, then counts again when visible. */
  replay(): void {
    this.stopCount();
    this.text.set(formatCount(0, this.opts()));
    this.watch();
  }
}

export const M_MOTION = [MAnimate, MCountUp] as const;
