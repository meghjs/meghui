<!-- App.vue -->
<script setup lang="ts">
import {
  MToaster, MIconSprite, MShell, MAppHeader, MHeaderBrand, MHeaderSpacer, MThemeToggle,
  MApp, MSidebar, MSidebarLabel, MSidebarLink, MPage, MPageHeader,
} from '@meghjs/meghui-vue';

</script>

<template>
  <MToaster position="top-right">
    <MIconSprite />
    <MShell>
      <MAppHeader>
        <MHeaderBrand href="/" logo="/logo.svg" name="Admin" />
        <MHeaderSpacer />
        <MThemeToggle />
      </MAppHeader>
      <MApp>
        <MSidebar offcanvas remember="nav">
          <MSidebarLabel>Main</MSidebarLabel>
          <MSidebarLink href="/" icon="dashboard" active>Dashboard</MSidebarLink>
          <MSidebarLink href="/users" icon="users">Users</MSidebarLink>
        </MSidebar>
        <MPage>
          <MPageHeader title="Dashboard">
            <template #actions></template>
          </MPageHeader>
          
        </MPage>
      </MApp>
    </MShell>
  </MToaster>
</template>