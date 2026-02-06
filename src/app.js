const API_BASE = "/api/tasks";

const taskForm = document.getElementById("taskForm");
const titleInput = document.getElementById("titleInput");
const descInput = document.getElementById("descInput");
const dueInput = document.getElementById("dueInput");
const priorityInput = document.getElementById("priorityInput");
const statusInput = document.getElementById("statusInput");
const pendingList = document.getElementById("pendingList");
const scheduledList = document.getElementById("scheduledList");
const completedList = document.getElementById("completedList");
const completedCount = document.getElementById("completedCount");
const pendingCount = document.getElementById("pendingCount");
const scheduledCount = document.getElementById("scheduledCount");
const statsLine = document.getElementById("statsLine");
const searchInput = document.getElementById("searchInput");
const filterButtons = document.querySelectorAll("[data-filter]");
const completedSection = document.getElementById("completedSection");
const pendingSection = document.getElementById("pendingSection");
const scheduledSection = document.getElementById("scheduledSection");
const collapseToggle = document.getElementById("collapseToggle");
const contrastToggle = document.getElementById("contrastToggle");
const themeToggle = document.getElementById("themeToggle");
const taskTemplate = document.getElementById("taskItemTemplate");
const editDialog = document.getElementById("editDialog");
const editForm = document.getElementById("editForm");
const editTitleInput = document.getElementById("editTitleInput");
const editDescInput = document.getElementById("editDescInput");
const editDueInput = document.getElementById("editDueInput");
const editPriorityInput = document.getElementById("editPriorityInput");
const editStatusInput = document.getElementById("editStatusInput");
const closeEdit = document.getElementById("closeEdit");
const deleteTask = document.getElementById("deleteTask");

let tasks = [];
let activeFilter = "all";
let activeTaskId = null;
let isCompletedCollapsed = false;
const sectionOrderKey = "clarity.todo.sectionOrder";

async function fetchJson(url, options) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "Request failed");
  }

  if (response.status === 204) return null;
  return response.json();
}

async function loadTasks() {
  const query = searchInput.value.trim();
  const url = query ? `${API_BASE}?q=${encodeURIComponent(query)}` : API_BASE;
  tasks = await fetchJson(url);
  renderTasks();
}

function updateStats() {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.status === "COMPLETED").length;
  const pending = tasks.filter((task) => task.status === "IN_PROGRESS").length;
  const scheduled = tasks.filter((task) => task.status === "SCHEDULED").length;
  statsLine.textContent = `${total} tasks · ${scheduled} scheduled · ${pending} in progress · ${completed} completed`;
  completedCount.textContent = String(completed);
  pendingCount.textContent = String(pending);
  scheduledCount.textContent = String(scheduled);
}

function sortTasks(list) {
  const priorityRank = { HIGH: 0, MEDIUM: 1, LOW: 2, null: 3, undefined: 3, "": 3 };
  return [...list].sort((a, b) => {
    const aDue = a.dueDate ? new Date(a.dueDate).getTime() : Number.POSITIVE_INFINITY;
    const bDue = b.dueDate ? new Date(b.dueDate).getTime() : Number.POSITIVE_INFINITY;

    if (aDue !== bDue) return aDue - bDue;

    const aPriority = priorityRank[a.priority] ?? 3;
    const bPriority = priorityRank[b.priority] ?? 3;
    if (aPriority !== bPriority) return aPriority - bPriority;

    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
  });
}

function matchesFilter(task) {
  if (activeFilter === "pending") return task.status === "IN_PROGRESS";
  if (activeFilter === "completed") return task.status === "COMPLETED";
  if (activeFilter === "scheduled") return task.status === "SCHEDULED";
  if (activeFilter === "in_progress") return task.status === "IN_PROGRESS";
  return true;
}

function renderTasks() {
  pendingList.innerHTML = "";
  scheduledList.innerHTML = "";
  completedList.innerHTML = "";

  const filtered = tasks.filter(matchesFilter);
  const pendingTasks = filtered.filter((task) => task.status === "IN_PROGRESS");
  const scheduledTasks = filtered.filter((task) => task.status === "SCHEDULED");
  const completedTasks = filtered.filter((task) => task.status === "COMPLETED");

  sortTasks(scheduledTasks).forEach((task) => {
    scheduledList.appendChild(renderTaskItem(task));
  });

  sortTasks(pendingTasks).forEach((task) => {
    pendingList.appendChild(renderTaskItem(task));
  });

  sortTasks(completedTasks).forEach((task) => {
    completedList.appendChild(renderTaskItem(task));
  });

  scheduledSection.style.display = scheduledTasks.length ? "block" : "none";
  pendingSection.style.display = pendingTasks.length ? "block" : "none";
  completedSection.style.display = isCompletedCollapsed || !completedTasks.length ? "none" : "block";

  updateStats();
}

function renderTaskItem(task) {
  const node = taskTemplate.content.firstElementChild.cloneNode(true);
  const checkbox = node.querySelector("input[type=checkbox]");
  const title = node.querySelector(".task-title");
  const desc = node.querySelector(".task-desc");
  const status = node.querySelector(".pill.status");
  const priority = node.querySelector(".pill.priority");
  const due = node.querySelector(".pill.due");
  const editBtn = node.querySelector(".edit");

  node.dataset.id = task.id;
  title.textContent = task.title;
  desc.textContent = task.description || "";

  const isCompleted = task.status === "COMPLETED";
  checkbox.checked = isCompleted;
  node.classList.toggle("completed", isCompleted);

  status.textContent = task.status.toLowerCase();
  status.classList.add(task.status.toLowerCase());

  if (task.priority) {
    priority.textContent = task.priority.toLowerCase();
    priority.classList.add(task.priority.toLowerCase());
  } else {
    priority.style.display = "none";
  }

  if (task.dueDate) {
    const formatted = new Date(task.dueDate + "T00:00:00").toLocaleDateString();
    due.textContent = `Due ${formatted}`;
  } else {
    due.style.display = "none";
  }

  checkbox.addEventListener("change", () => toggleTask(task.id, checkbox.checked));
  editBtn.addEventListener("click", () => openEdit(task.id));

  return node;
}

async function toggleTask(id, checked) {
  const status = checked ? "COMPLETED" : "IN_PROGRESS";
  await updateStatus(id, status);
}

function openEdit(id) {
  const task = tasks.find((item) => item.id === id);
  if (!task) return;
  activeTaskId = id;
  editTitleInput.value = task.title;
  editDescInput.value = task.description || "";
  editDueInput.value = task.dueDate || "";
  editPriorityInput.value = task.priority || "";
  editStatusInput.value = task.status || "IN_PROGRESS";
  editDialog.showModal();
}

function closeEditDialog() {
  activeTaskId = null;
  editDialog.close();
}

async function createTask(payload) {
  await fetchJson(API_BASE, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  await loadTasks();
}

async function updateTask(id, payload) {
  await fetchJson(`${API_BASE}/${id}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
  await loadTasks();
}

async function updateStatus(id, status) {
  await fetchJson(`${API_BASE}/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
  await loadTasks();
}

async function removeTask(id) {
  await fetchJson(`${API_BASE}/${id}`, {
    method: "DELETE",
  });
  await loadTasks();
}

taskForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  if (!title) return;

  const payload = {
    title,
    description: descInput.value.trim() || null,
    dueDate: dueInput.value || null,
    priority: priorityInput.value || null,
    status: statusInput.value || "IN_PROGRESS",
  };

  try {
    await createTask(payload);
    taskForm.reset();
    statusInput.value = "IN_PROGRESS";
    titleInput.focus();
  } catch (error) {
    alert(error.message);
  }
});

filterButtons.forEach((button) => {
  button.addEventListener("click", () => {
    filterButtons.forEach((btn) => btn.classList.remove("is-active"));
    button.classList.add("is-active");
    activeFilter = button.dataset.filter;
    renderTasks();
  });
});

searchInput.addEventListener("input", () => {
  loadTasks().catch((error) => alert(error.message));
});

collapseToggle.addEventListener("click", () => {
  isCompletedCollapsed = !isCompletedCollapsed;
  collapseToggle.setAttribute("aria-pressed", String(isCompletedCollapsed));
  collapseToggle.textContent = isCompletedCollapsed ? "Show Completed" : "Collapse Completed";
  renderTasks();
});

contrastToggle.addEventListener("click", () => {
  const enabled = document.body.classList.toggle("high-contrast");
  contrastToggle.setAttribute("aria-pressed", String(enabled));
});

themeToggle.addEventListener("click", () => {
  const enabled = document.body.classList.toggle("theme-dark");
  themeToggle.setAttribute("aria-pressed", String(enabled));
  themeToggle.textContent = enabled ? "Light Mode" : "Dark Mode";
});

function getSections() {
  return Array.from(document.querySelectorAll(".list-section"));
}

function saveSectionOrder() {
  const order = getSections().map((section) => section.id);
  localStorage.setItem(sectionOrderKey, JSON.stringify(order));
}

function applySectionOrder() {
  const stored = localStorage.getItem(sectionOrderKey);
  if (!stored) return;
  try {
    const order = JSON.parse(stored);
    const parent = scheduledSection.parentElement;
    order.forEach((id) => {
      const section = document.getElementById(id);
      if (section && parent.contains(section)) {
        parent.appendChild(section);
      }
    });
  } catch {
    // Ignore invalid stored order.
  }
}

function moveSection(section, direction) {
  const sections = getSections();
  const index = sections.indexOf(section);
  if (index === -1) return;
  const targetIndex = direction === "up" ? index - 1 : index + 1;
  if (targetIndex < 0 || targetIndex >= sections.length) return;
  const parent = section.parentElement;
  if (direction === "up") {
    parent.insertBefore(section, sections[targetIndex]);
  } else {
    parent.insertBefore(sections[targetIndex], section);
  }
  saveSectionOrder();
}

document.querySelectorAll(".list-section .move").forEach((button) => {
  button.addEventListener("click", () => {
    const section = button.closest(".list-section");
    if (!section) return;
    moveSection(section, button.dataset.move);
  });
});

editForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!activeTaskId) return;
  const title = editTitleInput.value.trim();
  if (!title) return;

  try {
    await updateTask(activeTaskId, {
      title,
      description: editDescInput.value.trim() || null,
      dueDate: editDueInput.value || null,
      priority: editPriorityInput.value || null,
      status: editStatusInput.value || "IN_PROGRESS",
    });
    closeEditDialog();
  } catch (error) {
    alert(error.message);
  }
});

closeEdit.addEventListener("click", closeEditDialog);

editDialog.addEventListener("click", (event) => {
  const rect = editDialog.getBoundingClientRect();
  const isInDialog =
    rect.top <= event.clientY &&
    event.clientY <= rect.top + rect.height &&
    rect.left <= event.clientX &&
    event.clientX <= rect.left + rect.width;
  if (!isInDialog) closeEditDialog();
});

deleteTask.addEventListener("click", async () => {
  if (!activeTaskId) return;
  const confirmDelete = window.confirm("Delete this task? This cannot be undone.");
  if (!confirmDelete) return;
  try {
    await removeTask(activeTaskId);
    closeEditDialog();
  } catch (error) {
    alert(error.message);
  }
});

applySectionOrder();
loadTasks().catch((error) => alert(error.message));
