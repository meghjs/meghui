import { defineComponent, h, type PropType } from 'vue';
import { SPRITE_SYMBOLS, type IconName } from '../core/sprite.js';

export type { IconName };

/** Renders the kit's icon sprite. Put it once in the root component. */
export const MIconSprite = defineComponent({
  name: 'MIconSprite',
  setup() {
    return () => <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" innerHTML={SPRITE_SYMBOLS} />;
  },
});

/** <svg class="m-icon"><use href="#i-name"/></svg> */
export const MIcon = defineComponent({
  name: 'MIcon',
  props: {
    name: { type: String as PropType<IconName>, required: true },
    /** Accessible name; without it the icon is decorative (aria-hidden). */
    label: String,
  },
  setup(props) {
    return () => (
      <svg class="m-icon" aria-hidden={props.label ? undefined : 'true'} role={props.label ? 'img' : undefined} aria-label={props.label}>
        <use href={`#i-${props.name}`} />
      </svg>
    );
  },
});

/** Shorthand used across components: an optional icon prop. */
export const iconEl = (name?: IconName, cls?: string) => (name ? h(MIcon, { name, class: cls }) : null);

/** Every icon in the sprite, for galleries and pickers. */
export { ICON_NAMES } from '../core/sprite.js';
