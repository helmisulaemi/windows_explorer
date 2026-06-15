import { apiRequest } from './apiClient';
import type {
  CreateFolderRequestDto,
  FolderResponseDto,
  UpdateFolderRequestDto,
} from '@/types/explorer';

export function createFolder(payload: CreateFolderRequestDto): Promise<FolderResponseDto> {
  return apiRequest<FolderResponseDto>('/folders', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateFolder(
  folderId: string,
  payload: UpdateFolderRequestDto
): Promise<FolderResponseDto> {
  return apiRequest<FolderResponseDto>(`/folders/${encodeURIComponent(folderId)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteFolder(folderId: string): Promise<FolderResponseDto> {
  return apiRequest<FolderResponseDto>(`/folders/${encodeURIComponent(folderId)}`, {
    method: 'DELETE',
  });
}
