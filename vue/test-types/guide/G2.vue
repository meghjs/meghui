<!-- SaveButton.vue -->
<script setup lang="ts">
import { MButton, useToast } from '@meghjs/meghui-vue';
const toast = useToast();
</script>

<template>
  <MButton variant="primary" icon="check" @click="toast.success('Saved')">Save</MButton>
</template>