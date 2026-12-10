import { Router } from "express";
import { and, desc, eq, ilike } from "drizzle-orm";
import { db } from "../db/index.js";
import { tasks, categories } from "../schema.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

router.get("/", async (req, res, next) => {
  try {
    const conditions = [eq(tasks.userId, req.user.id)];
    if (req.query.category) conditions.push(eq(tasks.categoryId, Number(req.query.category)));
    if (req.query.q) conditions.push(ilike(tasks.title, `%${String(req.query.q).slice(0, 80)}%`));
    const rows = await db.select({
      id: tasks.id, title: tasks.title, description: tasks.description,
      completed: tasks.completed, dueDate: tasks.dueDate, createdAt: tasks.createdAt,
      categoryId: tasks.categoryId, categoryName: categories.name
    }).from(tasks).leftJoin(categories, eq(tasks.categoryId, categories.id))
      .where(and(...conditions)).orderBy(desc(tasks.createdAt));
    res.json({ tasks: rows });
  } catch (error) { next(error); }
});

router.post("/", async (req, res, next) => {
  try {
    const { title, description = "", categoryId = null, dueDate = null } = req.body || {};
    if (!title?.trim() || title.trim().length > 160) return res.status(400).json({ error: "Тапсырма атауы 1–160 таңба болуы керек." });
    const [task] = await db.insert(tasks).values({
      userId: req.user.id, title: title.trim(), description: String(description).slice(0, 2000),
      categoryId: categoryId ? Number(categoryId) : null, dueDate: dueDate ? new Date(dueDate) : null
    }).returning();
    res.status(201).json({ task });
  } catch (error) { next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) return res.status(400).json({ error: "ID қате." });
    const { title, description, categoryId, completed, dueDate } = req.body || {};
    if (title !== undefined && (!String(title).trim() || String(title).length > 160))
      return res.status(400).json({ error: "Тапсырма атауы 1–160 таңба болуы керек." });
    const values = {};
    if (title !== undefined) values.title = String(title).trim();
    if (description !== undefined) values.description = String(description).slice(0, 2000);
    if (categoryId !== undefined) values.categoryId = categoryId ? Number(categoryId) : null;
    if (completed !== undefined) values.completed = Boolean(completed);
    if (dueDate !== undefined) values.dueDate = dueDate ? new Date(dueDate) : null;
    const [task] = await db.update(tasks).set(values).where(and(eq(tasks.id, id), eq(tasks.userId, req.user.id))).returning();
    if (!task) return res.status(404).json({ error: "Тапсырма табылмады." });
    res.json({ task });
  } catch (error) { next(error); }
});

router.delete("/:id", async (req, res, next) => {
  try {
    const [task] = await db.delete(tasks).where(and(eq(tasks.id, Number(req.params.id)), eq(tasks.userId, req.user.id))).returning();
    if (!task) return res.status(404).json({ error: "Тапсырма табылмады." });
    res.json({ message: "Тапсырма жойылды." });
  } catch (error) { next(error); }
});

export default router;
