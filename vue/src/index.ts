// @meghjs/meghui-vue: the Megh UI kit as typed Vue 3 components.
// CSS: import '@meghjs/meghui-vue/styles.css' once, and render <MIconSprite/> once.
export * from './components/icons.js';
export * from './components/layout.js';
export * from './components/basics.js';
export * from './components/forms.js';
export * from './components/navigation.js';
export * from './components/overlays.js';
export * from './components/data.js';
export * from './components/widgets.js';
export * from './components/buttons.js';
export * from './components/cards.js';
export * from './components/inputs.js';
export * from './components/select.js';
export * from './components/board.js';
export * from './components/tables.js';
export * from './components/code.js';
export * from './components/motion.js';
export * from './components/patterns.js';
export { useVModel, useField } from './components/util.js';

import type { App, Component, Plugin } from 'vue';
import * as all from './components/all.js';
type AllExports = typeof all;

/** app.use(MeghUI): registers every component globally (MButton, MModal …), so templates can use them without imports. */
export const MeghUI: Plugin = {
  install(app: App) {
    for (const [name, comp] of Object.entries(all)) {
      if (/^M[A-Z]/.test(name) && comp && typeof comp === 'object' && ('setup' in comp || 'render' in comp)) app.component(name, comp as Component);
    }
  },
};

declare module 'vue' {
  // Template type-checking (Volar / vue-tsc) for globally registered components.
  export interface GlobalComponents extends Pick<AllExports, Extract<keyof AllExports, `M${string}`>> {}
}
export type { ButtonVariant, BadgeVariant } from './components/util.js';
export {
  ToastStore,
  TOAST_POSITIONS,
  STRENGTH_LABELS,
  checkPasswordRule,
  codeLines,
  copyText,
  copyToClipboard,
  countUp,
  fold,
  formatCount,
  highlight,
  matchesQuery,
  passwordStrength,
  reducedMotion,
  stepValue,
  THEME_KEY,
  cx,
  cycleTheme,
  getTheme,
  onThemeChange,
  restoreTheme,
  scrollLock,
  setTheme,
} from './core/core.js';
export type {
  CalendarConfig,
  CalendarEvent,
  CalendarInstance,
  ChartConfig,
  ChartInstance,
  ChartSeries,
  CodeLine,
  CountUpOptions,
  CsvParseResult,
  ImportField,
  ImporterInstance,
  ImporterOptions,
  PasswordRule,
  DataTableColumn,
  DataTableInstance,
  DataTableOptions,
  PickerOptions,
  Theme,
  ToastItem,
  ToastOptions,
  ToastPosition,
  ToastType,
  UploaderInstance,
  UploaderOptions,
} from './core/core.js';
