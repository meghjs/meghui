import { createApp, defineComponent, ref } from 'vue';
import '../src/styles/megh-ui-future.css';
import {
  MIconSprite, MToaster, useToast, MButton, MField, MInput, MCheckbox, MSwitch, MSelect, MTabs, MTabPanel,
  MModal, MTable, MBadge, MSearchSelect, MCard, MCardHeader, MCardBody, MAlert, MProgress, MDropdown, MDropdownItem,
} from '../src/index.js';

const Inner = defineComponent({
  setup() {
    const toast = useToast();
    const name = ref('web-1');
    const on = ref(true);
    const notify = ref(false);
    const role = ref('Editor');
    const tab = ref('overview');
    const open = ref(false);
    const regions = ref<string[]>(['eu']);
    const selected = ref<number[]>([]);
    const rows = [{ id: 1, name: 'web-1', status: 'running' }, { id: 2, name: 'worker-2', status: 'failed' }];
    (window as any).__state = { name, on, notify, role, tab, open, regions, selected };
    return () => (
      <div style="padding:24px;display:grid;gap:16px;max-width:900px">
        <MCard>
          <MCardHeader title="Vue demo" />
          <MCardBody>
            <MField label="Name" error={name.value ? false : 'Required'}>
              <MInput id="name" modelValue={name.value} {...{ 'onUpdate:modelValue': (v: any) => (name.value = v) }} icon="server" />
            </MField>
            <p id="echo">name={name.value} on={String(on.value)} notify={String(notify.value)} role={role.value} tab={tab.value} regions={regions.value.join(',')} selected={selected.value.join(',')}</p>
            <MCheckbox id="cb" label="Broadcast" modelValue={on.value} {...{ 'onUpdate:modelValue': (v: any) => (on.value = v) }} />
            <MSwitch id="sw" label="Notifications" modelValue={notify.value} {...{ 'onUpdate:modelValue': (v: any) => (notify.value = v) }} />
            <MSelect id="role" options={['Member', 'Editor', 'Admin']} modelValue={role.value} {...{ 'onUpdate:modelValue': (v: any) => (role.value = v) }} />
            <MSearchSelect multiple options={[{ value: 'eu', label: 'Europe' }, { value: 'asia', label: 'Asia' }]} modelValue={regions.value} {...{ 'onUpdate:modelValue': (v: any) => (regions.value = v) }} />
          </MCardBody>
        </MCard>
        <MTabs items={[{ value: 'overview', label: 'Overview' }, { value: 'logs', label: 'Logs' }]} modelValue={tab.value} {...{ 'onUpdate:modelValue': (v: any) => (tab.value = v) }}>
          <MTabPanel value="overview">Overview panel</MTabPanel>
          <MTabPanel value="logs">Logs panel</MTabPanel>
        </MTabs>
        <MTable columns={[{ key: 'name', label: 'Name' }, { key: 'status', label: 'Status' }]} rows={rows} rowKey={(r: any) => r.id}
                selectable selected={selected.value} {...{ 'onUpdate:selected': (v: any) => (selected.value = v) }}
                v-slots={{ 'cell-status': ({ row }: any) => <MBadge variant={row.status === 'failed' ? 'danger' : 'success'}>{row.status}</MBadge> }} />
        <MAlert variant="warning" title="Heads up">One worker failed.</MAlert>
        <MProgress value={64} />
        <div style="display:flex;gap:8px">
          <MButton id="open" variant="primary" icon="plus" onClick={() => (open.value = true)}>Open modal</MButton>
          <MButton id="toast" onClick={() => toast.success('Saved')}>Toast</MButton>
          <MDropdown label="Actions"><MDropdownItem icon="edit">Rename</MDropdownItem><MDropdownItem icon="trash" danger>Delete</MDropdownItem></MDropdown>
        </div>
        <MModal open={open.value} {...{ 'onUpdate:open': (v: any) => (open.value = v) }} title="Invite a teammate">They get an email with a link.</MModal>
      </div>
    );
  },
});

if (location.hash === '#fixes') {
  void import('./fixes').then(({ runFixes }) => runFixes());
} else {
  createApp(defineComponent({ setup: () => () => <MToaster position="top-right"><MIconSprite /><Inner /></MToaster> })).mount('#app');
}

// #test: drive the page with real DOM events and print what happened (used by the headless check).
if (location.hash === '#test') {
  const tick = () => new Promise((r) => setTimeout(r, 60));
  const out: string[] = [];
  const echo = () => document.getElementById('echo')!.textContent;
  (async () => {
    await tick();
    const input = document.querySelector<HTMLInputElement>('#name')!;
    input.value = 'api-9'; input.dispatchEvent(new Event('input', { bubbles: true }));
    document.querySelector<HTMLInputElement>('#cb')!.click();
    document.querySelector<HTMLInputElement>('#sw')!.click();
    const sel = document.querySelector<HTMLSelectElement>('#role')!;
    sel.value = 'Admin'; sel.dispatchEvent(new Event('change', { bubbles: true }));
    document.querySelectorAll<HTMLButtonElement>('.m-tabs [role=tab]')[1].click();
    document.querySelector<HTMLInputElement>('.m-table tbody input[type=checkbox]')?.click();
    await tick();
    out.push('ECHO ' + echo());
    out.push('PANEL ' + [...document.querySelectorAll<HTMLElement>('[role=tabpanel]')].filter((p) => !p.hidden).map((p) => p.textContent).join('|'));
    input.value = ''; input.dispatchEvent(new Event('input', { bubbles: true }));
    await tick();
    out.push('ERROR ' + (document.querySelector('.m-field .is-danger, .m-help.is-danger')?.textContent ?? 'none') + ' invalid=' + input.getAttribute('aria-invalid'));
    document.getElementById('open')!.click();
    await tick();
    const dlg = document.querySelector<HTMLDialogElement>('dialog.m-modal')!;
    out.push('MODAL open=' + dlg.open + ' text=' + dlg.textContent?.replace(/\s+/g, ' ').trim());
    dlg.querySelector<HTMLButtonElement>('button')?.click();
    await tick();
    out.push('MODAL after close=' + dlg.open + ' state=' + (window as any).__state.open.value);
    document.getElementById('toast')!.click();
    await tick();
    out.push('TOAST ' + (document.querySelector('.m-toast')?.textContent?.trim() ?? 'none'));
    const dd = document.querySelector<HTMLButtonElement>('.m-dropdown > button, .m-dropdown [aria-haspopup]');
    dd?.click(); await tick();
    out.push('DROPDOWN ' + (document.querySelector('.m-dropdown')?.className ?? 'none') + ' expanded=' + dd?.getAttribute('aria-expanded'));
    document.body.setAttribute('data-result', out.join('\n'));
  })().catch((e) => document.body.setAttribute('data-result', 'THREW ' + e));
}
window.addEventListener('error', (e) => document.body.setAttribute('data-error', String(e.message)));
