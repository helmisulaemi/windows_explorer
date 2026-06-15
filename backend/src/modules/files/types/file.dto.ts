export interface CreateFileRequestDto {
  name: string;
  folderId: string;
  sizeBytes?: string;
  mimeType?: string | null;
  extension?: string | null;
  sortOrder?: number;
}

export interface UpdateFileRequestDto {
  name?: string;
  folderId?: string;
  sizeBytes?: string;
  mimeType?: string | null;
  extension?: string | null;
  sortOrder?: number;
}

export interface FileResponseDto {
  id: string;
  name: string;
  folderId: string;
  sizeBytes: string;
  mimeType: string | null;
  extension: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
