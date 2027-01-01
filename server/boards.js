import { Router } from 'express';
import db from './db.js';

const router = Router();

// The client has a matching list in client/src/colors.js.
const COLORS = ['blue', 'green', 'purple', 'red', 'orange', 'pink'];

// Every new board starts with these lists.
const STARTER_LISTS = ['To Do', 'Doing', 'Done'];

// Stops the request if nobody is logged in. Also used in lists.js and cards.js.
export function requireLogin(req, res, next) {
  if (!req.session.userId) return res.status(401).json({ error: 'Please log in.' });
  next();
}

// Every board route needs a logged-in user.
router.use(requireLogin);

// Returns the trimmed name, or null if it isn't valid. Also used in lists.js and cards.js.
export function cleanName(name, maxLength = 100) {
  if (typeof name !== 'string') return null;
  const trimmed = name.trim();
  return trimmed.length >= 1 && trimmed.length <= maxLength ? trimmed : null;
}

const NAME_ERROR = 'Board name must be 1 to 100 characters.';
// Also used for other people's boards, so nobody can find out which ones exist.
const NOT_FOUND = 'Board not found.';

router.get('/', (req, res) => {
  const boards = db
    .prepare('SELECT id, name, color FROM boards WHERE user_id = ? ORDER BY id')
    .all(req.session.userId);
  res.json({ boards });
});

// A transaction saves everything or nothing, so a board can't end up with only some of its lists.
const createBoard = db.transaction((userId, name) => {
  const board = db
    .prepare('INSERT INTO boards (user_id, name) VALUES (?, ?) RETURNING id, name, color')
    .get(userId, name);
  const addList = db.prepare('INSERT INTO lists (board_id, name) VALUES (?, ?)');
  for (const listName of STARTER_LISTS) addList.run(board.id, listName);
  return board;
});

router.post('/', (req, res) => {
  const name = cleanName(req.body?.name);
  if (!name) return res.status(400).json({ error: NAME_ERROR });

  const board = createBoard(req.session.userId, name);
  res.status(201).json({ board });
});

router.get('/:id', (req, res) => {
  const board = db
    .prepare('SELECT id, name, color FROM boards WHERE id = ? AND user_id = ?')
    .get(req.params.id, req.session.userId);
  if (!board) return res.status(404).json({ error: NOT_FOUND });
  res.json({ board });
});

// Changes the name, the color, or both.
router.patch('/:id', (req, res) => {
  const { name, color } = req.body ?? {};
  if (name === undefined && color === undefined) {
    return res.status(400).json({ error: 'Send a name or a color to change.' });
  }
  const newName = name === undefined ? null : cleanName(name);
  if (name !== undefined && !newName) return res.status(400).json({ error: NAME_ERROR });
  if (color !== undefined && !COLORS.includes(color)) {
    return res.status(400).json({ error: 'Please pick one of the available colors.' });
  }

  // COALESCE keeps the old value when the new one is null.
  const board = db
    .prepare(
      `UPDATE boards SET name = COALESCE(?, name), color = COALESCE(?, color)
       WHERE id = ? AND user_id = ? RETURNING id, name, color`
    )
    .get(newName, color ?? null, req.params.id, req.session.userId);
  if (!board) return res.status(404).json({ error: NOT_FOUND });
  res.json({ board });
});

router.delete('/:id', (req, res) => {
  const result = db
    .prepare('DELETE FROM boards WHERE id = ? AND user_id = ?')
    .run(req.params.id, req.session.userId);
  if (result.changes === 0) return res.status(404).json({ error: NOT_FOUND });
  res.json({ ok: true });
});

export default router;
