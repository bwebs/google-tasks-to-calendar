require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { getAuthUrl, handleCallback, getClient } = require('./auth');
const { google } = require('googleapis');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Auth Routes
app.get('/auth/google', (req, res) => {
  const url = getAuthUrl();
  res.redirect(url);
});

app.get('/auth/google/callback', async (req, res) => {
  const { code } = req.query;
  try {
    await handleCallback(code);
    res.redirect(`${process.env.FRONTEND_URL}?auth=success`);
  } catch (error) {
    console.error('Error authenticating', error);
    res.status(500).send('Authentication failed');
  }
});

app.get('/api/auth/status', (req, res) => {
    // Simple check if we have credentials set
    const client = getClient();
    if (client.credentials && client.credentials.access_token) {
        res.json({ isAuthenticated: true });
    } else {
        res.json({ isAuthenticated: false });
    }
});

// Proxy to Google Tasks API
app.get('/api/tasks', async (req, res) => {
    try {
        const client = getClient();
        const tasks = google.tasks({ version: 'v1', auth: client });

        const taskLists = await tasks.tasklists.list();
        const taskListId = taskLists.data.items[0].id;

        const response = await tasks.tasks.list({
            tasklist: taskListId,
            showCompleted: false,
            showHidden: false,
        });

        res.json(response.data.items || []);
    } catch (error) {
        console.error('Error fetching tasks', error);
        res.status(500).json({ error: 'Failed to fetch tasks' });
    }
});

app.post('/api/tasks', async (req, res) => {
    const { title, notes } = req.body;
    try {
        const client = getClient();
        const tasks = google.tasks({ version: 'v1', auth: client });

        const taskLists = await tasks.tasklists.list();
        const taskListId = taskLists.data.items[0].id;

        const response = await tasks.tasks.insert({
            tasklist: taskListId,
            requestBody: {
                title: title,
                notes: notes
            }
        });
        res.json(response.data);
    } catch (error) {
         console.error('Error creating task', error);
         res.status(500).json({ error: 'Failed to create task' });
    }
});


if (require.main === module) {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
}

module.exports = app;
