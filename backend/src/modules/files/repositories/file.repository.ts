import { prisma } from "../../../shared/prisma/prismaClient";
import type {
  CreateFileData,
  FileRecord,
  FileRepository,
  UpdateFileData,
} from "../types/file.repository";

interface FileFindManyArgs {
  where?: {
    folderId?: string;
  };
  orderBy: Array<{
    folderId?: "asc";
    sortOrder?: "asc";
    name?: "asc";
  }>;
}

interface FilePrismaClient {
  file: {
    findMany(args: FileFindManyArgs): Promise<FileRecord[]>;
    findUnique(args: { where: { id: string } }): Promise<FileRecord | null>;
    findFirst(args: { where: { name: string; folderId: string } }): Promise<FileRecord | null>;
    count(args: { where: { folderId: string } }): Promise<number>;
    create(args: { data: CreateFileData }): Promise<FileRecord>;
    update(args: { where: { id: string }; data: UpdateFileData }): Promise<FileRecord>;
    delete(args: { where: { id: string } }): Promise<FileRecord>;
  };
}

export class PrismaFileRepository implements FileRepository {
  public constructor(private readonly prismaClient: FilePrismaClient = prisma) {}

  public async findAll(): Promise<FileRecord[]> {
    return this.prismaClient.file.findMany({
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
  }

  public async findManyByFolderId(folderId: string): Promise<FileRecord[]> {
    return this.prismaClient.file.findMany({
      where: {
        folderId,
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

  public async findById(id: string): Promise<FileRecord | null> {
    return this.prismaClient.file.findUnique({
      where: {
        id,
      },
    });
  }

  public async findByNameAndFolder(name: string, folderId: string): Promise<FileRecord | null> {
    return this.prismaClient.file.findFirst({
      where: {
        name,
        folderId,
      },
    });
  }

  public async countByFolderId(folderId: string): Promise<number> {
    return this.prismaClient.file.count({
      where: {
        folderId,
      },
    });
  }

  public async create(data: CreateFileData): Promise<FileRecord> {
    return this.prismaClient.file.create({
      data,
    });
  }

  public async update(id: string, data: UpdateFileData): Promise<FileRecord> {
    return this.prismaClient.file.update({
      where: {
        id,
      },
      data,
    });
  }

  public async delete(id: string): Promise<FileRecord> {
    return this.prismaClient.file.delete({
      where: {
        id,
      },
    });
  }
}

export const fileRepository = new PrismaFileRepository();
