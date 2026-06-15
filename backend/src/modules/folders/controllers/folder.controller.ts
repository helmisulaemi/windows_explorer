import { Elysia, t } from "elysia";
import { folderService } from "../services/folder.service";

const folderBodySchema = t.Object({
  name: t.String({
    minLength: 1,
    maxLength: 255,
  }),
  parentId: t.Optional(t.Nullable(t.String({ minLength: 1 }))),
  sortOrder: t.Optional(t.Integer()),
});

const folderPatchSchema = t.Object({
  name: t.Optional(
    t.String({
      minLength: 1,
      maxLength: 255,
    })
  ),
  parentId: t.Optional(t.Nullable(t.String({ minLength: 1 }))),
  sortOrder: t.Optional(t.Integer()),
});

export const folderController = new Elysia({
  prefix: "/api/v1/folders",
})
  .get(
    "/",
    ({ query }) => folderService.listFolders(query.parentId ?? null),
    {
      query: t.Object({
        parentId: t.Optional(t.String({ minLength: 1 })),
      }),
    }
  )
  .get(
    "/:id",
    ({ params }) => folderService.getFolder(params.id),
    {
      params: t.Object({
        id: t.String({ minLength: 1 }),
      }),
    }
  )
  .post(
    "/",
    ({ body, set }) => {
      set.status = 201;

      return folderService.createFolder(body);
    },
    {
      body: folderBodySchema,
    }
  )
  .patch(
    "/:id",
    ({ body, params }) => folderService.updateFolder(params.id, body),
    {
      params: t.Object({
        id: t.String({ minLength: 1 }),
      }),
      body: folderPatchSchema,
    }
  )
  .delete(
    "/:id",
    ({ params }) => folderService.deleteFolder(params.id),
    {
      params: t.Object({
        id: t.String({ minLength: 1 }),
      }),
    }
  );
