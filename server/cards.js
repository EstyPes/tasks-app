import { Router } from 'express';
import { cleanName, requireLogin } from './boards.js';
import db from './db.js';

const router = Router();

// Every card route needs a logged-in user.
router.use(requireLogin);

const MAX_TITLE_LENGTH = 200;
const TITLE_ERROR = `Card title must be 1 to ${MAX_TITLE_LENGTH} characters.`;
// Also used for other people's lists and cards, so nobody can find out which ones exist.
const LIST_NOT_FOUND = 'List not found.';
const CARD_NOT_FOUND = 'Card not found.';

// A card belongs to a user through its list, and the list through its board.
const USERS_LISTS = `
  SELECT lists.id FROM lists
  JOIN boards ON boards.id = lists.board_id
  WHERE boards.user_id = ?`;

router.post('/lists/:listId/cards', (req, res) => {
  const { listId } = req.params;
  const title = cleanName(req.body?.title, MAX_TITLE_LENGTH);
  if (!title) return res.status(400).json({ error: TITLE_ERROR });

  const list = db
    .prepare(`SELECT id FROM lists WHERE id = ? AND id IN (${USERS_LISTS})`)
    .get(listId, req.session.userId);
  if (!list) return res.status(404).json({ error: LIST_NOT_FOUND });

  const card = db
    .prepare('INSERT INTO cards (list_id, title) VALUES (?, ?) RETURNING id, title')
    .get(list.id, title);
  res.status(201).json({ card });
});

router.patch('/cards/:id', (req, res) => {
  const title = cleanName(req.body?.title, MAX_TITLE_LENGTH);
  if (!title) return res.status(400).json({ error: TITLE_ERROR });

  const card = db
    .prepare(
      `UPDATE cards SET title = ?
       WHERE id = ? AND list_id IN (${USERS_LISTS})
       RETURNING id, title`
    )
    .get(title, req.params.id, req.session.userId);
  if (!card) return res.status(404).json({ error: CARD_NOT_FOUND });
  res.json({ card });
});

router.delete('/cards/:id', (req, res) => {
  const result = db
    .prepare(`DELETE FROM cards WHERE id = ? AND list_id IN (${USERS_LISTS})`)
    .run(req.params.id, req.session.userId);
  if (result.changes === 0) return res.status(404).json({ error: CARD_NOT_FOUND });
  res.json({ ok: true });
});

export default router;
