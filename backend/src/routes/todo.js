/**
 * ============================================================================
 * HONO API ROUTES - TODOS
 * ============================================================================
 * This file defines the RESTful endpoints for our todo resource.
 * It interfaces with our in-memory data store.
 * 
 * Endpoints:
 * - GET /         -> Retrieves all todos
 * - GET /:id      -> Retrieves a specific todo
 * - POST /        -> Creates a new todo
 * - PUT /:id      -> Updates a specific todo
 * - DELETE /:id   -> Deletes a specific todo
 */

import { Hono } from 'hono';
import * as db from '../data/todos.js';

const todoRouter = new Hono();

/**
 * 1. GET /todos
 * Retrieves all todo items.
 * Status: 200 OK
 */
todoRouter.get('/', (c) => {
  try {
    const list = db.getAllTodos();
    return c.json({
      success: true,
      message: 'Todos retrieved successfully.',
      data: list
    }, 200);
  } catch (error) {
    console.error('Error fetching todos:', error);
    return c.json({
      success: false,
      message: 'Server error occurred while retrieving todos.',
      error: error.message
    }, 500);
  }
});

/**
 * 2. GET /todos/:id
 * Retrieves a single todo by its ID.
 * Status: 200 OK or 404 Not Found or 400 Bad Request
 */
todoRouter.get('/:id', (c) => {
  try {
    const id = c.req.param('id');
    
    // Simple verification to ensure the path parameter is a valid number
    if (!id || isNaN(Number(id))) {
      return c.json({
        success: false,
        message: 'Invalid ID parameter. ID must be a numeric value.'
      }, 400);
    }

    const todo = db.getTodoById(id);

    if (!todo) {
      return c.json({
        success: false,
        message: `Todo item with ID ${id} was not found.`
      }, 404);
    }

    return c.json({
      success: true,
      message: 'Todo retrieved successfully.',
      data: todo
    }, 200);
  } catch (error) {
    console.error('Error getting todo by ID:', error);
    return c.json({
      success: false,
      message: 'Server error occurred while retrieving the todo.',
      error: error.message
    }, 500);
  }
});

/**
 * 3. POST /todos
 * Creates a new todo item.
 * Request Body: { title: string, description?: string }
 * Status: 201 Created or 400 Bad Request
 */
todoRouter.post('/', async (c) => {
  try {
    let body;
    try {
      body = await c.req.json();
    } catch (e) {
      return c.json({
        success: false,
        message: 'Invalid JSON request body.'
      }, 400);
    }

    // Title validation (Required)
    if (!body || !body.title || typeof body.title !== 'string' || body.title.trim() === '') {
      return c.json({
        success: false,
        message: 'Validation failed: "title" is a required string field and cannot be empty.'
      }, 400);
    }

    // Optional description validation
    if (body.description !== undefined && typeof body.description !== 'string') {
      return c.json({
        success: false,
        message: 'Validation failed: "description" must be a string value.'
      }, 400);
    }

    // Create the item
    const newTodo = db.createTodo({
      title: body.title,
      description: body.description
    });

    return c.json({
      success: true,
      message: 'Todo item created successfully.',
      data: newTodo
    }, 201);
  } catch (error) {
    console.error('Error creating todo:', error);
    return c.json({
      success: false,
      message: 'Server error occurred while creating the todo.',
      error: error.message
    }, 500);
  }
});

/**
 * 4. PUT /todos/:id
 * Updates an existing todo item.
 * Request Body: { title?: string, description?: string, completed?: boolean }
 * Status: 200 OK or 400 Bad Request or 404 Not Found
 */
todoRouter.put('/:id', async (c) => {
  try {
    const id = c.req.param('id');

    // ID validation
    if (!id || isNaN(Number(id))) {
      return c.json({
        success: false,
        message: 'Invalid ID parameter. ID must be a numeric value.'
      }, 400);
    }

    let body;
    try {
      body = await c.req.json();
    } catch (e) {
      return c.json({
        success: false,
        message: 'Invalid JSON request body.'
      }, 400);
    }

    // Ensure there is at least one field to update
    if (!body || (body.title === undefined && body.description === undefined && body.completed === undefined)) {
      return c.json({
        success: false,
        message: 'Validation failed: At least one field (title, description, or completed) must be provided for update.'
      }, 400);
    }

    // Optional field validations
    if (body.title !== undefined && (typeof body.title !== 'string' || body.title.trim() === '')) {
      return c.json({
        success: false,
        message: 'Validation failed: "title" cannot be empty and must be a string.'
      }, 400);
    }

    if (body.description !== undefined && typeof body.description !== 'string') {
      return c.json({
        success: false,
        message: 'Validation failed: "description" must be a string.'
      }, 400);
    }

    if (body.completed !== undefined && typeof body.completed !== 'boolean') {
      return c.json({
        success: false,
        message: 'Validation failed: "completed" must be a boolean value.'
      }, 400);
    }

    // Perform the update
    const updatedTodo = db.updateTodo(id, {
      title: body.title,
      description: body.description,
      completed: body.completed
    });

    if (!updatedTodo) {
      return c.json({
        success: false,
        message: `Todo item with ID ${id} was not found.`
      }, 404);
    }

    return c.json({
      success: true,
      message: 'Todo item updated successfully.',
      data: updatedTodo
    }, 200);
  } catch (error) {
    console.error('Error updating todo:', error);
    return c.json({
      success: false,
      message: 'Server error occurred while updating the todo.',
      error: error.message
    }, 500);
  }
});

/**
 * 5. DELETE /todos/:id
 * Deletes an existing todo item.
 * Status: 200 OK or 404 Not Found or 400 Bad Request
 */
todoRouter.delete('/:id', (c) => {
  try {
    const id = c.req.param('id');

    // ID validation
    if (!id || isNaN(Number(id))) {
      return c.json({
        success: false,
        message: 'Invalid ID parameter. ID must be a numeric value.'
      }, 400);
    }

    const wasDeleted = db.deleteTodo(id);

    if (!wasDeleted) {
      return c.json({
        success: false,
        message: `Todo item with ID ${id} was not found.`
      }, 404);
    }

    return c.json({
      success: true,
      message: `Todo item with ID ${id} has been deleted successfully.`
    }, 200);
  } catch (error) {
    console.error('Error deleting todo:', error);
    return c.json({
      success: false,
      message: 'Server error occurred while deleting the todo.',
      error: error.message
    }, 500);
  }
});

export default todoRouter;
