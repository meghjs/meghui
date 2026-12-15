import {
  createContext,
  forwardRef,
  useContext,
  useEffect,
  useId,
  useRef,
  type HTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { cx } from '../core/core.js';
import { MIcon, type IconName } from './icons.js';

/** MField hands its id and error state to the control inside it. */
interface FieldCtx { id: string; invalid: boolean; describedBy?: string; required?: boolean }
const FieldContext = createContext<FieldCtx | null>(null);
export const useField = () => useContext(FieldContext);

export interface MFieldProps extends HTMLAttributes<HTMLDivElement> {
  label?: ReactNode;
  help?: ReactNode;
  /** Error text; also marks the control invalid. */
  error?: ReactNode;
  /** Success text (.m-help.is-success), e.g. "Name is available". */
  success?: ReactNode;
  required?: boolean;
  /** Control id; generated when omitted. */
  htmlFor?: string;
  /** A group of controls (checkboxes, radios, switches): the label is a span.m-label, not a <label for>. */
  group?: boolean;
  /** Element for the help / error text (default p; span sits tighter, without the paragraph margin). */
  helpAs?: 'p' | 'span';
}
export function MField({ label, help, error, success, required, htmlFor, group, helpAs: Help = 'p', className, children, ...rest }: MFieldProps) {
  const auto = useId();
  const id = htmlFor ?? `m-f${auto.replace(/:/g, '')}`;
  const helpId = help != null || error != null || success != null ? `${id}-help` : undefined;
  return (
    <FieldContext.Provider value={{ id, invalid: error != null && error !== false, describedBy: helpId, required }}>
      <div className={cx('m-field', className)} {...rest}>
        {label != null && group && (
          <span className="m-label" id={`${id}-label`}>
            {label}
            {required && <> <span className="m-req" aria-hidden="true">*</span></>}
          </span>
        )}
        {label != null && !group && (
          <label className="m-label" htmlFor={id} id={`${id}-label`}>
            {label}
            {required && <> <span className="m-req" aria-hidden="true">*</span></>}
          </label>
        )}
        {children}
        {(error != null && error !== false) ? (
          <Help className="m-help is-danger" id={helpId}>{error}</Help>
        ) : success != null ? (
          <Help className="m-help is-success" id={helpId}>{success}</Help>
        ) : help != null ? (
          <Help className="m-help" id={helpId}>{help}</Help>
        ) : null}
      </div>
    </FieldContext.Provider>
  );
}

function controlProps<T extends { id?: string; required?: boolean; 'aria-invalid'?: unknown; 'aria-describedby'?: string }>(field: FieldCtx | null, p: T, invalid?: boolean) {
  const bad = invalid ?? field?.invalid ?? false;
  return {
    id: p.id ?? field?.id,
    required: p.required ?? field?.required,
    'aria-invalid': bad || undefined,
    'aria-describedby': p['aria-describedby'] ?? field?.describedBy,
    bad,
  };
}

export interface MInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size'> {
  size?: 'sm' | 'lg';
  invalid?: boolean;
  /** Green border (.is-success). */
  valid?: boolean;
  /** Icon inside the field, on the left. */
  icon?: IconName;
}
export const MInput = forwardRef<HTMLInputElement, MInputProps>(function MInput({ size, invalid, valid, icon, className, ...rest }, ref) {
  const { bad, ...a11y } = controlProps(useField(), rest, invalid);
  const input = <input ref={ref} className={cx('m-input', size && `m-input-${size}`, bad && 'is-danger', valid && 'is-success', className)} {...rest} {...a11y} />;
  return icon ? <div className="m-input-icon"><MIcon name={icon} />{input}</div> : input;
});

export interface MTextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> { invalid?: boolean }
export const MTextarea = forwardRef<HTMLTextAreaElement, MTextareaProps>(function MTextarea({ invalid, className, ...rest }, ref) {
  const { bad, ...a11y } = controlProps(useField(), rest, invalid);
  return <textarea ref={ref} className={cx('m-textarea', bad && 'is-danger', className)} {...rest} {...a11y} />;
});

export type SelectOption = string | { value: string; label: string; disabled?: boolean };
export interface MSelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  options?: SelectOption[];
  placeholder?: string;
  invalid?: boolean;
  size?: 'sm';
}
export const MSelect = forwardRef<HTMLSelectElement, MSelectProps>(function MSelect({ options, placeholder, invalid, size, className, children, ...rest }, ref) {
  const { bad, ...a11y } = controlProps(useField(), rest, invalid);
  return (
    <select ref={ref} className={cx('m-select', size && 'm-input-sm', bad && 'is-danger', className)} {...rest} {...a11y}>
      {placeholder != null && <option value="">{placeholder}</option>}
      {options?.map((o) => (typeof o === 'string' ? <option key={o} value={o}>{o}</option> : <option key={o.value} value={o.value} disabled={o.disabled}>{o.label}</option>))}
      {children}
    </select>
  );
});

interface CheckOwn {
  label?: ReactNode;
  description?: ReactNode;
  size?: 'sm' | 'lg';
  /** The mixed state (checkbox only), set on the DOM node. */
  indeterminate?: boolean;
  /** Marks the input invalid (aria-invalid), e.g. terms not accepted. */
  invalid?: boolean;
}
export type MCheckboxProps = CheckOwn & Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'>;

function CheckLabel({ type, label, description, size, indeterminate, invalid, className, inputRef, ...rest }: CheckOwn & Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> & { type: 'checkbox' | 'radio'; inputRef: React.Ref<HTMLInputElement> }) {
  const own = useRef<HTMLInputElement | null>(null);
  useEffect(() => { if (own.current) own.current.indeterminate = !!indeterminate; }, [indeterminate]);
  const setRef = (el: HTMLInputElement | null) => {
    own.current = el;
    if (typeof inputRef === 'function') inputRef(el);
    else if (inputRef) (inputRef as React.MutableRefObject<HTMLInputElement | null>).current = el;
  };
  return (
    <label className={cx('m-check', size && `m-check-${size}`, className)}>
      <input ref={setRef} type={type} aria-invalid={invalid || rest['aria-invalid'] || undefined} {...rest} />{' '}
      {description != null ? <span>{label}<span className="m-check-desc">{description}</span></span> : label}
    </label>
  );
}
export const MCheckbox = forwardRef<HTMLInputElement, MCheckboxProps>(function MCheckbox(props, ref) {
  return <CheckLabel type="checkbox" inputRef={ref} {...props} />;
});
export const MRadio = forwardRef<HTMLInputElement, MCheckboxProps>(function MRadio(props, ref) {
  return <CheckLabel type="radio" inputRef={ref} {...props} />;
});

export interface MSwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> { label?: ReactNode }
export const MSwitch = forwardRef<HTMLInputElement, MSwitchProps>(function MSwitch({ label, className, ...rest }, ref) {
  return (
    <label className={cx('m-switch', className)}>
      <input ref={ref} type="checkbox" role="switch" {...rest} />
      <span className="m-track" />
      {label != null && <> {label}</>}
    </label>
  );
});

/** input[type=range].m-range. Inside an MField it gets the field's id, required and help text. */
export const MRange = forwardRef<HTMLInputElement, Omit<InputHTMLAttributes<HTMLInputElement>, 'type'>>(function MRange({ className, ...rest }, ref) {
  const { bad: _bad, ...a11y } = controlProps(useField(), rest);
  return <input ref={ref} type="range" className={cx('m-range', className)} {...rest} {...a11y} />;
});

export function MFieldRow({ className, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return <div className={cx('m-field-row', className)} {...rest} />;
}
