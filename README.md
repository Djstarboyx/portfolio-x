# ⚡ TaskFlow — Modern Task Manager

A full-stack Todo app built with **HTML/CSS/JS** frontend and **Node.js** backend, featuring a REST API and real-time updates via Server-Sent Events (SSE).

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Start the server
```bash
npm start
```

### 3. Open in browser
```
http://localhost:3000
```

---

## 📁 Project Structure

```
todo-app/
├── server.js          ← Node.js + Express backend
├── public/
│   └── index.html     ← Frontend (HTML/CSS/JS)
├── package.json
└── README.md
```

---

## 🔌 REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/tasks` | Get all tasks (supports `?priority=high`, `?completed=true`, `?category=Work`) |
| GET | `/api/tasks/:id` | Get a single task |
| POST | `/api/tasks` | Create a new task |
| PATCH | `/api/tasks/:id` | Update a task |
| DELETE | `/api/tasks/:id` | Delete a task |
| DELETE | `/api/tasks` | Clear all completed tasks |
| GET | `/api/stats` | Get task statistics |
| GET | `/api/events` | SSE endpoint for real-time updates |

### Example: Create a task
```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Buy groceries","priority":"high","category":"Shopping"}'
```

---

## ⚡ Features

- ✅ **Full CRUD** — Create, Read, Update, Delete tasks
- 📡 **Real-time updates** — Server-Sent Events (SSE) for live sync across tabs
- 🎯 **Priorities** — High / Medium / Low with color coding
- 🏷️ **Categories** — General, Work, Personal, Shopping, Health, Finance
- 🔍 **Filters** — Filter by All, Pending, Completed, High Priority
- 📊 **Live Stats** — Total, Pending, Completed, High Priority counts
- 💾 **In-memory DB** — Swap with SQLite/MongoDB for persistence

---

## 🗄️ Adding a Real Database (Optional)

Replace the `tasks` array in `server.js` with **SQLite**:

```bash
npm install better-sqlite3
```

Then update server.js to use `better-sqlite3` for persistent storage.

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Node.js, Express.js
- **Real-time**: Server-Sent Events (SSE)
- **Storage**: In-memory (easily swappable with SQLite/MongoDB)
