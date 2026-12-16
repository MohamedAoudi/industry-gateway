# Frontend

Run `npm run dev` for local development. API requests default to
`http://localhost:8000/api` in development.

Run `npm run build` to generate the production files in `dist`, then upload
the contents of `dist` to the web server. Vite loads `.env.production` for
this command; `.envheber` is not loaded automatically. The production API
origin is `https://airip.aidsmo.org`, which must serve the Laravel `/api`
routes and `/storage` files over HTTPS.

For a different backend, set `VITE_API_BASE_URL` to its public HTTPS origin
(without `/api`) before building. Vite embeds these values at build time;
changing the backend `.env` does not update an already built frontend.
Without an explicit origin, production API requests use `/api` on the
frontend's own origin.
