import { Router, type IRouter } from "express";
import { eq, desc, ilike, or, and } from "drizzle-orm";
import {
  ListMaterialsQueryParams,
  ListMaterialsResponse,
  GetMaterialParams,
  GetMaterialResponse,
  DeleteMaterialParams,
  GetMaterialStatsResponse,
  GetRecentMaterialsQueryParams,
  GetRecentMaterialsResponse,
} from "@workspace/api-zod";
import { db, materialsTable } from "@workspace/db";

const router: IRouter = Router();

router.get("/materials/stats", async (_req, res) => {
  const allMaterials = await db.select().from(materialsTable);

  const oneWeekAgo = new Date();
  oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);

  const thisWeek = allMaterials.filter((m) => m.createdAt >= oneWeekAgo).length;

  const byOutputType: Record<string, number> = {};
  const byLevel: Record<string, number> = {};

  for (const m of allMaterials) {
    byOutputType[m.outputType] = (byOutputType[m.outputType] ?? 0) + 1;
    byLevel[m.educationLevel] = (byLevel[m.educationLevel] ?? 0) + 1;
  }

  const response = GetMaterialStatsResponse.parse({
    totalGenerated: allMaterials.length,
    byOutputType,
    byLevel,
    thisWeek,
  });

  res.json(response);
});

router.get("/materials/recent", async (req, res) => {
  const parsed = GetRecentMaterialsQueryParams.safeParse(req.query);
  const limit = parsed.success && parsed.data.limit ? parsed.data.limit : 5;

  const recent = await db
    .select()
    .from(materialsTable)
    .orderBy(desc(materialsTable.createdAt))
    .limit(limit);

  const response = GetRecentMaterialsResponse.parse(
    recent.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    }))
  );

  res.json(response);
});

router.get("/materials", async (req, res) => {
  const parsed = ListMaterialsQueryParams.safeParse(req.query);
  const params = parsed.success ? parsed.data : {};

  const conditions = [];

  if (params.educationLevel) {
    conditions.push(eq(materialsTable.educationLevel, params.educationLevel));
  }

  if (params.outputType) {
    conditions.push(eq(materialsTable.outputType, params.outputType));
  }

  if (params.search) {
    conditions.push(
      or(
        ilike(materialsTable.topic, `%${params.search}%`),
        ilike(materialsTable.subject, `%${params.search}%`),
        ilike(materialsTable.title, `%${params.search}%`)
      )
    );
  }

  const materials =
    conditions.length > 0
      ? await db
          .select()
          .from(materialsTable)
          .where(and(...conditions))
          .orderBy(desc(materialsTable.createdAt))
      : await db.select().from(materialsTable).orderBy(desc(materialsTable.createdAt));

  const response = ListMaterialsResponse.parse(
    materials.map((m) => ({
      ...m,
      createdAt: m.createdAt.toISOString(),
    }))
  );

  res.json(response);
});

router.get("/materials/:id", async (req, res) => {
  const parsed = GetMaterialParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [material] = await db
    .select()
    .from(materialsTable)
    .where(eq(materialsTable.id, parsed.data.id))
    .limit(1);

  if (!material) {
    res.status(404).json({ error: "Material not found" });
    return;
  }

  const response = GetMaterialResponse.parse({
    ...material,
    createdAt: material.createdAt.toISOString(),
  });

  res.json(response);
});

router.delete("/materials/:id", async (req, res) => {
  const parsed = DeleteMaterialParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  await db.delete(materialsTable).where(eq(materialsTable.id, parsed.data.id));
  res.status(204).send();
});

export default router;
