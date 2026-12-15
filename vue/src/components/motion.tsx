import { defineComponent, h, onMounted, ref, watch, type ExtractPublicPropTypes, type PropType, type Ref } from 'vue';
import { countUp, enableMotionClass, formatCount, onceVisible, replayClass, type CountUpOptions } from '../core/core.js';

export type AnimateKind = 'up' | 'fade' | 'scale' | 'left' | 'right' | 'blur';
const animateProps = {
  /** Entrance played the first time it scrolls into view (data-animate). */
  kind: { type: String as PropType<AnimateKind>, default: 'up' },
  /** Wait before playing, in ms (data-animate-delay). */
  delay: Number,
  /** Element to render (default div). */
  as: { type: String as PropType<keyof HTMLElementTagNameMap>, default: 'div' },
  /** Change this to play it again (meghReveal): e.g. a counter you bump on "Replay". */
  replayKey: { type: [String, Number, Boolean, Object, Array] as PropType<unknown>, required: false as const },
} as const;
export type MAnimateProps = ExtractPublicPropTypes<typeof animateProps>;
/** [data-animate]: hidden until it scrolls into view, then .is-in plays the entrance once. */
export const MAnimate = defineComponent({
  name: 'MAnimate',
  props: animateProps,
  setup(props, { slots }) {
    const el = ref<HTMLElement | null>(null);
    const inView = ref(false);
    onMounted(() => {
      enableMotionClass();
      watch(
        () => props.replayKey,
        (_k, _o, onCleanup) => {
          inView.value = false;
          if (!el.value) return;
          onCleanup(onceVisible(el.value, () => { inView.value = true; }));
        },
        { immediate: true },
      );
    });
    return () =>
      h(
        props.as,
        {
          ref: el,
          'data-animate': props.kind,
          class: inView.value ? 'is-in' : undefined,
          style: props.delay ? { '--anim-delay': `${props.delay / 1000}s` } : undefined,
        },
        slots.default?.(),
      );
  },
});

const countUpProps = {
  /** The number to count to (data-count-to). */
  to: { type: Number, required: true },
  decimals: Number,
  prefix: String,
  suffix: String,
  duration: Number,
  as: { type: String as PropType<keyof HTMLElementTagNameMap>, default: 'span' },
  /** Start when scrolled into view (default true); false starts on mount. */
  onVisible: { type: Boolean, default: true },
  /** Change it to count again. */
  replayKey: { type: [String, Number, Boolean, Object, Array] as PropType<unknown>, required: false as const },
} as const;
export type MCountUpProps = ExtractPublicPropTypes<typeof countUpProps> & CountUpOptions;
/** [data-count-to]: counts 0 → to with an ease-out the first time it's seen; lands exactly on the number. */
export const MCountUp = defineComponent({
  name: 'MCountUp',
  props: countUpProps,
  setup(props) {
    const el = ref<HTMLElement | null>(null);
    const opts = (): CountUpOptions => ({ decimals: props.decimals, prefix: props.prefix, suffix: props.suffix, duration: props.duration });
    const text = ref(formatCount(0, opts()));
    onMounted(() => {
      watch(
        () => [props.to, props.decimals, props.prefix, props.suffix, props.duration, props.onVisible, props.replayKey],
        (_v, _o, onCleanup) => {
          const o = opts();
          text.value = formatCount(0, o);
          const node = el.value;
          if (!node) return;
          let cancel = () => {};
          const start = () => { cancel = countUp(props.to, (t) => { text.value = t; }, o); };
          const stop = props.onVisible ? onceVisible(node, start) : (start(), () => {});
          onCleanup(() => { stop(); cancel(); });
        },
        { immediate: true },
      );
    });
    return () => h(props.as, { ref: el }, text.value);
  },
});

/**
 * meghAnimate(el, cls) for Vue: returns [ref, play]. Bind the ref to an element;
 * play() restarts the class on it (e.g. m-anim-shake on a wrong password).
 */
export function useReplay<T extends HTMLElement = HTMLElement>(cls: string): [Ref<T | null>, (other?: string) => void] {
  const el = ref(null) as Ref<T | null>;
  const play = (other?: string) => { if (el.value) replayClass(el.value, other ?? cls); };
  return [el, play];
}

/** meghAnimate(el, cls): restart an animation class on any element (e.g. a list of tiles). */
export function replay(el: HTMLElement | null | undefined, cls: string) {
  if (el) replayClass(el, cls);
}
