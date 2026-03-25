'use strict';

// ---- State ----
let todos = [];
let filter = 'all'; // 'all' | 'active' | 'completed'

// ---- Persistence ----
function load() {
  try {
    todos = JSON.parse(localStorage.getItem('todos') || '[]');
  } catch {
    todos = [];
  }
}

function save() {
  localStorage.setItem('todos', JSON.stringify(todos));
}

// ---- DOM refs ----
const form        = document.getElementById('inputForm');
const input       = document.getElementById('todoInput');
const list        = document.getElementById('todoList');
const listWrapper = document.getElementById('listWrapper');
const countEl     = document.getElementById('count');
const btnClear    = document.getElementById('btnClear');
const filterBtns  = document.querySelectorAll('.filter-btn');

// ---- Helpers ----
function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function isVisible(todo) {
  if (filter === 'active')    return !todo.completed;
  if (filter === 'completed') return todo.completed;
  return true;
}

// ---- Render ----
function render() {
  const activeCount = todos.filter(t => !t.completed).length;
  const hasCompleted = todos.some(t => t.completed);

  // footer / wrapper visibility
  if (todos.length === 0) {
    listWrapper.classList.add('hidden');
  } else {
    listWrapper.classList.remove('hidden');
  }

  // count label
  countEl.textContent = `${activeCount} 件残り`;

  // clear button
  btnClear.style.visibility = hasCompleted ? 'visible' : 'hidden';

  // filter buttons
  filterBtns.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.filter === filter);
  });

  // build list
  list.innerHTML = '';
  todos.forEach(todo => {
    const li = createItem(todo);
    if (!isVisible(todo)) li.classList.add('hidden');
    list.appendChild(li);
  });
}

function createItem(todo) {
  const li = document.createElement('li');
  li.className = `todo-item${todo.completed ? ' completed' : ''}`;
  li.dataset.id = todo.id;

  // checkbox
  const check = document.createElement('input');
  check.type = 'checkbox';
  check.className = 'todo-check';
  check.checked = todo.completed;
  check.addEventListener('change', () => toggleTodo(todo.id));

  // text span
  const span = document.createElement('span');
  span.className = 'todo-text';
  span.textContent = todo.text;
  span.addEventListener('dblclick', () => startEdit(li, todo));

  // delete button
  const del = document.createElement('button');
  del.className = 'btn-delete';
  del.textContent = '×';
  del.title = '削除';
  del.addEventListener('click', () => deleteTodo(todo.id));

  li.append(check, span, del);
  return li;
}

// ---- Actions ----
function addTodo(text) {
  text = text.trim();
  if (!text) return;
  todos.push({ id: genId(), text, completed: false });
  save();
  render();
}

function toggleTodo(id) {
  const todo = todos.find(t => t.id === id);
  if (!todo) return;
  todo.completed = !todo.completed;
  save();
  render();
}

function deleteTodo(id) {
  todos = todos.filter(t => t.id !== id);
  save();
  render();
}

function clearCompleted() {
  todos = todos.filter(t => !t.completed);
  save();
  render();
}

// ---- Inline edit ----
function startEdit(li, todo) {
  const span = li.querySelector('.todo-text');
  const editInput = document.createElement('input');
  editInput.type = 'text';
  editInput.className = 'todo-edit';
  editInput.value = todo.text;
  editInput.maxLength = 200;

  span.replaceWith(editInput);
  editInput.focus();
  editInput.select();

  function commit() {
    const newText = editInput.value.trim();
    if (newText) {
      todo.text = newText;
      save();
    }
    render();
  }

  function cancel() {
    render();
  }

  editInput.addEventListener('keydown', e => {
    if (e.key === 'Enter')  { e.preventDefault(); commit(); }
    if (e.key === 'Escape') { e.preventDefault(); cancel(); }
  });

  editInput.addEventListener('blur', commit);
}

// ---- Event listeners ----
form.addEventListener('submit', e => {
  e.preventDefault();
  addTodo(input.value);
  input.value = '';
});

btnClear.addEventListener('click', clearCompleted);

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filter = btn.dataset.filter;
    render();
  });
});

// ---- Init ----
load();
render();
