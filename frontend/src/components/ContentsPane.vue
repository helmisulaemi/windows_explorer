<script setup lang="ts">
import EmptyState from './EmptyState.vue';
import ItemRow from './ItemRow.vue';
import type { ExplorerItemDto } from '@/types/explorer';

defineProps<{
  items: ExplorerItemDto[];
  selectedItemId: string | null;
  selectedFolderName: string | null;
  isLoading: boolean;
}>();

defineEmits<{
  selectItem: [item: ExplorerItemDto];
  openFolder: [folderId: string];
}>();
</script>

<template>
  <div class="flex min-h-0 flex-1 flex-col">
    <div class="flex h-10 items-center border-b border-slate-200 px-4 text-sm font-semibold text-slate-700">
      {{ selectedFolderName ?? 'Contents' }}
    </div>
    <div class="min-h-0 flex-1 overflow-auto">
      <div v-if="isLoading" class="p-4 text-sm text-slate-500" data-testid="contents-loading">
        Loading...
      </div>
      <EmptyState
        v-else-if="!selectedFolderName"
        title="Select a folder"
      />
      <EmptyState
        v-else-if="items.length === 0"
        title="Empty folder"
      />
      <table v-else class="w-full table-fixed border-collapse" data-testid="contents-table">
        <thead class="sticky top-0 bg-white text-left text-xs font-medium uppercase tracking-normal text-slate-500">
          <tr class="border-b border-slate-200">
            <th class="px-3 py-2">Name</th>
            <th class="hidden w-32 px-3 py-2 md:table-cell">Type</th>
            <th class="hidden w-28 px-3 py-2 text-right md:table-cell">Size</th>
            <th class="hidden w-44 px-3 py-2 lg:table-cell">Updated</th>
          </tr>
        </thead>
        <tbody>
          <ItemRow
            v-for="item in items"
            :key="`${item.type}-${item.id}`"
            :item="item"
            :selected="selectedItemId === item.id"
            @select="$emit('selectItem', $event)"
            @open-folder="$emit('openFolder', $event)"
          />
        </tbody>
      </table>
    </div>
  </div>
</template>
