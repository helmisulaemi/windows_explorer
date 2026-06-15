import { ref } from 'vue';
import type { CrudTarget } from '@/types/explorer';

export type CrudDialogMode = 'create-folder' | 'create-file' | 'rename' | 'delete';

export function useCrudDialog() {
  const activeDialog = ref<CrudDialogMode | null>(null);
  const target = ref<CrudTarget | null>(null);

  function openDialog(mode: CrudDialogMode, nextTarget: CrudTarget | null = null): void {
    activeDialog.value = mode;
    target.value = nextTarget;
  }

  function closeDialog(): void {
    activeDialog.value = null;
    target.value = null;
  }

  return {
    activeDialog,
    target,
    openDialog,
    closeDialog,
  };
}
