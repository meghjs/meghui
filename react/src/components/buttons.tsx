import { createContext, forwardRef, useContext, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react';
import { cx } from '../core/core.js';
import { MIcon, iconEl, type IconName } from './icons.js';
import { useControllable } from './layout.js';
import type { ButtonVariant } from './basics.js';

/** An MToggleGroup hands its value to the toggles inside it (data-press-group). */
interface GroupCtx { value: string | null; set: (v: string) => void }
const ToggleGroupContext = createContext<GroupCtx | null>(null);

export interface MToggleButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'value'> {
  pressed?: boolean;
  defaultPressed?: boolean;
  onPressedChange?: (pressed: boolean) => void;
  /** Inside an MToggleGroup: this toggle's value. */
  value?: string;
  variant?: ButtonVariant;
  size?: 'sm' | 'lg';
  iconOnly?: boolean;
  /** Icon before the text. */
  icon?: IconName;
  /** Two icons that swap with the state (.m-icon-on shows while off, .m-icon-off while on). */
  iconOn?: IconName;
  iconOff?: IconName;
  /** No m-btn classes: for .m-media-action, .m-swatch-dot, .m-input-action-btn. */
  unstyled?: boolean;
}
/** A button with aria-pressed (the kit's data-press). Controlled or not; in a group only one is pressed. */
export const MToggleButton = forwardRef<HTMLButtonElement, MToggleButtonProps>(function MToggleButton(
  { pressed, defaultPressed = false, onPressedChange, value, variant, size, iconOnly, icon, iconOn, iconOff, unstyled, className, children, onClick, type = 'button', ...rest },
  ref,
) {
  const group = useContext(ToggleGroupContext);
  const [own, setOwn] = useControllable(pressed, defaultPressed, onPressedChange);
  const on = group && value != null ? group.value === value : own;
  const cls = unstyled ? className : cx('m-btn', variant && `m-btn-${variant}`, size && `m-btn-${size}`, iconOnly && 'm-btn-icon', className);
  return (
    <button
      ref={ref}
      type={type}
      className={cls || undefined}
      aria-pressed={on}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented) return;
        if (group && value != null) group.set(value);
        else setOwn(!on);
      }}
      {...rest}
    >
      {iconOn && <MIcon name={iconOn} className="m-icon-on" />}
      {iconOff && <MIcon name={iconOff} className="m-icon-off" />}
      {iconEl(icon)}
      {icon && children != null ? ' ' : null}
      {children}
    </button>
  );
});

export interface MToggleGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'onChange' | 'defaultValue'> {
  value?: string | null;
  defaultValue?: string | null;
  onChange?: (value: string) => void;
  children?: ReactNode;
}
/** Exclusive toggles: pressing one releases the others. */
export function MToggleGroup({ value, defaultValue = null, onChange, className, children, ...rest }: MToggleGroupProps) {
  const [current, setCurrent] = useControllable<string | null>(value, defaultValue, onChange as (v: string | null) => void);
  return (
    <ToggleGroupContext.Provider value={{ value: current, set: (v) => setCurrent(v) }}>
      <div className={className} role="group" {...rest}>{children}</div>
    </ToggleGroupContext.Provider>
  );
}
