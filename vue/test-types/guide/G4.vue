<script setup lang="ts">
import { ref } from 'vue';
import { MButton, MModal } from '@meghjs/meghui-vue';
const open = ref(false);
</script>

<template>
  <MButton @click="open = true">Invite</MButton>
  <MModal v-model:open="open" title="Invite a teammate">
    They get an email with a link.
    <template #footer>
      <MButton @click="open = false">Cancel</MButton>
      <MButton variant="primary">Send</MButton>
    </template>
  </MModal>
</template>