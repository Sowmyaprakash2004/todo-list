/**
 * ============================================================================
 * IN-MEMORY ARRAY DATABASE - TODOS
 * ============================================================================
 * This file acts as our data access layer (DAL). It stores todos in an in-memory
 * array, meaning that if the server restarts, the data will revert to the default
 * seed values. In production, this would be replaced with a real database connector
 * (like PostgreSQL, MongoDB, or SQLite).
 */

// Initial seed data for the application
let todos = [
  {
    id: 1,
    title: 'Welcome to the Todo App! 👋',
    description: 'This is a sample task to get you started. You can toggle completion, edit, or delete it.',
    completed: false,
    createdAt: new Date().toISOString()
  },
  {
    id: 2,
    title: 'Explore the Hono backend APIs 🚀',
    description: 'Check out backend/src/routes/todo.js to see how routes are organized and handled.',
    completed: true,
    createdAt: new Date(Date.now() - 3600000).toISOString() // 1 hour ago
  }
];

// Tracks the next available numeric ID for new todo items
let nextId = 3;

/**
 * Retrieves all todos currently in the database.
 * @returns {Array} List of all todo objects
 */
export const getAllTodos = () => {
  return todos;
};

/**
 * Finds a single todo item by its unique ID.
 * @param {number|string} id - The ID of the todo to retrieve
 * @returns {Object|null} The matching todo object, or null if not found
 */
export const getTodoById = (id) => {
  const numericId = parseInt(id, 10);
  return todos.find(todo => todo.id === numericId) || null;
};

/**
 * Creates a new todo item and inserts it into the database.
 * @param {Object} todoData - Data transfer object for creation
 * @param {string} todoData.title - The title of the task
 * @param {string} [todoData.description] - An optional description of the task
 * @returns {Object} The newly created todo object with id and createdAt fields
 */
export const createTodo = (todoData) => {
  const newTodo = {
    id: nextId++,
    title: todoData.title.trim(),
    description: todoData.description ? todoData.description.trim() : '',
    completed: false,
    createdAt: new Date().toISOString()
  };
  todos.push(newTodo);
  return newTodo;
};

/**
 * Updates an existing todo item in the database.
 * @param {number|string} id - The ID of the todo to update
 * @param {Object} updates - Fields to be modified
 * @param {string} [updates.title] - New title
 * @param {string} [updates.description] - New description
 * @param {boolean} [updates.completed] - Completion state
 * @returns {Object|null} The updated todo object, or null if not found
 */
export const updateTodo = (id, updates) => {
  const numericId = parseInt(id, 10);
  const todoIndex = todos.findIndex(todo => todo.id === numericId);
  
  if (todoIndex === -1) {
    return null;
  }

  // Merging existing todo properties with updates if they are defined
  if (updates.title !== undefined) {
    todos[todoIndex].title = updates.title.trim();
  }
  if (updates.description !== undefined) {
    todos[todoIndex].description = updates.description.trim();
  }
  if (updates.completed !== undefined) {
    todos[todoIndex].completed = !!updates.completed;
  }

  return todos[todoIndex];
};

/**
 * Deletes a todo item from the database.
 * @param {number|string} id - The ID of the todo to delete
 * @returns {boolean} True if successfully deleted, false if the item was not found
 */
export const deleteTodo = (id) => {
  const numericId = parseInt(id, 10);
  const todoIndex = todos.findIndex(todo => todo.id === numericId);
  
  if (todoIndex === -1) {
    return false;
  }

  todos.splice(todoIndex, 1);
  return true;
};
