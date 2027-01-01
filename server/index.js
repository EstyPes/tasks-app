import express from 'express';
import session from 'express-session';
import authRoutes from './auth.js';
import boardRoutes from './boards.js';
import listRoutes from './lists.js';
import cardRoutes from './cards.js';

const { SESSION_SECRET, PORT = 3001 } = process.env;
if (!SESSION_SECRET) {
  throw new Error('SESSION_SECRET is missing. Copy .env.example to .env and set it.');
}

const app = express();

app.use(express.json());
app.use(
  session({
    secret: SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true, // JavaScript in the browser can't read the cookie
      sameSite: 'lax', // other websites can't send it with their POST requests
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    },
  })
);

app.use('/api', authRoutes);
app.use('/api/boards', boardRoutes);
app.use('/api', listRoutes); // has both /boards/:boardId/lists and /lists/:id
app.use('/api', cardRoutes); // has both /lists/:listId/cards and /cards/:id

// Express knows this is the error handler because it has four parameters.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status ?? 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    error: status >= 500 ? 'Something went wrong. Please try again.' : 'Invalid request.',
  });
});

app.listen(PORT, (err) => {
  if (err) throw err;
  console.log(`Server running on http://localhost:${PORT}`);
});
