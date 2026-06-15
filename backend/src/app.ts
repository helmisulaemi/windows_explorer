import { cors } from "@elysiajs/cors";
import { Elysia } from "elysia";
import { explorerController } from "./modules/explorer/controllers/explorer.controller";
import { fileController } from "./modules/files/controllers/file.controller";
import { folderController } from "./modules/folders/controllers/folder.controller";
import { handleHttpError } from "./shared/http/errorHandler";

export const app = new Elysia()
  .use(cors())
  .onError(handleHttpError)
  .get("/", () => ({ status: "ok" }))
  .use(folderController)
  .use(fileController)
  .use(explorerController);
