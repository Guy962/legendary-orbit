# Jarvis Backend (prototype)

Minimal Express backend for the Jarvis MVP.

Quick start (from project root):

```bash
cd backend
npm install
npm run start
```

Endpoints:
- `POST /auth/signup` {email,password,role?}
- `POST /auth/login` {email,password}
- `POST /chat` {message} (requires `Authorization: Bearer <token>`)

This is a prototype using a simple JSON file store (`data/users.json`). Replace with Postgres/Supabase for production.
