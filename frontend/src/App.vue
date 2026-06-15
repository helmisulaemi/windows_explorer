<script setup lang="ts">
import { computed } from 'vue';
import ExplorerLayout from './components/ExplorerLayout.vue';
import ConfirmDeleteDialog from './components/dialogs/ConfirmDeleteDialog.vue';
import FileFormDialog from './components/dialogs/FileFormDialog.vue';
import FolderFormDialog from './components/dialogs/FolderFormDialog.vue';
import { useCrudDialog } from './composables/useCrudDialog';
import { useExplorer } from './composables/useExplorer';

const explorer = useExplorer();
const crudDialog = useCrudDialog();

const canCreateFile = computed(() => explorer.selectedFolderId.value !== null);
const canRenameOrDelete = computed(() => explorer.selectedTarget.value !== null);
const targetLabel = computed(() => explorer.selectedTarget.value?.item.name ?? null);
const selectedItemId = computed(() => explorer.selectedItem.value?.id ?? null);
const selectedFolderName = computed(() => explorer.selectedFolder.value?.name ?? null);
const isBusy = computed(
  () =>
    explorer.isSubmitting.value ||
    explorer.isTreeLoading.value ||
    explorer.isContentsLoading.value
);
const renameFolderTarget = computed(() =>
  crudDialog.activeDialog.value === 'rename' && crudDialog.target.value?.kind === 'folder'
    ? crudDialog.target.value.item
    : null
);
const renameFileTarget = computed(() =>
  crudDialog.activeDialog.value === 'rename' && crudDialog.target.value?.kind === 'file'
    ? crudDialog.target.value.item
    : null
);
const deleteTargetName = computed(() => crudDialog.target.value?.item.name ?? '');

function openRenameDialog(): void {
  if (explorer.selectedTarget.value) {
    crudDialog.openDialog('rename', explorer.selectedTarget.value);
  }
}

function openDeleteDialog(): void {
  if (explorer.selectedTarget.value) {
    crudDialog.openDialog('delete', explorer.selectedTarget.value);
  }
}

async function submitCreateFolder(payload: { name: string; sortOrder?: number }): Promise<void> {
  await explorer.createFolder(payload);
  crudDialog.closeDialog();
}

async function submitCreateFile(payload: {
  name: string;
  sizeBytes?: string;
  mimeType?: string | null;
  extension?: string | null;
  sortOrder?: number;
}): Promise<void> {
  await explorer.createFile(payload);
  crudDialog.closeDialog();
}

async function submitRenameFolder(payload: { name: string; sortOrder?: number }): Promise<void> {
  const target = crudDialog.target.value;

  if (target?.kind !== 'folder') {
    return;
  }

  await explorer.renameTarget(target, payload.name, payload.sortOrder);
  crudDialog.closeDialog();
}

async function submitRenameFile(payload: {
  name: string;
  sizeBytes?: string;
  mimeType?: string | null;
  extension?: string | null;
  sortOrder?: number;
}): Promise<void> {
  const target = crudDialog.target.value;

  if (target?.kind !== 'file') {
    return;
  }

  await explorer.updateFile(target.item, payload);
  crudDialog.closeDialog();
}

async function confirmDelete(): Promise<void> {
  const target = crudDialog.target.value;

  if (!target) {
    return;
  }

  await explorer.deleteTarget(target);
  crudDialog.closeDialog();
}
</script>

<template>
  <ExplorerLayout
    :folder-tree="explorer.folderTree.value"
    :contents="explorer.contents.value"
    :expanded-folder-ids="explorer.expandedFolderIds.value"
    :selected-folder-id="explorer.selectedFolderId.value"
    :selected-folder-name="selectedFolderName"
    :selected-item-id="selectedItemId"
    :target-label="targetLabel"
    :can-create-file="canCreateFile"
    :can-rename-or-delete="canRenameOrDelete"
    :is-tree-loading="explorer.isTreeLoading.value"
    :is-contents-loading="explorer.isContentsLoading.value"
    :is-busy="isBusy"
    :error-message="explorer.errorMessage.value"
    @dismiss-error="explorer.clearError"
    @select-folder="explorer.selectFolder"
    @toggle-folder="explorer.toggleFolder"
    @select-item="explorer.selectItem"
    @open-folder="explorer.selectFolder"
    @create-folder="crudDialog.openDialog('create-folder')"
    @create-file="crudDialog.openDialog('create-file')"
    @rename="openRenameDialog"
    @delete="openDeleteDialog"
    @refresh="explorer.refresh"
  />

  <FolderFormDialog
    :open="crudDialog.activeDialog.value === 'create-folder'"
    title="New folder"
    description="Create a folder in the current location."
    submit-label="Create"
    :is-submitting="explorer.isSubmitting.value"
    @update:open="!$event && crudDialog.closeDialog()"
    @submit="submitCreateFolder"
  />

  <FileFormDialog
    :open="crudDialog.activeDialog.value === 'create-file'"
    title="New file"
    description="Create file metadata in the selected folder."
    submit-label="Create"
    :is-submitting="explorer.isSubmitting.value"
    @update:open="!$event && crudDialog.closeDialog()"
    @submit="submitCreateFile"
  />

  <FolderFormDialog
    :open="renameFolderTarget !== null"
    title="Rename folder"
    description="Update the selected folder."
    submit-label="Save"
    :initial-name="renameFolderTarget?.name"
    :initial-sort-order="renameFolderTarget?.sortOrder"
    :is-submitting="explorer.isSubmitting.value"
    @update:open="!$event && crudDialog.closeDialog()"
    @submit="submitRenameFolder"
  />

  <FileFormDialog
    :open="renameFileTarget !== null"
    title="Edit file"
    description="Update the selected file metadata."
    submit-label="Save"
    :initial-name="renameFileTarget?.name"
    :initial-size-bytes="renameFileTarget?.sizeBytes"
    :initial-mime-type="renameFileTarget?.mimeType"
    :initial-extension="renameFileTarget?.extension"
    :initial-sort-order="renameFileTarget?.sortOrder"
    :is-submitting="explorer.isSubmitting.value"
    @update:open="!$event && crudDialog.closeDialog()"
    @submit="submitRenameFile"
  />

  <ConfirmDeleteDialog
    :open="crudDialog.activeDialog.value === 'delete'"
    :target-name="deleteTargetName"
    :is-submitting="explorer.isSubmitting.value"
    @update:open="!$event && crudDialog.closeDialog()"
    @confirm="confirmDelete"
  />
</template>
