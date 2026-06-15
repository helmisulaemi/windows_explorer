export interface FolderTreeNodeDto {
  id: string;
  name: string;
  parentId: string | null;
  sortOrder: number;
  children: FolderTreeNodeDto[];
}

export interface FolderItemDto {
  type: "folder";
  id: string;
  name: string;
  parentId: string | null;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface FileItemDto {
  type: "file";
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

export type ExplorerItemDto = FolderItemDto | FileItemDto;
