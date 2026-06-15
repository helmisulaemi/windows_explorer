import { fileRepository } from "../../files/repositories/file.repository";
import type { FileRepository } from "../../files/types/file.repository";
import { AppError } from "../../../shared/errors/AppError";
import { folderRepository } from "../repositories/folder.repository";
import type {
  CreateFolderRequestDto,
  FolderResponseDto,
  UpdateFolderRequestDto,
} from "../types/folder.dto";
import type {
  CreateFolderData,
  FolderRecord,
  FolderRepository,
  UpdateFolderData,
} from "../types/folder.repository";

export class FolderService {
  public constructor(
    private readonly folders: FolderRepository = folderRepository,
    private readonly files: FileRepository = fileRepository
  ) {}

  public async listFolders(parentId: string | null): Promise<FolderResponseDto[]> {
    if (parentId !== null) {
      await this.ensureFolderExists(parentId);
    }

    const folders = await this.folders.findManyByParentId(parentId);

    return folders.map((folder) => this.toResponseDto(folder));
  }

  public async getFolder(id: string): Promise<FolderResponseDto> {
    const folder = await this.findExistingFolder(id);

    return this.toResponseDto(folder);
  }

  public async createFolder(payload: CreateFolderRequestDto): Promise<FolderResponseDto> {
    const name = this.normalizeName(payload.name);
    const parentId = payload.parentId ?? null;
    const sortOrder = payload.sortOrder ?? 0;

    if (parentId !== null) {
      await this.ensureFolderExists(parentId);
    }

    await this.ensureSiblingNameIsAvailable(name, parentId);

    const data: CreateFolderData = {
      name,
      parentId,
      sortOrder,
    };
    const folder = await this.folders.create(data);

    return this.toResponseDto(folder);
  }

  public async updateFolder(
    id: string,
    payload: UpdateFolderRequestDto
  ): Promise<FolderResponseDto> {
    if (Object.keys(payload).length === 0) {
      throw AppError.badRequest("At least one folder field must be provided.");
    }

    const currentFolder = await this.findExistingFolder(id);
    const nextName = payload.name === undefined ? currentFolder.name : this.normalizeName(payload.name);
    const nextParentId = payload.parentId === undefined ? currentFolder.parentId : payload.parentId;

    if (nextParentId !== null && nextParentId !== currentFolder.parentId) {
      await this.ensureMoveTargetIsValid(id, nextParentId);
    }

    if (nextName !== currentFolder.name || nextParentId !== currentFolder.parentId) {
      await this.ensureSiblingNameIsAvailable(nextName, nextParentId, id);
    }

    const data: UpdateFolderData = {};

    if (payload.name !== undefined) {
      data.name = nextName;
    }

    if (payload.parentId !== undefined) {
      data.parentId = nextParentId;
    }

    if (payload.sortOrder !== undefined) {
      data.sortOrder = payload.sortOrder;
    }

    const folder = await this.folders.update(id, data);

    return this.toResponseDto(folder);
  }

  public async deleteFolder(id: string): Promise<FolderResponseDto> {
    const folder = await this.findExistingFolder(id);
    const childFolderCount = await this.folders.countChildren(id);
    const childFileCount = await this.files.countByFolderId(id);

    if (childFolderCount > 0 || childFileCount > 0) {
      throw AppError.conflict("Folder must be empty before it can be deleted.");
    }

    const deletedFolder = await this.folders.delete(folder.id);

    return this.toResponseDto(deletedFolder);
  }

  private async findExistingFolder(id: string): Promise<FolderRecord> {
    const folder = await this.folders.findById(id);

    if (!folder) {
      throw AppError.notFound(`Folder with id "${id}" was not found.`);
    }

    return folder;
  }

  private async ensureFolderExists(id: string): Promise<void> {
    await this.findExistingFolder(id);
  }

  private async ensureSiblingNameIsAvailable(
    name: string,
    parentId: string | null,
    ignoredFolderId?: string
  ): Promise<void> {
    const duplicate = await this.folders.findByNameAndParent(name, parentId);

    if (duplicate && duplicate.id !== ignoredFolderId) {
      throw AppError.conflict(`Folder named "${name}" already exists in this location.`);
    }
  }

  private async ensureMoveTargetIsValid(folderId: string, parentId: string): Promise<void> {
    if (folderId === parentId) {
      throw AppError.conflict("A folder cannot be moved into itself.");
    }

    await this.ensureFolderExists(parentId);

    const folders = await this.folders.findAll();
    const parentById = new Map(folders.map((folder) => [folder.id, folder.parentId]));
    let currentParentId: string | null | undefined = parentId;

    while (currentParentId) {
      if (currentParentId === folderId) {
        throw AppError.conflict("A folder cannot be moved into its own descendant.");
      }

      currentParentId = parentById.get(currentParentId);
    }
  }

  private normalizeName(name: string): string {
    const normalizedName = name.trim();

    if (normalizedName.length === 0) {
      throw AppError.badRequest("Folder name cannot be empty.");
    }

    return normalizedName;
  }

  private toResponseDto(folder: FolderRecord): FolderResponseDto {
    return {
      id: folder.id,
      name: folder.name,
      parentId: folder.parentId,
      sortOrder: folder.sortOrder,
      createdAt: folder.createdAt.toISOString(),
      updatedAt: folder.updatedAt.toISOString(),
    };
  }
}

export const folderService = new FolderService();
