import { computed, getCurrentInstance, inject, provide, ref, watch, type InjectionKey, type Ref } from 'vue';

/**
 * v-model that also works without one: a local value until the parent binds the prop.
 * The parent counts as bound when it passes the prop (v-model:key or :key).
 */
export function useVModel<T>(props: Record<string, any>, key: string, emit: (event: any, value: T) => void, fallback?: T): Ref<T> {
  const vm = getCurrentInstance();
  const bound = () => {
    const raw = vm?.vnode.props ?? {};
    const kebab = key.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());
    return key in raw || kebab in raw;
  };
  const local = ref(props[key] !== undefined ? props[key] : fallback) as Ref<T>;
  watch(() => props[key], (v) => { if (v !== undefined) local.value = v; });
  return computed<T>({
    get: () => (bound() && props[key] !== undefined ? props[key] : local.value),
    set: (v) => { local.value = v; emit(`update:${key}`, v); },
  }) as Ref<T>;
}

/** Ids that are stable between server and client. */
export function useId(prefix = 'm'): string {
  const vm = getCurrentInstance();
  return `${prefix}-${vm ? vm.uid : Math.random().toString(36).slice(2, 8)}`;
}

/* Shared types (re-exported from the component files that own them in React). */
export type ButtonVariant = 'primary' | 'solid' | 'accent' | 'dark' | 'success' | 'danger' | 'light' | 'outline' | 'ghost' | 'danger-light';
export type BadgeVariant = 'brand' | 'success' | 'warning' | 'danger' | 'accent' | 'solid';

/* MField hands its id, invalid state and help id to the control inside it. */
export interface FieldCtx { id: string; invalid: boolean; describedBy?: string; required?: boolean }
export const FIELD_KEY: InjectionKey<Ref<FieldCtx>> = Symbol('megh-field');
export const provideField = (ctx: Ref<FieldCtx>) => provide(FIELD_KEY, ctx);
/** The surrounding MField, if any (a ref, so it stays reactive). */
export const useField = () => inject(FIELD_KEY, null);
