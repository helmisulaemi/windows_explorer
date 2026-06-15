export interface FolderRecord {
  id: string;
  name: string;
  parentId: string | null;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateFolderData {
  name: string;
  parentId: string | null;
  sortOrder: number;
}

export interface UpdateFolderData {
  name?: string;
  parentId?: string | null;
  sortOrder?: number;
}

export interface FolderRepository {
  findAll(): Promise<FolderRecord[]>;
  findManyByParentId(parentId: string | null): Promise<FolderRecord[]>;
  findById(id: string): Promise<FolderRecord | null>;
  findByNameAndParent(name: string, parentId: string | null): Promise<FolderRecord | null>;
  countChildren(parentId: string): Promise<number>;
  create(data: CreateFolderData): Promise<FolderRecord>;
  update(id: string, data: UpdateFolderData): Promise<FolderRecord>;
  delete(id: string): Promise<FolderRecord>;
}
