import { Router } from "express";
import { and, eq } from "drizzle-orm";
import { db } from "../db/index.js";
import { categories } from "../schema.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const rows = await db.select().from(categories).where(eq(categories.userId, req.user.id));
    res.json({ categories: rows });
  } catch (error) { next(error); }
});
router.post("/", async (req, res, next) => {
  try {
    const name = req.body?.name?.trim();
    if (!name || name.length > 80) return res.status(400).json({ error: "Санат атауы 1–80 таңба болуы керек." });
    const [category] = await db.insert(categories).values({ userId: req.user.id, name }).returning();
    res.status(201).json({ category });
  } catch (error) { next(error); }
});
router.put("/:id", async (req, res, next) => {
  try {
    const name = req.body?.name?.trim();
    if (!name || name.length > 80) return res.status(400).json({ error: "Санат атауы 1–80 таңба болуы керек." });
    const [category] = await db.update(categories).set({ name }).where(and(eq(categories.id, Number(req.params.id)), eq(categories.userId, req.user.id))).returning();
    if (!category) return res.status(404).json({ error: "Санат табылмады." });
    res.json({ category });
  } catch (error) { next(error); }
});
router.delete("/:id", async (req, res, next) => {
  try {
    const [category] = await db.delete(categories).where(and(eq(categories.id, Number(req.params.id)), eq(categories.userId, req.user.id))).returning();
    if (!category) return res.status(404).json({ error: "Санат табылмады." });
    res.json({ message: "Санат жойылды." });
  } catch (error) { next(error); }
});
export default router;
