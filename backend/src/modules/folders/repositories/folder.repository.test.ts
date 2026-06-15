import { describe, expect, it, mock } from "bun:test";
import { PrismaFolderRepository } from "./folder.repository";

interface MockFolderDelegate {
  findMany: ReturnType<typeof mock>;
  findUnique: ReturnType<typeof mock>;
  findFirst: ReturnType<typeof mock>;
  count: ReturnType<typeof mock>;
  create: ReturnType<typeof mock>;
  update: ReturnType<typeof mock>;
  delete: ReturnType<typeof mock>;
}

interface MockPrismaClient {
  folder: MockFolderDelegate;
}

function createMockPrismaClient(): MockPrismaClient {
  return {
    folder: {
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

describe("PrismaFolderRepository", () => {
  it("queries all folders ordered for tree building", async () => {
    const prismaClient = createMockPrismaClient();
    const repository = new PrismaFolderRepository(prismaClient);

    await repository.findAll();

    expect(prismaClient.folder.findMany).toHaveBeenCalledWith({
      orderBy: [
        {
          parentId: "asc",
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

  it("queries folders by parent id", async () => {
    const prismaClient = createMockPrismaClient();
    const repository = new PrismaFolderRepository(prismaClient);

    await repository.findManyByParentId("parent-id");

    expect(prismaClient.folder.findMany).toHaveBeenCalledWith({
      where: {
        parentId: "parent-id",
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

  it("queries a folder by id", async () => {
    const prismaClient = createMockPrismaClient();
    const repository = new PrismaFolderRepository(prismaClient);

    await repository.findById("folder-id");

    expect(prismaClient.folder.findUnique).toHaveBeenCalledWith({
      where: {
        id: "folder-id",
      },
    });
  });

  it("creates, updates, and deletes folders", async () => {
    const prismaClient = createMockPrismaClient();
    const repository = new PrismaFolderRepository(prismaClient);

    await repository.create({
      name: "Documents",
      parentId: null,
      sortOrder: 0,
    });
    await repository.update("folder-id", {
      name: "Renamed",
    });
    await repository.delete("folder-id");

    expect(prismaClient.folder.create).toHaveBeenCalledWith({
      data: {
        name: "Documents",
        parentId: null,
        sortOrder: 0,
      },
    });
    expect(prismaClient.folder.update).toHaveBeenCalledWith({
      where: {
        id: "folder-id",
      },
      data: {
        name: "Renamed",
      },
    });
    expect(prismaClient.folder.delete).toHaveBeenCalledWith({
      where: {
        id: "folder-id",
      },
    });
  });
});
