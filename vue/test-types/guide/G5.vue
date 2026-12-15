<script setup lang="ts">
import { ref } from 'vue';
import { MTabs, MTabPanel, MTable, MBadge, type TableColumn } from '@meghjs/meghui-vue';

interface Worker { id: number; name: string; status: 'running' | 'failed'; cpu: string }
const tab = ref('overview');
const selected = ref<number[]>([]);
const columns: TableColumn<Worker>[] = [
  { key: 'name', label: 'Name' },
  { key: 'status', label: 'Status' },
  { key: 'cpu', label: 'CPU', align: 'right' },
];
const workers = ref<Worker[]>([{ id: 1, name: 'web-1', status: 'running', cpu: '38%' }]);
</script>

<template>
  <MTabs :items="[{ value: 'overview', label: 'Overview' }, { value: 'logs', label: 'Logs' }]" v-model="tab">
    <MTabPanel value="overview">…</MTabPanel>
    <MTabPanel value="logs">…</MTabPanel>
  </MTabs>

  <MTable :columns="columns" :rows="workers" :row-key="(w: Worker) => w.id"
          selectable v-model:selected="selected" striped>
    <template #cell-status="{ row }">
      <MBadge :variant="row.status === 'failed' ? 'danger' : 'success'">{{ row.status }}</MBadge>
    </template>
  </MTable>
</template>