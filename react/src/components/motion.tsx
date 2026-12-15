import {
  createElement,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type HTMLAttributes,
  type RefObject,
} from 'react';
import { countUp, enableMotionClass, formatCount, onceVisible, replayClass, type CountUpOptions } from '../core/core.js';

// useLayoutEffect warns during SSR; this one is quiet there
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type AnimateKind = 'up' | 'fade' | 'scale' | 'left' | 'right' | 'blur';
export interface MAnimateProps extends HTMLAttributes<HTMLElement> {
  /** Entrance played the first time it scrolls into view (data-animate). */
  kind?: AnimateKind;
  /** Wait before playing, in ms (data-animate-delay). */
  delay?: number;
  /** Element to render (default div). */
  as?: keyof HTMLElementTagNameMap;
  /** Change this to play it again (meghReveal): e.g. a counter you bump on "Replay". */
  replayKey?: unknown;
}
/** [data-animate]: hidden until it scrolls into view, then .is-in plays the entrance once. */
export function MAnimate({ kind = 'up', delay, as = 'div', replayKey, style, className, ...rest }: MAnimateProps) {
  const ref = useRef<HTMLElement>(null);
  const [inView, setIn] = useState(false);
  useIsoLayoutEffect(() => { enableMotionClass(); }, []);
  useEffect(() => {
    setIn(false);
    const el = ref.current;
    if (!el) return;
    return onceVisible(el, () => setIn(true));
  }, [replayKey]);
  return createElement(as, {
    ref,
    'data-animate': kind,
    className: [className, inView && 'is-in'].filter(Boolean).join(' ') || undefined,
    style: delay ? ({ ...style, '--anim-delay': `${delay / 1000}s` } as CSSProperties) : style,
    ...rest,
  });
}

export interface MCountUpProps extends HTMLAttributes<HTMLElement>, CountUpOptions {
  /** The number to count to (data-count-to). */
  to: number;
  as?: keyof HTMLElementTagNameMap;
  /** Start when scrolled into view (default true); false starts on mount. */
  onVisible?: boolean;
  /** Change it to count again. */
  replayKey?: unknown;
}
/** [data-count-to]: counts 0 → to with an ease-out the first time it's seen; lands exactly on the number. */
export function MCountUp({ to, decimals, prefix, suffix, duration, as = 'span', onVisible = true, replayKey, ...rest }: MCountUpProps) {
  const ref = useRef<HTMLElement>(null);
  const opts = { decimals, prefix, suffix, duration };
  const [text, setText] = useState(() => formatCount(0, opts));
  useEffect(() => {
    setText(formatCount(0, opts));
    const el = ref.current;
    if (!el) return;
    let cancel = () => {};
    const start = () => { cancel = countUp(to, setText, opts); };
    const stop = onVisible ? onceVisible(el, start) : (start(), () => {});
    return () => { stop(); cancel(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [to, decimals, prefix, suffix, duration, onVisible, replayKey]);
  return createElement(as, { ref, ...rest }, text);
}

/**
 * meghAnimate(el, cls) for React: returns [ref, play]. play() restarts the class
 * on the element (e.g. m-anim-shake on a wrong password).
 */
export function useReplay<T extends HTMLElement = HTMLElement>(cls: string): [RefObject<T | null>, (other?: string) => void] {
  const ref = useRef<T>(null);
  const play = useCallback((other?: string) => { if (ref.current) replayClass(ref.current, other ?? cls); }, [cls]);
  return [ref, play];
}

/** meghAnimate(el, cls): restart an animation class on any element (e.g. a list of tiles). */
export function replay(el: HTMLElement | null | undefined, cls: string) {
  if (el) replayClass(el, cls);
}
