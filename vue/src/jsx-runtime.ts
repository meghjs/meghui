// The JSX runtime the built package uses (the build points dist's `vue/jsx-runtime` imports here).
// Same as Vue's, except a lone boolean / null child (`{open && body}`) renders nothing: Vue's own
// runtime would print it as the text "false".
import { Fragment, h } from 'vue';

export function jsx(type: any, props: Record<string, any> | null, key?: unknown) {
  const { children, ...rest } = props ?? {};
  if (key !== undefined) rest.key = key;
  return children == null || typeof children === 'boolean' ? h(type, rest) : h(type, rest, children);
}
export { Fragment, jsx as jsxs, jsx as jsxDEV };
