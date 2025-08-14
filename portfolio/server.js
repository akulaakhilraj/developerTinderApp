const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const DATA_DIR = path.join(__dirname, 'data');
const PUBLIC_DIR = path.join(__dirname, 'public');

function ensureDirectoriesExist() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function appendJsonLine(filePath, record) {
  const line = JSON.stringify(record) + '\n';
  fs.appendFile(filePath, line, (err) => {
    if (err) {
      console.error('Failed to write to', filePath, err);
    }
  });
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

ensureDirectoriesExist();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));

app.use(express.static(PUBLIC_DIR));

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.post('/api/signup', (req, res) => {
  const name = (req.body.name || '').toString().trim();
  const email = (req.body.email || '').toString().trim().toLowerCase();

  if (!email) {
    return res.status(400).json({ ok: false, error: 'Email is required' });
  }
  if (!isValidEmail(email)) {
    return res.status(400).json({ ok: false, error: 'Email is invalid' });
  }

  const record = {
    type: 'signup',
    name: name.slice(0, 200),
    email,
    createdAt: new Date().toISOString(),
    ip: req.ip,
    userAgent: req.get('user-agent') || '',
  };

  appendJsonLine(path.join(DATA_DIR, 'signups.jsonl'), record);
  res.json({ ok: true, message: 'Thanks for signing up!' });
});

app.post('/api/contact', (req, res) => {
  const name = (req.body.name || '').toString().trim();
  const email = (req.body.email || '').toString().trim().toLowerCase();
  const subject = (req.body.subject || '').toString().trim();
  const message = (req.body.message || '').toString().trim();

  if (!name) {
    return res.status(400).json({ ok: false, error: 'Name is required' });
  }
  if (!email || !isValidEmail(email)) {
    return res.status(400).json({ ok: false, error: 'A valid email is required' });
  }
  if (!message) {
    return res.status(400).json({ ok: false, error: 'Message is required' });
  }

  const record = {
    type: 'contact',
    name: name.slice(0, 200),
    email,
    subject: subject.slice(0, 200),
    message: message.slice(0, 6000),
    createdAt: new Date().toISOString(),
    ip: req.ip,
    userAgent: req.get('user-agent') || '',
  };

  appendJsonLine(path.join(DATA_DIR, 'contacts.jsonl'), record);
  res.json({ ok: true, message: 'Thanks for reaching out!' });
});

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});