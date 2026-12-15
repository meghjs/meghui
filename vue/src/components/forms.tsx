import { computed, defineComponent, h, onMounted, onUpdated, ref, type ExtractPublicPropTypes, type PropType } from 'vue';
import { cx } from '../core/core.js';
import { MIcon, type IconName } from './icons.js';
import { provideField, useField, useId, type FieldCtx } from './util.js';

/** MField hands its id and error state to the control inside it. */
export { useField };

const fieldProps = {
  label: String,
  help: String,
  /** Error text; also marks the control invalid. `false` means no error. */
  error: { type: [String, Boolean] as PropType<string | boolean>, default: undefined },
  /** Success text (.m-help.is-success), e.g. "Name is available". */
  success: String,
  required: Boolean,
  /** Control id; generated when omitted. */
  htmlFor: String,
  /** A group of controls (checkboxes, radios, switches): the label is a span.m-label, not a <label for>. */
  group: Boolean,
  /** Element for the help / error text (default p; span sits tighter, without the paragraph margin). */
  helpAs: { type: String as PropType<'p' | 'span'>, default: 'p' },
};
export type MFieldProps = ExtractPublicPropTypes<typeof fieldProps>;

/** div.m-field: label, the control (default slot), then help / error / success text. Slots: label, help, error, success. */
export const MField = defineComponent({
  name: 'MField',
  props: fieldProps,
  setup(props, { slots }) {
    const auto = useId('m-f');
    const id = computed(() => props.htmlFor ?? auto);
    const hasError = () => !!slots.error || (props.error != null && props.error !== false);
    const hasHelp = () => hasError() || props.help != null || !!slots.help || props.success != null || !!slots.success;
    const ctx = computed<FieldCtx>(() => ({
      id: id.value,
      invalid: hasError(),
      describedBy: hasHelp() ? `${id.value}-help` : undefined,
      required: props.required || undefined,
    }));
    provideField(ctx);
    return () => {
      const label = slots.label?.() ?? props.label;
      const hasLabel = !!slots.label || props.label != null;
      const req = props.required ? [' ', <span class="m-req" aria-hidden="true">*</span>] : null;
      const helpId = ctx.value.describedBy;
      const help = (cls: string, content: unknown) => h(props.helpAs, { class: cls, id: helpId }, content as any);
      const errText = slots.error?.() ?? (typeof props.error === 'string' ? props.error : null);
      return (
        <div class="m-field">
          {hasLabel && props.group && <span class="m-label" id={`${id.value}-label`}>{label}{req}</span>}
          {hasLabel && !props.group && <label class="m-label" for={id.value} id={`${id.value}-label`}>{label}{req}</label>}
          {slots.default?.()}
          {hasError()
            ? help('m-help is-danger', errText)
            : (props.success != null || slots.success)
              ? help('m-help is-success', slots.success?.() ?? props.success)
              : (props.help != null || slots.help)
                ? help('m-help', slots.help?.() ?? props.help)
                : null}
        </div>
      );
    };
  },
});

/** Calls a listener from attrs (a function or an array of them) next to the component's own one. */
function fire(l: unknown, e: Event) {
  if (Array.isArray(l)) l.forEach((f) => typeof f === 'function' && f(e));
  else if (typeof l === 'function') l(e);
}

/** id / required / aria-invalid / aria-describedby for a control inside an MField; explicit attrs win. */
function controlProps(field: FieldCtx | null | undefined, attrs: Record<string, unknown>, invalid?: boolean) {
  const bad = invalid ?? field?.invalid ?? false;
  return {
    a11y: {
      id: (attrs.id as string | undefined) ?? field?.id,
      required: (attrs.required ?? field?.required) as boolean | undefined,
      'aria-invalid': bad || undefined,
      'aria-describedby': (attrs['aria-describedby'] as string | undefined) ?? field?.describedBy,
    },
    bad,
  };
}

const inputProps = {
  /** v-model. A number for type="number" (empty box gives ''). */
  modelValue: [String, Number] as PropType<string | number>,
  size: String as PropType<'sm' | 'lg'>,
  invalid: { type: Boolean, default: undefined },
  /** Green border (.is-success). */
  valid: Boolean,
  /** Icon inside the field, on the left. */
  icon: String as PropType<IconName>,
};
export type MInputProps = ExtractPublicPropTypes<typeof inputProps>;

/** input.m-input; attrs (type, placeholder, class, listeners …) go on the <input>, also when an icon wraps it. */
export const MInput = defineComponent({
  name: 'MInput',
  inheritAttrs: false,
  props: inputProps,
  emits: { 'update:modelValue': (_value: string | number) => true },
  setup(props, { attrs, emit }) {
    const field = useField();
    const onInput = (e: Event) => {
      const el = e.target as HTMLInputElement;
      emit('update:modelValue', attrs.type === 'number' ? (el.value === '' ? '' : el.valueAsNumber) : el.value);
    };
    return () => {
      const { bad, a11y } = controlProps(field?.value, attrs, props.invalid);
      const input = (
        <input
          {...attrs}
          {...a11y}
          {...(props.modelValue !== undefined ? { value: props.modelValue } : {})}
          class={[cx('m-input', props.size && `m-input-${props.size}`, bad && 'is-danger', props.valid && 'is-success'), attrs.class]}
          onInput={(e: Event) => { onInput(e); fire(attrs.onInput, e); }}
        />
      );
      return props.icon ? <div class="m-input-icon"><MIcon name={props.icon} />{input}</div> : input;
    };
  },
});

const textareaProps = {
  modelValue: String,
  invalid: { type: Boolean, default: undefined },
};
export type MTextareaProps = ExtractPublicPropTypes<typeof textareaProps>;

/** textarea.m-textarea with v-model. */
export const MTextarea = defineComponent({
  name: 'MTextarea',
  inheritAttrs: false,
  props: textareaProps,
  emits: { 'update:modelValue': (_value: string) => true },
  setup(props, { attrs, emit }) {
    const field = useField();
    return () => {
      const { bad, a11y } = controlProps(field?.value, attrs, props.invalid);
      return (
        <textarea
          {...attrs}
          {...a11y}
          {...(props.modelValue !== undefined ? { value: props.modelValue } : {})}
          class={[cx('m-textarea', bad && 'is-danger'), attrs.class]}
          onInput={(e: Event) => { emit('update:modelValue', (e.target as HTMLTextAreaElement).value); fire(attrs.onInput, e); }}
        />
      );
    };
  },
});

export type SelectOption = string | { value: string; label: string; disabled?: boolean };
const selectProps = {
  /** v-model: a string, or a string[] with the `multiple` attr. */
  modelValue: [String, Array] as PropType<string | string[]>,
  options: Array as PropType<SelectOption[]>,
  placeholder: String,
  invalid: { type: Boolean, default: undefined },
  size: String as PropType<'sm'>,
};
export type MSelectProps = ExtractPublicPropTypes<typeof selectProps>;

/** select.m-select from `options` and/or <option> children (default slot), with v-model. */
export const MSelect = defineComponent({
  name: 'MSelect',
  inheritAttrs: false,
  props: selectProps,
  emits: { 'update:modelValue': (_value: string | string[]) => true },
  setup(props, { attrs, slots, emit }) {
    const field = useField();
    const el = ref<HTMLSelectElement | null>(null);
    const isOn = (v: string) => (Array.isArray(props.modelValue) ? props.modelValue.includes(v) : props.modelValue === v);
    // options from the slot can't be marked while rendering: put the model on the DOM after each render
    const sync = () => {
      const s = el.value;
      if (!s || props.modelValue === undefined) return;
      for (const o of Array.from(s.options)) o.selected = isOn(o.value);
    };
    onMounted(sync);
    onUpdated(sync);
    const onChange = (e: Event) => {
      const s = e.target as HTMLSelectElement;
      emit('update:modelValue', s.multiple ? Array.from(s.selectedOptions, (o) => o.value) : s.value);
    };
    return () => {
      const { bad, a11y } = controlProps(field?.value, attrs, props.invalid);
      const bound = props.modelValue !== undefined;
      return (
        <select
          {...attrs}
          {...a11y}
          ref={el}
          class={[cx('m-select', props.size && 'm-input-sm', bad && 'is-danger'), attrs.class]}
          onChange={(e: Event) => { onChange(e); fire(attrs.onChange, e); }}
        >
          {props.placeholder != null && <option value="" selected={bound ? isOn('') : undefined}>{props.placeholder}</option>}
          {props.options?.map((o) => (typeof o === 'string'
            ? <option key={o} value={o} selected={bound ? isOn(o) : undefined}>{o}</option>
            : <option key={o.value} value={o.value} disabled={o.disabled} selected={bound ? isOn(o.value) : undefined}>{o.label}</option>))}
          {slots.default?.()}
        </select>
      );
    };
  },
});

const checkProps = {
  label: String,
  description: String,
  size: String as PropType<'sm' | 'lg'>,
  /** The mixed state (checkbox only), set on the DOM node. */
  indeterminate: Boolean,
  /** Marks the input invalid (aria-invalid), e.g. terms not accepted. */
  invalid: { type: Boolean, default: undefined },
};
const checkboxProps = { ...checkProps, /** v-model (checked). */ modelValue: { type: Boolean, default: undefined } };
const radioProps = {
  ...checkProps,
  /** v-model: the group's value; the radio is checked when it equals `value`. */
  modelValue: { type: [String, Number, Boolean] as PropType<string | number | boolean>, default: undefined },
  value: { type: [String, Number, Boolean] as PropType<string | number | boolean>, default: undefined },
};
export type MCheckboxProps = ExtractPublicPropTypes<typeof checkboxProps>;
export type MRadioProps = ExtractPublicPropTypes<typeof radioProps>;

/** Splits attrs: class/style for the wrapper, the rest (name, disabled, listeners …) for the inner <input>. */
function splitAttrs(attrs: Record<string, unknown>) {
  const { class: cls, style, ...rest } = attrs;
  const outer: { class?: any; style?: any } = {};
  if (cls !== undefined) outer.class = cls;
  if (style !== undefined) outer.style = style;
  return { outer, inner: rest };
}

function checkLabel(
  type: 'checkbox' | 'radio',
  p: { label?: string; description?: string; size?: string; indeterminate?: boolean; invalid?: boolean },
  slots: Record<string, ((...a: any[]) => any) | undefined>,
  attrs: Record<string, unknown>,
  input: Record<string, unknown>,
) {
  const { outer, inner } = splitAttrs(attrs);
  const label = slots.default?.() ?? slots.label?.() ?? p.label;
  const desc = slots.description?.() ?? p.description;
  return (
    <label {...outer} class={[cx('m-check', p.size && `m-check-${p.size}`), outer.class]}>
      <input {...inner} {...input} onChange={(e: Event) => { (input.onChange as (e: Event) => void)(e); fire(inner.onChange, e); }} type={type} indeterminate={(type === 'checkbox' && p.indeterminate) || undefined} aria-invalid={p.invalid || (inner['aria-invalid'] as boolean | 'true' | 'false' | undefined) || undefined} />{' '}
      {desc != null ? <span>{label}<span class="m-check-desc">{desc}</span></span> : label}
    </label>
  );
}

/** label.m-check around a checkbox; v-model is the checked state. Label: `label` prop or default slot. */
export const MCheckbox = defineComponent({
  name: 'MCheckbox',
  inheritAttrs: false,
  props: checkboxProps,
  emits: { 'update:modelValue': (_checked: boolean) => true },
  setup(props, { attrs, slots, emit }) {
    return () => checkLabel('checkbox', props, slots, attrs, {
      ...(props.modelValue !== undefined ? { checked: props.modelValue } : {}),
      onChange: (e: Event) => emit('update:modelValue', (e.target as HTMLInputElement).checked),
    });
  },
});

/** label.m-check around a radio; `v-model="picked" value="a"`. */
export const MRadio = defineComponent({
  name: 'MRadio',
  inheritAttrs: false,
  props: radioProps,
  emits: { 'update:modelValue': (_value: string | number | boolean) => true },
  setup(props, { attrs, slots, emit }) {
    return () => checkLabel('radio', props, slots, attrs, {
      ...(props.value !== undefined ? { value: props.value } : {}),
      ...(props.modelValue !== undefined ? { checked: props.modelValue === props.value } : {}),
      onChange: (e: Event) => { if ((e.target as HTMLInputElement).checked) emit('update:modelValue', props.value ?? (e.target as HTMLInputElement).value); },
    });
  },
});

const switchProps = { label: String, /** v-model (on/off). */ modelValue: { type: Boolean, default: undefined } };
export type MSwitchProps = ExtractPublicPropTypes<typeof switchProps>;

/** label.m-switch: a checkbox with role="switch"; v-model is the on state. */
export const MSwitch = defineComponent({
  name: 'MSwitch',
  inheritAttrs: false,
  props: switchProps,
  emits: { 'update:modelValue': (_checked: boolean) => true },
  setup(props, { attrs, slots, emit }) {
    return () => {
      const { outer, inner } = splitAttrs(attrs);
      const label = slots.default?.() ?? slots.label?.() ?? props.label;
      return (
        <label {...outer} class={['m-switch', outer.class]}>
          <input
            {...inner}
            {...(props.modelValue !== undefined ? { checked: props.modelValue } : {})}
            type="checkbox"
            role="switch"
            onChange={(e: Event) => { emit('update:modelValue', (e.target as HTMLInputElement).checked); fire(inner.onChange, e); }}
          />
          <span class="m-track" />
          {label != null && [' ', label]}
        </label>
      );
    };
  },
});

const rangeProps = { /** v-model (a number). */ modelValue: Number };
export type MRangeProps = ExtractPublicPropTypes<typeof rangeProps>;

/** input[type=range].m-range with v-model. Inside an MField it gets the field's id, required and help text. */
export const MRange = defineComponent({
  name: 'MRange',
  inheritAttrs: false,
  props: rangeProps,
  emits: { 'update:modelValue': (_value: number) => true },
  setup(props, { attrs, emit }) {
    const field = useField();
    return () => (
      <input
        {...attrs}
        {...controlProps(field?.value, attrs).a11y}
        {...(props.modelValue !== undefined ? { value: props.modelValue } : {})}
        type="range"
        class={['m-range', attrs.class]}
        onInput={(e: Event) => { emit('update:modelValue', (e.target as HTMLInputElement).valueAsNumber); fire(attrs.onInput, e); }}
      />
    );
  },
});

/** div.m-field-row: fields side by side. */
export const MFieldRow = defineComponent({
  name: 'MFieldRow',
  setup(_, { slots }) {
    return () => <div class="m-field-row">{slots.default?.()}</div>;
  },
});
