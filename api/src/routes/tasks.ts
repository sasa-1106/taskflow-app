import { Hono } from "hono";
import { z } from "zod";

const taskStatusSchema = z.enum(["todo", "in-progress", "done"]);

const createTaskSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(120),
  desc: z.string().trim().max(500).optional().default(""),
  status: taskStatusSchema.optional().default("todo"),
});

const updateTaskSchema = z
  .object({
    title: z.string().trim().min(1).max(120).optional(),
    desc: z.string().trim().max(500).optional(),
    status: taskStatusSchema.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

type Task = {
  id: number;
  title: string;
  desc: string;
  status: z.infer<typeof taskStatusSchema>;
};

let nextId = 3;
const tasks: Task[] = [
  { id: 1, title: "Design PostgreSQL schema", desc: "Users, projects, and tasks tables.", status: "todo" },
  { id: 2, title: "Build HTML/CSS board layout", desc: "3 status columns and responsive layout.", status: "done" },
];

export const tasksRouter = new Hono();

tasksRouter.get("/", (c) => {
  const statusParam = c.req.query("status");
  if (statusParam) {
    const parsedStatus = taskStatusSchema.safeParse(statusParam);
    if (!parsedStatus.success) {
      return c.json({ error: "Invalid status filter" }, 400);
    }
    return c.json({ items: tasks.filter((t) => t.status === parsedStatus.data) });
  }
  return c.json({ items: tasks });
});

tasksRouter.post("/", async (c) => {
  const body = await c.req.json().catch(() => null);
  const parsed = createTaskSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Validation failed", issues: parsed.error.flatten() }, 400);
  }

  const created: Task = {
    id: nextId++,
    ...parsed.data,
  };
  tasks.push(created);
  return c.json({ item: created }, 201);
});

tasksRouter.patch("/:id", async (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "Invalid task id" }, 400);
  }

  const existing = tasks.find((t) => t.id === id);
  if (!existing) {
    return c.json({ error: "Task not found" }, 404);
  }

  const body = await c.req.json().catch(() => null);
  const parsed = updateTaskSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Validation failed", issues: parsed.error.flatten() }, 400);
  }

  Object.assign(existing, parsed.data);
  return c.json({ item: existing });
});

tasksRouter.delete("/:id", (c) => {
  const id = Number(c.req.param("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return c.json({ error: "Invalid task id" }, 400);
  }

  const idx = tasks.findIndex((t) => t.id === id);
  if (idx === -1) {
    return c.json({ error: "Task not found" }, 404);
  }

  const [deleted] = tasks.splice(idx, 1);
  return c.json({ deleted });
});
