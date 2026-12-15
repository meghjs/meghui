<script setup lang="ts">
import { ref, computed } from 'vue';
import { MField, MInput, MSelect, MCheckbox, MSwitch } from '@meghjs/meghui-vue';

const email = ref('');
const role = ref<'Member' | 'Editor' | 'Admin'>('Member');
const broadcast = ref(false);
const notify = ref(true);
const emailError = computed(() => (email.value.includes('@') ? false : 'Enter a valid email'));
</script>

<template>
  <MField label="Email" html-for="email" :error="emailError" required>
    <MInput id="email" type="email" icon="mail" v-model="email" />
  </MField>
  <MField label="Role">
    <MSelect :options="['Member', 'Editor', 'Admin']" v-model="role" />
  </MField>
  <MCheckbox label="Broadcast" description="Every replica handles it" v-model="broadcast" />
  <MSwitch label="Notifications" v-model="notify" />
</template>