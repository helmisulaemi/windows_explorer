import { apiRequest } from './apiClient';
import type { ExplorerItemDto, FolderTreeNodeDto } from '@/types/explorer';

export function getFolderTree(): Promise<FolderTreeNodeDto[]> {
  return apiRequest<FolderTreeNodeDto[]>('/explorer/tree');
}

export function getFolderContents(folderId: string): Promise<ExplorerItemDto[]> {
  return apiRequest<ExplorerItemDto[]>(`/explorer/folders/${encodeURIComponent(folderId)}/contents`);
}
