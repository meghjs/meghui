<script setup lang="ts">
import { ref } from 'vue';
import { MButton, MField, MInput, MModal, MTable, MBadge, type TableColumn } from '@meghjs/meghui-vue';

interface Worker { id: number; name: string; status: 'running' | 'failed' }
const name = ref('');
const open = ref(false);
const selected = ref<number[]>([]);
const columns: TableColumn[] = [{ key: 'name', label: 'Name' }, { key: 'status', label: 'Status' }];
const rows = ref<Worker[]>([{ id: 1, name: 'web-1', status: 'running' }]);
</script>

<template>
  <MField label="Name" :error="name ? false : 'Required'">
    <MInput v-model="name" icon="server" />
  </MField>
  <MTable :columns="columns" :rows="rows" selectable v-model:selected="selected">
    <template #cell-status="{ row }"><MBadge variant="success">{{ row.status }}</MBadge></template>
  </MTable>
  <MButton variant="primary" icon="plus" @click="open = true">Open</MButton>
  <MModal v-model:open="open" title="Hello">Body</MModal>
</template>
