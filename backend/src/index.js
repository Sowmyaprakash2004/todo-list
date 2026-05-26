/**
 * ============================================================================
 * MAIN SERVER FILE - INDEX.JS
 * ============================================================================
 * This is the entry point of the backend server. It sets up the Hono application,
 * adds middlewares (CORS for frontend communication), registers the API routes,
 * and starts the HTTP server on Port 4000.
 */

import { Hono } from 'hono';
import { serve } from '@hono/node-server';
import { cors } from 'hono/cors';
import todoRouter from './routes/todo.js';

// Initialize the Hono framework instance
const app = new Hono();

// Determine the port number: default to 4000 as requested
const PORT = parseInt(process.env.PORT || '4000', 10);

/**
 * CORS (Cross-Origin Resource Sharing) Middleware
 * Essential for allowing our vanilla HTML/JS frontend (which might be served
 * from a different port, e.g. 5500 via VS Code Live Server, or open directly
 * from local files) to securely request resources from our port 4000 API server.
 */
app.use('*', cors({
  origin: '*', // Allows requests from any origin. Suitable for development/local work.
  allowMethods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowHeaders: ['Content-Type'],
  credentials: true,
}));

/**
 * Base Health Check Route
 * Useful to verify if the server is running by visiting http://localhost:4000/
 */
app.get('/', (c) => {
  return c.json({
    success: true,
    message: 'Hono Todo API Server is active and running! 🚀',
    version: '1.0.0',
    endpoints: {
      todos: '/todos',
      health: '/'
    }
  }, 200);
});

/**
 * Mount Todo Routes
 * Registers the router module for all requests starting with /todos.
 * This mounts:
 * - GET /todos
 * - GET /todos/:id
 * - POST /todos
 * - PUT /todos/:id
 * - DELETE /todos/:id
 */
app.route('/todos', todoRouter);

/**
 * 404 Route Not Found Handler
 * Catches all requests to URLs that are not defined.
 */
app.notFound((c) => {
  return c.json({
    success: false,
    message: `The requested path [${c.req.path}] does not exist.`
  }, 404);
});

/**
 * Global Error Handler
 * Catches any unhandled exceptions thrown within routes or middlewares.
 */
app.onError((err, c) => {
  console.error('Unhandled Server Error:', err);
  return c.json({
    success: false,
    message: 'An unexpected server error occurred.',
    error: err.message
  }, 500);
});

// Start the HTTP server using @hono/node-server
console.log(`\n--------------------------------------------`);
console.log(`🌐 Server Starting...`);
console.log(`🔌 Listening on: http://localhost:${PORT}`);
console.log(`📝 CORS is configured for development`);
console.log(`--------------------------------------------\n`);

serve({
  fetch: app.fetch,
  port: PORT
});
