type TodoStatus = "home" | "todo" | "inprogress" | "done" | "incomplete";

interface Todo {
  id: string;
  title: string;
  description?: string;
  durationMs: number;
  createdAt: number;
  status: TodoStatus;
}

const homeList = document.getElementById("homeList") as HTMLUListElement;
const todoList = document.getElementById("todoList") as HTMLUListElement;
const progressList = document.getElementById("progressList") as HTMLUListElement;
const doneList = document.getElementById("doneList") as HTMLUListElement;

let activeTodoId: string | null = null;

async function loadHTML(className: string, file: string): Promise<void> {
  const res = await fetch(file);
  const html = await res.text();
  const element = document.querySelector(`.${className}`);
  if (element) {
    element.innerHTML = html;
  }
}

loadHTML("add-modal", "components/add-todo-modal.html");
loadHTML("view-modal", "components/view-todo-modal.html");

function getTodos(): Todo[] {
  const todos = localStorage.getItem("todos");
  return todos ? JSON.parse(todos) : [];
}

function saveTodos(todos: Todo[]): void {
  localStorage.setItem("todos", JSON.stringify(todos));
}

function createTodoItem(todo: Todo): HTMLLIElement {
  const li = document.createElement("li");

  const now = Date.now();
  const elapsed = now - todo.createdAt;
  const percent = (elapsed / todo.durationMs) * 100;

  if (elapsed > todo.durationMs && todo.status !== "done") {
    todo.status = "incomplete";
    saveTodos(getTodos());
  }

  let colorClass = "bg-green-300";

  if (percent > 50 && percent <= 75) {
    colorClass = "bg-yellow-300";
  } else if (percent > 75) {
    colorClass = "bg-red-300";
  }

  if (todo.status === "done") {
    colorClass = "bg-green-400";
  }

  if (todo.status === "incomplete") {
    colorClass = "bg-gray-400";
  }

  li.className = `
    px-4 py-3 rounded-2xl font-bold shadow-md cursor-pointer
    transition hover:scale-[1.02]
    ${colorClass}
  `;

  li.textContent =
    todo.title + (todo.status === "incomplete" ? " ❌" : "");

  li.onclick = () => openViewModal(todo.id);

  return li;
}

function renderTodos(): void {
  const todos = getTodos();

  homeList.innerHTML = "";
  todoList.innerHTML = "";
  progressList.innerHTML = "";
  doneList.innerHTML = "";

  todos.forEach(todo => {
    const item = createTodoItem(todo);

    if (todo.status === "home") homeList.appendChild(item);
    if (todo.status === "todo") todoList.appendChild(item);
    if (todo.status === "inprogress") progressList.appendChild(item);
    if (todo.status === "done") doneList.appendChild(item);
    if (todo.status === "home" || todo.status === "incomplete") homeList.appendChild(item);
  });
}

function openViewModal(id: string): void {
  const todo = getTodos().find(t => t.id === id);
  if (!todo) return;

  activeTodoId = id;

  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalTime = document.getElementById("modalTime");
  const modalStatus = document.getElementById("modalStatus");
  const statusSelect = document.getElementById("statusSelect") as HTMLSelectElement;
  const viewModal = document.getElementById("viewModal");

  if (modalTitle) modalTitle.textContent = todo.title;
  if (modalDesc) modalDesc.textContent = todo.description || "No description";
  if (modalTime) modalTime.textContent = todo.durationMs / 3600000 + " hrs";
  if (modalStatus) modalStatus.textContent = todo.status;
  if (statusSelect) statusSelect.value = todo.status;
  if (viewModal) viewModal.classList.remove("hidden");
}

document.addEventListener("click", (e: Event) => {
  const target = e.target as HTMLElement;

  if (target.id === "addTodoBtn") {
    const addModal = document.getElementById("addModal");
    if (addModal) addModal.classList.remove("hidden");
  }

  if (target.id === "cancelAdd") {
    const addModal = document.getElementById("addModal");
    if (addModal) addModal.classList.add("hidden");
  }

  if (target.id === "saveTodo") {
    const titleInput = document.getElementById("titleInput") as HTMLInputElement;
    const descInput = document.getElementById("descInput") as HTMLInputElement;
    const timeInput = document.getElementById("timeInput") as HTMLInputElement;

    const title = titleInput.value.trim();
    const desc = descInput.value.trim();
    const hours = Number(timeInput.value);

    if (!title || hours <= 0 || hours > 6) {
      alert("⏰ Time must be between 0 and 6 hours");
      return;
    }

    const todos = getTodos();
    todos.push({
      id: crypto.randomUUID(),
      title,
      description: desc,
      durationMs: hours * 60 * 60 * 1000,
      createdAt: Date.now(),
      status: "todo"
    });

    saveTodos(todos);
    const addModal = document.getElementById("addModal");
    if (addModal) addModal.classList.add("hidden");

    titleInput.value = "";
    descInput.value = "";
    timeInput.value = "";

    renderTodos();
  }

  if (target.id === "closeView") {
    const viewModal = document.getElementById("viewModal");
    if (viewModal) viewModal.classList.add("hidden");
  }

  if (target.id === "deleteBtn") {
    const todos = getTodos().filter(t => t.id !== activeTodoId);
    saveTodos(todos);
    const viewModal = document.getElementById("viewModal");
    if (viewModal) viewModal.classList.add("hidden");
    renderTodos();
  }
});

document.addEventListener("change", (e: Event) => {
  const target = e.target as HTMLSelectElement;
  if (target.id === "statusSelect") {
    const todos = getTodos();
    const todo = todos.find(t => t.id === activeTodoId);

    if (todo) {
      todo.status = target.value as TodoStatus;
      saveTodos(todos);
      renderTodos();
    }
  }
});

renderTodos();
setInterval(renderTodos, 60000);