const express = require('express');
const cors = require('cors');
const db = require('./db'); // Import SQLite DB helper
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.get('/', (req, res) => {
    const hasUrl = !!process.env.SUPABASE_URL;
    const hasKey = !!process.env.SUPABASE_KEY;
    res.send(`Jadwal Kuliah API is running! Env Check: URL=${hasUrl}, KEY=${hasKey}`);
});

// --- Auth Routes ---
app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;

    try {
        const user = await db.findUser(username, password);
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        const { password: _, ...userWithoutPassword } = user;
        res.json({ user: userWithoutPassword, token: 'mock-token-' + user.id });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/auth/register', async (req, res) => {
    const { username, password } = req.body;

    try {
        const newUser = await db.createUser(username, password);
        const { password: _, ...userWithoutPassword } = newUser;
        res.json({ message: 'User registered successfully', user: userWithoutPassword });
    } catch (error) {
        return res.status(400).json({ error: error.message });
    }
});

// --- Schedule Routes ---
app.get('/api/schedules', async (req, res) => {
    const { user_id } = req.query;
    try {
        const schedules = await db.getSchedules(user_id);
        res.json(schedules);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/schedules', async (req, res) => {
    const { user_id, course_name, room, lecturer, day, start_time, end_time, type } = req.body;

    if (!user_id || !course_name || !day) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        const newSchedule = await db.createSchedule({
            user_id, course_name, room, lecturer, day, start_time, end_time, type
        });
        res.json({ message: 'Schedule added', schedule: newSchedule });
    } catch (error) {
        return res.status(500).json({ error: 'Failed to add schedule' });
    }
});

app.delete('/api/schedules/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.deleteSchedule(id);
        res.json({ message: 'Schedule deleted' });
    } catch (error) {
        return res.status(404).json({ error: error.message });
    }
});

// --- Task Routes ---
app.get('/api/tasks', async (req, res) => {
    const { user_id } = req.query;
    try {
        const tasks = await db.getTasks(user_id);
        // SQLite stores booleans as 0/1, convert to boolean for frontend
        const formattedTasks = tasks.map(t => ({ ...t, completed: !!t.completed }));
        res.json(formattedTasks);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/tasks', async (req, res) => {
    const { user_id, title, course, date, priority, notes } = req.body;

    if (!user_id || !title) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    try {
        const newTask = await db.createTask({
            user_id, title, course, date, priority, notes
        });
        res.json({ message: 'Task added', task: newTask });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
});

app.patch('/api/tasks/:id', async (req, res) => {
    const { id } = req.params;
    const updates = req.body;
    try {
        const updatedTask = await db.updateTask(id, updates);
        res.json({ message: 'Task updated', task: updatedTask });
    } catch (error) {
        return res.status(404).json({ error: error.message });
    }
});

app.delete('/api/tasks/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await db.deleteTask(id);
        res.json({ message: 'Task deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Start Server
if (require.main === module) {
    app.listen(port, () => {
        console.log(`Server running on port ${port}`);
    });
}

module.exports = app;
