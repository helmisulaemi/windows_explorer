import { apiRequest } from './apiClient';
import type {
  CreateFileRequestDto,
  FileResponseDto,
  UpdateFileRequestDto,
} from '@/types/explorer';

export function createFile(payload: CreateFileRequestDto): Promise<FileResponseDto> {
  return apiRequest<FileResponseDto>('/files', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function updateFile(fileId: string, payload: UpdateFileRequestDto): Promise<FileResponseDto> {
  return apiRequest<FileResponseDto>(`/files/${encodeURIComponent(fileId)}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
}

export function deleteFile(fileId: string): Promise<FileResponseDto> {
  return apiRequest<FileResponseDto>(`/files/${encodeURIComponent(fileId)}`, {
    method: 'DELETE',
  });
}
