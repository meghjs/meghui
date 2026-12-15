// Types for vue/jsx-runtime with "jsx": "react-jsx": Vue's own JSX typings leave out `children`,
// which tsc passes as a prop in this mode (the runtime turns it into children / the default slot).
// tsconfig maps vue/jsx-runtime here for type-checking only; the emitted code imports the real module.
import type { NativeElements, ReservedProps, VNode } from '@vue/runtime-dom';

export { h as jsx, h as jsxDEV, Fragment, h as jsxs } from '@vue/runtime-dom';

type WithChildren<T> = T & { children?: unknown };

export namespace JSX {
  export interface Element extends VNode {}
  export interface ElementClass { $props: {} }
  export interface ElementAttributesProperty { $props: {} }
  export type IntrinsicElements = { [K in keyof NativeElements]: WithChildren<NativeElements[K]> } & { [name: string]: any };
  export interface IntrinsicAttributes extends ReservedProps { children?: unknown }
}
