## Huha Chat MVP Backend

Express + Supabase backend for the Huha Health chat MVP. Provides endpoints for chat responses, session management, and conversion tracking.

### Tech Stack
- Node.js + Express
- Supabase (Postgres)
- Deployed on Railway or Vercel (Node server)

### Environment Variables
Create a `.env` file (or set variables in your hosting dashboard):

```
PORT=5000
SUPABASE_URL=your_supabase_project_url
SUPABASE_ANON_KEY=your_supabase_anon_or_service_role_key
```

Note: For server-side workloads, prefer a service role key in secure environments. Do NOT expose service keys to the frontend.

### Install & Run

```
npm install
npm run dev
```

### Deploy

#### Railway
1. Push this repo to GitHub
2. Create a Railway project and connect the repository
3. Set environment variables
4. Railway will run `npm start` automatically

#### Vercel (as Node Server)
1. Use the Node.js preset (Server)
2. Set env vars in Vercel
3. Ensure the project uses `npm start` and listens on `process.env.PORT`

### Endpoints

- `GET /health` — health check
- `POST /session/start` — start a new session
  - Body: `{ user_profile?: object, pathway?: string }`
  - Returns: `{ session_id }`
- `POST /chat/message` — send a user message, receive bot reply and nudges
  - Body: `{ session_id?: string, message: string }`
  - Returns: `{ session_id, reply, nudges, matched_faq }`
- `POST /conversion` — log a conversion event
  - Body: `{ session_id: string, action: string }`
  - Returns: `{ ok: true }`

### Data Model (Supabase SQL)
See `supabase/schema.sql` and `supabase/seed.sql`.

### Framer Integration (example)

```js
const sendMessage = async (message) => {
  const res = await fetch("https://YOUR-DEPLOYED-URL/chat/message", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ session_id, message })
  });
  const data = await res.json();
  // Update your chat UI with data.reply and data.nudges
};
```

### Nudging Logic (MVP)
Static per-category suggestions inferred from matched FAQ category, with universal fallbacks after multiple interactions.

### License
MIT

