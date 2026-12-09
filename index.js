// 1. Load environment variables from .env (if present)
//    Must come first, before reading process.env.PORT below.
require('dotenv').config();

// 2. Import Express (and CORS, for the React frontend in Lecture 2)
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./db'); // optional MongoDB — see db.js

// 3. Create the Express application
const app = express();

// Allow the React dev server to read API responses in the browser.
// In production, set FRONTEND_URL to your deployed frontend origin.
// Default is the Vite dev server: http://localhost:5173
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  })
);

// Parse JSON bodies (needed for POST / PUT routes you add later)
app.use(express.json());

// 4. Define the port: use PORT from .env / hosting platform, else 4000
const port = process.env.PORT || 4000;

// 5. Sample data (in-memory, for learning — not from MongoDB yet)
const githubData = {
  login: 'hiteshchoudhary',
  id: 11613311,
  public_repos: 75,
  followers: 15000,
};

const jokes = [
  { id: 1, title: 'A joke', content: 'This is a joke' },
  { id: 2, title: 'Another joke', content: 'This is another joke' },
  { id: 3, title: 'Third joke', content: 'This is a third joke' },
];

// 6. Home route — GET /
app.get('/', (req, res) => {
  res.send('Hello World!');
});

// 7. Twitter route — GET /twitter
app.get('/twitter', (req, res) => {
  res.send('Welcome to Twitter');
});

// 8. Login route — GET /login (sends HTML, not plain text)
app.get('/login', (req, res) => {
  res.send('<h1>Please Login</h1>');
});

// 9. YouTube route — GET /youtube
app.get('/youtube', (req, res) => {
  res.send('<h2>Chai Aur Code</h2>');
});

// 10. GitHub JSON route — GET /github
//     res.json() sends JSON and sets Content-Type: application/json
app.get('/github', (req, res) => {
  res.json(githubData);
});

// 11. Jokes API — GET /api/jokes (Lecture 2: React + Express)
//     Namespaced under /api so it never collides with frontend page routes.
app.get('/api/jokes', (req, res) => {
  res.json(jokes);
});

// 12. User API — GET /api/user
app.get('/api/user', (req, res) => {
  res.json({ name: 'Divit', age: 21, course: 'B.Tech' });
});

// 13. Health check — GET /health (useful for Render / hosting platforms)
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 14. 404 handler — anything not matched above
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found', path: req.path });
});

// 15. Start the server — it keeps listening for incoming requests.
//     Connect to MongoDB first if MONGODB_URI is set; a failed
//     connection is logged, not fatal, so the plain routes still work.
app.listen(port, async () => {
  console.log(`Server running on port ${port}`);
  try {
    await connectDB();
  } catch (err) {
    console.log('MongoDB connection failed — running without a database:', err.message);
  }
});
