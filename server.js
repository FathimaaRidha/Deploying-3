const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(cors());
app.use(express.json());

const EVENTS_FILE = path.join(__dirname, 'data', 'events.json');

// Helper: Read events from file
function readEvents() {
  try {
    const data = fs.readFileSync(EVENTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch (error) {
    return []; // return empty array if file missing or corrupted
  }
}

// Helper: Write events to file
function writeEvents(events) {
  fs.writeFileSync(EVENTS_FILE, JSON.stringify(events, null, 2));
}

// GET /api/events - Get all events
app.get('/api/events', (req, res) => {
  const events = readEvents();
  res.json(events);
});

// POST /api/events - Create new event
app.post('/api/events', (req, res) => {
  const { title, description, date, location, maxAttendees } = req.body;

  // Validate required fields
  if (!title || !date || !location || !maxAttendees) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  if (typeof maxAttendees !== 'number' || maxAttendees <= 0) {
    return res.status(400).json({ error: 'maxAttendees must be a positive number' });
  }

  const newEvent = {
    eventId: 'EVT-' + Date.now(),
    title,
    description: description || '',
    date,
    location,
    maxAttendees,
    currentAttendees: 0,
    status: 'upcoming',
  };

  const events = readEvents();
  events.push(newEvent);
  writeEvents(events);

  res.status(201).json(newEvent);
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
