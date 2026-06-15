import { prisma } from "../../../shared/prisma/prismaClient";
import type {
  CreateFolderData,
  FolderRecord,
  FolderRepository,
  UpdateFolderData,
} from "../types/folder.repository";

interface FolderFindManyArgs {
  where?: {
    parentId?: string | null;
  };
  orderBy: Array<{
    parentId?: "asc";
    sortOrder?: "asc";
    name?: "asc";
  }>;
}

interface FolderPrismaClient {
  folder: {
    findMany(args: FolderFindManyArgs): Promise<FolderRecord[]>;
    findUnique(args: { where: { id: string } }): Promise<FolderRecord | null>;
    findFirst(args: { where: { name: string; parentId: string | null } }): Promise<FolderRecord | null>;
    count(args: { where: { parentId: string } }): Promise<number>;
    create(args: { data: CreateFolderData }): Promise<FolderRecord>;
    update(args: { where: { id: string }; data: UpdateFolderData }): Promise<FolderRecord>;
    delete(args: { where: { id: string } }): Promise<FolderRecord>;
  };
}

export class PrismaFolderRepository implements FolderRepository {
  public constructor(private readonly prismaClient: FolderPrismaClient = prisma) {}

  public async findAll(): Promise<FolderRecord[]> {
    return this.prismaClient.folder.findMany({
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
  }

  public async findManyByParentId(parentId: string | null): Promise<FolderRecord[]> {
    return this.prismaClient.folder.findMany({
      where: {
        parentId,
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
  }

  public async findById(id: string): Promise<FolderRecord | null> {
    return this.prismaClient.folder.findUnique({
      where: {
        id,
      },
    });
  }

  public async findByNameAndParent(
    name: string,
    parentId: string | null
  ): Promise<FolderRecord | null> {
    return this.prismaClient.folder.findFirst({
      where: {
        name,
        parentId,
      },
    });
  }

  public async countChildren(parentId: string): Promise<number> {
    return this.prismaClient.folder.count({
      where: {
        parentId,
      },
    });
  }

  public async create(data: CreateFolderData): Promise<FolderRecord> {
    return this.prismaClient.folder.create({
      data,
    });
  }

  public async update(id: string, data: UpdateFolderData): Promise<FolderRecord> {
    return this.prismaClient.folder.update({
      where: {
        id,
      },
      data,
    });
  }

  public async delete(id: string): Promise<FolderRecord> {
    return this.prismaClient.folder.delete({
      where: {
        id,
      },
    });
  }
}

export const folderRepository = new PrismaFolderRepository();
