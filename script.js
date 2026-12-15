const API_URL = "https://jsonplaceholder.typicode.com/todos";
const STORAGE_KEY = "todo-app-data";

const randomBtn = document.getElementById("random-btn");
const addBtn = document.getElementById("add-btn");
const newTodoInput = document.getElementById("new-todo-input");
const todoList = document.getElementById("todo-list");
const statusEl = document.getElementById("status");
const errorEl = document.getElementById("error");

let localTodos = [];

// Набор красивых задач (для API-рандома)
const niceTitles = [
  "Read a book",
  "Do homework",
  "Practice English",
  "Go for a walk",
  "Call a friend",
  "Clean the room",
  "Write some code",
  "Learn JavaScript",
  "Do a workout",
  "Plan tomorrow",
  "Drink water",
  "Organize workspace",
  "Take a break",
  "Read documentation",
  "Study React basics"
];

function setStatus(text) {
  statusEl.textContent = text;
}

function showError(text) {
  errorEl.textContent = text;
}

function clearError() {
  errorEl.textContent = "";
}

function saveToLocalStorage() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(localTodos));
  } catch (e) {
    console.error("localStorage error:", e);
  }
}

function loadFromLocalStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      setStatus("No todos yet. Use buttons above.");
      return;
    }
    const data = JSON.parse(raw);
    if (Array.isArray(data)) {
      localTodos = data;
      renderTodos(localTodos);
      return;
    }
  } catch (e) {
    console.error("localStorage parse error:", e);
  }
  setStatus("No todos yet. Use buttons above.");
}

// отрисовка задач
function renderTodos(todos) {
  todoList.innerHTML = "";

  if (!todos.length) {
    setStatus("No todos yet.");
    return;
  }

  setStatus("Total todos: " + todos.length);

  todos.forEach((todo) => {
    const li = document.createElement("li");
    li.className = "todo-item";
    if (todo.completed) li.classList.add("completed");

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = !!todo.completed;
    checkbox.className = "todo-checkbox";

    const span = document.createElement("span");
    span.className = "todo-title";
    span.textContent = todo.title;

    const editBtn = document.createElement("button");
    editBtn.className = "todo-edit-btn";
    editBtn.textContent = "Edit";

    // чекбокс — done/undone
    checkbox.addEventListener("change", () => {
      todo.completed = checkbox.checked;
      li.classList.toggle("completed", checkbox.checked);
      saveToLocalStorage();
    });

    // редактирование
    editBtn.addEventListener("click", () => {
      startEditTodo(todo, li, span, editBtn);
    });

    li.appendChild(checkbox);
    li.appendChild(span);
    li.appendChild(editBtn);
    todoList.appendChild(li);
  });
}

// режим редактирования задачи
function startEditTodo(todo, li, titleSpan, editBtn) {
  const input = document.createElement("input");
  input.type = "text";
  input.value = todo.title;
  input.className = "todo-edit-input";

  // спрятать старые элементы
  titleSpan.style.display = "none";
  editBtn.style.display = "none";

  // вставить инпут на место заголовка
  li.insertBefore(input, editBtn);

  input.focus();
  input.select();

  const finish = (save) => {
    if (save) {
      const newTitle = input.value.trim();
      if (newTitle) {
        todo.title = newTitle;
        titleSpan.textContent = newTitle;
        saveToLocalStorage();
      }
    }
    li.removeChild(input);
    titleSpan.style.display = "";
    editBtn.style.display = "";
  };

  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      finish(true);
    } else if (e.key === "Escape") {
      finish(false);
    }
  });

  input.addEventListener("blur", () => {
    finish(true);
  });
}

// загрузка одной рандомной задачи из API
async function loadRandomTodo() {
  clearError();
  setStatus("Loading random task...");

  try {
    const randomId = Math.floor(Math.random() * 200) + 1;
    const res = await fetch(API_URL + "/" + randomId);

    if (!res.ok) {
      throw new Error("Network error: " + res.status);
    }

    const data = await res.json();

    const nice = niceTitles[Math.floor(Math.random() * niceTitles.length)];

    const newTodo = {
      id: data.id,
      completed: data.completed,
      title: nice
    };

    localTodos.unshift(newTodo);
    renderTodos(localTodos);
    saveToLocalStorage();

    setStatus("Random task added!");
  } catch (err) {
    console.error(err);
    showError("Failed to load random task.");
    setStatus("");
  }
}

// добавление собственной задачи (POST + локально)
async function addTodo() {
  clearError();
  const title = newTodoInput.value.trim();

  if (!title) {
    showError("Please enter todo title.");
    return;
  }

  setStatus("Sending new todo...");

  const newTodo = {
    title: title,
    completed: false,
    userId: 1
  };

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newTodo)
    });

    // даже если API вернёт что-то своё — мы всё равно показываем то, что пришло
    const created = await res.json();

    localTodos.unshift(created);
    renderTodos(localTodos);
    saveToLocalStorage();

    newTodoInput.value = "";
    setStatus("Todo added!");
  } catch (err) {
    console.error(err);
    showError("Failed to add todo.");
    setStatus("");
  }
}

// обработчики
randomBtn.addEventListener("click", loadRandomTodo);
addBtn.addEventListener("click", addTodo);

newTodoInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") addTodo();
});

// инициализация: сначала из localStorage
loadFromLocalStorage();
