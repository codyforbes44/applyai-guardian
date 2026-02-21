
# Architect Codex AI — Deployment Control Panel

A dark, terminal-aesthetic web dashboard for managing and monitoring your Codex AI infrastructure via REST APIs.

---

## Pages & Layout

### Sidebar Navigation (always visible)
- Dark sidebar with monospace branding "CODEX AI"
- Links: Dashboard, Deployments, Workers, Logs, New Deployment
- Collapsible to icon-only mini mode

### 1. Dashboard (Home)
- **System overview cards**: Total deployments, active workers, GPU utilization, uptime
- **Recent activity feed**: Latest deployment events and alerts
- **Health status indicators**: Green/yellow/red dots for each subsystem (Terraform, Helm, Master, Workers)

### 2. Deployments List & Status
- Table showing all deployments with columns: ID, status (running/failed/completed), started at, duration, triggered by
- Color-coded status badges (green = running, red = failed, amber = deploying)
- Click a row to expand inline details: Terraform plan summary, Helm release info, error messages
- Filter by status, search by ID

### 3. Worker Management
- Card grid showing each worker: GPU index, status, memory usage, uptime
- Actions per worker: Restart, Stop, View Logs
- Visual GPU assignment map showing which workers are on which GPUs
- Bulk actions: restart all, stop all

### 4. Live Logs Viewer
- Terminal-style log viewer with dark background and monospace green/white text
- Dropdown to select log source: Master, Worker GPU 0, Worker GPU 1, etc.
- Auto-scroll with pause button
- Search/filter within logs
- Log level highlighting (ERROR in red, WARN in yellow, INFO in white)

### 5. Trigger New Deployment
- Form with configuration options: environment (staging/production), GPU count, auto-scaling toggle
- "Deploy" button with confirmation dialog warning about HIGH-RISK and cloud costs
- Deployment progress stepper showing the 10 steps from your script
- Real-time status updates as the deployment proceeds

---

## Design
- **Dark terminal aesthetic**: Near-black backgrounds (#0a0a0a), monospace fonts, green accent color (#00ff88)
- Subtle scan-line or grid texture for the ops/hacker feel
- Glowing status indicators and pulsing animations for active processes
- All data tables use monospace font with tight spacing

## Data
- All panels fetch from your existing REST APIs
- Configurable API base URL (set once in settings)
- Loading skeletons and error states for all API calls
- Auto-refresh with configurable polling interval
