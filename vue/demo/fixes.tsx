// #fixes: renders the components the React/Vue fixes touch and checks the DOM (headless browser run).
import { createApp, defineComponent, h, nextTick, ref } from 'vue';
import {
  MIconSprite, MBanner, MTabs, MCheckbox, MField, MRange, MDropdown, MDropdownItem, MAccordion, MSplit, MSplitList,
  MSplitItem, MSplitDetail, MSplitBack, MKv, MTimeline, MChecklist, MDataTable, MCalendar, MButton, MBadge,
  type DataTableOptions,
} from '../src/index.js';

type User = { id: number; name: string };

export function runFixes() {
  const state = {
    dismissed: ref(false), acc: ref(false), detail: ref(false), rowClicked: ref(''), ready: ref(false),
    options: ref<DataTableOptions<User>>({ columns: [{ key: 'name', label: 'Name' }], rows: [{ id: 1, name: 'Ada' }] }),
  };
  const cal = ref<InstanceType<typeof MCalendar> | null>(null);
  const App = defineComponent({
    setup: () => () => (
      <div>
        <MIconSprite />
        <MBanner id="bn" tone="warning" dismissible icon="clock" onDismiss={() => { state.dismissed.value = true; }}>Maintenance</MBanner>
        <div id="tabs"><MTabs items={[{ value: 'a', label: 'Inbox', badge: 3 }, { value: 'b', label: 'Done' }]} /></div>
        <div id="ltabs"><MTabs items={[{ value: 'a', label: 'Overview', href: '#fixes' }, { value: 'b', label: 'Logs', href: '#fixes' }]} modelValue="b" /></div>
        <MCheckbox id="cb" label="Terms" invalid />
        <div id="rg"><MField label="Volume" help="0 to 10"><MRange min={0} max={10} /></MField></div>
        <div id="dd"><MDropdown icon="more" triggerVariant="icon" caret={false} triggerLabel="More"><MDropdownItem>Edit</MDropdownItem></MDropdown></div>
        <MAccordion id="acc" summary="Details" open={state.acc.value} {...{ 'onUpdate:open': (v: boolean) => { state.acc.value = v; } }}>Body</MAccordion>
        <div id="sp">
          <MSplit detail={state.detail.value} {...{ 'onUpdate:detail': (v: boolean) => { state.detail.value = v; } }}>
            <MSplitList><MSplitItem id="sp-item">Row 1</MSplitItem></MSplitList>
            <MSplitDetail><MSplitBack id="sp-back" /></MSplitDetail>
          </MSplit>
        </div>
        <div id="kv">{h(MKv, { items: [['Status', 'paid']] }, { value: ({ value }: { value: unknown }) => [h(MBadge, { variant: 'success' }, () => String(value))] })}</div>
        <div id="tl">{h(MTimeline, { items: [{ time: '12:04', content: 'deployed' }] }, { item: ({ item }: { item: { content: unknown } }) => [h('strong', String(item.content))] })}</div>
        <div id="cl">{h(MChecklist, { items: [{ title: 'Invite' }] }, { action: ({ index }: { index: number }) => [h(MButton, { size: 'sm' }, () => `Go ${index}`)] })}</div>
        <div id="dt"><MDataTable options={state.options.value} onRowClick={(d) => { state.rowClicked.value = d.row.name; }} /></div>
        <MCalendar ref={cal} config={{ view: 'month' }} onReady={() => { state.ready.value = true; }} />
      </div>
    ),
  });
  document.body.insertAdjacentHTML('afterbegin', '<div id="fx"></div>');
  createApp(App).mount('#fx');

  const wait = (ms = 80) => new Promise((r) => setTimeout(r, ms));
  const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);
  const out: string[] = [];
  const check = (name: string, ok: boolean, detail = '') => out.push(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`);
  (async () => {
    await nextTick(); await wait(900);
    const bn = $('#bn')!;
    check('banner tone + role', bn.classList.contains('is-warning') && bn.getAttribute('role') === 'status', bn.className);
    bn.querySelector<HTMLButtonElement>('.m-toast-close')!.click(); await wait();
    check('banner dismiss hides + emits', !$('#bn') && state.dismissed.value);
    check('tab badge', $('#tabs .m-badge-count')?.textContent === '3');
    const links = [...document.querySelectorAll<HTMLAnchorElement>('#ltabs a')];
    check('link tabs render <a>', links.length === 2 && !$('#ltabs [role=tablist]') && links[1].getAttribute('aria-current') === 'page');
    check('checkbox invalid', $('#cb')?.getAttribute('aria-invalid') === 'true' || $('input#cb')?.getAttribute('aria-invalid') === 'true');
    const rg = $<HTMLInputElement>('#rg input')!;
    check('range linked to field', !!rg.id && $<HTMLLabelElement>('#rg label')!.htmlFor === rg.id && rg.getAttribute('aria-describedby') === $('#rg .m-help')!.id);
    const trig = $('#dd .m-dropdown > button')!;
    check('dropdown icon trigger', trig.classList.contains('m-btn-icon') && trig.getAttribute('aria-label') === 'More' && trig.querySelectorAll('svg').length === 1, trig.outerHTML.slice(0, 120));
    $<HTMLElement>('#acc summary')!.click(); await wait();
    check('accordion v-model:open', state.acc.value === true && $<HTMLDetailsElement>('#acc')!.open);
    $('#sp-item')!.click(); await wait();
    check('split item opens detail', state.detail.value && !!$('#sp .m-split.is-detail'));
    $('#sp-back')!.click(); await wait();
    check('split back closes detail', !state.detail.value && !$('#sp .m-split.is-detail'));
    check('kv value slot', $('#kv dd .m-badge')?.textContent === 'paid');
    check('timeline item slot', $('#tl li strong')?.textContent === 'deployed' && !!$('#tl .m-timeline-time'));
    check('checklist action slot', $('#cl li button')?.textContent?.trim() === 'Go 0');
    const row = $<HTMLElement>('#dt tbody tr');
    row?.click(); await wait();
    check('data table row click typed + fired', state.rowClicked.value === 'Ada', state.rowClicked.value);
    check('calendar ref has instance()', state.ready.value && typeof cal.value?.instance === 'function' && !!cal.value.instance());
    document.body.setAttribute('data-result', out.join('\n'));
  })().catch((e) => document.body.setAttribute('data-result', 'THREW ' + e + ' ' + (e as Error).stack));
}
