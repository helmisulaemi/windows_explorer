<script setup lang="ts">
import FolderTreeNode from './FolderTreeNode.vue';
import EmptyState from './EmptyState.vue';
import type { FolderTreeNodeDto } from '@/types/explorer';

defineProps<{
  nodes: FolderTreeNodeDto[];
  expandedFolderIds: Set<string>;
  selectedFolderId: string | null;
  isLoading: boolean;
}>();

defineEmits<{
  select: [folderId: string];
  toggle: [folderId: string];
}>();
</script>

<template>
  <div class="flex h-full flex-col">
    <div class="flex h-10 items-center border-b border-slate-200 px-3 text-sm font-semibold text-slate-700">
      Folders
    </div>
    <div class="min-h-0 flex-1 overflow-auto py-2">
      <div v-if="isLoading" class="px-3 text-sm text-slate-500" data-testid="tree-loading">Loading...</div>
      <EmptyState v-else-if="nodes.length === 0" title="No folders" />
      <ul v-else class="m-0 list-none p-0" data-testid="folder-tree">
        <FolderTreeNode
          v-for="node in nodes"
          :key="node.id"
          :node="node"
          :depth="0"
          :expanded-folder-ids="expandedFolderIds"
          :selected-folder-id="selectedFolderId"
          @select="$emit('select', $event)"
          @toggle="$emit('toggle', $event)"
        />
      </ul>
    </div>
  </div>
</template>
