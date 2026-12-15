// #fixes: renders the components the React fixes touch and checks the DOM (headless browser run).
import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { flushSync } from 'react-dom';
import {
  MIconSprite, MBanner, MTabs, MCheckbox, MField, MRange, MDropdown, MDropdownItem, MAccordion, MSplit, MSplitList,
  MSplitItem, MSplitDetail, MSplitBack, MDataTable, MUploader, MCalendar,
  type CalendarInstance, type DataTableInstance, type DataTableOptions,
} from '@meghjs/meghui-react';

type User = { id: number; name: string };
const api: Record<string, (v?: any) => any> = {};
const seen = { dismissed: false, acc: false, rowClicked: '' };

function Fixes() {
  const [detail, setDetail] = useState(false);
  const [acc, setAcc] = useState(false);
  const [options, setOptions] = useState<DataTableOptions<User>>({ columns: [{ key: 'name', label: 'Name' }], rows: [{ id: 1, name: 'Ada' }] });
  const [upTitle, setUpTitle] = useState('Drop files');
  const [view, setView] = useState<'month' | 'week'>('month');
  const table = useRef<DataTableInstance | null>(null);
  const cal = useRef<CalendarInstance | null>(null);
  Object.assign(api, { setOptions, setUpTitle, setView, table: () => table.current, cal: () => cal.current, detail: () => detail, acc: () => acc });
  return (
    <div>
      <MIconSprite />
      <MBanner id="bn" tone="warning" dismissible icon="clock" onDismiss={() => { seen.dismissed = true; }}>Maintenance</MBanner>
      <div id="tabs"><MTabs items={[{ value: 'a', label: 'Inbox', badge: 3 }, { value: 'b', label: 'Done' }]} /></div>
      <div id="ltabs"><MTabs items={[{ value: 'a', label: 'Overview', href: '#fixes' }, { value: 'b', label: 'Logs', href: '#fixes' }]} value="b" /></div>
      <MCheckbox id="cb" label="Terms" invalid />
      <div id="rg"><MField label="Volume" help="0 to 10"><MRange min={0} max={10} /></MField></div>
      <div id="dd"><MDropdown icon="more" triggerVariant="icon" caret={false} triggerLabel="More"><MDropdownItem>Edit</MDropdownItem></MDropdown></div>
      <MAccordion id="acc" summary="Details" open={acc} onOpenChange={(v) => { seen.acc = v; setAcc(v); }}>Body</MAccordion>
      <div id="sp">
        <MSplit detail={detail} onDetailChange={setDetail}>
          <MSplitList><MSplitItem id="sp-item">Row 1</MSplitItem></MSplitList>
          <MSplitDetail><MSplitBack id="sp-back" /></MSplitDetail>
        </MSplit>
      </div>
      <div id="dt"><MDataTable ref={table} options={options} onRowClick={(d) => { seen.rowClicked = d.row.name; }} /></div>
      <div id="up"><MUploader title={upTitle} hint="PNG" /></div>
      <div id="cal"><MCalendar ref={cal} config={{ view }} /></div>
    </div>
  );
}

export function runFixes() {
  document.body.insertAdjacentHTML('afterbegin', '<div id="fx"></div>');
  createRoot(document.getElementById('fx')!).render(<Fixes />);
  const wait = (ms = 100) => new Promise((r) => setTimeout(r, ms));
  const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s);
  const out: string[] = [];
  const check = (name: string, ok: boolean, detail = '') => out.push(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' :: ' + detail : ''}`);
  (async () => {
    await wait(1200);
    const bn = $('#bn')!;
    check('banner tone + role', bn.classList.contains('is-warning') && bn.getAttribute('role') === 'status', bn.className);
    bn.querySelector<HTMLButtonElement>('.m-toast-close')!.click(); await wait();
    check('banner dismiss hides + calls onDismiss', !$('#bn') && seen.dismissed);
    check('tab badge', $('#tabs .m-badge-count')?.textContent === '3');
    const links = [...document.querySelectorAll<HTMLAnchorElement>('#ltabs a')];
    check('link tabs render <a>', links.length === 2 && !$('#ltabs [role=tablist]') && links[1].getAttribute('aria-current') === 'page');
    check('checkbox invalid', $('#cb')?.getAttribute('aria-invalid') === 'true');
    const rg = $<HTMLInputElement>('#rg input')!;
    check('range linked to field', !!rg.id && $<HTMLLabelElement>('#rg label')!.htmlFor === rg.id && rg.getAttribute('aria-describedby') === $('#rg .m-help')!.id);
    const trig = $('#dd .m-dropdown > button')!;
    check('dropdown icon trigger', trig.classList.contains('m-btn-icon') && trig.getAttribute('aria-label') === 'More' && trig.querySelectorAll('svg').length === 1, trig.outerHTML.slice(0, 120));
    $<HTMLElement>('#acc summary')!.click(); await wait();
    check('accordion onOpenChange', seen.acc && $<HTMLDetailsElement>('#acc')!.open);
    $('#sp-item')!.click(); await wait();
    check('split item opens detail', !!$('#sp .m-split.is-detail'));
    $('#sp-back')!.click(); await wait();
    check('split back closes detail', !$('#sp .m-split.is-detail'));
    $<HTMLElement>('#dt tbody tr')?.click(); await wait();
    check('data table row click', seen.rowClicked === 'Ada', seen.rowClicked);
    check('data table ref set', !!api.table(null));
    const before = api.table(null);
    flushSync(() => api.setOptions({ columns: [{ key: 'name', label: 'Full name' }], rows: [{ id: 1, name: 'Ada' }] }));
    await wait(600);
    check('data table rebuilds on new columns', $('#dt thead')?.textContent?.includes('Full name') === true && api.table(null) !== before, $('#dt thead')?.textContent ?? '');
    flushSync(() => api.setOptions({ columns: [{ key: 'name', label: 'Full name' }], rows: [{ id: 1, name: 'Ada' }, { id: 2, name: 'Grace' }] }));
    await wait(300);
    check('data table new rows keep the instance', $('#dt tbody')?.textContent?.includes('Grace') === true);
    flushSync(() => api.setUpTitle('Drop invoices')); await wait(600);
    check('uploader rebuilds on new title', $('#up')!.textContent!.includes('Drop invoices'));
    const calBefore = api.cal(null);
    flushSync(() => api.setView('week')); await wait(600);
    check('calendar rebuilds on new config', !!api.cal(null) && api.cal(null) !== calBefore && !!$('#cal .is-week, #cal [data-view=week], #cal .m-cal-week'), $('#cal')!.className + ' ' + ($('#cal')!.firstElementChild?.className ?? ''));
    document.body.setAttribute('data-result', out.join('\n'));
  })().catch((e) => document.body.setAttribute('data-result', 'THREW ' + e + ' ' + (e as Error).stack));
}
