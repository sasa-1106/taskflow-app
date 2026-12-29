import { fetchTasks, createTask, updateTask } from "./api.js";

const form = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const descInput = document.getElementById("task-desc");
const statusSelect = document.getElementById("task-status");
const filterButtons = document.querySelectorAll("[data-filter]");
const columns = document.querySelectorAll(".column[data-status]");

const NEXT_STATUS = {
  todo: "in-progress",
  "in-progress": "done",
  done: "todo",
};

const message = document.createElement("p");
message.setAttribute("role", "status");
form.after(message);

function showError(err) {
  message.textContent = err.message;
}

function updateCounts() {
  columns.forEach((col) => {
    const badge = col.querySelector(".badge");
    if (badge) {
      badge.textContent = String(col.querySelectorAll(".task-card").length);
    }
  });
}

function createTaskCard(task) {
  const article = document.createElement("article");
  article.className = "task-card";

  const heading = document.createElement("h2");
  heading.className = "task-title";
  heading.textContent = task.title;

  const paragraph = document.createElement("p");
  paragraph.className = "task-desc";
  paragraph.textContent = task.desc || "No description provided.";

  const nextStatus = NEXT_STATUS[task.status];
  const moveButton = document.createElement("button");
  moveButton.type = "button";
  moveButton.textContent = `Move to ${nextStatus}`;
  moveButton.addEventListener("click", async () => {
    moveButton.disabled = true;
    try {
      await updateTask(task.id, { status: nextStatus });
      await loadBoard();
    } catch (err) {
      showError(err);
      moveButton.disabled = false;
    }
  });

  article.append(heading, paragraph, moveButton);
  return article;
}

function renderTasks(tasks) {
  columns.forEach((col) => {
    col.querySelectorAll(".task-card").forEach((card) => card.remove());
    tasks
      .filter((task) => task.status === col.dataset.status)
      .forEach((task) => col.appendChild(createTaskCard(task)));
  });
  updateCounts();
}

async function loadBoard() {
  const tasks = await fetchTasks();
  renderTasks(tasks);
  message.textContent = "";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;

  try {
    await createTask({
      title,
      desc: descInput.value.trim(),
      status: statusSelect.value,
    });
    form.reset();
    titleInput.focus();
    await loadBoard();
  } catch (err) {
    showError(err);
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const selected = button.dataset.filter;

    filterButtons.forEach((btn) => {
      const isActive = btn === button;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    columns.forEach((col) => {
      col.hidden = selected !== "all" && col.dataset.status !== selected;
    });
  });
});

loadBoard().catch(showError);
