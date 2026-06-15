export interface FileRecord {
  id: string;
  name: string;
  folderId: string;
  sizeBytes: bigint;
  mimeType: string | null;
  extension: string | null;
  sortOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateFileData {
  name: string;
  folderId: string;
  sizeBytes: bigint;
  mimeType: string | null;
  extension: string | null;
  sortOrder: number;
}

export interface UpdateFileData {
  name?: string;
  folderId?: string;
  sizeBytes?: bigint;
  mimeType?: string | null;
  extension?: string | null;
  sortOrder?: number;
}

export interface FileRepository {
  findAll(): Promise<FileRecord[]>;
  findManyByFolderId(folderId: string): Promise<FileRecord[]>;
  findById(id: string): Promise<FileRecord | null>;
  findByNameAndFolder(name: string, folderId: string): Promise<FileRecord | null>;
  countByFolderId(folderId: string): Promise<number>;
  create(data: CreateFileData): Promise<FileRecord>;
  update(id: string, data: UpdateFileData): Promise<FileRecord>;
  delete(id: string): Promise<FileRecord>;
}
