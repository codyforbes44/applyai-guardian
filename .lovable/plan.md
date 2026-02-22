

# Connect Control Panel to Real REST API

## Overview
Refactor the control panel to fetch live data from your REST API endpoints, with a Settings page to configure the API base URL, and graceful fallback to mock data when the API is unreachable.

## Expected API Contract

The control panel will expect these endpoints from your backend:

```text
GET  {BASE_URL}/api/overview        -> SystemOverview
GET  {BASE_URL}/api/activity        -> ActivityEvent[]
GET  {BASE_URL}/api/deployments     -> Deployment[]
GET  {BASE_URL}/api/workers         -> Worker[]
GET  {BASE_URL}/api/logs?source=... -> LogEntry[]
POST {BASE_URL}/api/deployments     -> { id, status } (trigger new deployment)
POST {BASE_URL}/api/workers/{id}/restart -> { ok }
POST {BASE_URL}/api/workers/{id}/stop    -> { ok }
```

All responses should return JSON matching the existing TypeScript types already defined in `src/lib/api.ts`.

## Changes

### 1. Refactor `src/lib/api.ts` -- API service functions
- Keep all existing types and mock data unchanged
- Add async functions: `fetchOverview()`, `fetchActivity()`, `fetchDeployments()`, `fetchWorkers()`, `fetchLogs(source?)`, `triggerDeployment(config)`, `restartWorker(id)`, `stopWorker(id)`
- Each function tries the real API first; if the base URL is empty or the request fails, it falls back to mock data and shows a toast warning
- Use the existing `apiFetch` helper (already reads base URL from localStorage)

### 2. Create `src/pages/Settings.tsx` -- API configuration page
- Input field for the REST API base URL (saved to localStorage)
- "Test Connection" button that calls `GET /api/overview` and shows success/failure
- Add a "Settings" link (gear icon) to the sidebar

### 3. Update `src/pages/Dashboard.tsx` -- use React Query
- Replace direct `mockOverview` / `mockActivity` imports with `useQuery` calls to `fetchOverview()` and `fetchActivity()`
- Add loading skeletons and error states
- Auto-refresh every 30 seconds via `refetchInterval`

### 4. Update `src/pages/Deployments.tsx` -- use React Query
- Replace `mockDeployments` with `useQuery` for `fetchDeployments()`
- Add loading/error states
- Auto-refresh every 15 seconds

### 5. Update `src/pages/Workers.tsx` -- use React Query + mutations
- Replace `mockWorkers` with `useQuery` for `fetchWorkers()`
- Wire Restart/Stop buttons to `useMutation` calls to `restartWorker(id)` / `stopWorker(id)`
- Auto-refresh every 10 seconds

### 6. Update `src/pages/Logs.tsx` -- use React Query
- Replace `generateMockLogs` with `useQuery` for `fetchLogs(source)`
- Poll every 3 seconds (replaces the current `setInterval` mock streaming)
- Append new logs to existing state for streaming feel

### 7. Update `src/pages/NewDeployment.tsx` -- use mutation
- Replace simulated step interval with `useMutation` calling `POST /api/deployments`
- Poll deployment status to update the step progress in real time
- Fall back to simulated steps if API is not configured

### 8. Update sidebar and routing
- Add Settings route `/settings` in `App.tsx`
- Add Settings link in `AppSidebar.tsx`

## Technical Details

- **React Query** is already installed -- all data fetching will use `useQuery` / `useMutation` for caching, refetching, and error handling
- **Mock fallback**: When `API_BASE_URL` is empty or a request fails, functions return mock data so the app always works for demo purposes
- **No backend needed from Lovable**: The app calls your external REST API directly from the browser (CORS must be enabled on your API server)
- All existing types (`Deployment`, `Worker`, `LogEntry`, etc.) remain unchanged -- your API just needs to return data matching those shapes

