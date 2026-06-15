import { AppError } from "../../../shared/errors/AppError";
import { fileRepository } from "../../files/repositories/file.repository";
import type { FileRecord, FileRepository } from "../../files/types/file.repository";
import { folderRepository } from "../../folders/repositories/folder.repository";
import type { FolderRecord, FolderRepository } from "../../folders/types/folder.repository";
import type {
  ExplorerItemDto,
  FileItemDto,
  FolderItemDto,
  FolderTreeNodeDto,
} from "../types/explorer.dto";

export class ExplorerService {
  public constructor(
    private readonly folders: FolderRepository = folderRepository,
    private readonly files: FileRepository = fileRepository
  ) {}

  public async getFolderTree(): Promise<FolderTreeNodeDto[]> {
    const folders = await this.folders.findAll();

    return this.buildFolderTree(folders);
  }

  public async getFolderContents(folderId: string): Promise<ExplorerItemDto[]> {
    const folder = await this.folders.findById(folderId);

    if (!folder) {
      throw AppError.notFound(`Folder with id "${folderId}" was not found.`);
    }

    const [folders, files] = await Promise.all([
      this.folders.findManyByParentId(folderId),
      this.files.findManyByFolderId(folderId),
    ]);
    const folderItems = folders.map((childFolder) => this.toFolderItemDto(childFolder));
    const fileItems = files.map((file) => this.toFileItemDto(file));

    return [...folderItems, ...fileItems];
  }

  private buildFolderTree(folders: FolderRecord[]): FolderTreeNodeDto[] {
    const nodesById = new Map<string, FolderTreeNodeDto>();

    for (const folder of folders) {
      nodesById.set(folder.id, {
        id: folder.id,
        name: folder.name,
        parentId: folder.parentId,
        sortOrder: folder.sortOrder,
        children: [],
      });
    }

    const roots: FolderTreeNodeDto[] = [];

    for (const folder of folders) {
      const node = nodesById.get(folder.id);

      if (!node) {
        continue;
      }

      if (!folder.parentId) {
        roots.push(node);
        continue;
      }

      const parent = nodesById.get(folder.parentId);

      if (parent) {
        parent.children.push(node);
      }
    }

    return roots;
  }

  private toFolderItemDto(folder: FolderRecord): FolderItemDto {
    return {
      type: "folder",
      id: folder.id,
      name: folder.name,
      parentId: folder.parentId,
      sortOrder: folder.sortOrder,
      createdAt: folder.createdAt.toISOString(),
      updatedAt: folder.updatedAt.toISOString(),
    };
  }

  private toFileItemDto(file: FileRecord): FileItemDto {
    return {
      type: "file",
      id: file.id,
      name: file.name,
      folderId: file.folderId,
      sizeBytes: file.sizeBytes.toString(),
      mimeType: file.mimeType,
      extension: file.extension,
      sortOrder: file.sortOrder,
      createdAt: file.createdAt.toISOString(),
      updatedAt: file.updatedAt.toISOString(),
    };
  }
}

export const explorerService = new ExplorerService();
