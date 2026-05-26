# TaskFlow — Modern Full-Stack Todo Application 🎯

TaskFlow is a modern, high-performance, and visually stunning Todo web application built with a lightweight backend framework (**Hono**) and a clean, modular, vanilla frontend (**HTML, CSS, and JS**). 

The app features a custom glassmorphic theme, responsive mobile-friendly layouts, dashboard statistics, dynamic alerts, and asynchronous CRUD networking using the native Fetch API.

---

## 📁 Project Structure

```text
todo-app/
│
├── backend/
│   ├── src/
│   │   ├── index.js          # Core HTTP API Server
│   │   ├── routes/
│   │   │   └── todo.js       # CRUD Router (GET, POST, PUT, DELETE)
│   │   └── data/
│   │       └── todos.js      # In-Memory Array Database (seed data & actions)
│   │
│   ├── package.json          # Node dependencies (hono, @hono/node-server, nodemon)
│   └── .env                  # Environment Variables (PORT=4000)
│
├── frontend/
│   ├── index.html            # UI skeleton with 'Outfit' Google Font
│   ├── style.css             # Custom glassmorphic styling, animations, & variables
│   └── script.js             # AJAX Fetch API controllers and modal actions
│
└── README.md                 # Setup Guide and API Documentation (this file)
```

---

## 🚀 Setup & Execution Guide (Step-by-Step)

Follow these simple instructions to launch the application on your computer:

### Part 1: Starting the Hono Backend API Server

1. **Open VS Code** in the root workspace folder (`c:\SOWMYA\todo list`).
2. **Open the Integrated Terminal** inside VS Code:
   * Press **Ctrl + `** (or **Cmd + `** on macOS).
   * Or select **Terminal > New Terminal** from the top menu.
3. **Navigate to the backend directory** by running:
   ```bash
   cd backend
   ```
4. **Install all required dependencies**:
   ```bash
   npm install
   ```
   *This downloads `hono`, `@hono/node-server`, and the development tool `nodemon`.*
5. **Start the API Server** in development mode:
   ```bash
   npm run dev
   ```
   *This starts the server on port `4000` with auto-restart enabled. You will see server startup logs in the console.*

---

### Part 2: Starting the Frontend UI

Since the frontend is built using standard HTML5/CSS3/ES6, it can be viewed in the browser directly. For a professional hot-reloading development experience, follow these steps:

1. **Install the Live Server extension** in VS Code:
   * Click on the **Extensions icon** on the left sidebar (or press **Ctrl + Shift + X**).
   * Search for **"Live Server"** (by *Ritwick Dey*).
   * Click the blue **Install** button.
2. **Launch the Index Page**:
   * In the VS Code explorer tab, open the `frontend` folder.
   * Right-click on [index.html](file:///c:/SOWMYA/todo%20list/frontend/index.html) and select **"Open with Live Server"**.
3. **Enjoy the app!** Your browser will open the webpage automatically (typically at `http://127.0.0.1:5500/frontend/index.html`).

*Note: You can also open the `frontend/index.html` file by double-clicking it directly from your file manager. CORS is enabled globally, so the API queries will succeed.*

---

## 📡 RESTful API Documentation

Our backend exposes the following endpoints on `http://localhost:4000`:

| HTTP Method | Endpoint | Description | Sample Request Body | Response Code |
| :--- | :--- | :--- | :--- | :--- |
| **GET** | `/todos` | Retrieve all todo tasks | *None* | `200 OK` |
| **GET** | `/todos/:id` | Retrieve a single task by ID | *None* | `200 OK` / `404 Not Found` |
| **POST** | `/todos` | Create a new task | `{ "title": "Buy groceries", "description": "Milk, eggs, apples" }` | `201 Created` / `400 Bad Request` |
| **PUT** | `/todos/:id` | Update task title, details, or completion | `{ "title": "New Title", "completed": true }` | `200 OK` / `400 Bad Request` / `404` |
| **DELETE** | `/todos/:id` | Permanently delete a task | *None* | `200 OK` / `404 Not Found` |

---

## 🔧 Troubleshooting

#### ⚠️ "Port 4000 is already in use"
If your port 4000 is locked by another process:
* **Windows (Command Prompt / PowerShell)**:
  ```powershell
  netstat -ano | findstr :4000
  # Take the PID from the right side and run:
  taskkill /PID <PID> /F
  ```
* **macOS / Linux (Terminal)**:
  ```bash
  lsof -i :4000
  # Take the PID and run:
  kill -9 <PID>
  ```

#### ⚠️ "Network error: Failed to fetch / Server is offline"
* Check your backend terminal to verify that nodemon is running without crashes.
* Open your browser console (F12 > Console) to inspect error details.
