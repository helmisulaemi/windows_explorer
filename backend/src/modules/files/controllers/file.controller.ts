import { Elysia, t } from "elysia";
import { fileService } from "../services/file.service";

const fileBodySchema = t.Object({
  name: t.String({
    minLength: 1,
    maxLength: 255,
  }),
  folderId: t.String({
    minLength: 1,
  }),
  sizeBytes: t.Optional(t.String()),
  mimeType: t.Optional(t.Nullable(t.String({ maxLength: 255 }))),
  extension: t.Optional(t.Nullable(t.String({ maxLength: 32 }))),
  sortOrder: t.Optional(t.Integer()),
});

const filePatchSchema = t.Object({
  name: t.Optional(
    t.String({
      minLength: 1,
      maxLength: 255,
    })
  ),
  folderId: t.Optional(t.String({ minLength: 1 })),
  sizeBytes: t.Optional(t.String()),
  mimeType: t.Optional(t.Nullable(t.String({ maxLength: 255 }))),
  extension: t.Optional(t.Nullable(t.String({ maxLength: 32 }))),
  sortOrder: t.Optional(t.Integer()),
});

export const fileController = new Elysia({
  prefix: "/api/v1/files",
})
  .get(
    "/",
    ({ query }) => fileService.listFiles(query.folderId),
    {
      query: t.Object({
        folderId: t.Optional(t.String({ minLength: 1 })),
      }),
    }
  )
  .get(
    "/:id",
    ({ params }) => fileService.getFile(params.id),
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

      return fileService.createFile(body);
    },
    {
      body: fileBodySchema,
    }
  )
  .patch(
    "/:id",
    ({ body, params }) => fileService.updateFile(params.id, body),
    {
      params: t.Object({
        id: t.String({ minLength: 1 }),
      }),
      body: filePatchSchema,
    }
  )
  .delete(
    "/:id",
    ({ params }) => fileService.deleteFile(params.id),
    {
      params: t.Object({
        id: t.String({ minLength: 1 }),
      }),
    }
  );
