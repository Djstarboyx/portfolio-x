const express = require('express');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// --- In-memory "database" (replace with SQLite/MongoDB for production) ---
let tasks = [
  { id: uuidv4(), title: 'Welcome to TaskFlow!', description: 'Your tasks will appear here.', priority: 'medium', completed: false, createdAt: new Date().toISOString(), category: 'General' },
  { id: uuidv4(), title: 'Try adding a new task', description: 'Use the form above to create tasks.', priority: 'high', completed: false, createdAt: new Date().toISOString(), category: 'General' },
];

// SSE clients for real-time updates
let clients = [];

function sendSSE(data) {
  clients.forEach(client => {
    client.res.write(`data: ${JSON.stringify(data)}\n\n`);
  });
}

// --- REST API Routes ---

// GET all tasks
app.get('/api/tasks', (req, res) => {
  const { category, priority, completed } = req.query;
  let filtered = [...tasks];
  if (category) filtered = filtered.filter(t => t.category === category);
  if (priority) filtered = filtered.filter(t => t.priority === priority);
  if (completed !== undefined) filtered = filtered.filter(t => t.completed === (completed === 'true'));
  res.json({ success: true, count: filtered.length, tasks: filtered });
});

// GET single task
app.get('/api/tasks/:id', (req, res) => {
  const task = tasks.find(t => t.id === req.params.id);
  if (!task) return res.status(404).json({ success: false, error: 'Task not found' });
  res.json({ success: true, task });
});

// POST create task
app.post('/api/tasks', (req, res) => {
  const { title, description = '', priority = 'medium', category = 'General' } = req.body;
  if (!title || title.trim() === '') {
    return res.status(400).json({ success: false, error: 'Title is required' });
  }
  const task = {
    id: uuidv4(),
    title: title.trim(),
    description: description.trim(),
    priority,
    category,
    completed: false,
    createdAt: new Date().toISOString(),
  };
  tasks.unshift(task);
  sendSSE({ type: 'TASK_CREATED', task });
  res.status(201).json({ success: true, task });
});

// PATCH update task
app.patch('/api/tasks/:id', (req, res) => {
  const index = tasks.findIndex(t => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ success: false, error: 'Task not found' });
  tasks[index] = { ...tasks[index], ...req.body, id: tasks[index].id, createdAt: tasks[index].createdAt };
  sendSSE({ type: 'TASK_UPDATED', task: tasks[index] });
  res.json({ success: true, task: tasks[index] });
});

// DELETE task
app.delete('/api/tasks/:id', (req, res) => {
  const index = tasks.findIndex(t => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ success: false, error: 'Task not found' });
  const [deleted] = tasks.splice(index, 1);
  sendSSE({ type: 'TASK_DELETED', id: deleted.id });
  res.json({ success: true, message: 'Task deleted' });
});

// DELETE all completed tasks
app.delete('/api/tasks', (req, res) => {
  const before = tasks.length;
  tasks = tasks.filter(t => !t.completed);
  sendSSE({ type: 'TASKS_CLEARED' });
  res.json({ success: true, removed: before - tasks.length });
});

// GET stats
app.get('/api/stats', (req, res) => {
  const total = tasks.length;
  const completed = tasks.filter(t => t.completed).length;
  const pending = total - completed;
  const byPriority = { high: 0, medium: 0, low: 0 };
  tasks.forEach(t => { if (byPriority[t.priority] !== undefined) byPriority[t.priority]++; });
  res.json({ success: true, stats: { total, completed, pending, byPriority } });
});

// SSE endpoint for real-time updates
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  const clientId = uuidv4();
  clients.push({ id: clientId, res });
  res.write(`data: ${JSON.stringify({ type: 'CONNECTED', clientId })}\n\n`);

  req.on('close', () => {
    clients = clients.filter(c => c.id !== clientId);
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`\n🚀 TaskFlow server running at http://localhost:${PORT}`);
  console.log(`📡 REST API available at http://localhost:${PORT}/api`);
  console.log(`⚡ Real-time SSE at http://localhost:${PORT}/api/events\n`);
});
