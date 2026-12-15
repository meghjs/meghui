/*
 * @meghjs/meghui-angular: the Megh UI kit as standalone Angular components.
 * Import what you use, or M_UI for everything:
 *   @Component({ imports: [M_UI], ... })
 */
import { MIcon, MIconSprite } from './lib/icon';
import { M_LAYOUT } from './lib/layout';
import { M_ELEMENTS } from './lib/elements';
import { M_FORMS } from './lib/forms';
import { M_NAVIGATION } from './lib/navigation';
import { M_OVERLAYS } from './lib/overlays';
import { M_DATA } from './lib/data';
import { M_WIDGETS } from './lib/widgets';
import { M_INPUTS } from './lib/inputs';
import { M_CARDS } from './lib/cards';
import { M_BOARD } from './lib/board';
import { M_DISPLAY } from './lib/display';
import { M_CODE } from './lib/code';
import { M_COMMAND } from './lib/command';
import { M_MOTION } from './lib/motion';

export * from './lib/icon';
export * from './lib/layout';
export * from './lib/elements';
export * from './lib/forms';
export * from './lib/navigation';
export * from './lib/overlays';
export * from './lib/data';
export * from './lib/widgets';
export * from './lib/inputs';
export * from './lib/cards';
export * from './lib/board';
export * from './lib/display';
export * from './lib/code';
export * from './lib/command';
export * from './lib/motion';
// Names the React package uses for the same parts.
export { MFileList as MDownloadList, MFileItem as MDownloadItem, MNavLink as MNavItem } from './lib/display';
export { MDirty as MDirtyForm } from './lib/command';
export { MToggle as MToggleButton } from './lib/inputs';
export {
  cx, getTheme, setTheme, cycleTheme, restoreTheme, onThemeChange, scrollLock, nextId, ToastStore,
  THEME_KEY, THEME_NAMES, TOAST_POSITIONS,
  type Theme, type ToastType, type ToastPosition, type ToastOptions, type ToastItem,
  type ChartConfig, type ChartSeries, type ChartInstance, type DataTableColumn, type DataTableOptions, type DataTableInstance,
  type CalendarEvent, type CalendarConfig, type CalendarInstance, type PickerOptions, type UploaderOptions, type UploaderInstance,
  type ImportField, type ImporterOptions, type ImporterInstance, type CsvParseResult,
  fold, matchesQuery, passwordStrength, STRENGTH_LABELS, checkPasswordRule, stepValue, countUp, formatCount, onceVisible,
  replayClass, enableMotionClass, tokenize, highlight, codeLines, lineRange, copyText, copyToClipboard, escapeHtml,
  type PasswordRule, type CountUpOptions, type CodeLine,
} from './lib/core/core';
export { ICON_NAMES, type IconName } from './lib/core/sprite';

/** Every component, directive and form control in the kit. */
export const M_UI = [
  MIcon, MIconSprite, ...M_LAYOUT, ...M_ELEMENTS, ...M_FORMS, ...M_NAVIGATION, ...M_OVERLAYS, ...M_DATA, ...M_WIDGETS, ...M_INPUTS, ...M_CARDS, ...M_BOARD, ...M_DISPLAY, ...M_CODE, ...M_COMMAND, ...M_MOTION,
] as const;
