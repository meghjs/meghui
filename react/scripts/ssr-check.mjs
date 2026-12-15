import { createElement as h } from 'react';
import { renderToString } from 'react-dom/server';
const ui = await import('../dist/index.js');
const tree = h(ui.MToaster, null,
  h(ui.MShell, null,
    h(ui.MAppHeader, null, h(ui.MHeaderBrand, { name: 'Admin' }), h(ui.MHeaderSpacer), h(ui.MThemeToggle)),
    h(ui.MApp, null,
      h(ui.MSidebar, { offcanvas: true }, h(ui.MSidebarLink, { icon: 'users', active: true }, 'Users')),
      h(ui.MPage, null,
        h(ui.MPageHeader, { title: 'Users', actions: h(ui.MButton, { variant: 'primary', icon: 'plus' }, 'Invite') }),
        h(ui.MGrid, { cols: 12 }, h(ui.MCol, { span: 12, md: 6 }, h(ui.MStat, { label: 'Users', value: 12, delta: '4%' }))),
        h(ui.MField, { label: 'Email', error: 'Required' }, h(ui.MInput, { type: 'email' })),
        h(ui.MTabs, { items: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }] }, h(ui.MTabPanel, { value: 'a' }, 'A!'), h(ui.MTabPanel, { value: 'b' }, 'B!')),
        h(ui.MDropdown, { label: 'Actions' }, h(ui.MDropdownItem, { icon: 'edit' }, 'Edit')),
        h(ui.MModal, { open: false, onOpenChange() {}, title: 'Hi' }, 'x'),
        h(ui.MChart, { title: 'Req', config: { type: 'line', labels: ['a'], series: [{ name: 's', values: [1] }] } }),
        h(ui.MDataTable, { options: { columns: [{ key: 'a' }], rows: [] } }),
        h(ui.MDatePicker, { kind: 'date' }),
        h(ui.MCalendar, { events: [] }),
        h(ui.MUploader, {}),
        // phase 2: full parity
        h(ui.MSearchSelect, { multiple: true, options: [{ value: 'a', label: 'Alpha', group: 'G' }, { value: 'b', label: 'Beta' }], defaultValue: ['a'], clearable: true }),
        h(ui.MSearchSelect, { options: [{ value: 'a', label: 'Alpha' }], placeholder: 'Pick' }),
        h(ui.MPasswordInput, { defaultValue: 'Megh2026!', strength: true, rules: [{ rule: 'length:8', label: '8+ characters' }] }),
        h(ui.MOtp, { separatorAfter: 3, name: 'code' }),
        h(ui.MStepper, { defaultValue: 2, min: 0, max: 5 }),
        h(ui.MChipInput, { defaultValue: ['a', 'b'] }),
        h(ui.MToggleGroup, { defaultValue: 'x' }, h(ui.MToggleButton, { value: 'x' }, 'X'), h(ui.MToggleButton, { value: 'y' }, 'Y')),
        h(ui.MCard, { layout: 'stack' }, h(ui.MCardMedia, { icon: 'image', tone: 'violet', badges: h(ui.MBadge, null, 'New') }), h(ui.MCardContent, null, h(ui.MRatingRow, { value: 4.5, count: '(12)' }), h(ui.MPrice, { value: '$9', was: '$12' }))),
        h(ui.MTicket, { month: 'Dec', day: 12, stub: '#1' }, 'Show'),
        h(ui.MBoard, { columns: [{ id: 'a', title: 'A', limit: 2 }, { id: 'b', title: 'B' }], defaultCards: [{ id: '1', column: 'a', name: 'One' }], renderCard: (c) => h('strong', null, c.name), onAdd() {} }),
        h(ui.MTable, { columns: [{ key: 'n', label: 'Name', sortable: true }, { key: 's', label: 'State', skeleton: 'pill' }], rows: [{ id: 1, n: 'a', s: 'x' }], selectable: true, loading: 'skeleton' }),
        h(ui.MTable, { columns: [{ key: 'n', label: 'Name' }], rows: [{ id: 1, n: 'a' }], loading: 'refresh', rowState: { 1: 'loading' } }),
        h(ui.MBulkBar, { count: 2, onClear() {} }),
        h(ui.MCodeBlock, { code: 'const a = 1;\nconst b = 2;', lang: 'ts', lines: true, highlight: '2', filename: 'a.ts', dots: true }),
        h(ui.MCodeBlock, { files: [{ name: 'a.json', code: '{"a":1}', lang: 'json' }, { name: 'b.css', code: 'a{color:red}', lang: 'css' }] }),
        h(ui.MCode, { code: '$ npm test\n✓ ok', lang: 'console' }),
        h(ui.MAnimate, { kind: 'up', delay: 100 }, 'hi'),
        h(ui.MCountUp, { to: 48.2, decimals: 1, prefix: '$' }),
        h(ui.MCommandPalette, { hotkey: 'k', items: [{ label: 'Dashboard', icon: 'dashboard', group: 'Pages' }] }),
        h(ui.MDirtyForm, null, h(ui.MInput, null)),
        h(ui.MSteps, { steps: ['a', 'b'], current: 1 }),
        h(ui.MUptime, { days: ['ok', 'degraded', 'down'], label: 'API' }),
        h(ui.MPlan, { name: 'Team', price: '$29', unit: '/ month', features: ['5 workers', '-SSO'], featured: true, ribbon: 'Popular' }),
        h(ui.MErrorPage, { code: 404, title: 'Lost' }),
        h(ui.MRecordHeader, { title: 'worker-3', meta: [['globe', 'eu']] }),
        h(ui.MImporter, { fields: [{ key: 'a', label: 'A' }], onImport: async () => ({ created: 0 }) }),
        h(ui.MDownloadList, null, h(ui.MDownloadItem, { name: 'a.csv', sheet: true, progress: 40 })),
        h(ui.MSidebar, { collapsed: true, remember: true }, h(ui.MSidebarSearch, { kbd: '/' }), h(ui.MSidebarGroup, { label: 'G', icon: 'users' }, h('a', null, 'x'))),
      ))));
const html = renderToString(tree);
console.log('SSR ok', html.length);
console.log(html.slice(0, 700));
const want = ['m-ms ', 'm-board', 'm-code-block', 'm-command', 'm-otp', 'm-uptime', 'm-download-list', 'is-skeleton', 'm-table-status', 'm-strength', 'm-plan', 'm-error-page', 'data-animate'];
const missing = want.filter((c) => !html.includes(c));
if (missing.length) { console.error('missing in SSR output:', missing.join(', ')); process.exit(1); }
console.log('phase 2 components rendered:', want.length);
