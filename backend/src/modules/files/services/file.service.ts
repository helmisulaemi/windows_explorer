import { folderRepository } from "../../folders/repositories/folder.repository";
import type { FolderRepository } from "../../folders/types/folder.repository";
import { AppError } from "../../../shared/errors/AppError";
import { fileRepository } from "../repositories/file.repository";
import type {
  CreateFileRequestDto,
  FileResponseDto,
  UpdateFileRequestDto,
} from "../types/file.dto";
import type {
  CreateFileData,
  FileRecord,
  FileRepository,
  UpdateFileData,
} from "../types/file.repository";

export class FileService {
  public constructor(
    private readonly files: FileRepository = fileRepository,
    private readonly folders: FolderRepository = folderRepository
  ) {}

  public async listFiles(folderId?: string): Promise<FileResponseDto[]> {
    if (folderId !== undefined) {
      await this.ensureFolderExists(folderId);
      const files = await this.files.findManyByFolderId(folderId);

      return files.map((file) => this.toResponseDto(file));
    }

    const files = await this.files.findAll();

    return files.map((file) => this.toResponseDto(file));
  }

  public async getFile(id: string): Promise<FileResponseDto> {
    const file = await this.findExistingFile(id);

    return this.toResponseDto(file);
  }

  public async createFile(payload: CreateFileRequestDto): Promise<FileResponseDto> {
    const name = this.normalizeName(payload.name);
    const sizeBytes = this.parseSizeBytes(payload.sizeBytes);

    await this.ensureFolderExists(payload.folderId);
    await this.ensureFileNameIsAvailable(name, payload.folderId);

    const data: CreateFileData = {
      name,
      folderId: payload.folderId,
      sizeBytes,
      mimeType: payload.mimeType ?? null,
      extension: payload.extension ?? null,
      sortOrder: payload.sortOrder ?? 0,
    };
    const file = await this.files.create(data);

    return this.toResponseDto(file);
  }

  public async updateFile(id: string, payload: UpdateFileRequestDto): Promise<FileResponseDto> {
    if (Object.keys(payload).length === 0) {
      throw AppError.badRequest("At least one file field must be provided.");
    }

    const currentFile = await this.findExistingFile(id);
    const nextName = payload.name === undefined ? currentFile.name : this.normalizeName(payload.name);
    const nextFolderId = payload.folderId ?? currentFile.folderId;

    if (nextFolderId !== currentFile.folderId) {
      await this.ensureFolderExists(nextFolderId);
    }

    if (nextName !== currentFile.name || nextFolderId !== currentFile.folderId) {
      await this.ensureFileNameIsAvailable(nextName, nextFolderId, id);
    }

    const data: UpdateFileData = {};

    if (payload.name !== undefined) {
      data.name = nextName;
    }

    if (payload.folderId !== undefined) {
      data.folderId = nextFolderId;
    }

    if (payload.sizeBytes !== undefined) {
      data.sizeBytes = this.parseSizeBytes(payload.sizeBytes);
    }

    if (payload.mimeType !== undefined) {
      data.mimeType = payload.mimeType;
    }

    if (payload.extension !== undefined) {
      data.extension = payload.extension;
    }

    if (payload.sortOrder !== undefined) {
      data.sortOrder = payload.sortOrder;
    }

    const file = await this.files.update(id, data);

    return this.toResponseDto(file);
  }

  public async deleteFile(id: string): Promise<FileResponseDto> {
    await this.findExistingFile(id);
    const deletedFile = await this.files.delete(id);

    return this.toResponseDto(deletedFile);
  }

  private async findExistingFile(id: string): Promise<FileRecord> {
    const file = await this.files.findById(id);

    if (!file) {
      throw AppError.notFound(`File with id "${id}" was not found.`);
    }

    return file;
  }

  private async ensureFolderExists(id: string): Promise<void> {
    const folder = await this.folders.findById(id);

    if (!folder) {
      throw AppError.notFound(`Folder with id "${id}" was not found.`);
    }
  }

  private async ensureFileNameIsAvailable(
    name: string,
    folderId: string,
    ignoredFileId?: string
  ): Promise<void> {
    const duplicate = await this.files.findByNameAndFolder(name, folderId);

    if (duplicate && duplicate.id !== ignoredFileId) {
      throw AppError.conflict(`File named "${name}" already exists in this folder.`);
    }
  }

  private normalizeName(name: string): string {
    const normalizedName = name.trim();

    if (normalizedName.length === 0) {
      throw AppError.badRequest("File name cannot be empty.");
    }

    return normalizedName;
  }

  private parseSizeBytes(sizeBytes?: string): bigint {
    if (sizeBytes === undefined) {
      return 0n;
    }

    if (!/^\d+$/.test(sizeBytes)) {
      throw AppError.badRequest("File size must be a non-negative integer string.");
    }

    return BigInt(sizeBytes);
  }

  private toResponseDto(file: FileRecord): FileResponseDto {
    return {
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

export const fileService = new FileService();
