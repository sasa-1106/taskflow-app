const TASKS_URL = "http://localhost:3001/api/tasks";

async function request(url, options = {}) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error("Cannot reach the API. Check that the server is running.");
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(data?.error ?? `Request failed (${response.status})`);
  }
  return data;
}

function sendJson(url, method, body) {
  return request(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

export async function fetchTasks() {
  const data = await request(TASKS_URL);
  return data.items;
}

export async function createTask(task) {
  const data = await sendJson(TASKS_URL, "POST", task);
  return data.item;
}

export async function updateTask(id, changes) {
  const data = await sendJson(`${TASKS_URL}/${id}`, "PATCH", changes);
  return data.item;
}
