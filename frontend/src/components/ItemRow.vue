<script setup lang="ts">
import { FileText, Folder } from 'lucide-vue-next';
import type { ExplorerItemDto } from '@/types/explorer';

defineProps<{
  item: ExplorerItemDto;
  selected: boolean;
}>();

defineEmits<{
  select: [item: ExplorerItemDto];
  openFolder: [folderId: string];
}>();

function formatSize(sizeBytes: string): string {
  const size = Number(sizeBytes);

  if (!Number.isFinite(size)) {
    return sizeBytes;
  }

  if (size < 1024) {
    return `${size} B`;
  }

  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }

  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(value: string): string {
  if (!value) {
    return '';
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}
</script>

<template>
  <tr
    class="cursor-default border-b border-slate-100 text-sm"
    :class="selected ? 'bg-sky-100 text-sky-950' : 'hover:bg-slate-50'"
    data-testid="contents-row"
    @click="$emit('select', item)"
    @dblclick="item.type === 'folder' && $emit('openFolder', item.id)"
  >
    <td class="w-full min-w-0 px-3 py-2">
      <div class="flex min-w-0 items-center gap-2">
        <Folder v-if="item.type === 'folder'" class="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
        <FileText v-else class="h-4 w-4 shrink-0 text-slate-500" aria-hidden="true" />
        <span class="truncate">{{ item.name }}</span>
      </div>
    </td>
    <td class="hidden whitespace-nowrap px-3 py-2 text-slate-500 md:table-cell">
      {{ item.type === 'folder' ? 'Folder' : item.extension || item.mimeType || 'File' }}
    </td>
    <td class="hidden whitespace-nowrap px-3 py-2 text-right text-slate-500 md:table-cell">
      {{ item.type === 'file' ? formatSize(item.sizeBytes) : '' }}
    </td>
    <td class="hidden whitespace-nowrap px-3 py-2 text-slate-500 lg:table-cell">
      {{ formatDate(item.updatedAt) }}
    </td>
  </tr>
</template>
