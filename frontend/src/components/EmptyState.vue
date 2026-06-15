<script setup lang="ts">
defineProps<{
  title: string;
}>();
</script>

<template>
  <div class="flex h-full items-center justify-center text-sm text-slate-500" data-testid="empty-state">
    {{ title }}
  </div>
</template>
