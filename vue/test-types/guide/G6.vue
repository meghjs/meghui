<script setup lang="ts">
import { ref } from 'vue';
import { MChart, MDataTable, MDatePicker, type ChartConfig, type ChartInstance } from '@meghjs/meghui-vue';

const config = ref<ChartConfig>({ type: 'line', labels: ['Mon', 'Tue', 'Wed'], series: [{ name: 'web-1', values: [12, 19, 9] }] });
const from = ref<string>();
const to = ref<string>();
let chart: ChartInstance | undefined;
</script>

<template>
  <MChart title="Requests" subtitle="per day" :config="config" @ready="(c: ChartInstance) => (chart = c)" />
  <MDatePicker kind="range" presets="past" v-model="from" v-model:endValue="to" />
  <MDataTable :options="{ columns: [{ key: 'name', label: 'Name' }], rows: [], selectable: true }"
              @bulk="(e) => console.log(e.action, e.ids)" />
</template>