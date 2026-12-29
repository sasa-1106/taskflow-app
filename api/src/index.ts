import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";

const app = new Hono();

app.use("/api/*", cors());

app.get("/health", (c) => {
  return c.json({ status: "ok", service: "taskflow-api" });
});

app.get("/api/tasks", (c) => {
  return c.json({
    items: [
      { id: 1, title: "Design PostgreSQL schema", status: "todo" },
      { id: 2, title: "Build HTML/CSS board layout", status: "done" }
    ]
  });
});

const port = Number(process.env.PORT ?? 3001);

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`TaskFlow API listening on http://localhost:${info.port}`);
});
