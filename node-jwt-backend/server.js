// server.js
require('dotenv').config();
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const cors = require("cors");
const getDb = require('./db');
const tokenBlacklist = new Set();

const app = express();
app.use(express.json());

const JWT_SECRET = process.env.JWT_SECRET || 'change_this_secret';
const TOKEN_EXPIRES_IN = process.env.TOKEN_EXPIRES_IN || '1h';

// Allow requests from Next.js frontend (http://localhost:3001)
app.use(cors({
  origin: "http://localhost:3001", 
  credentials: true
}));

/* ---------- Register ---------- */
app.post('/register', async (req, res) => {
  const { username, password, role } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username & password required' });

  const validRoles = ['customer','manager','admin'];
  const userRole = validRoles.includes(role) ? role : 'customer';

  const db = getDb();
  if (!db) return res.status(503).json({ error: 'DB not ready' });

  db.query('SELECT id FROM users WHERE username = ?', [username], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (results.length) return res.status(400).json({ error: 'User already exists' });

    try {
      const hashed = await bcrypt.hash(password, 10);
      db.query('INSERT INTO users (username, password, role) VALUES (?, ?, ?)', [username, hashed, userRole], (err, result) => {
        if (err) return res.status(500).json({ error: err.message });
        return res.json({ message: 'User created', userId: result.insertId, role: userRole });
      });
    } catch (e) {
      return res.status(500).json({ error: e.message });
    }
  });
});

/* ---------- Login ---------- */
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) return res.status(400).json({ error: 'username & password required' });

  const db = getDb();
  if (!db) return res.status(503).json({ error: 'DB not ready' });

  db.query('SELECT id, password, role FROM users WHERE username = ?', [username], async (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!results.length) return res.status(400).json({ error: 'Invalid credentials' });

    const user = results[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: 'Invalid credentials' });

    const token = jwt.sign({ id: user.id, username, role: user.role }, JWT_SECRET, { expiresIn: TOKEN_EXPIRES_IN });
    return res.json({ token });
  });
});

/* ---------- Logout ---------- */
app.post('/logout', authenticateToken, (req, res) => {
  tokenBlacklist.add(req.token); // add token to blacklist
  res.json({ message: 'Logged out successfully' });
});

/* ---------- Auth middleware ---------- */
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Token missing' });

  if (tokenBlacklist.has(token)) {
    return res.status(401).json({ error: 'Token has been logged out' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ error: 'Invalid or expired token' });
    req.user = user;
    req.token = token; // store token for logout
    next();
  });
}


/* ---------- Role-based middleware ---------- */
function authorizeRoles(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: Insufficient role' });
    }
    next();
  };
}

/* ---------- Protected routes ---------- */
app.get('/customer-dashboard', authenticateToken, authorizeRoles('customer','manager','admin'), (req, res) => {
  res.json({ message: 'Welcome to customer dashboard', user: req.user });
});

app.get('/manager-dashboard', authenticateToken, authorizeRoles('manager','admin'), (req, res) => {
  res.json({ message: 'Welcome to manager dashboard', user: req.user });
});

app.get('/admin-dashboard', authenticateToken, authorizeRoles('admin'), (req, res) => {
  res.json({ message: 'Welcome to admin dashboard', user: req.user });
});

/* ---------- Profile route (authenticated) ---------- */
app.get('/profile', authenticateToken, (req, res) => {
  const db = getDb();
  db.query('SELECT id, username, role, created_at FROM users WHERE id = ?', [req.user.id], (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!results.length) return res.status(404).json({ error: 'User not found' });
    return res.json({ user: results[0] });
  });
});

/* ---------- Public greeting route ---------- */
app.get('/', (req, res) => {
  const db = getDb();
  db.query('SELECT message FROM greetings LIMIT 1', (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: results[0].message });
  });
});

/* ---------- Start server ---------- */
app.listen(3000, () => {
  console.log('🚀 Server running on http://localhost:3000');
});
