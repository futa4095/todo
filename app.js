// グローバル状態
let todos = [];
let currentFilter = 'all';
let editingId = null;

// DOM要素
const todoForm = document.getElementById('todo-form');
const todoInput = document.getElementById('todo-input');
const todoList = document.getElementById('todo-list');
const todoCount = document.getElementById('todo-count');
const filterBtns = document.querySelectorAll('.filter-btn');

// LocalStorage関連
const STORAGE_KEY = 'todos';

function loadTodos() {
    try {
        const todosJSON = localStorage.getItem(STORAGE_KEY);
        return todosJSON ? JSON.parse(todosJSON) : [];
    } catch (error) {
        console.error('読み込みエラー:', error);
        return [];
    }
}

function saveTodos(todos) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
    } catch (error) {
        console.error('保存エラー:', error);
        alert('TODOの保存に失敗しました');
    }
}

// TODO操作関数
function addTodo(text) {
    const todo = {
        id: Date.now().toString(),
        text: text.trim(),
        completed: false,
        createdAt: new Date().toISOString()
    };
    todos.push(todo);
    saveTodos(todos);
    renderTodos();
}

function deleteTodo(id) {
    todos = todos.filter(todo => todo.id !== id);
    saveTodos(todos);
    renderTodos();
}

function toggleTodo(id) {
    const todo = todos.find(todo => todo.id === id);
    if (todo) {
        todo.completed = !todo.completed;
        saveTodos(todos);
        renderTodos();
    }
}

function updateTodo(id, newText) {
    const todo = todos.find(todo => todo.id === id);
    if (todo) {
        todo.text = newText.trim();
        saveTodos(todos);
        renderTodos();
    }
}

// フィルタリング
function getFilteredTodos() {
    switch (currentFilter) {
        case 'active':
            return todos.filter(todo => !todo.completed);
        case 'completed':
            return todos.filter(todo => todo.completed);
        default:
            return todos;
    }
}

function setFilter(filter) {
    currentFilter = filter;

    filterBtns.forEach(btn => {
        if (btn.dataset.filter === filter) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    renderTodos();
}

// UI描画
function renderTodos() {
    const filteredTodos = getFilteredTodos();

    if (filteredTodos.length === 0) {
        todoList.innerHTML = '<li class="empty-state">TODOがありません</li>';
    } else {
        todoList.innerHTML = filteredTodos.map(todo => createTodoElement(todo)).join('');
    }

    updateTodoCount();
}

function createTodoElement(todo) {
    const completedClass = todo.completed ? 'completed' : '';

    return `
        <li class="todo-item ${completedClass}" data-id="${todo.id}">
            <input
                type="checkbox"
                class="todo-checkbox"
                ${todo.completed ? 'checked' : ''}
                aria-label="TODOを完了にする"
            >
            <span class="todo-text">${escapeHtml(todo.text)}</span>
            <button class="delete-btn" aria-label="TODOを削除">×</button>
        </li>
    `;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function updateTodoCount() {
    const activeCount = todos.filter(todo => !todo.completed).length;
    todoCount.textContent = `残り: ${activeCount}件`;
}

// 編集機能
function startEditing(id, textElement) {
    if (editingId !== null) return;

    editingId = id;
    const todo = todos.find(t => t.id === id);
    if (!todo) return;

    const input = document.createElement('input');
    input.type = 'text';
    input.className = 'todo-edit-input';
    input.value = todo.text;

    textElement.style.display = 'none';
    textElement.parentNode.insertBefore(input, textElement.nextSibling);
    input.focus();
    input.select();

    function finishEditing(save = true) {
        if (save && input.value.trim()) {
            updateTodo(id, input.value);
        } else {
            renderTodos();
        }
        editingId = null;
    }

    input.addEventListener('blur', () => finishEditing(true));
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            finishEditing(true);
        } else if (e.key === 'Escape') {
            e.preventDefault();
            finishEditing(false);
        }
    });
}

// イベントハンドラ
function handleAddTodo(e) {
    e.preventDefault();

    const text = todoInput.value.trim();
    if (!text) return;

    addTodo(text);
    todoInput.value = '';
    todoInput.focus();
}

function handleTodoListClick(e) {
    const todoItem = e.target.closest('.todo-item');
    if (!todoItem) return;

    const id = todoItem.dataset.id;

    // チェックボックスクリック
    if (e.target.classList.contains('todo-checkbox')) {
        toggleTodo(id);
    }
    // 削除ボタンクリック
    else if (e.target.classList.contains('delete-btn')) {
        deleteTodo(id);
    }
    // テキストダブルクリック
    else if (e.target.classList.contains('todo-text')) {
        // ダブルクリックは別途処理
    }
}

function handleTodoListDblClick(e) {
    if (e.target.classList.contains('todo-text')) {
        const todoItem = e.target.closest('.todo-item');
        if (todoItem) {
            startEditing(todoItem.dataset.id, e.target);
        }
    }
}

function handleFilterClick(e) {
    if (e.target.classList.contains('filter-btn')) {
        setFilter(e.target.dataset.filter);
    }
}

// イベントリスナー登録
todoForm.addEventListener('submit', handleAddTodo);
todoList.addEventListener('click', handleTodoListClick);
todoList.addEventListener('dblclick', handleTodoListDblClick);

filterBtns.forEach(btn => {
    btn.addEventListener('click', handleFilterClick);
});

// 初期化
document.addEventListener('DOMContentLoaded', () => {
    todos = loadTodos();
    renderTodos();
});
