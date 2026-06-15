export interface CreateFolderRequestDto {
  name: string;
  parentId?: string | null;
  sortOrder?: number;
}

export interface UpdateFolderRequestDto {
  name?: string;
  parentId?: string | null;
  sortOrder?: number;
}

export interface FolderResponseDto {
  id: string;
  name: string;
  parentId: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}
