// Server-renders every exported component with no props (plus a few required ones) to catch
// components that throw or touch window/document during render. Run after `npm run build`.
import { createSSRApp, h } from 'vue';
import { renderToString } from 'vue/server-renderer';
import * as kit from '../dist/index.js';

// Realistic props for components whose data is required (they would throw without it, as in React).
const REQUIRED = {
  MIcon: { name: 'users' },
  MAmenities: { items: [['wifi', 'Wi-Fi'], ['coffee', 'Breakfast']] },
  MBars: { values: [3, 8, 5] },
  MBoard: { columns: [{ id: 'todo', title: 'To do' }], modelValue: [{ id: 'c1', column: 'todo', title: 'Sync' }], renderCard: (c) => c.title },
  MBreadcrumb: { items: [{ label: 'Home', href: '/' }, { label: 'Users' }] },
  MBulkBar: { count: 2 },
  MCardStats: { items: [['CPU', '38%'], ['Memory', '1.2 GB']] },
  MChart: { config: { type: 'line', labels: ['Mon'], series: [{ name: 'web', values: [1] }] } },
  MChartLegend: { items: [{ label: 'web-1' }, { label: 'other', slot: 'other' }] },
  MChecklist: { items: [{ title: 'Create account', done: true }, { title: 'Invite team', active: true }] },
  MCode: { code: 'npm install @meghjs/meghui-vue' },
  MCommandPalette: { items: [{ label: 'Jobs', icon: 'layers', group: 'Pages' }] },
  MCopyButton: { text: 'copy me' },
  MCountUp: { to: 120 },
  MKv: { items: [['Region', 'eu-west'], ['Replicas', '3']] },
  MHBars: { items: [{ label: 'web-1', value: '62%', pct: 62 }] },
  MSegments: { items: [{ label: 'Done', pct: 70 }, { label: 'Failed', pct: 30, slot: 'danger' }] },
  MSummaryTotals: { items: [{ label: 'Subtotal', value: '$90' }, { label: 'Total', value: '$99', total: true }] },
  MSwatches: { options: [{ value: 'blue', color: '#0a84ff', label: 'Blue' }] },
  MPlan: { name: 'Team', price: '$49', features: ['10 seats', '-SSO'] },
  MSegmented: { options: ['Day', 'Week'] },
  MTabs: { items: [{ value: 'a', label: 'Overview' }, { value: 'b', label: 'Logs' }] },
  MSteps: { steps: ['Account', 'Workspace'], current: 1 },
  MTimeline: { items: [{ time: '09:14', content: 'All jobs finished' }] },
  MTable: { columns: [{ key: 'name', label: 'Name' }], rows: [{ id: 1, name: 'web-1' }] },
  MUptime: { days: ['ok', 'degraded', 'down'], label: 'API' },
  MDataTable: { options: { columns: [{ key: 'name', label: 'Name' }], rows: [] } },
  MImporter: { fields: [{ key: 'email', label: 'Email' }], onImport: async () => ({}) },
  MMediaAction: { label: 'Save', icon: 'heart' },
  MPagination: { pages: 5, page: 2 },
  MRatingRow: { value: 4 },
  MRing: { value: 60 },
  MSaveBar: { show: true },
  MStatIcon: { icon: 'users' },
  MTabPanel: { value: 'a' },
  MTooltip: { text: 'Copy' },
};
const only = process.argv[2] ? new RegExp(process.argv[2]) : null;
let ok = 0, failed = 0;
const warn = console.warn;
for (const [name, comp] of Object.entries(kit)) {
  if (!/^M[A-Z]/.test(name) || typeof comp !== 'object' || !(comp.setup || comp.render)) continue;
  if (only && !only.test(name)) continue;
  const warnings = [];
  console.warn = (...a) => warnings.push(a.map(String).join(' ').split('\n')[0]);
  try {
    const html = await renderToString(createSSRApp({ render: () => h(comp, REQUIRED[name] ?? {}, { default: () => 'x' }) }));
    ok++;
    if (warnings.length) warn(`! ${name}: ${warnings[0]}`);
    if (process.env.SHOW) console.log(name, html.slice(0, 160));
  } catch (e) {
    failed++;
    warn(`✗ ${name}: ${e.message.split('\n')[0]}`);
  } finally { console.warn = warn; }
}
console.log(`ssr smoke: ${ok} rendered, ${failed} failed`);
process.exit(failed ? 1 : 0);
