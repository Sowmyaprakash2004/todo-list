/**
 * ============================================================================
 * TASKFLOW - CORE FRONTEND JAVASCRIPT
 * ============================================================================
 * Handles all API networking via fetch, DOM manipulation, states, and modals.
 */

// ============================================================================
// 1. Config & State Management
// ============================================================================
const API_BASE_URL = 'http://localhost:4000/todos';
const ALERT_TIMEOUT_MS = 4000;

// Local states containing active data
let todos = [];
let editingTodoId = null;

// ============================================================================
// 2. DOM Elements
// ============================================================================
const todoTitleInput = document.getElementById('todoTitle');
const todoDescInput = document.getElementById('todoDesc');
const addBtn = document.getElementById('addBtn');

const messageBox = document.getElementById('messageBox');
const loadingBox = document.getElementById('loadingBox');
const emptyBox = document.getElementById('emptyBox');
const todosListContainer = document.getElementById('todosList');

// Stats Counters
const statTotalVal = document.getElementById('statTotal');
const statCompleteVal = document.getElementById('statComplete');
const statPendingVal = document.getElementById('statPending');

// Edit Modal Elements
const editModal = document.getElementById('editModal');
const editTitleInput = document.getElementById('editTitle');
const editDescInput = document.getElementById('editDesc');
const closeModalBtn = document.getElementById('closeModal');
const cancelBtn = document.getElementById('cancelBtn');
const saveBtn = document.getElementById('saveBtn');

// ============================================================================
// 3. API Communication (AJAX Fetch Queries)
// ============================================================================

/**
 * Fetches the complete list of todos from Hono backend.
 */
async function fetchTodosFromServer() {
  try {
    toggleLoadingState(true);
    const response = await fetch(API_BASE_URL);
    const result = await response.json();
    toggleLoadingState(false);

    if (result.success) {
      todos = result.data;
      renderTodoList();
    } else {
      showAlert(result.message || 'Unable to load todos.', 'error');
    }
  } catch (err) {
    console.error('Fetch error:', err);
    toggleLoadingState(false);
    showAlert('Server is offline. Start the Hono backend on port 4000 first.', 'error');
  }
}

/**
 * Creates a new todo via POST.
 * @param {string} title 
 * @param {string} description 
 */
async function apiCreateTodo(title, description) {
  try {
    toggleLoadingState(true);
    const response = await fetch(API_BASE_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ title, description }),
    });

    const result = await response.json();
    toggleLoadingState(false);

    if (result.success) {
      // Append new todo to local array
      todos.push(result.data);
      renderTodoList();
      showAlert('🎉 Task added successfully!', 'success');
      
      // Reset input form
      todoTitleInput.value = '';
      todoDescInput.value = '';
      todoTitleInput.focus();
    } else {
      showAlert(result.message || 'Failed to create task.', 'error');
    }
  } catch (err) {
    console.error('Create error:', err);
    toggleLoadingState(false);
    showAlert('Network error: Failed to save task.', 'error');
  }
}

/**
 * Updates an existing todo (completion toggle or text edits) via PUT.
 * @param {number} id 
 * @param {Object} updates 
 */
async function apiUpdateTodo(id, updates) {
  try {
    toggleLoadingState(true);
    const response = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });

    const result = await response.json();
    toggleLoadingState(false);

    if (result.success) {
      // Update local item
      const index = todos.findIndex(t => t.id === id);
      if (index !== -1) {
        todos[index] = result.data;
      }
      
      renderTodoList();
      
      // Determine message depending on the operation
      if (updates.completed !== undefined) {
        if (updates.completed) {
          showAlert('✓ Task marked as completed!', 'success');
        } else {
          showAlert('Task set back to active.', 'warning');
        }
      } else {
        showAlert('✓ Task changes saved!', 'success');
      }
    } else {
      showAlert(result.message || 'Failed to update task.', 'error');
    }
  } catch (err) {
    console.error('Update error:', err);
    toggleLoadingState(false);
    showAlert('Network error: Failed to update task.', 'error');
  }
}

/**
 * Deletes a todo from server via DELETE.
 * @param {number} id 
 */
async function apiDeleteTodo(id) {
  try {
    toggleLoadingState(true);
    const response = await fetch(`${API_BASE_URL}/${id}`, {
      method: 'DELETE',
    });

    const result = await response.json();
    toggleLoadingState(false);

    if (result.success) {
      // Remove from local cache array
      todos = todos.filter(t => t.id !== id);
      renderTodoList();
      showAlert('🗑️ Task was deleted successfully.', 'success');
    } else {
      showAlert(result.message || 'Failed to delete task.', 'error');
    }
  } catch (err) {
    console.error('Delete error:', err);
    toggleLoadingState(false);
    showAlert('Network error: Failed to delete task.', 'error');
  }
}

// ============================================================================
// 4. UI Interaction & Render Utilities
// ============================================================================

/**
 * Toggles visibility of the loading bar.
 */
function toggleLoadingState(isLoading) {
  loadingBox.style.display = isLoading ? 'flex' : 'none';
}

/**
 * Dynamic timed alert banner.
 * @param {string} text - Message text
 * @param {string} type - 'success', 'warning', 'error'
 */
let alertTimer = null;
function showAlert(text, type) {
  // Clear any existing alert dismiss timer
  if (alertTimer) {
    clearTimeout(alertTimer);
  }

  messageBox.textContent = text;
  // Apply visual feedback classes
  messageBox.className = `alert-box alert-${type}`;
  messageBox.style.display = 'block';

  // Fade out alert after specified duration
  alertTimer = setTimeout(() => {
    messageBox.style.display = 'none';
  }, ALERT_TIMEOUT_MS);
}

/**
 * Escape HTML utilities to secure user strings and prevent XSS injection.
 */
function safeEscapeHTML(rawStr) {
  if (!rawStr) return '';
  return rawStr
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Helper to display human-readable dates for tasks.
 */
function formatTaskTime(isoDateString) {
  if (!isoDateString) return '';
  const date = new Date(isoDateString);
  const now = new Date();
  
  const isToday = date.toDateString() === now.toDateString();
  
  const options = { hour: '2-digit', minute: '2-digit' };
  const timeStr = date.toLocaleTimeString(undefined, options);
  
  if (isToday) {
    return `Today at ${timeStr}`;
  }
  
  const dateOptions = { month: 'short', day: 'numeric' };
  return `${date.toLocaleDateString(undefined, dateOptions)} at ${timeStr}`;
}

/**
 * Renders the local array of todos to the DOM.
 */
function renderTodoList() {
  todosListContainer.innerHTML = '';
  
  if (todos.length === 0) {
    emptyBox.style.display = 'flex';
  } else {
    emptyBox.style.display = 'none';

    // Sort: uncompleted first, then completed. Newest first inside those groups.
    const sortedTodos = [...todos].sort((a, b) => {
      if (a.completed !== b.completed) {
        return a.completed ? 1 : -1;
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    sortedTodos.forEach(todo => {
      const card = document.createElement('div');
      card.className = `todo-card ${todo.completed ? 'completed' : ''}`;
      
      const titleEscaped = safeEscapeHTML(todo.title);
      const descEscaped = safeEscapeHTML(todo.description);
      const formattedDate = formatTaskTime(todo.createdAt);

      const descriptionHTML = todo.description 
        ? `<p class="todo-desc">${descEscaped}</p>` 
        : '';

      card.innerHTML = `
        <div class="todo-checkbox-wrapper">
          <input 
            type="checkbox" 
            class="todo-checkbox" 
            aria-label="Toggle task completed"
            ${todo.completed ? 'checked' : ''}
          >
        </div>
        <div class="todo-content">
          <h3 class="todo-title">${titleEscaped}</h3>
          ${descriptionHTML}
          <span class="todo-date">📅 ${formattedDate}</span>
        </div>
        <div class="todo-actions">
          <button class="btn-icon btn-edit" title="Edit Task" aria-label="Edit Task">✏️</button>
          <button class="btn-icon btn-delete" title="Delete Task" aria-label="Delete Task">🗑️</button>
        </div>
      `;

      // Set up Checkbox Listener
      const checkbox = card.querySelector('.todo-checkbox');
      checkbox.addEventListener('change', () => {
        apiUpdateTodo(todo.id, { completed: checkbox.checked });
      });

      // Set up Edit button Listener
      const editBtn = card.querySelector('.btn-edit');
      editBtn.addEventListener('click', () => {
        openModalHandler(todo.id, todo.title, todo.description);
      });

      // Set up Delete button Listener
      const deleteBtn = card.querySelector('.btn-delete');
      deleteBtn.addEventListener('click', () => {
        if (confirm(`Are you sure you want to delete "${todo.title}"?`)) {
          apiDeleteTodo(todo.id);
        }
      });

      todosListContainer.appendChild(card);
    });
  }

  updateStatsIndicators();
}

/**
 * Updates numerical dashboards and stats.
 */
function updateStatsIndicators() {
  const totalCount = todos.length;
  const completedCount = todos.filter(t => t.completed).length;
  const pendingCount = totalCount - completedCount;

  statTotalVal.textContent = totalCount;
  statCompleteVal.textContent = completedCount;
  statPendingVal.textContent = pendingCount;
}

// ============================================================================
// 5. Modal Controllers
// ============================================================================

/**
 * Opens edit modal with prefilled data.
 */
function openModalHandler(id, title, description) {
  editingTodoId = id;
  editTitleInput.value = title;
  editDescInput.value = description || '';
  
  editModal.style.display = 'flex';
  editTitleInput.focus();
}

/**
 * Resets and closes modal.
 */
function closeModalHandler() {
  editingTodoId = null;
  editTitleInput.value = '';
  editDescInput.value = '';
  editModal.style.display = 'none';
}

/**
 * Triggered on save modal click.
 */
function saveModalHandler() {
  if (!editingTodoId) return;

  const newTitle = editTitleInput.value.trim();
  const newDesc = editDescInput.value.trim();

  if (newTitle === '') {
    showAlert('Task Title cannot be empty!', 'error');
    editTitleInput.focus();
    return;
  }

  apiUpdateTodo(editingTodoId, {
    title: newTitle,
    description: newDesc
  });

  closeModalHandler();
}

// ============================================================================
// 6. Action Listeners Registration
// ============================================================================

// Creates a new todo item on click
addBtn.addEventListener('click', () => {
  const title = todoTitleInput.value.trim();
  const desc = todoDescInput.value.trim();

  if (title === '') {
    showAlert('Task Title is required to add a task!', 'warning');
    todoTitleInput.focus();
    return;
  }

  apiCreateTodo(title, desc);
});

// Creates a new todo item on pressing enter key inside title input
todoTitleInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') {
    addBtn.click();
  }
});

// Modal close action hooks
closeModalBtn.addEventListener('click', closeModalHandler);
cancelBtn.addEventListener('click', closeModalHandler);
saveBtn.addEventListener('click', saveModalHandler);

// Close modal if clicked outer overlay backdrop
editModal.addEventListener('click', (e) => {
  if (e.target === editModal) {
    closeModalHandler();
  }
});

// Handle escape key to close modal
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && editModal.style.display === 'flex') {
    closeModalHandler();
  }
});

// ============================================================================
// 7. App Initializing
// ============================================================================
document.addEventListener('DOMContentLoaded', () => {
  console.log('✓ TaskFlow Frontend client application loaded.');
  fetchTodosFromServer();
});
