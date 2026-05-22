# Azure Deployment

The Azure-ready deployment shape for this repository is:

- `frontend/`: Azure Static Web Apps builds the Vite app from this folder.
- `backend/`: Azure Container Apps or Azure App Service for Containers runs the FastAPI Docker image from this folder.
- Frontend API calls use `VITE_API_BASE_URL` at build time, so the frontend and backend can live on separate Azure host names.

## Frontend

Create an Azure Static Web App with:

- App location: `frontend`
- Build command: `npm run build`
- Output location: `dist`

Set these build environment variables before the frontend build:

```text
VITE_API_BASE_URL=https://<backend-public-host>
VITE_WEBSOCKET_BASE_URL=wss://<backend-public-host>
VITE_GOOGLE_MAPS_API_KEY=<browser-key>
```

`VITE_WEBSOCKET_BASE_URL` is optional when the WebSocket endpoint shares the backend origin. The Vite build copies `frontend/public/staticwebapp.config.json` to `dist/` so Vue history routes fall back to `index.html`.

## Backend

Build the backend image from the repository root and mount a private Kaggle API token as a Docker build secret:

```bash
docker build --secret id=kaggle_json,src=backend/kaggle.json -t mindful-creator-api ./backend
```

The image starts `startup.sh`, listens on `0.0.0.0:${PORT:-8000}`, exposes port `8000`, and provides health endpoints at `/health` and `/api/health`.

For Azure Container Apps:

- Enable external HTTP ingress.
- Set the ingress target port to `8000`.
- Point liveness/readiness probes at `/api/health` if probes are configured.

For Azure App Service for Containers, use the same image and set `WEBSITES_PORT=8000`.

Configure backend environment variables in Azure:

```text
PORT=8000
CORS_ORIGINS=https://<frontend-host>.azurestaticapps.net,https://<custom-frontend-domain>
DATABASE_URL=postgresql://<user>:<password>@<host>:5432/<database>?sslmode=require
YOUTUBE_API_KEY=<youtube-key>
```

`DATEBASE_PUBLIC_URL` and the `PGHOST`/`PGUSER`/`PGPASSWORD`/`PGDATABASE`/`PGPORT` variables are still accepted for older environments, but new Azure deployments should use `DATABASE_URL`.

If Azure Static Web Apps staging URLs need direct backend access, either list the exact staging origins in `CORS_ORIGINS` or set a narrow `CORS_ORIGIN_REGEX`.

## Deployment Checks

After both services are deployed:

1. Open the frontend URL directly on a nested Vue route such as `/relaxation` to confirm the Static Web Apps fallback is working.
2. Check the backend health endpoint at `/api/health`.
3. Confirm browser requests from the frontend go to `VITE_API_BASE_URL` and are accepted by CORS.
4. Exercise YouTube analysis, copyright watermarking, ratings, and the memory game because they cover the major API families.

The memory game Docker build still expects the existing Kaggle-backed meme image flow in `backend/Dockerfile`. Create a private `backend/kaggle.json` from `backend/kaggle.json.example`, pass it to the build as the `kaggle_json` secret, and keep the same secret mount in the Azure build pipeline. Verify that the `meme_fetch` table and image files are available before exposing that route.
