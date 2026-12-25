# IUG Book Exchange

A web application for students at the Islamic University of Gaza (IUG) to browse, list, and exchange university textbooks, backed by Supabase (Auth, PostgreSQL, Storage) and containerized with Docker.

## Tech Stack
- Frontend: HTML5, Tailwind CSS, Vanilla JavaScript (ES Modules)
- Backend / BaaS: Supabase (Auth, Database, Storage)
- Containerization & CI: Multi-stage Dockerfile (Nginx Alpine), Docker Compose, GitHub Actions

## Configuration
- Update `js/supabase-client.js` with your Supabase project URL and public `anon` key (never commit a `service_role` key).
- Ensure the `book-photos` storage bucket exists and is set to public, and that `profiles`, `books`, and `feedback` tables are created.
- In Supabase Auth settings, set **Site URL** and **Redirect URLs** to your deployment origin.

## Build and Run with Docker
```bash
docker build -t iug-book-exchange:latest .
docker run -d --name iug-book-exchange -p 8080:80 iug-book-exchange:latest