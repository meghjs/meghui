import { computed, defineComponent, mergeProps, onBeforeUnmount, ref, type ExtractPublicPropTypes, type PropType } from 'vue';
import { codeLines, copyText, copyToClipboard, cx } from '../core/core.js';
import { MIcon } from './icons.js';
import { useId } from './util.js';

const codeProps = {
  /** Plain text; highlighted for ts js html css json sh diff console. */
  code: { type: String, required: true },
  lang: { type: String, default: '' },
  /** Line numbers (not copied). */
  lines: Boolean,
  /** Marked lines, e.g. "2,4-6". */
  highlight: String,
  /** Fold code longer than this many lines behind "Show all N lines". */
  collapse: Number,
  /** For diff: the language of the +/- lines. */
  base: String,
} as const;
export type MCodeProps = ExtractPublicPropTypes<typeof codeProps>;
/** pre.m-code (and its fold button): highlighting, numbers, marked lines, diff, console, fold, rendered by Vue. Attrs go on the pre. */
export const MCode = defineComponent({
  name: 'MCode',
  inheritAttrs: false,
  props: codeProps,
  setup(props, { attrs }) {
    const l = computed(() => props.lang.toLowerCase());
    const rows = computed(() => codeLines(props.code, l.value, { highlight: props.highlight, base: props.base }));
    const open = ref(false);
    const pre = ref<HTMLPreElement | null>(null);
    return () => {
      const lang = l.value;
      const list = rows.value;
      const collapse = props.collapse;
      const needLines = !!props.lines || !!props.highlight || lang === 'diff' || lang === 'console' || lang === 'terminal' || !!collapse;
      const foldable = !!collapse && list.length > collapse + 2;
      const html = needLines
        ? list.map((r) => `<span class="${cx('m-line', r.cls, r.marked && 'is-marked')}">${r.html || ' '}</span>`).join('')
        : list.map((r) => r.html).join('\n');
      const preProps = mergeProps(attrs, {
        ref: pre,
        class: cx('m-code', props.lines && 'has-lines', foldable && !open.value && 'is-collapsed'),
        'data-lang': props.lang || undefined,
        style: foldable ? { '--fold': String(collapse) } : undefined,
      });
      return [
        <pre {...preProps}>
          <code innerHTML={html} />
        </pre>,
        foldable ? (
          <button
            type="button"
            class="m-code-fold"
            aria-expanded={open.value}
            onClick={() => {
              const wasOpen = open.value;
              open.value = !wasOpen;
              if (wasOpen) pre.value?.scrollIntoView({ block: 'nearest' });
            }}
          >
            {open.value ? 'Show less' : `Show all ${list.length} lines`}
          </button>
        ) : null,
      ];
    };
  },
});

const copyButtonProps = {
  /** The text to copy, or a function that returns it. */
  text: { type: [String, Function] as PropType<string | (() => string)>, required: true },
  label: { type: String, default: 'Copy code' },
} as const;
export type MCopyButtonProps = ExtractPublicPropTypes<typeof copyButtonProps>;
/** The code copy button: copies, then .is-copied for 1.2s. */
export const MCopyButton = defineComponent({
  name: 'MCopyButton',
  props: copyButtonProps,
  setup(props) {
    const copied = ref(false);
    let timer = 0;
    onBeforeUnmount(() => clearTimeout(timer));
    const onClick = async () => {
      const text = typeof props.text === 'function' ? props.text() : props.text;
      if (await copyToClipboard(text)) {
        copied.value = true;
        clearTimeout(timer);
        timer = window.setTimeout(() => { copied.value = false; }, 1200);
      }
    };
    return () => (
      <button
        type="button"
        class={cx('m-btn m-btn-sm m-btn-icon m-code-copy m-tooltip', copied.value && 'is-copied')}
        data-tip="Copy"
        data-copy=""
        aria-label={props.label}
        onClick={onClick}
      >
        <MIcon name="copy" />
      </button>
    );
  },
});

export interface CodeFile {
  name: string;
  code: string;
  lang?: string;
  lines?: boolean;
  highlight?: string;
  collapse?: number;
  base?: string;
}
const codeBlockProps = {
  code: { type: String, default: '' },
  lang: { type: String, default: '' },
  lines: Boolean,
  highlight: String,
  collapse: Number,
  base: String,
  /** File name in the head (with a file icon), or "Terminal" (or the `filename` slot). */
  filename: String,
  /** Show the file icon before the name (default true). */
  fileIcon: { type: Boolean, default: true },
  /** The three window dots. */
  dots: Boolean,
  /** The language label on the right (default lang; false hides it; or the `label` slot). */
  label: { type: [String, Boolean] as PropType<string | false>, default: undefined },
  /** Extra head content before the copy button (badges) (or the `headExtra` slot). */
  headExtra: String,
  /** Several files as tabs; replaces code. */
  files: Array as PropType<CodeFile[]>,
  /** Light in light mode, without the head bar (.is-themed). */
  themed: Boolean,
  /** No head bar (label + copy float in the corner) while staying dark in both themes. */
  bare: Boolean,
  /** Hide the copy button. */
  noCopy: Boolean,
} as const;
export type MCodeBlockProps = ExtractPublicPropTypes<typeof codeBlockProps>;
/**
 * div.m-code-block: head bar (dots, file or tabs, lang, copy) + MCode.
 * Copy takes only the commands of a console block. Tabs switch with a click or arrow keys.
 */
export const MCodeBlock = defineComponent({
  name: 'MCodeBlock',
  props: codeBlockProps,
  setup(props, { slots }) {
    const uid = useId('cb');
    const tab = ref(0);
    const tabs: Array<HTMLButtonElement | null> = [];
    return () => {
      const files = props.files;
      const cur: CodeFile = files?.[tab.value] ?? {
        name: '', code: props.code, lang: props.lang, lines: props.lines, highlight: props.highlight, collapse: props.collapse, base: props.base,
      };
      const shownLabel = props.label === false ? null : (slots.label?.() ?? props.label ?? cur.lang ?? null);
      const hasLabel = shownLabel != null && shownLabel !== '';
      const copy = props.noCopy ? null : <MCopyButton text={() => copyText(cur.code, (cur.lang ?? '').toLowerCase())} />;
      const body = files
        ? files.map((f, i) => (
            <MCode
              key={i}
              code={f.code}
              lang={f.lang}
              lines={f.lines}
              highlight={f.highlight}
              collapse={f.collapse}
              base={f.base}
              {...{ id: `${uid}-p${i}`, 'data-code-panel': String(i + 1), hidden: i !== tab.value, role: 'tabpanel', 'aria-labelledby': `${uid}-t${i}` }}
            />
          ))
        : <MCode code={props.code} lang={props.lang} lines={props.lines} highlight={props.highlight} collapse={props.collapse} base={props.base} />;
      const langEl = hasLabel ? <span class="m-code-lang">{shownLabel}</span> : null;
      if (props.themed || props.bare) {
        return (
          <div class={cx('m-code-block', props.themed && 'is-themed')}>
            {langEl}
            {copy}
            {body}
          </div>
        );
      }
      const filename = slots.filename?.() ?? props.filename;
      return (
        <div class="m-code-block">
          <div class="m-code-head">
            {props.dots && <span class="m-code-dots" aria-hidden="true"><i /><i /><i /></span>}
            {files ? (
              <nav class="m-code-tabs" role="tablist" aria-label="Files">
                {files.map((f, i) => (
                  <button
                    key={i}
                    ref={(el: any) => { tabs[i] = el as HTMLButtonElement | null; }}
                    id={`${uid}-t${i}`}
                    type="button"
                    role="tab"
                    data-code-file={String(i + 1)}
                    aria-selected={i === tab.value}
                    aria-controls={`${uid}-p${i}`}
                    tabindex={i === tab.value ? 0 : -1}
                    onClick={() => { tab.value = i; }}
                    onKeydown={(e: KeyboardEvent) => {
                      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
                      e.preventDefault();
                      const n = (i + (e.key === 'ArrowRight' ? 1 : -1) + files.length) % files.length;
                      tab.value = n;
                      tabs[n]?.focus();
                    }}
                  >
                    {f.name}
                  </button>
                ))}
              </nav>
            ) : filename != null ? (
              <span class="m-code-file">{props.fileIcon && [<MIcon name="file" />, ' ']}{filename}</span>
            ) : null}
            {langEl}
            {slots.headExtra?.() ?? props.headExtra}
            {copy}
          </div>
          {body}
        </div>
      );
    };
  },
});
