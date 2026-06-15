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

export interface FileFormPayload {
  name: string;
  sizeBytes?: string;
  mimeType?: string | null;
  extension?: string | null;
  sortOrder?: number;
}

const props = defineProps<{
  open: boolean;
  title: string;
  description: string;
  submitLabel: string;
  initialName?: string;
  initialSizeBytes?: string;
  initialMimeType?: string | null;
  initialExtension?: string | null;
  initialSortOrder?: number;
  isSubmitting: boolean;
}>();

const emit = defineEmits<{
  'update:open': [open: boolean];
  submit: [payload: FileFormPayload];
}>();

const name = ref('');
const sizeBytes = ref('');
const mimeType = ref('');
const extension = ref('');
const sortOrder = ref('');

const canSubmit = computed(
  () => name.value.trim().length > 0 && /^\d*$/.test(sizeBytes.value) && !props.isSubmitting
);

watch(
  () => props.open,
  (open) => {
    if (open) {
      name.value = props.initialName ?? '';
      sizeBytes.value = props.initialSizeBytes ?? '';
      mimeType.value = props.initialMimeType ?? '';
      extension.value = props.initialExtension ?? '';
      sortOrder.value = props.initialSortOrder === undefined ? '' : String(props.initialSortOrder);
    }
  },
  {
    immediate: true,
  }
);

function emptyToNull(value: string): string | null {
  const normalized = value.trim();

  return normalized.length === 0 ? null : normalized;
}

function submit(): void {
  if (!canSubmit.value) {
    return;
  }

  emit('submit', {
    name: name.value.trim(),
    sizeBytes: sizeBytes.value === '' ? undefined : sizeBytes.value,
    mimeType: emptyToNull(mimeType.value),
    extension: emptyToNull(extension.value),
    sortOrder: sortOrder.value === '' ? undefined : Number(sortOrder.value),
  });
}
</script>

<template>
  <DialogRoot :open="open" @update:open="emit('update:open', $event)">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 bg-slate-950/30" />
      <DialogContent
        class="pointer-events-auto fixed left-1/2 top-1/2 w-[min(460px,calc(100vw-32px))] -translate-x-1/2 -translate-y-1/2 rounded border border-slate-200 bg-white p-5 shadow-xl focus:outline-none"
        data-testid="file-dialog"
      >
        <DialogTitle class="text-base font-semibold text-slate-900">{{ title }}</DialogTitle>
        <DialogDescription class="mt-1 text-sm text-slate-500">{{ description }}</DialogDescription>
        <form class="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2" @submit.prevent="submit">
          <label class="block text-sm font-medium text-slate-700 sm:col-span-2">
            Name
            <input
              v-model="name"
              class="mt-1 h-9 w-full rounded border border-slate-300 px-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500"
              data-testid="file-name-input"
              maxlength="255"
              required
            />
          </label>
          <label class="block text-sm font-medium text-slate-700">
            Size
            <input
              v-model="sizeBytes"
              class="mt-1 h-9 w-full rounded border border-slate-300 px-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500"
              data-testid="file-size-input"
              inputmode="numeric"
              pattern="[0-9]*"
            />
          </label>
          <label class="block text-sm font-medium text-slate-700">
            Sort
            <input
              v-model="sortOrder"
              class="mt-1 h-9 w-full rounded border border-slate-300 px-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500"
              data-testid="file-sort-input"
              type="number"
              step="1"
            />
          </label>
          <label class="block text-sm font-medium text-slate-700">
            MIME
            <input
              v-model="mimeType"
              class="mt-1 h-9 w-full rounded border border-slate-300 px-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500"
              data-testid="file-mime-input"
              maxlength="255"
            />
          </label>
          <label class="block text-sm font-medium text-slate-700">
            Extension
            <input
              v-model="extension"
              class="mt-1 h-9 w-full rounded border border-slate-300 px-3 text-sm outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500"
              data-testid="file-extension-input"
              maxlength="32"
            />
          </label>
          <div class="flex justify-end gap-2 pt-2 sm:col-span-2">
            <DialogClose
              class="h-9 rounded border border-slate-300 px-3 text-sm text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-sky-500"
              type="button"
            >
              Cancel
            </DialogClose>
            <button
              class="h-9 rounded bg-sky-600 px-3 text-sm font-medium text-white hover:bg-sky-700 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
              type="submit"
              data-testid="file-submit-button"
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
