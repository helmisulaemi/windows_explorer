import { describe, expect, it } from "bun:test";
import { AppError } from "../../../shared/errors/AppError";
import type { FileRecord, FileRepository } from "../../files/types/file.repository";
import type { FolderRecord, FolderRepository } from "../../folders/types/folder.repository";
import { ExplorerService } from "./explorer.service";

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

describe("ExplorerService", () => {
  it("builds an unlimited-depth folder tree from flat folder records", async () => {
    const folders = createFolderRepository({
      findAll: async () => [
        createFolder({
          id: "root",
          name: "Root",
          parentId: null,
        }),
        createFolder({
          id: "child",
          name: "Child",
          parentId: "root",
        }),
        createFolder({
          id: "grandchild",
          name: "Grandchild",
          parentId: "child",
        }),
      ],
    });
    const service = new ExplorerService(folders, createFileRepository({}));

    await expect(service.getFolderTree()).resolves.toEqual([
      {
        id: "root",
        name: "Root",
        parentId: null,
        sortOrder: 0,
        children: [
          {
            id: "child",
            name: "Child",
            parentId: "root",
            sortOrder: 0,
            children: [
              {
                id: "grandchild",
                name: "Grandchild",
                parentId: "child",
                sortOrder: 0,
                children: [],
              },
            ],
          },
        ],
      },
    ]);
  });

  it("returns an empty tree when no folders exist", async () => {
    const service = new ExplorerService(createFolderRepository({}), createFileRepository({}));

    await expect(service.getFolderTree()).resolves.toEqual([]);
  });

  it("returns direct folder and file contents for an existing folder", async () => {
    const service = new ExplorerService(
      createFolderRepository({
        findById: async () => createFolder({ id: "root" }),
        findManyByParentId: async () => [
          createFolder({
            id: "child",
            name: "Child",
            parentId: "root",
          }),
        ],
      }),
      createFileRepository({
        findManyByFolderId: async () => [
          createFile({
            id: "file",
            name: "notes.txt",
            folderId: "root",
            sizeBytes: 123n,
            mimeType: "text/plain",
            extension: "txt",
            sortOrder: 1,
          }),
        ],
      })
    );

    await expect(service.getFolderContents("root")).resolves.toEqual([
      {
        type: "folder",
        id: "child",
        name: "Child",
        parentId: "root",
        sortOrder: 0,
        createdAt: baseDate.toISOString(),
        updatedAt: baseDate.toISOString(),
      },
      {
        type: "file",
        id: "file",
        name: "notes.txt",
        folderId: "root",
        sizeBytes: "123",
        mimeType: "text/plain",
        extension: "txt",
        sortOrder: 1,
        createdAt: baseDate.toISOString(),
        updatedAt: baseDate.toISOString(),
      },
    ]);
  });

  it("throws a not-found app error when a folder does not exist", async () => {
    const service = new ExplorerService(
      createFolderRepository({
        findById: async () => null,
      }),
      createFileRepository({})
    );

    await expect(service.getFolderContents("missing")).rejects.toThrow(AppError);
  });

  it("converts BigInt file sizes to strings", async () => {
    const service = new ExplorerService(
      createFolderRepository({
        findById: async () => createFolder({ id: "root" }),
      }),
      createFileRepository({
        findManyByFolderId: async () => [
          createFile({
            id: "large-file",
            name: "large.bin",
            folderId: "root",
            sizeBytes: 9007199254740993n,
            extension: "bin",
          }),
        ],
      })
    );

    const contents = await service.getFolderContents("root");

    expect(contents[0]).toMatchObject({
      type: "file",
      sizeBytes: "9007199254740993",
    });
  });
});
