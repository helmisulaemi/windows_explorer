import { describe, expect, it, mock } from "bun:test";
import { AppError } from "../../../shared/errors/AppError";
import type { FileRepository } from "../../files/types/file.repository";
import { FolderService } from "./folder.service";
import type { FolderRecord, FolderRepository } from "../types/folder.repository";

const baseDate = new Date("2026-06-13T00:00:00.000Z");

function createFolder(overrides: Partial<FolderRecord>): FolderRecord {
  return {
    id: "folder-id",
    name: "Folder",
    parentId: null,
    sortOrder: 0,
    createdAt: baseDate,
    updatedAt: baseDate,
    ...overrides,
  };
}

function createFolderRepository(overrides: Partial<FolderRepository>): FolderRepository {
  return {
    findAll: async () => [],
    findManyByParentId: async () => [],
    findById: async () => null,
    findByNameAndParent: async () => null,
    countChildren: async () => 0,
    create: async (data) => createFolder(data),
    update: async (id, data) =>
      createFolder({
        id,
        ...data,
      }),
    delete: async (id) => createFolder({ id }),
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
    create: async (data) => ({
      id: "file-id",
      createdAt: baseDate,
      updatedAt: baseDate,
      ...data,
    }),
    update: async (id, data) => ({
      id,
      name: "File",
      folderId: "folder-id",
      sizeBytes: 0n,
      mimeType: null,
      extension: null,
      sortOrder: 0,
      createdAt: baseDate,
      updatedAt: baseDate,
      ...data,
    }),
    delete: async (id) => ({
      id,
      name: "File",
      folderId: "folder-id",
      sizeBytes: 0n,
      mimeType: null,
      extension: null,
      sortOrder: 0,
      createdAt: baseDate,
      updatedAt: baseDate,
    }),
    ...overrides,
  };
}

describe("FolderService", () => {
  it("creates root and child folders", async () => {
    const create = mock(async (data) =>
      createFolder({
        id: data.parentId ? "child" : "root",
        ...data,
      })
    );
    const folders = createFolderRepository({
      findById: async (id) => (id === "root" ? createFolder({ id: "root" }) : null),
      create,
    });
    const service = new FolderService(folders, createFileRepository({}));

    await expect(
      service.createFolder({
        name: "Root",
      })
    ).resolves.toMatchObject({
      id: "root",
      name: "Root",
      parentId: null,
    });
    await expect(
      service.createFolder({
        name: "Child",
        parentId: "root",
      })
    ).resolves.toMatchObject({
      id: "child",
      name: "Child",
      parentId: "root",
    });
  });

  it("rejects a missing parent when creating a folder", async () => {
    const service = new FolderService(createFolderRepository({}), createFileRepository({}));

    await expect(
      service.createFolder({
        name: "Child",
        parentId: "missing",
      })
    ).rejects.toThrow(AppError);
  });

  it("rejects duplicate sibling folder names", async () => {
    const service = new FolderService(
      createFolderRepository({
        findByNameAndParent: async () => createFolder({ id: "existing", name: "Documents" }),
      }),
      createFileRepository({})
    );

    await expect(
      service.createFolder({
        name: "Documents",
      })
    ).rejects.toThrow(AppError);
  });

  it("patches folder rename, move, and sort order", async () => {
    const update = mock(async (id, data) =>
      createFolder({
        id,
        name: data.name,
        parentId: data.parentId,
        sortOrder: data.sortOrder,
      })
    );
    const folders = createFolderRepository({
      findAll: async () => [
        createFolder({ id: "folder", parentId: null }),
        createFolder({ id: "target", parentId: null }),
      ],
      findById: async (id) =>
        id === "folder" || id === "target" ? createFolder({ id, parentId: null }) : null,
      update,
    });
    const service = new FolderService(folders, createFileRepository({}));

    await expect(
      service.updateFolder("folder", {
        name: "Renamed",
        parentId: "target",
        sortOrder: 7,
      })
    ).resolves.toMatchObject({
      id: "folder",
      name: "Renamed",
      parentId: "target",
      sortOrder: 7,
    });
    expect(update).toHaveBeenCalledWith("folder", {
      name: "Renamed",
      parentId: "target",
      sortOrder: 7,
    });
  });

  it("rejects moving a folder into itself or a descendant", async () => {
    const folderMap = new Map([
      ["root", createFolder({ id: "root", parentId: null })],
      ["child", createFolder({ id: "child", parentId: "root" })],
    ]);
    const service = new FolderService(
      createFolderRepository({
        findAll: async () => Array.from(folderMap.values()),
        findById: async (id) => folderMap.get(id) ?? null,
      }),
      createFileRepository({})
    );

    await expect(
      service.updateFolder("root", {
        parentId: "root",
      })
    ).rejects.toThrow(AppError);
    await expect(
      service.updateFolder("root", {
        parentId: "child",
      })
    ).rejects.toThrow(AppError);
  });

  it("rejects deleting a non-empty folder", async () => {
    const service = new FolderService(
      createFolderRepository({
        findById: async () => createFolder({ id: "folder" }),
        countChildren: async () => 1,
      }),
      createFileRepository({})
    );

    await expect(service.deleteFolder("folder")).rejects.toThrow(AppError);
  });

  it("deletes an empty folder", async () => {
    const service = new FolderService(
      createFolderRepository({
        findById: async () => createFolder({ id: "folder" }),
        delete: async () => createFolder({ id: "folder", name: "Empty" }),
      }),
      createFileRepository({
        countByFolderId: async () => 0,
      })
    );

    await expect(service.deleteFolder("folder")).resolves.toMatchObject({
      id: "folder",
      name: "Empty",
    });
  });
});
