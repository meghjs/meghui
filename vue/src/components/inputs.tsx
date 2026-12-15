import { defineComponent, ref, type ExtractPublicPropTypes, type PropType } from 'vue';
import { STRENGTH_LABELS, checkPasswordRule, cx, passwordStrength, stepValue, type PasswordRule } from '../core/core.js';
import { MIcon, type IconName } from './icons.js';
import { useField, useId, useVModel } from './util.js';

/** Calls a listener from attrs (a function or an array of them) next to the component's own one. */
function fire(l: unknown, e: Event) {
  if (Array.isArray(l)) l.forEach((f) => typeof f === 'function' && f(e));
  else if (typeof l === 'function') l(e);
}
/** class/style for the wrapper, the rest for the inner <input>. */
function splitAttrs(attrs: Record<string, unknown>) {
  const { class: cls, style, ...rest } = attrs;
  const outer: { class?: any; style?: any } = {};
  if (cls !== undefined) outer.class = cls;
  if (style !== undefined) outer.style = style;
  return { outer, inner: rest };
}

// ---------- form structure ----------
const fieldsetProps = { legend: String };
export type MFieldsetProps = ExtractPublicPropTypes<typeof fieldsetProps>;
/** fieldset.m-fieldset; legend: prop or slot. */
export const MFieldset = defineComponent({
  name: 'MFieldset',
  props: fieldsetProps,
  setup(props, { slots }) {
    return () => {
      const legend = slots.legend?.() ?? props.legend;
      return (
        <fieldset class="m-fieldset">
          {legend != null && <legend>{legend}</legend>}
          {slots.default?.()}
        </fieldset>
      );
    };
  },
});

const formSectionProps = {
  title: String,
  description: String,
  danger: Boolean,
  /** Class of the right column (default m-stack). */
  bodyClassName: { type: String, default: 'm-stack' },
};
export type MFormSectionProps = ExtractPublicPropTypes<typeof formSectionProps>;
/** div.m-form-section: title + description on the left, fields on the right. Slots: title, description, default. */
export const MFormSection = defineComponent({
  name: 'MFormSection',
  props: formSectionProps,
  setup(props, { slots }) {
    return () => {
      const desc = slots.description?.() ?? props.description;
      return (
        <div class={cx('m-form-section', props.danger && 'is-danger')}>
          <div><h3>{slots.title?.() ?? props.title}</h3>{desc != null && <p>{desc}</p>}</div>
          <div class={props.bodyClassName || undefined}>{slots.default?.()}</div>
        </div>
      );
    };
  },
});

const simple = (name: string, cls: string, tag: 'div' | 'span' = 'div') => defineComponent({
  name,
  setup(_, { slots }) {
    return () => (tag === 'span' ? <span class={cls}>{slots.default?.()}</span> : <div class={cls}>{slots.default?.()}</div>);
  },
});
/** div.m-input-group: inputs, addons and buttons joined. */
export const MInputGroup = simple('MInputGroup', 'm-input-group');
/** span.m-input-addon. */
export const MInputAddon = simple('MInputAddon', 'm-input-addon', 'span');
/** div.m-filter-row: the filters above the charts or lists they scope. */
export const MFilterRow = simple('MFilterRow', 'm-filter-row');
/** div.m-toolbar: search, filters and buttons above a table or grid. */
export const MToolbar = simple('MToolbar', 'm-toolbar');

const checkListProps = { inline: Boolean };
export type MCheckListProps = ExtractPublicPropTypes<typeof checkListProps>;
export const MCheckList = defineComponent({
  name: 'MCheckList',
  props: checkListProps,
  setup(props, { slots }) {
    return () => <div class={cx('m-check-list', props.inline && 'is-inline')}>{slots.default?.()}</div>;
  },
});

const checkCardProps = {
  type: { type: String as PropType<'radio' | 'checkbox'>, default: 'radio' },
  title: String,
  description: String,
  /** Right side, e.g. a price. */
  meta: String,
  /** v-model: checked state for a checkbox; the group's value for a radio (checked when it equals `value`). */
  modelValue: { type: [String, Number, Boolean] as PropType<string | number | boolean>, default: undefined },
  value: { type: [String, Number, Boolean] as PropType<string | number | boolean>, default: undefined },
};
export type MCheckCardProps = ExtractPublicPropTypes<typeof checkCardProps>;
/** label.m-check-card: a selectable card around a radio or checkbox. Slots: title, description, meta. */
export const MCheckCard = defineComponent({
  name: 'MCheckCard',
  inheritAttrs: false,
  props: checkCardProps,
  emits: { 'update:modelValue': (_value: string | number | boolean) => true },
  setup(props, { attrs, slots, emit }) {
    const onChange = (e: Event) => {
      const el = e.target as HTMLInputElement;
      if (props.type === 'checkbox') emit('update:modelValue', el.checked);
      else if (el.checked) emit('update:modelValue', props.value ?? el.value);
    };
    return () => {
      const { outer, inner } = splitAttrs(attrs);
      const desc = slots.description?.() ?? props.description;
      const meta = slots.meta?.() ?? props.meta;
      const checked = props.modelValue === undefined ? {} : { checked: props.type === 'checkbox' ? !!props.modelValue : props.modelValue === props.value };
      return (
        <label {...outer} class={['m-check-card', outer.class]}>
          <input
            {...inner}
            {...(props.value !== undefined ? { value: props.value } : {})}
            {...checked}
            type={props.type}
            onChange={(e: Event) => { onChange(e); fire(inner.onChange, e); }}
          />
          <span><strong>{slots.title?.() ?? props.title}</strong>{desc != null && <span class="m-muted m-text-sm">{desc}</span>}</span>
          {meta != null && <span class="m-check-meta">{meta}</span>}
        </label>
      );
    };
  },
});

// ---------- drop zone ----------
const dropzoneProps = {
  icon: { type: String as PropType<IconName>, default: 'upload' },
  compact: Boolean,
  accept: String,
  multiple: Boolean,
  name: String,
};
export type MDropzoneProps = ExtractPublicPropTypes<typeof dropzoneProps>;
/** label.m-dropzone around a file input: click to browse, drop to add (is-dragover while over it). Emits `files` (File[]). */
export const MDropzone = defineComponent({
  name: 'MDropzone',
  props: dropzoneProps,
  emits: { files: (_files: File[]) => true },
  setup(props, { slots, emit }) {
    const over = ref(false);
    const input = ref<HTMLInputElement | null>(null);
    const enter = (e: DragEvent) => { e.preventDefault(); over.value = true; };
    return () => (
      <label
        class={cx('m-dropzone', props.compact && 'is-compact', over.value && 'is-dragover')}
        onDragenter={enter}
        onDragover={enter}
        onDragleave={() => { over.value = false; }}
        onDrop={(e: DragEvent) => {
          e.preventDefault();
          over.value = false;
          const files = e.dataTransfer?.files;
          if (input.value && files?.length) {
            input.value.files = files;
            emit('files', [...files]);
          }
        }}
      >
        <MIcon name={props.icon} />
        {slots.default?.()}
        <input
          ref={input}
          type="file"
          accept={props.accept}
          multiple={props.multiple}
          name={props.name}
          onChange={(e: Event) => { const f = (e.target as HTMLInputElement).files; if (f?.length) emit('files', [...f]); }}
        />
      </label>
    );
  },
});

// ---------- chip input ----------
const chipInputProps = {
  /** v-model: the tags. */
  modelValue: Array as PropType<string[]>,
  placeholder: String,
  id: String,
  /** Allow the same tag twice (default false). */
  duplicates: Boolean,
};
export type MChipInputProps = ExtractPublicPropTypes<typeof chipInputProps>;
/** div.m-chip-input: Enter or comma adds a tag, Backspace in the empty box removes the last, × removes one. */
export const MChipInput = defineComponent({
  name: 'MChipInput',
  props: chipInputProps,
  emits: { 'update:modelValue': (_v: string[]) => true, change: (_v: string[]) => true },
  setup(props, { emit }) {
    const field = useField();
    const tags = useVModel<string[]>(props, 'modelValue', emit, []);
    const setTags = (v: string[]) => { tags.value = v; emit('change', v); };
    const text = ref('');
    const box = ref<HTMLInputElement | null>(null);
    const add = (raw: string) => {
      const t = raw.trim().replace(/,$/, '').trim();
      text.value = '';
      if (box.value) box.value.value = '';
      if (!t || (!props.duplicates && tags.value.includes(t))) return;
      setTags([...tags.value, t]);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(text.value); }
      else if (e.key === 'Backspace' && !text.value && tags.value.length) { e.preventDefault(); setTags(tags.value.slice(0, -1)); }
    };
    return () => (
      <div class="m-chip-input" onClick={(e: MouseEvent) => { if (e.target === e.currentTarget) box.value?.focus(); }}>
        {tags.value.map((t, i) => (
          <span key={`${t}-${i}`} class="m-chip">
            {t}{' '}
            <button type="button" class="m-chip-remove" aria-label={`Remove ${t}`} onClick={() => { setTags(tags.value.filter((_, k) => k !== i)); box.value?.focus(); }}>
              <MIcon name="x" />
            </button>
          </span>
        ))}
        <input
          ref={box}
          id={props.id ?? field?.value.id}
          placeholder={props.placeholder}
          value={text.value}
          onInput={(e: Event) => { const v = (e.target as HTMLInputElement).value; if (v.endsWith(',')) add(v); else text.value = v; }}
          onKeydown={onKey}
          onBlur={() => text.value && add(text.value)}
        />
      </div>
    );
  },
});

// ---------- password ----------
const strengthProps = { value: { type: String, default: '' } };
export type MStrengthProps = ExtractPublicPropTypes<typeof strengthProps>;
/** .m-strength[data-level] + .m-strength-label, scored by passwordStrength. */
export const MStrength = defineComponent({
  name: 'MStrength',
  props: strengthProps,
  setup(props) {
    return () => {
      const level = passwordStrength(props.value);
      return [
        <div class="m-strength" data-level={level}><i /><i /><i /><i /></div>,
        <div class="m-strength-label"><span>Strength</span><span aria-live="polite">{props.value ? STRENGTH_LABELS[level] : ''}</span></div>,
      ];
    };
  },
});

export interface PasswordRuleItem { rule: PasswordRule; label: string }
const reqListProps = {
  value: { type: String, default: '' },
  rules: { type: Array as PropType<PasswordRuleItem[]>, default: () => [] },
  /** What a "match" rule compares with (the confirm field). */
  matchValue: { type: String, default: '' },
  stacked: Boolean,
};
export type MReqListProps = ExtractPublicPropTypes<typeof reqListProps>;
/** ul.m-req-list: li.is-met per rule, read out as "<rule>: done / not yet". */
export const MReqList = defineComponent({
  name: 'MReqList',
  props: reqListProps,
  setup(props) {
    return () => (
      <ul class={cx('m-req-list', props.stacked && 'is-stacked')}>
        {props.rules.map((r, i) => {
          const met = checkPasswordRule(r.rule, props.value, props.matchValue);
          return <li key={i} data-rule={r.rule} class={met ? 'is-met' : undefined} aria-label={`${r.label}: ${met ? 'done' : 'not yet'}`}>{r.label}</li>;
        })}
      </ul>
    );
  },
});

const passwordInputProps = {
  /** v-model. */
  modelValue: String,
  /** Show the strength meter under the field. */
  strength: Boolean,
  /** Rules checked as you type (.m-req-list under the meter). */
  rules: Array as PropType<PasswordRuleItem[]>,
  matchValue: String,
  invalid: { type: Boolean, default: undefined },
  id: String,
};
export type MPasswordInputProps = ExtractPublicPropTypes<typeof passwordInputProps>;
/** .m-input-action with a reveal button (aria-pressed, "Show password" / "Hide password"), optional strength and rules. Attrs go on the <input>. */
export const MPasswordInput = defineComponent({
  name: 'MPasswordInput',
  inheritAttrs: false,
  props: passwordInputProps,
  emits: { 'update:modelValue': (_v: string) => true },
  setup(props, { attrs, emit }) {
    const field = useField();
    const auto = useId('m-pw');
    const v = useVModel<string>(props, 'modelValue', emit, '');
    const shown = ref(false);
    return () => {
      const f = field?.value;
      const inputId = props.id ?? f?.id ?? auto;
      const bad = props.invalid ?? f?.invalid ?? false;
      const current = v.value ?? '';
      return [
        <div class="m-input-action">
          <input
            id={inputId}
            aria-invalid={bad || undefined}
            aria-describedby={f?.describedBy}
            required={(attrs.required ?? f?.required) as boolean | undefined}
            {...attrs}
            class={[cx('m-input', bad && 'is-danger'), attrs.class]}
            type={shown.value ? 'text' : 'password'}
            value={current}
            onInput={(e: Event) => { v.value = (e.target as HTMLInputElement).value; fire(attrs.onInput, e); }}
          />
          <button
            type="button"
            class="m-input-action-btn"
            aria-pressed={shown.value}
            aria-label={shown.value ? 'Hide password' : 'Show password'}
            aria-controls={inputId}
            onClick={() => { shown.value = !shown.value; }}
          >
            <MIcon name="eye" class="m-icon-on" /><MIcon name="eye-off" class="m-icon-off" />
          </button>
        </div>,
        props.strength && <div><MStrength value={current} /></div>,
        props.rules && <MReqList value={current} rules={props.rules} matchValue={props.matchValue} />,
      ];
    };
  },
});

// ---------- one-time code ----------
const otpProps = {
  length: { type: Number, default: 6 },
  /** Put a dash after this many boxes (e.g. 3 for 123–456). */
  separatorAfter: Number,
  /** v-model: the code. */
  modelValue: String,
  invalid: Boolean,
  /** Adds a hidden input with this name so the code posts with the form. */
  name: String,
  disabled: Boolean,
};
export type MOtpProps = ExtractPublicPropTypes<typeof otpProps>;
/** div.m-otp: auto-advance, paste or autofill fills every box, Backspace goes back, arrows move, focus selects. Emits `complete` when all boxes are filled. */
export const MOtp = defineComponent({
  name: 'MOtp',
  props: otpProps,
  emits: { 'update:modelValue': (_v: string) => true, change: (_v: string) => true, complete: (_v: string) => true },
  setup(props, { emit }) {
    const code = useVModel<string>(props, 'modelValue', emit, '');
    const boxes: Array<HTMLInputElement | null> = [];
    const chars = () => Array.from({ length: props.length }, (_, i) => (code.value ?? '')[i] ?? '');
    const commit = (next: string[]) => {
      const c = next.join('');
      code.value = c;
      emit('change', c);
      if (next.every((ch) => ch) && c.length === props.length) emit('complete', c);
    };
    const focus = (i: number) => { const b = boxes[Math.max(0, Math.min(props.length - 1, i))]; b?.focus(); b?.select(); };
    const fill = (i: number, text: string) => {
      const next = chars();
      let k = i;
      for (const ch of text.replace(/\s+/g, '').split('')) { if (k >= props.length) break; next[k++] = ch; }
      commit(next);
      requestAnimationFrame(() => boxes[Math.min(k, props.length - 1)]?.focus());
    };
    return () => {
      const cs = chars();
      const items = [];
      for (let i = 0; i < props.length; i++) {
        if (props.separatorAfter && i === props.separatorAfter) items.push(<span key="sep" class="m-otp-sep">–</span>);
        items.push(
          <input
            key={i}
            ref={(el) => { boxes[i] = el as HTMLInputElement | null; }}
            inputmode="numeric"
            autocomplete={i === 0 ? 'one-time-code' : undefined}
            maxlength={props.length}
            placeholder=" "
            aria-label={`Digit ${i + 1}`}
            disabled={props.disabled}
            value={cs[i]}
            onInput={(e: Event) => {
              const el = e.target as HTMLInputElement;
              const v = el.value;
              if (v.length > 1) { fill(i, v); el.value = chars()[i]; return; } // autofill drops the whole code in one box
              const next = chars();
              next[i] = v;
              commit(next);
              if (v) focus(i + 1);
            }}
            onPaste={(e: ClipboardEvent) => { e.preventDefault(); fill(i, e.clipboardData?.getData('text') ?? ''); }}
            onKeydown={(e: KeyboardEvent) => {
              const c = chars();
              if (e.key === 'Backspace' && !c[i] && i > 0) { e.preventDefault(); c[i - 1] = ''; commit(c); boxes[i - 1]?.focus(); }
              else if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); boxes[i - 1]?.focus(); }
              else if (e.key === 'ArrowRight' && i < props.length - 1) { e.preventDefault(); boxes[i + 1]?.focus(); }
            }}
            onFocus={(e: FocusEvent) => (e.target as HTMLInputElement).select()}
          />,
        );
      }
      return (
        <div class={cx('m-otp', props.invalid && 'is-danger')} data-otp="">
          {items}
          {props.name && <input type="hidden" name={props.name} value={code.value ?? ''} />}
        </div>
      );
    };
  },
});

// ---------- stepper ----------
const stepperProps = {
  /** v-model (a number; NaN while the box is empty). */
  modelValue: Number,
  min: Number,
  max: Number,
  step: { type: Number, default: 1 },
  name: String,
  /** The number input's label (default "Quantity"). */
  label: { type: String, default: 'Quantity' },
  decrementLabel: { type: String, default: 'Fewer' },
  incrementLabel: { type: String, default: 'More' },
  disabled: Boolean,
};
export type MStepperProps = ExtractPublicPropTypes<typeof stepperProps>;
/** div.m-stepper: − / + around a number input; buttons turn off at min and max. */
export const MStepper = defineComponent({
  name: 'MStepper',
  props: stepperProps,
  emits: { 'update:modelValue': (_v: number) => true, change: (_v: number) => true },
  setup(props, { emit }) {
    const v = useVModel<number>(props, 'modelValue', emit, 0);
    const set = (n: number) => { if (Object.is(n, v.value)) return; v.value = n; emit('change', n); };
    const by = (dir: number) => set(stepValue(v.value, dir, props.step, props.min, props.max));
    return () => {
      const cur = v.value;
      return (
        <div class="m-stepper" data-stepper="">
          <button type="button" data-step="-1" aria-label={props.decrementLabel} disabled={props.disabled || (props.min != null && cur <= props.min)} onClick={() => by(-1)}><MIcon name="minus" /></button>
          <input
            type="number"
            value={Number.isFinite(cur) ? cur : ''}
            min={props.min}
            max={props.max}
            step={props.step}
            name={props.name}
            aria-label={props.label}
            disabled={props.disabled}
            onInput={(e: Event) => { const t = (e.target as HTMLInputElement).value; set(t === '' ? NaN : Number(t)); }}
            onBlur={() => { if (Number.isFinite(v.value)) set(stepValue(v.value, 0, props.step, props.min, props.max)); }}
          />
          <button type="button" data-step="1" aria-label={props.incrementLabel} disabled={props.disabled || (props.max != null && cur >= props.max)} onClick={() => by(1)}><MIcon name="plus" /></button>
        </div>
      );
    };
  },
});
