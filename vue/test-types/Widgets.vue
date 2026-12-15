<script setup lang="ts">
// Type test: widget events and template refs are typed (no hand-written ref types).
import { ref } from 'vue';
import { MCalendar, MChart, MDataTable, MImporter, MUploader, type DataTableOptions } from '@meghjs/meghui-vue';

type User = { id: number; name: string };
const options: DataTableOptions<User> = { columns: [{ key: 'name', label: 'Name' }], rows: [] };
const cal = ref<InstanceType<typeof MCalendar> | null>(null);
const chart = ref<InstanceType<typeof MChart> | null>(null);
const up = ref<InstanceType<typeof MUploader> | null>(null);
const imp = ref<InstanceType<typeof MImporter> | null>(null);
function go() {
  cal.value?.instance()?.today();
  chart.value?.instance()?.update({ type: 'line', labels: [], series: [] });
  up.value?.instance()?.clear();
  imp.value?.instance()?.reset();
}
function open(u: User) { return u.name; }
</script>

<template>
  <MDataTable :options="options" @row-click="(d) => open(d.row)" @bulk="(d) => d.rows?.map((u) => u.name)" />
  <MCalendar ref="cal" @slot-click="(d) => d.start.getTime()" @change="(d) => d.from.length" />
  <MChart ref="chart" :config="{ type: 'line', labels: [], series: [] }" />
  <MUploader ref="up" @file-added="(d) => d.file.name" />
  <MImporter ref="imp" :fields="[]" :on-import="async () => ({ created: 0 })" @done="(d) => d.skipped + 1" />
  <button @click="go">Go</button>
</template>
