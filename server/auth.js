import { Router } from 'express';
import bcrypt from 'bcryptjs';
import db from './db.js';

const router = Router();

// Returns the cleaned-up email and password, or an error message.
function readCredentials(body) {
  const { email, password } = body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string') {
    return { error: 'Email and password are required.' };
  }
  return { email: email.trim().toLowerCase(), password };
}

// Starts a fresh session, so an old session ID can't be reused after login.
function logIn(req, user) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) return reject(err);
      req.session.userId = user.id;
      resolve();
    });
  });
}

router.post('/signup', async (req, res) => {
  const { email, password, error } = readCredentials(req.body);
  if (error) return res.status(400).json({ error });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'Please enter a valid email.' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Password must be at least 8 characters.' });
  }
  // bcrypt ignores everything after 72 bytes, so don't accept longer passwords.
  if (bcrypt.truncates(password)) {
    return res.status(400).json({ error: 'Password is too long.' });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  let user;
  try {
    user = db
      .prepare('INSERT INTO users (email, password_hash) VALUES (?, ?) RETURNING id, email')
      .get(email, passwordHash);
  } catch (err) {
    if (err.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      return res.status(409).json({ error: 'An account with that email already exists.' });
    }
    throw err;
  }

  await logIn(req, user);
  res.status(201).json({ user });
});

router.post('/login', async (req, res) => {
  const { email, password, error } = readCredentials(req.body);
  if (error) return res.status(400).json({ error });

  const row = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  const matches = row && (await bcrypt.compare(password, row.password_hash));
  if (!matches) {
    return res.status(401).json({ error: 'Wrong email or password.' });
  }

  await logIn(req, row);
  res.json({ user: { id: row.id, email: row.email } });
});

router.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    res.json({ ok: true });
  });
});

// user is null when nobody is logged in.
router.get('/me', (req, res) => {
  const user = req.session.userId
    ? db.prepare('SELECT id, email FROM users WHERE id = ?').get(req.session.userId)
    : null;
  res.json({ user: user ?? null });
});

export default router;
