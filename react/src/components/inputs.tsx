import {
  forwardRef,
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FieldsetHTMLAttributes,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type LabelHTMLAttributes,
  type ReactNode,
} from 'react';
import { STRENGTH_LABELS, checkPasswordRule, cx, passwordStrength, stepValue, type PasswordRule } from '../core/core.js';
import { MIcon, type IconName } from './icons.js';
import { useControllable } from './layout.js';
import { useField } from './forms.js';

type Div = HTMLAttributes<HTMLDivElement>;

// ---------- form structure ----------
export interface MFieldsetProps extends FieldsetHTMLAttributes<HTMLFieldSetElement> {
  legend?: ReactNode;
}
export function MFieldset({ legend, className, children, ...rest }: MFieldsetProps) {
  return (
    <fieldset className={cx('m-fieldset', className)} {...rest}>
      {legend != null && <legend>{legend}</legend>}
      {children}
    </fieldset>
  );
}
export interface MFormSectionProps extends Omit<Div, 'title'> {
  title: ReactNode;
  description?: ReactNode;
  danger?: boolean;
  /** Class of the right column (default m-stack). */
  bodyClassName?: string;
}
/** div.m-form-section: title + description on the left, fields on the right. */
export function MFormSection({ title, description, danger, bodyClassName = 'm-stack', className, children, ...rest }: MFormSectionProps) {
  return (
    <div className={cx('m-form-section', danger && 'is-danger', className)} {...rest}>
      <div><h3>{title}</h3>{description != null && <p>{description}</p>}</div>
      <div className={bodyClassName || undefined}>{children}</div>
    </div>
  );
}
export function MInputGroup({ className, ...rest }: Div) {
  return <div className={cx('m-input-group', className)} {...rest} />;
}
export function MInputAddon({ className, ...rest }: HTMLAttributes<HTMLSpanElement>) {
  return <span className={cx('m-input-addon', className)} {...rest} />;
}
/** div.m-filter-row: the filters above the charts or lists they scope. */
export function MFilterRow({ className, ...rest }: Div) {
  return <div className={cx('m-filter-row', className)} {...rest} />;
}
/** div.m-toolbar: search, filters and buttons above a table or grid. */
export function MToolbar({ className, ...rest }: Div) {
  return <div className={cx('m-toolbar', className)} {...rest} />;
}
export interface MCheckListProps extends Div { inline?: boolean }
export function MCheckList({ inline, className, ...rest }: MCheckListProps) {
  return <div className={cx('m-check-list', inline && 'is-inline', className)} {...rest} />;
}
export interface MCheckCardProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'title'> {
  type?: 'radio' | 'checkbox';
  title: ReactNode;
  description?: ReactNode;
  /** Right side, e.g. a price. */
  meta?: ReactNode;
}
/** label.m-check-card: a selectable card around a radio or checkbox. */
export const MCheckCard = forwardRef<HTMLInputElement, MCheckCardProps>(function MCheckCard({ type = 'radio', title, description, meta, className, ...rest }, ref) {
  return (
    <label className={cx('m-check-card', className)}>
      <input ref={ref} type={type} {...rest} />
      <span><strong>{title}</strong>{description != null && <span className="m-muted m-text-sm">{description}</span>}</span>
      {meta != null && <span className="m-check-meta">{meta}</span>}
    </label>
  );
});

// ---------- drop zone ----------
export interface MDropzoneProps extends Omit<LabelHTMLAttributes<HTMLLabelElement>, 'onDrop'> {
  icon?: IconName;
  compact?: boolean;
  accept?: string;
  multiple?: boolean;
  name?: string;
  /** Files picked or dropped. */
  onFiles?: (files: File[]) => void;
}
/** label.m-dropzone around a file input: click to browse, drop to add (is-dragover while over it). */
export function MDropzone({ icon = 'upload', compact, accept, multiple, name, onFiles, className, children, ...rest }: MDropzoneProps) {
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  return (
    <label
      className={cx('m-dropzone', compact && 'is-compact', over && 'is-dragover', className)}
      onDragEnter={(e) => { e.preventDefault(); setOver(true); }}
      onDragOver={(e) => { e.preventDefault(); setOver(true); }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        if (input.current && e.dataTransfer.files.length) {
          input.current.files = e.dataTransfer.files;
          onFiles?.([...e.dataTransfer.files]);
        }
      }}
      {...rest}
    >
      <MIcon name={icon} />
      {children}
      <input ref={input} type="file" accept={accept} multiple={multiple} name={name} onChange={(e) => e.target.files?.length && onFiles?.([...e.target.files])} />
    </label>
  );
}

// ---------- chip input ----------
export interface MChipInputProps extends Omit<Div, 'onChange' | 'defaultValue'> {
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  placeholder?: string;
  id?: string;
  /** Allow the same tag twice (default false). */
  duplicates?: boolean;
}
/** div.m-chip-input: Enter or comma adds a tag, Backspace in the empty box removes the last, × removes one. */
export function MChipInput({ value, defaultValue = [], onChange, placeholder, id, duplicates, className, ...rest }: MChipInputProps) {
  const field = useField();
  const [tags, setTags] = useControllable(value, defaultValue, onChange);
  const [text, setText] = useState('');
  const box = useRef<HTMLInputElement>(null);
  const add = (raw: string) => {
    const t = raw.trim().replace(/,$/, '').trim();
    if (!t || (!duplicates && tags.includes(t))) { setText(''); return; }
    setTags([...tags, t]);
    setText('');
  };
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); add(text); }
    else if (e.key === 'Backspace' && !text && tags.length) { e.preventDefault(); setTags(tags.slice(0, -1)); }
  };
  return (
    <div className={cx('m-chip-input', className)} onClick={(e) => { if (e.target === e.currentTarget) box.current?.focus(); }} {...rest}>
      {tags.map((t, i) => (
        <span key={`${t}-${i}`} className="m-chip">
          {t}{' '}
          <button type="button" className="m-chip-remove" aria-label={`Remove ${t}`} onClick={() => { setTags(tags.filter((_, k) => k !== i)); box.current?.focus(); }}>
            <MIcon name="x" />
          </button>
        </span>
      ))}
      <input
        ref={box}
        id={id ?? field?.id}
        placeholder={placeholder}
        value={text}
        onChange={(e) => { if (e.target.value.endsWith(',')) add(e.target.value); else setText(e.target.value); }}
        onKeyDown={onKey}
        onBlur={() => text && add(text)}
      />
    </div>
  );
}

// ---------- password ----------
export interface MStrengthProps { value: string }
/** .m-strength[data-level] + .m-strength-label, scored by passwordStrength. */
export function MStrength({ value }: MStrengthProps) {
  const level = passwordStrength(value);
  return (
    <>
      <div className="m-strength" data-level={level}><i /><i /><i /><i /></div>
      <div className="m-strength-label"><span>Strength</span><span aria-live="polite">{value ? STRENGTH_LABELS[level] : ''}</span></div>
    </>
  );
}
export interface PasswordRuleItem { rule: PasswordRule; label: ReactNode }
export interface MReqListProps extends HTMLAttributes<HTMLUListElement> {
  value: string;
  rules: PasswordRuleItem[];
  /** What a "match" rule compares with (the confirm field). */
  matchValue?: string;
  stacked?: boolean;
}
const textOf = (n: ReactNode): string => (typeof n === 'string' || typeof n === 'number' ? String(n) : Array.isArray(n) ? n.map(textOf).join('') : '');
/** ul.m-req-list: li.is-met per rule, read out as "<rule>: done / not yet". */
export function MReqList({ value, rules, matchValue = '', stacked, className, ...rest }: MReqListProps) {
  return (
    <ul className={cx('m-req-list', stacked && 'is-stacked', className)} {...rest}>
      {rules.map((r, i) => {
        const met = checkPasswordRule(r.rule, value, matchValue);
        return <li key={i} data-rule={r.rule} className={met ? 'is-met' : undefined} aria-label={`${textOf(r.label)}: ${met ? 'done' : 'not yet'}`}>{r.label}</li>;
      })}
    </ul>
  );
}
export interface MPasswordInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue' | 'onChange'> {
  value?: string;
  defaultValue?: string;
  onChange?: (value: string, e: ChangeEvent<HTMLInputElement>) => void;
  /** Show the strength meter under the field. */
  strength?: boolean;
  /** Rules checked as you type (.m-req-list under the meter). */
  rules?: PasswordRuleItem[];
  matchValue?: string;
  invalid?: boolean;
}
/** .m-input-action with a reveal button (aria-pressed, "Show password" / "Hide password"), optional strength and rules. */
export const MPasswordInput = forwardRef<HTMLInputElement, MPasswordInputProps>(function MPasswordInput(
  { value, defaultValue = '', onChange, strength, rules, matchValue, invalid, className, id, ...rest },
  ref,
) {
  const field = useField();
  const auto = `m-pw${useId().replace(/:/g, '')}`;
  const inputId = id ?? field?.id ?? auto;
  const [v, setV] = useState(defaultValue);
  const current = value ?? v;
  const [shown, setShown] = useState(false);
  const bad = invalid ?? field?.invalid ?? false;
  return (
    <>
      <div className="m-input-action">
        <input
          ref={ref}
          id={inputId}
          className={cx('m-input', bad && 'is-danger', className)}
          type={shown ? 'text' : 'password'}
          value={current}
          aria-invalid={bad || undefined}
          aria-describedby={field?.describedBy}
          required={rest.required ?? field?.required}
          onChange={(e) => { if (value === undefined) setV(e.target.value); onChange?.(e.target.value, e); }}
          {...rest}
        />
        <button
          type="button"
          className="m-input-action-btn"
          aria-pressed={shown}
          aria-label={shown ? 'Hide password' : 'Show password'}
          aria-controls={inputId}
          onClick={() => setShown(!shown)}
        >
          <MIcon name="eye" className="m-icon-on" /><MIcon name="eye-off" className="m-icon-off" />
        </button>
      </div>
      {strength && <div><MStrength value={current} /></div>}
      {rules && <MReqList value={current} rules={rules} matchValue={matchValue} />}
    </>
  );
});

// ---------- one-time code ----------
export interface MOtpProps extends Omit<Div, 'onChange' | 'defaultValue'> {
  length?: number;
  /** Put a dash after this many boxes (e.g. 3 for 123–456). */
  separatorAfter?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (code: string) => void;
  /** All boxes filled. */
  onComplete?: (code: string) => void;
  invalid?: boolean;
  /** Adds a hidden input with this name so the code posts with the form. */
  name?: string;
  disabled?: boolean;
}
/** div.m-otp: auto-advance, paste or autofill fills every box, Backspace goes back, arrows move, focus selects. */
export function MOtp({ length = 6, separatorAfter, value, defaultValue = '', onChange, onComplete, invalid, name, disabled, className, ...rest }: MOtpProps) {
  const [code, setCode] = useControllable(value, defaultValue, onChange);
  const boxes = useRef<Array<HTMLInputElement | null>>([]);
  const chars = Array.from({ length }, (_, i) => code[i] ?? '');
  const commit = (next: string[]) => {
    const c = next.join('');
    setCode(c);
    if (next.every((ch) => ch) && c.length === length) onComplete?.(c);
  };
  const focus = (i: number) => { const b = boxes.current[Math.max(0, Math.min(length - 1, i))]; b?.focus(); b?.select(); };
  const fill = (i: number, text: string) => {
    const next = [...chars];
    let k = i;
    for (const ch of text.replace(/\s+/g, '').split('')) { if (k >= length) break; next[k++] = ch; }
    commit(next);
    requestAnimationFrame(() => boxes.current[Math.min(k, length - 1)]?.focus());
  };
  const items: ReactNode[] = [];
  for (let i = 0; i < length; i++) {
    if (separatorAfter && i === separatorAfter) items.push(<span key="sep" className="m-otp-sep">–</span>);
    items.push(
      <input
        key={i}
        ref={(el) => { boxes.current[i] = el; }}
        inputMode="numeric"
        autoComplete={i === 0 ? 'one-time-code' : undefined}
        maxLength={length}
        placeholder=" "
        aria-label={`Digit ${i + 1}`}
        disabled={disabled}
        value={chars[i]}
        onChange={(e) => {
          const v = e.target.value;
          if (v.length > 1) { fill(i, v); return; } // autofill drops the whole code in one box
          const next = [...chars];
          next[i] = v;
          commit(next);
          if (v) focus(i + 1);
        }}
        onPaste={(e) => { e.preventDefault(); fill(i, e.clipboardData.getData('text')); }}
        onKeyDown={(e) => {
          if (e.key === 'Backspace' && !chars[i] && i > 0) { e.preventDefault(); const next = [...chars]; next[i - 1] = ''; commit(next); boxes.current[i - 1]?.focus(); }
          else if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); boxes.current[i - 1]?.focus(); }
          else if (e.key === 'ArrowRight' && i < length - 1) { e.preventDefault(); boxes.current[i + 1]?.focus(); }
        }}
        onFocus={(e) => e.target.select()}
      />,
    );
  }
  return (
    <div className={cx('m-otp', invalid && 'is-danger', className)} data-otp="" {...rest}>
      {items}
      {name && <input type="hidden" name={name} value={code} />}
    </div>
  );
}

// ---------- stepper ----------
export interface MStepperProps extends Omit<Div, 'onChange' | 'defaultValue'> {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  name?: string;
  /** The number input's label (default "Quantity"). */
  label?: string;
  decrementLabel?: string;
  incrementLabel?: string;
  disabled?: boolean;
}
/** div.m-stepper: − / + around a number input; buttons turn off at min and max. */
export function MStepper({ value, defaultValue = 0, onChange, min, max, step = 1, name, label = 'Quantity', decrementLabel = 'Fewer', incrementLabel = 'More', disabled, className, ...rest }: MStepperProps) {
  const [v, setV] = useControllable(value, defaultValue, onChange);
  const by = (dir: number) => setV(stepValue(v, dir, step, min, max));
  return (
    <div className={cx('m-stepper', className)} data-stepper="" {...rest}>
      <button type="button" data-step="-1" aria-label={decrementLabel} disabled={disabled || (min != null && v <= min)} onClick={() => by(-1)}><MIcon name="minus" /></button>
      <input
        type="number"
        value={Number.isFinite(v) ? v : ''}
        min={min}
        max={max}
        step={step}
        name={name}
        aria-label={label}
        disabled={disabled}
        onChange={(e) => setV(e.target.value === '' ? NaN : Number(e.target.value))}
        onBlur={() => { if (Number.isFinite(v)) setV(stepValue(v, 0, step, min, max)); }}
      />
      <button type="button" data-step="1" aria-label={incrementLabel} disabled={disabled || (max != null && v >= max)} onClick={() => by(1)}><MIcon name="plus" /></button>
    </div>
  );
}
