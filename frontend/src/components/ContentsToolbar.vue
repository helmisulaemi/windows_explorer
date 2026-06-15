<script setup lang="ts">
import { FilePlus2, FolderPlus, Pencil, RefreshCw, Trash2 } from 'lucide-vue-next';

defineProps<{
  canCreateFile: boolean;
  canRenameOrDelete: boolean;
  isBusy: boolean;
  targetLabel: string | null;
}>();

defineEmits<{
  createFolder: [];
  createFile: [];
  rename: [];
  delete: [];
  refresh: [];
}>();
</script>

<template>
  <div class="flex h-12 items-center gap-1 border-b border-slate-200 bg-slate-50 px-3">
    <button
      type="button"
      class="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
      aria-label="New folder"
      title="New folder"
      :disabled="isBusy"
      data-testid="new-folder-button"
      @click="$emit('createFolder')"
    >
      <FolderPlus class="h-4 w-4" aria-hidden="true" />
    </button>
    <button
      type="button"
      class="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
      aria-label="New file"
      title="New file"
      :disabled="isBusy || !canCreateFile"
      data-testid="new-file-button"
      @click="$emit('createFile')"
    >
      <FilePlus2 class="h-4 w-4" aria-hidden="true" />
    </button>
    <div class="mx-2 h-6 w-px bg-slate-200"></div>
    <button
      type="button"
      class="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
      aria-label="Rename"
      title="Rename"
      :disabled="isBusy || !canRenameOrDelete"
      data-testid="rename-button"
      @click="$emit('rename')"
    >
      <Pencil class="h-4 w-4" aria-hidden="true" />
    </button>
    <button
      type="button"
      class="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-red-50 hover:text-red-700 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
      aria-label="Delete"
      title="Delete"
      :disabled="isBusy || !canRenameOrDelete"
      data-testid="delete-button"
      @click="$emit('delete')"
    >
      <Trash2 class="h-4 w-4" aria-hidden="true" />
    </button>
    <div class="mx-2 h-6 w-px bg-slate-200"></div>
    <button
      type="button"
      class="inline-flex h-8 w-8 items-center justify-center rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-sky-500 disabled:cursor-not-allowed disabled:opacity-50"
      aria-label="Refresh"
      title="Refresh"
      :disabled="isBusy"
      data-testid="refresh-button"
      @click="$emit('refresh')"
    >
      <RefreshCw class="h-4 w-4" aria-hidden="true" />
    </button>
    <div class="ml-auto min-w-0 truncate text-xs text-slate-500">
      {{ targetLabel ?? '' }}
    </div>
  </div>
</template>
