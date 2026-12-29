const form = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const descInput = document.getElementById("task-desc");
const statusSelect = document.getElementById("task-status");
const filterButtons = document.querySelectorAll("[data-filter]");
const columns = document.querySelectorAll(".column[data-status]");

function updateCounts() {
  columns.forEach((col) => {
    const badge = col.querySelector(".badge");
    const cards = col.querySelectorAll(".task-card");
    if (badge) {
      badge.textContent = String(cards.length);
    }
  });
}

function createTaskCard(title, desc) {
  const article = document.createElement("article");
  article.className = "task-card";

  const heading = document.createElement("h2");
  heading.className = "task-title";
  heading.textContent = title;

  const paragraph = document.createElement("p");
  paragraph.className = "task-desc";
  paragraph.textContent = desc || "No description provided.";

  article.appendChild(heading);
  article.appendChild(paragraph);
  return article;
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const desc = descInput.value.trim();
  const status = statusSelect.value;

  if (!title) {
    return;
  }

  const targetColumn = document.querySelector(`.column[data-status="${status}"]`);
  if (!targetColumn) {
    return;
  }

  targetColumn.appendChild(createTaskCard(title, desc));
  updateCounts();
  form.reset();
  titleInput.focus();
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
      const shouldShow = selected === "all" || col.dataset.status === selected;
      col.hidden = !shouldShow;
    });
  });
});

updateCounts();
