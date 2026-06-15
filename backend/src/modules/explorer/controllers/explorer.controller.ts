import { Elysia, t } from "elysia";
import { explorerService } from "../services/explorer.service";

export const explorerController = new Elysia({
  prefix: "/api/v1/explorer",
})
  .get("/tree", () => explorerService.getFolderTree())
  .get(
    "/folders/:folderId/contents",
    ({ params }) => explorerService.getFolderContents(params.folderId),
    {
      params: t.Object({
        folderId: t.String({
          minLength: 1,
        }),
      }),
    }
  );
