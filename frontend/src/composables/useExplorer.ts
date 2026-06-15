import { computed, onMounted, ref } from 'vue';
import { ApiError } from '@/types/api';
import * as explorerService from '@/services/explorerService';
import * as fileService from '@/services/fileService';
import * as folderService from '@/services/folderService';
import type {
  CreateFileRequestDto,
  CreateFolderRequestDto,
  CrudTarget,
  ExplorerItemDto,
  FileResponseDto,
  FolderResponseDto,
  FolderTreeNodeDto,
  UpdateFileRequestDto,
  UpdateFolderRequestDto,
} from '@/types/explorer';

function flattenFolders(nodes: FolderTreeNodeDto[]): FolderResponseDto[] {
  const folders: FolderResponseDto[] = [];

  function visit(node: FolderTreeNodeDto): void {
    folders.push({
      id: node.id,
      name: node.name,
      parentId: node.parentId,
      sortOrder: node.sortOrder,
      createdAt: '',
      updatedAt: '',
    });

    for (const child of node.children) {
      visit(child);
    }
  }

  for (const node of nodes) {
    visit(node);
  }

  return folders;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError || error instanceof Error) {
    return error.message;
  }

  return 'Something went wrong.';
}

export function useExplorer() {
  const folderTree = ref<FolderTreeNodeDto[]>([]);
  const contents = ref<ExplorerItemDto[]>([]);
  const expandedFolderIds = ref<Set<string>>(new Set());
  const selectedFolderId = ref<string | null>(null);
  const selectedItem = ref<ExplorerItemDto | null>(null);
  const isTreeLoading = ref(false);
  const isContentsLoading = ref(false);
  const isSubmitting = ref(false);
  const errorMessage = ref<string | null>(null);

  const flatFolders = computed(() => flattenFolders(folderTree.value));
  const selectedFolder = computed(
    () => flatFolders.value.find((folder) => folder.id === selectedFolderId.value) ?? null
  );
  const selectedTarget = computed<CrudTarget | null>(() => {
    if (selectedItem.value) {
      return selectedItem.value.type === 'folder'
        ? {
            kind: 'folder',
            item: selectedItem.value,
          }
        : {
            kind: 'file',
            item: selectedItem.value,
          };
    }

    if (selectedFolder.value) {
      return {
        kind: 'folder',
        item: selectedFolder.value,
      };
    }

    return null;
  });

  function clearError(): void {
    errorMessage.value = null;
  }

  function setExpanded(folderId: string, expanded: boolean): void {
    const nextExpandedIds = new Set(expandedFolderIds.value);

    if (expanded) {
      nextExpandedIds.add(folderId);
    } else {
      nextExpandedIds.delete(folderId);
    }

    expandedFolderIds.value = nextExpandedIds;
  }

  function toggleFolder(folderId: string): void {
    setExpanded(folderId, !expandedFolderIds.value.has(folderId));
  }

  async function loadTree(): Promise<void> {
    isTreeLoading.value = true;
    clearError();

    try {
      folderTree.value = await explorerService.getFolderTree();
    } catch (error) {
      errorMessage.value = getErrorMessage(error);
    } finally {
      isTreeLoading.value = false;
    }
  }

  async function loadContents(folderId: string): Promise<void> {
    isContentsLoading.value = true;
    clearError();

    try {
      contents.value = await explorerService.getFolderContents(folderId);
      selectedItem.value = null;
    } catch (error) {
      errorMessage.value = getErrorMessage(error);
    } finally {
      isContentsLoading.value = false;
    }
  }

  async function selectFolder(folderId: string): Promise<void> {
    selectedFolderId.value = folderId;
    setExpanded(folderId, true);
    await loadContents(folderId);
  }

  function selectItem(item: ExplorerItemDto): void {
    selectedItem.value = item;
  }

  async function refresh(): Promise<void> {
    await loadTree();

    if (selectedFolderId.value) {
      await loadContents(selectedFolderId.value);
    }
  }

  async function runMutation(action: () => Promise<void>): Promise<void> {
    isSubmitting.value = true;
    clearError();

    try {
      await action();
      await refresh();
    } catch (error) {
      errorMessage.value = getErrorMessage(error);
    } finally {
      isSubmitting.value = false;
    }
  }

  async function createFolder(payload: Omit<CreateFolderRequestDto, 'parentId'>): Promise<void> {
    await runMutation(async () => {
      await folderService.createFolder({
        ...payload,
        parentId: selectedFolderId.value,
      });
    });
  }

  async function createFile(payload: Omit<CreateFileRequestDto, 'folderId'>): Promise<void> {
    if (!selectedFolderId.value) {
      errorMessage.value = 'Select a folder before creating a file.';
      return;
    }

    await runMutation(async () => {
      await fileService.createFile({
        ...payload,
        folderId: selectedFolderId.value ?? '',
      });
    });
  }

  async function renameTarget(target: CrudTarget, name: string, sortOrder?: number): Promise<void> {
    await runMutation(async () => {
      if (target.kind === 'folder') {
        const payload: UpdateFolderRequestDto = {
          name,
          sortOrder,
        };
        await folderService.updateFolder(target.item.id, payload);
        return;
      }

      const payload: UpdateFileRequestDto = {
        name,
      };
      await fileService.updateFile(target.item.id, payload);
    });
  }

  async function updateFile(target: FileResponseDto, payload: UpdateFileRequestDto): Promise<void> {
    await runMutation(async () => {
      await fileService.updateFile(target.id, payload);
    });
  }

  async function deleteTarget(target: CrudTarget): Promise<void> {
    await runMutation(async () => {
      if (target.kind === 'folder') {
        await folderService.deleteFolder(target.item.id);

        if (selectedFolderId.value === target.item.id) {
          selectedFolderId.value = null;
          contents.value = [];
        }

        return;
      }

      await fileService.deleteFile(target.item.id);
    });
  }

  onMounted(() => {
    void loadTree();
  });

  return {
    folderTree,
    contents,
    expandedFolderIds,
    selectedFolderId,
    selectedFolder,
    selectedItem,
    selectedTarget,
    isTreeLoading,
    isContentsLoading,
    isSubmitting,
    errorMessage,
    clearError,
    toggleFolder,
    selectFolder,
    selectItem,
    refresh,
    createFolder,
    createFile,
    renameTarget,
    updateFile,
    deleteTarget,
  };
}
