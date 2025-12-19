
We have a good amount of documentation on this project on the ./docs folder. Please read through them when necessary, and always review the docs/index.md file before starting a new feature so you know at least which docs are available.

## Development Environment Setup

### Starting Services

1. **Start SurrealDB** (must be running first):
   ```bash
   docker compose -f docker-compose.dev.yml up -d surrealdb
   ```

2. **Start API backend**:
   ```bash
   source $HOME/.local/bin/env && uv run run_api.py
   ```

3. **Start background worker** (optional, for async tasks):
   ```bash
   source $HOME/.local/bin/env && uv run --env-file .env surreal-commands-worker --import-modules commands
   ```

4. **Start frontend**:
   ```bash
   cd frontend && npm run dev
   ```

### Restarting Services After Config Changes

When you modify `.env` or other configuration, services must be restarted to pick up changes:

1. **Kill existing processes** (API often holds onto the port):
   ```bash
   lsof -ti :5055 | xargs kill -9 2>/dev/null  # Kill API on port 5055
   pkill -f "next dev"                          # Kill frontend
   pkill -f "surreal-commands-worker"           # Kill worker
   ```

2. **Restart services** in order: API first, then worker, then frontend.

3. **Hard refresh browser** (Cmd+Shift+R) to clear cached API responses.

### Stopping All Services

```bash
make stop-all
```

Or manually:
```bash
pkill -f "next dev"
pkill -f "surreal-commands-worker"
pkill -f "uvicorn"
docker stop open-notebook-surrealdb-1
```

