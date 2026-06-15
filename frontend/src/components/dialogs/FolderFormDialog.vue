<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
} from 'reka-ui';

export interface FolderFormPayload {
  name: string;
  sortOrder?: number;
}

const props = defineProps<{
  open: boolean;
  title: string;
  description: string;
  submitLabel: string;
  initialName?: string;
  initialSortOrder?: number;
  isSubmitting: boolean;
}>();

const emit = defineEmits<{
  'update:open': [open: boolean];
  submit: [payload: FolderFormPayload];
}>();

const name = ref('');
const sortOrder = ref('');

const canSubmit = computed(() => name.value.trim().length > 0 && !props.isSubmitting);

watch(
  () => props.open,
  (open) => {
    if (open) {
      name.value = props.initialName ?? '';
      sortOrder.value = props.initialSortOrder === undefined ? '' : String(props.initialSortOrder);
    }
  },
  {
    immediate: true,
  }
);

function submit(): void {
  if (!canSubmit.value) {
    return;
  }

  emit('submit', {
    name: name.value.trim(),
    sortOrder: sortOrder.value === '' ? undefined : Number(sortOrder.value),
  });
}
</script>

<template>
  <DialogRoot :open="open" @update:open="emit('update:open', $event)">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 bg-slate-950/30" />
      <DialogContent
        class="pointer-events-auto fixed left-1/2 top-1/2 w-[min(420px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded border border-slate-200 bg-white p-5 shadow-xl focus:outline-none"
        data-testid="folder-dialog"
      >
        <DialogTitle class="text-base font-semibold text-slate-900">{{ title }}</DialogTitle>
        <DialogDescription class="mt-1 text-sm text-slate-500">{{ description }}</DialogDescription>
        <form class="mt-5 space-y-4" @submit.prevent="submit">
          <label class="block text-sm font-medium text-slate-700">
            Name
            <input
              v-model="name"
              class="mt-1 h-9 w-full rounded border border-slate-300 px-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500"
              data-testid="folder-name-input"
              maxlength="255"
              required
            />
          </label>
          <label class="block text-sm font-medium text-slate-700">
            Sort
            <input
              v-model="sortOrder"
              class="mt-1 h-9 w-full rounded border border-slate-300 px-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500"
              data-testid="folder-sort-input"
              type="number"
              step="1"
            />
          </label>
          <div class="flex justify-end gap-2 pt-2">
            <DialogClose
              class="h-9 rounded border border-slate-300 px-3 text-sm text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sky-500"
              type="button"
            >
              Cancel
            </DialogClose>
            <button
              class="h-9 rounded bg-sky-600 px-3 text-sm font-medium text-white hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
              type="submit"
              data-testid="folder-submit-button"
              :disabled="!canSubmit"
            >
              {{ submitLabel }}
            </button>
          </div>
        </form>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
