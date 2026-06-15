<script setup lang="ts">
import ContentsPane from './ContentsPane.vue';
import ContentsToolbar from './ContentsToolbar.vue';
import ErrorBanner from './ErrorBanner.vue';
import FolderTree from './FolderTree.vue';
import type { ExplorerItemDto, FolderTreeNodeDto } from '@/types/explorer';

defineProps<{
  folderTree: FolderTreeNodeDto[];
  contents: ExplorerItemDto[];
  expandedFolderIds: Set<string>;
  selectedFolderId: string | null;
  selectedFolderName: string | null;
  selectedItemId: string | null;
  targetLabel: string | null;
  canCreateFile: boolean;
  canRenameOrDelete: boolean;
  isTreeLoading: boolean;
  isContentsLoading: boolean;
  isBusy: boolean;
  errorMessage: string | null;
}>();

defineEmits<{
  dismissError: [];
  selectFolder: [folderId: string];
  toggleFolder: [folderId: string];
  selectItem: [item: ExplorerItemDto];
  openFolder: [folderId: string];
  createFolder: [];
  createFile: [];
  rename: [];
  delete: [];
  refresh: [];
}>();
</script>

<template>
  <div class="flex h-screen min-h-[520px] flex-col bg-white text-slate-900" data-testid="explorer-app">
    <ErrorBanner :message="errorMessage" @dismiss="$emit('dismissError')" />
    <div class="flex min-h-0 flex-1">
      <aside class="min-w-[220px] max-w-[360px] basis-[32%] border-r border-slate-200 bg-white">
        <FolderTree
          :nodes="folderTree"
          :expanded-folder-ids="expandedFolderIds"
          :selected-folder-id="selectedFolderId"
          :is-loading="isTreeLoading"
          @select="$emit('selectFolder', $event)"
          @toggle="$emit('toggleFolder', $event)"
        />
      </aside>
      <main class="flex min-w-0 flex-1 flex-col bg-white">
        <ContentsToolbar
          :can-create-file="canCreateFile"
          :can-rename-or-delete="canRenameOrDelete"
          :is-busy="isBusy"
          :target-label="targetLabel"
          @create-folder="$emit('createFolder')"
          @create-file="$emit('createFile')"
          @rename="$emit('rename')"
          @delete="$emit('delete')"
          @refresh="$emit('refresh')"
        />
        <ContentsPane
          :items="contents"
          :selected-item-id="selectedItemId"
          :selected-folder-name="selectedFolderName"
          :is-loading="isContentsLoading"
          @select-item="$emit('selectItem', $event)"
          @open-folder="$emit('openFolder', $event)"
        />
      </main>
    </div>
  </div>
</template>
