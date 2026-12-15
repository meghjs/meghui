// The same kit used from templates (what SFC users write), compiled at runtime here.
import { createApp, ref } from 'vue/dist/vue.esm-bundler.js';
import '../src/styles/megh-ui-future.css';
import * as Megh from '../src/index.js';

const app = createApp({
  setup() {
    const name = ref('web-1'); const on = ref(true); const tab = ref('a'); const open = ref(false);
    const page = ref(1); const selected = ref<number[]>([]); const bulk = ref('');
    const rows = [{ id: 1, name: 'web-1', status: 'running' }, { id: 2, name: 'worker-2', status: 'failed' }];
    return { name, on, tab, open, page, selected, bulk, rows };
  },
  template: `
    <MToaster><MIconSprite />
    <MField label="Name" :error="name ? false : 'Required'"><MInput id="name" v-model="name" /></MField>
    <MCheckbox id="cb" label="Broadcast" v-model="on" />
    <MTabs :items="[{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }]" v-model="tab">
      <MTabPanel value="a">Panel A</MTabPanel><MTabPanel value="b">Panel B</MTabPanel>
    </MTabs>
    <MPagination :pages="5" v-model:page="page" />
    <MTable :columns="[{ key: 'name', label: 'Name' }, { key: 'status', label: 'Status' }]" :rows="rows" selectable v-model:selected="selected">
      <template #cell-status="{ row }"><MBadge :variant="row.status === 'failed' ? 'danger' : 'success'">{{ row.status }}</MBadge></template>
    </MTable>
    <MButton id="open" variant="primary" @click="open = true">Open</MButton>
    <MModal v-model:open="open" title="Hello"><template #footer><MButton id="close" @click="open = false">Close</MButton></template>Body</MModal>
    <p id="echo">{{ name }}|{{ on }}|{{ tab }}|{{ page }}|{{ selected.join(',') }}|{{ open }}</p>
    </MToaster>`,
});
for (const [k, v] of Object.entries(Megh)) if (/^M[A-Z]/.test(k) && typeof v === 'object') app.component(k, v as any);
app.config.warnHandler = (msg) => { (window as any).__warn = ((window as any).__warn || []).concat(msg); };
app.mount('#app');

const tick = () => new Promise((r) => setTimeout(r, 60));
(async () => {
  await tick();
  const out: string[] = [];
  const input = document.querySelector<HTMLInputElement>('#name')!;
  input.value = 'api-9'; input.dispatchEvent(new Event('input', { bubbles: true }));
  document.querySelector<HTMLInputElement>('#cb')!.click();
  document.querySelectorAll<HTMLButtonElement>('.m-tabs [role=tab]')[1].click();
  [...document.querySelectorAll<HTMLElement>('.m-pagination button, .m-pagination a')].find((b) => b.textContent?.trim() === '3')?.click();
  document.querySelector<HTMLInputElement>('.m-table tbody input[type=checkbox]')!.click();
  document.getElementById('open')!.click();
  await tick();
  out.push('ECHO1 ' + document.getElementById('echo')!.textContent);
  out.push('BADGES ' + [...document.querySelectorAll('.m-table .m-badge')].map((b) => b.className + ':' + b.textContent).join(' '));
  out.push('DIALOG ' + document.querySelector<HTMLDialogElement>('dialog.m-modal')!.open);
  document.getElementById('close')!.click();
  await tick();
  out.push('ECHO2 ' + document.getElementById('echo')!.textContent);
  out.push('WARN ' + ((window as any).__warn || []).length + ' ' + ((window as any).__warn || []).slice(0, 3).join(' || '));
  document.body.setAttribute('data-result', out.join('\n'));
})().catch((e) => document.body.setAttribute('data-result', 'THREW ' + e));
