# back-end

Beginner backend in **Node.js + Express.js**, built from the Complete Backend
Development Notes (Lecture 1: backend basics, Lecture 2: connecting React
with Express).

## What this server does

- Frontend = what you see. Backend = what happens. Database = what you store.
- The browser (client) sends an HTTP request, Express receives it, and sends
  back an HTTP response — text, HTML, or JSON.
- `GET` = read, `POST` = create, `PUT` = update, `DELETE` = remove.

## Quick start

```bash
npm install
cp .env.example .env   # optional — defaults work without it
npm start              # runs: node index.js
# or, for auto-restart while you edit:
npm run dev            # runs: nodemon index.js
```

Open http://localhost:4000 in your browser.

## Routes

| Route | What it returns |
| --- | --- |
| `GET /` | `Hello World!` |
| `GET /twitter` | `Welcome to Twitter` |
| `GET /login` | `<h1>Please Login</h1>` (HTML) |
| `GET /youtube` | `<h2>Chai Aur Code</h2>` (HTML) |
| `GET /github` | Sample GitHub profile as JSON |
| `GET /api/jokes` | 3 jokes as JSON — the Lecture 2 API |
| `GET /api/user` | `{ "name": "Divit", "age": 21, "course": "B.Tech" }` |
| `GET /health` | `{ "status": "ok" }` — for hosting health checks |

Test them with curl, for example:

```bash
curl http://localhost:4000/
curl http://localhost:4000/api/jokes
curl http://localhost:4000/github
```

## How the code works — the sequence to remember

```
IMPORT express
  ↓
CREATE APP  (const app = express())
  ↓
DEFINE PORT (process.env.PORT || 4000)
  ↓
CREATE ROUTE (app.get('/', (req, res) => { ... }))
  ↓
SEND RESPONSE (res.send() for text/HTML, res.json() for JSON)
  ↓
START SERVER (app.listen(port, ...))
```

- `req` = the request coming in from the client. `res` = the response going back.
- `res.send()` sends text or HTML. `res.json()` sends JSON and sets
  `Content-Type: application/json` automatically.
- Every Express route path starts with `/` — `app.get('/login', ...)` is
  correct, `app.get('login', ...)` is not.
- In a basic setup, changing `index.js` needs a server restart
  (`Ctrl + C`, then `npm start`). `npm run dev` uses nodemon, which restarts
  automatically when a file changes.

## Environment variables and security

- `dotenv` loads variables from a `.env` file into `process.env`.
- `PORT` comes from the environment, with `4000` as the fallback:
  `const port = process.env.PORT || 4000;`
- `.env` is in `.gitignore` and is **never** pushed to GitHub. Copy
  `.env.example` to `.env` and put your own values there.
- `node_modules` is also ignored — anyone can reinstall it with `npm install`
  from `package.json` and `package-lock.json`.

## Connecting a React frontend (Lecture 2)

React (Vite) usually runs on http://localhost:5173 and Express on
http://localhost:4000 — different ports, so different origins. The browser
blocks cross-origin reads unless the backend allows it (CORS) or the request
goes through a dev proxy.

This server does both sides of the story:

1. **CORS** — `cors` is enabled for `FRONTEND_URL`
   (default `http://localhost:5173`). In production, set `FRONTEND_URL` to your
   deployed frontend origin. Do not allow every origin in production,
   especially with cookies/credentials.
2. **Vite proxy (frontend side, for local dev)** — in the frontend's
   `vite.config.js`:

```js
server: {
  proxy: {
    '/api': { target: 'http://localhost:3000', changeOrigin: true },
  },
}
```

Then React calls the relative path `axios.get('/api/jokes')` and Vite forwards
it to the backend — the browser only sees one origin, so no CORS error.
Note: the Vite proxy is a dev-server feature only. In production, serve the
built frontend from the backend, use a reverse proxy (e.g. Nginx), or enable
proper CORS on the API.

React fetching pattern used with this API:

```jsx
const [jokes, setJokes] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState("");

useEffect(() => {
  async function loadJokes() {
    try {
      const response = await axios.get("/api/jokes");
      setJokes(response.data);
    } catch (err) {
      setError("Could not load jokes from the server.");
    } finally {
      setLoading(false);
    }
  }
  loadJokes();
}, []);
```

Always handle the three states — data, loading, error — and always give list
items a stable `key` (`key={joke.id}`) when rendering with `.map()`.

## Mongoose models — e-commerce and hospital

The notes' models live in `models/`, in the modular folder structure from
the lecture:

```
models/
├── ecommerce/
│   ├── user.model.js       # User → users
│   ├── category.model.js   # Category → categories
│   ├── product.model.js    # Product → products
│   └── order.model.js      # Order → orders (+ embedded orderItems)
└── hospital-management/
    ├── hospital.model.js       # Hospital → hospitals
    ├── doctor.model.js         # Doctor → doctors
    ├── patient.model.js        # Patient → patients
    └── medical_record.model.js # MedicalRecord → medicalrecords
```

- **Schema vs Model:** a Schema is the blueprint (fields, types, rules like
  `required`, `unique`, `enum`, `default`, `lowercase`, `timestamps`).
  A Model is built from a Schema and is what you use to insert, read, update
  and delete documents. Mongoose turns the model name into a lowercase
  plural collection name: `User` → `users`, `Category` → `categories`.
- **Referencing:** `Product.category` and `Order.customer` store another
  document's `ObjectId` with `ref: "Category"` / `ref: "User"`.
  Use `.populate("category")` to replace the stored ID with the full
  document. Referencing is for independent things (User, Product, Category,
  Hospital, Doctor). A doctor's `worksIn` is an *array* of hospital
  references — one doctor can work in many hospitals.
- **Embedding:** `Order.orderItems` embeds a sub-schema inside the order —
  the items belong to that order and are read with it.
- **Price snapshot:** each order item also stores `productName` and
  `priceAtPurchase`, so the order still shows what the customer actually
  paid even if the seller later changes the product price.
- **Passwords:** always store a hash, never plain text.
- The notes use ES modules (`import`/`export`); this repo uses CommonJS
  (`require`/`module.exports`) to match `index.js` — the schemas are the
  same either way.

### Connecting to MongoDB

```bash
cp .env.example .env   # then set your real MONGODB_URI in .env
npm start
```

`db.js` connects only when `MONGODB_URI` is set. Without it, the server
still starts and the plain routes work — it just logs
"No MONGODB_URI set — running without a database connection."

### Checking the models without a database

Mongoose validation runs in memory, so this proves the schemas work with
no MongoDB running:

```bash
npm test   # runs: node scripts/validate-models.js
```

It checks 14 things: valid/invalid users, lowercase emails, the gender
enum, a valid order with 2 items, collection names, and timestamps.

## Deployment

1. Push to GitHub (see the Git commands in this README's history, or the
   notes: `git add .` → `git commit` → `git push`).
2. On Render / Railway / similar: connect this repo, build command
   `npm install`, start command `npm start`.
3. Add environment variables in the hosting dashboard (`PORT` is usually
   assigned by the platform — this code already reads `process.env.PORT`).
4. Every push to `main` can auto-deploy (CI/CD): code → commit → push →
   GitHub → platform deploys automatically.

## Files

| File | What it is |
| --- | --- |
| `index.js` | The whole server: routes, JSON APIs, CORS, port, listen |
| `db.js` | Optional MongoDB connection (only when `MONGODB_URI` is set) |
| `models/` | Mongoose schemas: e-commerce (User, Category, Product, Order) and hospital (Hospital, Doctor, Patient, MedicalRecord) |
| `scripts/validate-models.js` | Offline model checks — run with `npm test`, no database needed |
| `package.json` | Project config, dependencies, `start` / `dev` / `test` scripts |
| `package-lock.json` | Exact dependency versions for consistent installs |
| `.env.example` | Example config — copy to `.env`, never commit a real `.env` |
| `.gitignore` | Tells Git to ignore `node_modules` and `.env` |

## Source lectures

- Complete Backend Development Notes — Node.js, Express.js & Deployment
  (YouTube: https://youtu.be/fFHyqhmnVfs)
- Connecting React Frontend with Node.js & Express Backend
  (jokes API, `useState`/`useEffect`, Axios vs Fetch, CORS, Vite proxy)

Note: the GitHub profile in `/github` is sample data from the lecture, not
live GitHub account information.
