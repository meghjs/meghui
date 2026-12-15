import type { SVGAttributes } from 'react';
import { cx } from '../core/core.js';
import { SPRITE_SYMBOLS, type IconName } from '../core/sprite.js';

export type { IconName };

/** Renders the kit's icon sprite. Put it once in the root layout. */
export function MIconSprite() {
  return (
    <svg
      width="0"
      height="0"
      style={{ position: 'absolute' }}
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: SPRITE_SYMBOLS }}
    />
  );
}

export interface MIconProps extends SVGAttributes<SVGSVGElement> {
  name: IconName;
  /** Accessible name; without it the icon is decorative (aria-hidden). */
  label?: string;
}

/** <svg class="m-icon"><use href="#i-name"/></svg> */
export function MIcon({ name, label, className, ...rest }: MIconProps) {
  return (
    <svg
      className={cx('m-icon', className)}
      aria-hidden={label ? undefined : true}
      role={label ? 'img' : undefined}
      aria-label={label}
      {...rest}
    >
      <use href={`#i-${name}`} />
    </svg>
  );
}

/** Shorthand used across components: an optional icon prop. */
export const iconEl = (name?: IconName) => (name ? <MIcon name={name} /> : null);

/** Every icon in the sprite, for galleries and pickers. */
export { ICON_NAMES } from '../core/sprite.js';
