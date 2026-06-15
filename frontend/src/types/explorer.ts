export interface FolderTreeNodeDto {
  id: string;
  name: string;
  parentId: string | null;
  sortOrder: number;
  children: FolderTreeNodeDto[];
}

export interface FolderResponseDto {
  id: string;
  name: string;
  parentId: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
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

export interface FolderItemDto extends FolderResponseDto {
  type: 'folder';
}

export interface FileItemDto extends FileResponseDto {
  type: 'file';
}

export type ExplorerItemDto = FolderItemDto | FileItemDto;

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

export type CrudTarget =
  | {
      kind: 'folder';
      item: FolderResponseDto;
    }
  | {
      kind: 'file';
      item: FileResponseDto;
    };
