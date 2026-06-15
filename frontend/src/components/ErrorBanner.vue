<script setup lang="ts">
import { X } from 'lucide-vue-next';

defineProps<{
  message: string | null;
}>();

defineEmits<{
  dismiss: [];
}>();
</script>

<template>
  <div
    v-if="message"
    class="flex items-center justify-between gap-3 border-b border-red-200 bg-red-50 px-4 py-2 text-sm text-red-800"
    data-testid="error-banner"
  >
    <span>{{ message }}</span>
    <button
      type="button"
      class="inline-flex h-7 w-7 items-center justify-center rounded border border-red-200 text-red-700 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-500"
      aria-label="Dismiss error"
      title="Dismiss"
      @click="$emit('dismiss')"
    >
      <X class="h-4 w-4" aria-hidden="true" />
    </button>
  </div>
</template>
