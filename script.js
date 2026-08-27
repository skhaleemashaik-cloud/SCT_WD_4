const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskInput");
const dateInput = document.getElementById("dateInput");
const timeInput = document.getElementById("timeInput");
const taskList = document.getElementById("taskList");
const filter = document.getElementById("filter");
const clearCompleted = document.getElementById("clearCompleted");
const emptyMessage = document.getElementById("emptyMessage");
const taskCount = document.getElementById("taskCount");

let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

function saveTasks() {
  localStorage.setItem("tasks", JSON.stringify(tasks));
}

function addTask(event) {
  event.preventDefault();

  const title = taskInput.value.trim();

  if (!title) return;

  tasks.push({
    id: Date.now(),
    title,
    date: dateInput.value,
    time: timeInput.value,
    completed: false
  });

  saveTasks();
  taskForm.reset();
  renderTasks();
}

function formatDateTime(date, time) {
  if (!date && !time) return "No date or time set";

  let result = "";

  if (date) {
    const dateObject = new Date(date + "T00:00:00");
    result += dateObject.toLocaleDateString();
  }

  if (time) {
    result += date ? " at " : "";
    result += time;
  }

  return result;
}

function toggleTask(id) {
  tasks = tasks.map(task =>
    task.id === id ? { ...task, completed: !task.completed } : task
  );

  saveTasks();
  renderTasks();
}

function editTask(id) {
  const task = tasks.find(item => item.id === id);
  if (!task) return;

  const newTitle = prompt("Edit task:", task.title);

  if (newTitle === null) return;

  const title = newTitle.trim();

  if (!title) {
    alert("Task name cannot be empty.");
    return;
  }

  const newDate = prompt("Set date (YYYY-MM-DD):", task.date || "");
  if (newDate === null) return;

  const newTime = prompt("Set time (HH:MM):", task.time || "");
  if (newTime === null) return;

  task.title = title;
  task.date = newDate;
  task.time = newTime;

  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  if (!confirm("Delete this task?")) return;

  tasks = tasks.filter(task => task.id !== id);
  saveTasks();
  renderTasks();
}

function renderTasks() {
  taskList.innerHTML = "";

  const selectedFilter = filter.value;

  const visibleTasks = tasks.filter(task => {
    if (selectedFilter === "pending") return !task.completed;
    if (selectedFilter === "completed") return task.completed;
    return true;
  });

  visibleTasks.sort((a, b) => a.id - b.id);

  visibleTasks.forEach(task => {
    const li = document.createElement("li");
    li.className = `task ${task.completed ? "completed" : ""}`;

    li.innerHTML = `
      <div class="task-main">
        <input class="task-check" type="checkbox" ${task.completed ? "checked" : ""}>
        <div class="task-info">
          <h3>${escapeHTML(task.title)}</h3>
          <p>📅 ${escapeHTML(formatDateTime(task.date, task.time))}</p>
        </div>
      </div>
      <div class="actions">
        <button class="edit">Edit</button>
        <button class="delete">Delete</button>
      </div>
    `;

    li.querySelector(".task-check").addEventListener("change", () => toggleTask(task.id));
    li.querySelector(".edit").addEventListener("click", () => editTask(task.id));
    li.querySelector(".delete").addEventListener("click", () => deleteTask(task.id));

    taskList.appendChild(li);
  });

  emptyMessage.style.display = visibleTasks.length ? "none" : "block";

  const pending = tasks.filter(task => !task.completed).length;
  taskCount.textContent = `${pending} pending task${pending === 1 ? "" : "s"}`;
}

function escapeHTML(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

taskForm.addEventListener("submit", addTask);
filter.addEventListener("change", renderTasks);

clearCompleted.addEventListener("click", () => {
  tasks = tasks.filter(task => !task.completed);
  saveTasks();
  renderTasks();
});

renderTasks();
