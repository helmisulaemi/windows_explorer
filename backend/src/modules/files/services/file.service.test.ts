import { describe, expect, it, mock } from "bun:test";
import { AppError } from "../../../shared/errors/AppError";
import type { FolderRepository } from "../../folders/types/folder.repository";
import { FileService } from "./file.service";
import type { FileRecord, FileRepository } from "../types/file.repository";

const baseDate = new Date("2026-06-13T00:00:00.000Z");

function createFile(overrides: Partial<FileRecord>): FileRecord {
  return {
    id: "file-id",
    name: "File",
    folderId: "folder-id",
    sizeBytes: 0n,
    mimeType: null,
    extension: null,
    sortOrder: 0,
    createdAt: baseDate,
    updatedAt: baseDate,
    ...overrides,
  };
}

function createFileRepository(overrides: Partial<FileRepository>): FileRepository {
  return {
    findAll: async () => [],
    findManyByFolderId: async () => [],
    findById: async () => null,
    findByNameAndFolder: async () => null,
    countByFolderId: async () => 0,
    create: async (data) => createFile(data),
    update: async (id, data) =>
      createFile({
        id,
        ...data,
      }),
    delete: async (id) => createFile({ id }),
    ...overrides,
  };
}

function createFolderRepository(overrides: Partial<FolderRepository>): FolderRepository {
  return {
    findAll: async () => [],
    findManyByParentId: async () => [],
    findById: async () => ({
      id: "folder-id",
      name: "Folder",
      parentId: null,
      sortOrder: 0,
      createdAt: baseDate,
      updatedAt: baseDate,
    }),
    findByNameAndParent: async () => null,
    countChildren: async () => 0,
    create: async (data) => ({
      id: "folder-id",
      createdAt: baseDate,
      updatedAt: baseDate,
      ...data,
    }),
    update: async (id, data) => ({
      id,
      name: "Folder",
      parentId: null,
      sortOrder: 0,
      createdAt: baseDate,
      updatedAt: baseDate,
      ...data,
    }),
    delete: async (id) => ({
      id,
      name: "Folder",
      parentId: null,
      sortOrder: 0,
      createdAt: baseDate,
      updatedAt: baseDate,
    }),
    ...overrides,
  };
}

describe("FileService", () => {
  it("creates a file in an existing folder", async () => {
    const service = new FileService(createFileRepository({}), createFolderRepository({}));

    await expect(
      service.createFile({
        name: "notes.txt",
        folderId: "folder-id",
        sizeBytes: "12",
        mimeType: "text/plain",
        extension: "txt",
      })
    ).resolves.toMatchObject({
      name: "notes.txt",
      folderId: "folder-id",
      sizeBytes: "12",
      mimeType: "text/plain",
      extension: "txt",
    });
  });

  it("rejects a missing folder", async () => {
    const service = new FileService(
      createFileRepository({}),
      createFolderRepository({
        findById: async () => null,
      })
    );

    await expect(
      service.createFile({
        name: "notes.txt",
        folderId: "missing",
      })
    ).rejects.toThrow(AppError);
  });

  it("rejects duplicate file names in the same folder", async () => {
    const service = new FileService(
      createFileRepository({
        findByNameAndFolder: async () => createFile({ id: "existing", name: "notes.txt" }),
      }),
      createFolderRepository({})
    );

    await expect(
      service.createFile({
        name: "notes.txt",
        folderId: "folder-id",
      })
    ).rejects.toThrow(AppError);
  });

  it("patches file metadata and moves a file", async () => {
    const update = mock(async (id, data) =>
      createFile({
        id,
        name: data.name,
        folderId: data.folderId,
        sizeBytes: data.sizeBytes,
        mimeType: data.mimeType,
        extension: data.extension,
        sortOrder: data.sortOrder,
      })
    );
    const service = new FileService(
      createFileRepository({
        findById: async () => createFile({ id: "file", folderId: "source" }),
        update,
      }),
      createFolderRepository({
        findById: async (id) =>
          id === "target"
            ? {
                id,
                name: "Target",
                parentId: null,
                sortOrder: 0,
                createdAt: baseDate,
                updatedAt: baseDate,
              }
            : null,
      })
    );

    await expect(
      service.updateFile("file", {
        name: "renamed.pdf",
        folderId: "target",
        sizeBytes: "42",
        mimeType: "application/pdf",
        extension: "pdf",
        sortOrder: 3,
      })
    ).resolves.toMatchObject({
      id: "file",
      name: "renamed.pdf",
      folderId: "target",
      sizeBytes: "42",
      mimeType: "application/pdf",
      extension: "pdf",
      sortOrder: 3,
    });
    expect(update).toHaveBeenCalledWith("file", {
      name: "renamed.pdf",
      folderId: "target",
      sizeBytes: 42n,
      mimeType: "application/pdf",
      extension: "pdf",
      sortOrder: 3,
    });
  });

  it("serializes BigInt file sizes as strings", async () => {
    const service = new FileService(
      createFileRepository({
        findById: async () => createFile({ id: "file", sizeBytes: 9007199254740993n }),
      }),
      createFolderRepository({})
    );

    await expect(service.getFile("file")).resolves.toMatchObject({
      sizeBytes: "9007199254740993",
    });
  });

  it("deletes a file", async () => {
    const service = new FileService(
      createFileRepository({
        findById: async () => createFile({ id: "file" }),
        delete: async () => createFile({ id: "file", name: "Deleted" }),
      }),
      createFolderRepository({})
    );

    await expect(service.deleteFile("file")).resolves.toMatchObject({
      id: "file",
      name: "Deleted",
    });
  });
});
