import { Router } from 'express';
import { cleanName, requireLogin } from './boards.js';
import db from './db.js';

const router = Router();

// Every list route needs a logged-in user.
router.use(requireLogin);

const NAME_ERROR = 'List name must be 1 to 100 characters.';
// Also used for other people's boards and lists, so nobody can find out which ones exist.
const BOARD_NOT_FOUND = 'Board not found.';
const LIST_NOT_FOUND = 'List not found.';

function ownsBoard(userId, boardId) {
  return Boolean(
    db.prepare('SELECT id FROM boards WHERE id = ? AND user_id = ?').get(boardId, userId)
  );
}

router.get('/boards/:boardId/lists', (req, res) => {
  const { boardId } = req.params;
  if (!ownsBoard(req.session.userId, boardId)) {
    return res.status(404).json({ error: BOARD_NOT_FOUND });
  }
  const lists = db
    .prepare('SELECT id, name FROM lists WHERE board_id = ? ORDER BY id')
    .all(boardId);
  const cards = db
    .prepare(
      `SELECT cards.id, cards.title, cards.list_id FROM cards
       JOIN lists ON lists.id = cards.list_id
       WHERE lists.board_id = ? ORDER BY cards.id`
    )
    .all(boardId);

  // Put each card inside its list, so the page can load everything in one request.
  for (const list of lists) {
    list.cards = cards
      .filter((card) => card.list_id === list.id)
      .map(({ id, title }) => ({ id, title }));
  }
  res.json({ lists });
});

router.post('/boards/:boardId/lists', (req, res) => {
  const { boardId } = req.params;
  const name = cleanName(req.body?.name);
  if (!name) return res.status(400).json({ error: NAME_ERROR });
  if (!ownsBoard(req.session.userId, boardId)) {
    return res.status(404).json({ error: BOARD_NOT_FOUND });
  }

  const list = db
    .prepare('INSERT INTO lists (board_id, name) VALUES (?, ?) RETURNING id, name')
    .get(boardId, name);
  res.status(201).json({ list: { ...list, cards: [] } }); // a new list has no cards yet
});

// A list belongs to a user through its board, so these only touch lists on the user's boards.
router.patch('/lists/:id', (req, res) => {
  const name = cleanName(req.body?.name);
  if (!name) return res.status(400).json({ error: NAME_ERROR });

  const list = db
    .prepare(
      `UPDATE lists SET name = ?
       WHERE id = ? AND board_id IN (SELECT id FROM boards WHERE user_id = ?)
       RETURNING id, name`
    )
    .get(name, req.params.id, req.session.userId);
  if (!list) return res.status(404).json({ error: LIST_NOT_FOUND });
  res.json({ list });
});

router.delete('/lists/:id', (req, res) => {
  const result = db
    .prepare(
      `DELETE FROM lists
       WHERE id = ? AND board_id IN (SELECT id FROM boards WHERE user_id = ?)`
    )
    .run(req.params.id, req.session.userId);
  if (result.changes === 0) return res.status(404).json({ error: LIST_NOT_FOUND });
  res.json({ ok: true });
});

export default router;
