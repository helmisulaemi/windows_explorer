<script setup lang="ts">
import { computed } from 'vue';
import { ChevronRight, Folder, FolderOpen } from 'lucide-vue-next';
import type { FolderTreeNodeDto } from '@/types/explorer';

const props = defineProps<{
  node: FolderTreeNodeDto;
  depth: number;
  expandedFolderIds: Set<string>;
  selectedFolderId: string | null;
}>();

const emit = defineEmits<{
  select: [folderId: string];
  toggle: [folderId: string];
}>();

const isExpanded = computed(() => props.expandedFolderIds.has(props.node.id));
const isSelected = computed(() => props.selectedFolderId === props.node.id);
const hasChildren = computed(() => props.node.children.length > 0);
const indentStyle = computed(() => ({
  paddingLeft: `${props.depth * 16 + 8}px`,
}));
</script>

<template>
  <li>
    <div
      class="group flex h-8 items-center gap-1 pr-2 text-sm"
      :class="isSelected ? 'bg-sky-100 text-sky-950' : 'text-slate-700 hover:bg-slate-100'"
      :style="indentStyle"
      data-testid="folder-tree-node"
    >
      <button
        type="button"
        class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded text-slate-500 hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-500"
        :class="hasChildren ? '' : 'invisible'"
        :aria-label="isExpanded ? `Collapse ${node.name}` : `Expand ${node.name}`"
        :title="isExpanded ? 'Collapse' : 'Expand'"
        @click.stop="emit('toggle', node.id)"
      >
        <ChevronRight
          class="h-4 w-4 transition-transform"
          :class="isExpanded ? 'rotate-90' : ''"
          aria-hidden="true"
        />
      </button>
      <button
        type="button"
        class="flex min-w-0 flex-1 items-center gap-2 rounded px-1 py-1 text-left focus:outline-none focus:ring-2 focus:ring-sky-500"
        :aria-current="isSelected ? 'true' : undefined"
        @click="emit('select', node.id)"
      >
        <FolderOpen v-if="isExpanded" class="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
        <Folder v-else class="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
        <span class="truncate">{{ node.name }}</span>
      </button>
    </div>
    <ul v-if="isExpanded && hasChildren" class="m-0 list-none p-0">
      <FolderTreeNode
        v-for="child in node.children"
        :key="child.id"
        :node="child"
        :depth="depth + 1"
        :expanded-folder-ids="expandedFolderIds"
        :selected-folder-id="selectedFolderId"
        @select="emit('select', $event)"
        @toggle="emit('toggle', $event)"
      />
    </ul>
  </li>
</template>
