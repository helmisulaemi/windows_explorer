import { describe, expect, it, mock } from "bun:test";
import { PrismaFileRepository } from "./file.repository";

interface MockFileDelegate {
  findMany: ReturnType<typeof mock>;
  findUnique: ReturnType<typeof mock>;
  findFirst: ReturnType<typeof mock>;
  count: ReturnType<typeof mock>;
  create: ReturnType<typeof mock>;
  update: ReturnType<typeof mock>;
  delete: ReturnType<typeof mock>;
}

interface MockPrismaClient {
  file: MockFileDelegate;
}

function createMockPrismaClient(): MockPrismaClient {
  return {
    file: {
      findMany: mock(async () => []),
      findUnique: mock(async () => null),
      findFirst: mock(async () => null),
      count: mock(async () => 0),
      create: mock(async () => null),
      update: mock(async () => null),
      delete: mock(async () => null),
    },
  };
}

describe("PrismaFileRepository", () => {
  it("queries all files ordered for collection reads", async () => {
    const prismaClient = createMockPrismaClient();
    const repository = new PrismaFileRepository(prismaClient);

    await repository.findAll();

    expect(prismaClient.file.findMany).toHaveBeenCalledWith({
      orderBy: [
        {
          folderId: "asc",
        },
        {
          sortOrder: "asc",
        },
        {
          name: "asc",
        },
      ],
    });
  });

  it("queries files by folder id", async () => {
    const prismaClient = createMockPrismaClient();
    const repository = new PrismaFileRepository(prismaClient);

    await repository.findManyByFolderId("folder-id");

    expect(prismaClient.file.findMany).toHaveBeenCalledWith({
      where: {
        folderId: "folder-id",
      },
      orderBy: [
        {
          sortOrder: "asc",
        },
        {
          name: "asc",
        },
      ],
    });
  });

  it("queries a file by id", async () => {
    const prismaClient = createMockPrismaClient();
    const repository = new PrismaFileRepository(prismaClient);

    await repository.findById("file-id");

    expect(prismaClient.file.findUnique).toHaveBeenCalledWith({
      where: {
        id: "file-id",
      },
    });
  });

  it("creates, updates, and deletes files", async () => {
    const prismaClient = createMockPrismaClient();
    const repository = new PrismaFileRepository(prismaClient);

    await repository.create({
      name: "notes.txt",
      folderId: "folder-id",
      sizeBytes: 12n,
      mimeType: "text/plain",
      extension: "txt",
      sortOrder: 0,
    });
    await repository.update("file-id", {
      name: "renamed.txt",
    });
    await repository.delete("file-id");

    expect(prismaClient.file.create).toHaveBeenCalledWith({
      data: {
        name: "notes.txt",
        folderId: "folder-id",
        sizeBytes: 12n,
        mimeType: "text/plain",
        extension: "txt",
        sortOrder: 0,
      },
    });
    expect(prismaClient.file.update).toHaveBeenCalledWith({
      where: {
        id: "file-id",
      },
      data: {
        name: "renamed.txt",
      },
    });
    expect(prismaClient.file.delete).toHaveBeenCalledWith({
      where: {
        id: "file-id",
      },
    });
  });
});
