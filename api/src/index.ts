import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { tasksRouter } from "./routes/tasks.js";

const app = new Hono();

app.use("/api/*", cors());

app.get("/health", (c) => {
  return c.json({ status: "ok", service: "taskflow-api" });
});

app.route("/api/tasks", tasksRouter);

const port = Number(process.env.PORT ?? 3001);

serve({ fetch: app.fetch, port }, (info) => {
  console.log(`TaskFlow API listening on http://localhost:${info.port}`);
});
