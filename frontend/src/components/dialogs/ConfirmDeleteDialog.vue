<script setup lang="ts">
import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
} from 'reka-ui';

defineProps<{
  open: boolean;
  targetName: string;
  isSubmitting: boolean;
}>();

const emit = defineEmits<{
  'update:open': [open: boolean];
  confirm: [];
}>();
</script>

<template>
  <AlertDialogRoot :open="open" @update:open="emit('update:open', $event)">
    <AlertDialogPortal>
      <AlertDialogOverlay class="fixed inset-0 bg-slate-950/30" />
      <AlertDialogContent
        class="pointer-events-auto fixed left-1/2 top-1/2 w-[min(420px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded border border-slate-200 bg-white p-5 shadow-xl focus:outline-none"
        data-testid="delete-dialog"
      >
        <AlertDialogTitle class="text-base font-semibold text-slate-900">Delete</AlertDialogTitle>
        <AlertDialogDescription class="mt-2 text-sm text-slate-600">
          {{ targetName }}
        </AlertDialogDescription>
        <div class="mt-5 flex justify-end gap-2">
          <AlertDialogCancel
            class="h-9 rounded border border-slate-300 px-3 text-sm text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sky-500"
            type="button"
          >
            Cancel
          </AlertDialogCancel>
          <button
            class="h-9 rounded bg-red-600 px-3 text-sm font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50"
            type="button"
            data-testid="delete-confirm-button"
            :disabled="isSubmitting"
            @click.prevent="emit('confirm')"
          >
            Delete
          </button>
        </div>
      </AlertDialogContent>
    </AlertDialogPortal>
  </AlertDialogRoot>
</template>
