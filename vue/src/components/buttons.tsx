import { computed, defineComponent, inject, provide, type ExtractPublicPropTypes, type InjectionKey, type PropType, type Ref } from 'vue';
import { cx } from '../core/core.js';
import { MIcon, iconEl, type IconName } from './icons.js';
import { useVModel, type ButtonVariant } from './util.js';

/** An MToggleGroup hands its value to the toggles inside it (data-press-group). */
interface GroupCtx { value: Ref<string | null>; set: (v: string) => void }
const TOGGLE_GROUP_KEY: InjectionKey<GroupCtx> = Symbol('megh-toggle-group');

/** Calls a fallthrough listener (a function or an array of them). */
const callAll = (fn: unknown, e: Event) => {
  if (Array.isArray(fn)) fn.forEach((f) => typeof f === 'function' && f(e));
  else if (typeof fn === 'function') fn(e);
};

const toggleButtonProps = {
  /** v-model:pressed */
  pressed: { type: Boolean, default: undefined },
  defaultPressed: Boolean,
  /** Inside an MToggleGroup: this toggle's value. */
  value: String,
  variant: String as PropType<ButtonVariant>,
  size: String as PropType<'sm' | 'lg'>,
  iconOnly: Boolean,
  /** Icon before the text. */
  icon: String as PropType<IconName>,
  /** Two icons that swap with the state (.m-icon-on shows while off, .m-icon-off while on). */
  iconOn: String as PropType<IconName>,
  iconOff: String as PropType<IconName>,
  /** No m-btn classes: for .m-media-action, .m-swatch-dot, .m-input-action-btn. */
  unstyled: Boolean,
  type: { type: String as PropType<'button' | 'submit' | 'reset'>, default: 'button' },
};
export type MToggleButtonProps = ExtractPublicPropTypes<typeof toggleButtonProps>;

/** A button with aria-pressed (the kit's data-press). Controlled or not; in a group only one is pressed. */
export const MToggleButton = defineComponent({
  name: 'MToggleButton',
  inheritAttrs: false,
  props: toggleButtonProps,
  emits: { 'update:pressed': (_pressed: boolean) => true },
  setup(props, { slots, attrs, emit }) {
    const group = inject(TOGGLE_GROUP_KEY, null);
    const own = useVModel<boolean>(props, 'pressed', emit, props.defaultPressed);
    return () => {
      const inGroup = group != null && props.value != null;
      const on = inGroup ? group.value.value === props.value : !!own.value;
      const cls = props.unstyled ? undefined : cx('m-btn', props.variant && `m-btn-${props.variant}`, props.size && `m-btn-${props.size}`, props.iconOnly && 'm-btn-icon');
      const kids = slots.default?.();
      return (
        <button
          {...attrs}
          class={[cls, attrs.class]}
          type={props.type}
          aria-pressed={on}
          onClick={(e: MouseEvent) => {
            callAll(attrs.onClick, e);
            if (e.defaultPrevented) return;
            if (inGroup) group.set(props.value!);
            else own.value = !on;
          }}
        >
          {props.iconOn && <MIcon name={props.iconOn} class="m-icon-on" />}
          {props.iconOff && <MIcon name={props.iconOff} class="m-icon-off" />}
          {iconEl(props.icon)}
          {props.icon && kids != null && kids.length > 0 ? ' ' : null}
          {kids}
        </button>
      );
    };
  },
});

const toggleGroupProps = {
  /** v-model */
  modelValue: { type: String as PropType<string | null>, default: undefined },
  defaultValue: { type: String as PropType<string | null>, default: null },
};
export type MToggleGroupProps = ExtractPublicPropTypes<typeof toggleGroupProps>;

/** Exclusive toggles: pressing one releases the others. */
export const MToggleGroup = defineComponent({
  name: 'MToggleGroup',
  props: toggleGroupProps,
  emits: { 'update:modelValue': (_value: string | null) => true, change: (_value: string | null) => true },
  setup(props, { slots, emit }) {
    const current = useVModel<string | null>(props, 'modelValue', emit, props.defaultValue);
    provide(TOGGLE_GROUP_KEY, {
      value: computed(() => current.value ?? null),
      set: (v) => { current.value = v; emit('change', v); },
    });
    return () => <div role="group">{slots.default?.()}</div>;
  },
});
