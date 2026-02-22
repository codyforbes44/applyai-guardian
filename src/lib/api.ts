// API service layer with mock data fallbacks

export function setApiBaseUrl(url: string) {
  localStorage.setItem("codex_api_base_url", url);
}

export function getApiBaseUrl() {
  return localStorage.getItem("codex_api_base_url") || "";
}

async function apiFetch<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const baseUrl = getApiBaseUrl();
  if (!baseUrl) throw new Error("API base URL not configured");
  const res = await fetch(`${baseUrl}${endpoint}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// ─── Types ──────────────────────────────────────────

export type DeploymentStatus = "running" | "failed" | "completed" | "deploying";
export type WorkerStatus = "active" | "idle" | "error" | "stopped";
export type LogLevel = "INFO" | "WARN" | "ERROR" | "DEBUG";
export type HealthStatus = "healthy" | "degraded" | "down";

export interface Deployment {
  id: string;
  status: DeploymentStatus;
  startedAt: string;
  duration: string;
  triggeredBy: string;
  environment: string;
  terraformSummary?: string;
  helmRelease?: string;
  errorMessage?: string;
}

export interface Worker {
  id: string;
  gpuIndex: number;
  status: WorkerStatus;
  memoryUsage: number;
  memoryTotal: number;
  uptime: string;
  model: string;
}

export interface LogEntry {
  timestamp: string;
  level: LogLevel;
  source: string;
  message: string;
}

export interface SystemOverview {
  totalDeployments: number;
  activeWorkers: number;
  gpuUtilization: number;
  uptime: string;
  health: {
    terraform: HealthStatus;
    helm: HealthStatus;
    master: HealthStatus;
    workers: HealthStatus;
  };
}

export interface ActivityEvent {
  id: string;
  type: "deployment" | "alert" | "worker" | "system";
  message: string;
  timestamp: string;
}

// ─── Mock Data ──────────────────────────────────────

export const mockOverview: SystemOverview = {
  totalDeployments: 47,
  activeWorkers: 6,
  gpuUtilization: 78,
  uptime: "14d 7h 32m",
  health: {
    terraform: "healthy",
    helm: "healthy",
    master: "healthy",
    workers: "degraded",
  },
};

export const mockActivity: ActivityEvent[] = [
  { id: "1", type: "deployment", message: "Deployment #047 completed successfully", timestamp: "2 min ago" },
  { id: "2", type: "alert", message: "GPU 3 memory usage exceeded 90%", timestamp: "12 min ago" },
  { id: "3", type: "worker", message: "Worker GPU-2 restarted automatically", timestamp: "28 min ago" },
  { id: "4", type: "system", message: "Helm chart v2.4.1 applied to production", timestamp: "1h ago" },
  { id: "5", type: "deployment", message: "Deployment #046 triggered by CI/CD", timestamp: "3h ago" },
  { id: "6", type: "alert", message: "Terraform state lock released", timestamp: "4h ago" },
];

export const mockDeployments: Deployment[] = [
  { id: "DEP-047", status: "running", startedAt: "2025-02-21 14:32:00", duration: "12m", triggeredBy: "ci/cd", environment: "production", terraformSummary: "3 added, 1 changed, 0 destroyed", helmRelease: "codex-ai-v2.4.1" },
  { id: "DEP-046", status: "completed", startedAt: "2025-02-21 11:15:00", duration: "8m 24s", triggeredBy: "manual", environment: "staging", terraformSummary: "1 added, 2 changed, 0 destroyed", helmRelease: "codex-ai-v2.4.0" },
  { id: "DEP-045", status: "failed", startedAt: "2025-02-20 22:45:00", duration: "3m 12s", triggeredBy: "ci/cd", environment: "production", errorMessage: "Terraform apply failed: resource quota exceeded on GPU node pool" },
  { id: "DEP-044", status: "completed", startedAt: "2025-02-20 16:00:00", duration: "9m 51s", triggeredBy: "manual", environment: "staging", terraformSummary: "0 added, 1 changed, 1 destroyed", helmRelease: "codex-ai-v2.3.9" },
  { id: "DEP-043", status: "completed", startedAt: "2025-02-20 09:30:00", duration: "7m 03s", triggeredBy: "schedule", environment: "production", terraformSummary: "2 added, 0 changed, 0 destroyed", helmRelease: "codex-ai-v2.3.8" },
];

export const mockWorkers: Worker[] = [
  { id: "W-0", gpuIndex: 0, status: "active", memoryUsage: 14.2, memoryTotal: 24, uptime: "14d 7h", model: "A100" },
  { id: "W-1", gpuIndex: 1, status: "active", memoryUsage: 18.7, memoryTotal: 24, uptime: "14d 7h", model: "A100" },
  { id: "W-2", gpuIndex: 2, status: "active", memoryUsage: 11.3, memoryTotal: 24, uptime: "2d 4h", model: "A100" },
  { id: "W-3", gpuIndex: 3, status: "error", memoryUsage: 22.8, memoryTotal: 24, uptime: "0d 0h", model: "A100" },
  { id: "W-4", gpuIndex: 4, status: "idle", memoryUsage: 2.1, memoryTotal: 24, uptime: "14d 7h", model: "A100" },
  { id: "W-5", gpuIndex: 5, status: "active", memoryUsage: 16.5, memoryTotal: 24, uptime: "14d 7h", model: "A100" },
];

const logMessages = [
  { level: "INFO" as LogLevel, message: "Model checkpoint loaded successfully" },
  { level: "INFO" as LogLevel, message: "Processing batch 1247/5000" },
  { level: "WARN" as LogLevel, message: "Memory pressure detected on GPU 3 — 95% utilization" },
  { level: "ERROR" as LogLevel, message: "CUDA OOM on worker W-3, attempting recovery..." },
  { level: "INFO" as LogLevel, message: "Heartbeat OK — all workers responding" },
  { level: "DEBUG" as LogLevel, message: "gRPC channel to worker W-2 reconnected" },
  { level: "INFO" as LogLevel, message: "Inference latency p99: 142ms" },
  { level: "WARN" as LogLevel, message: "Terraform state drift detected in module 'gpu_pool'" },
  { level: "INFO" as LogLevel, message: "Helm release codex-ai-v2.4.1 applied" },
  { level: "ERROR" as LogLevel, message: "Worker W-3 health check failed — 3 consecutive misses" },
];

export function generateMockLogs(count: number, source?: string): LogEntry[] {
  const sources = ["master", "worker-gpu-0", "worker-gpu-1", "worker-gpu-2", "worker-gpu-3"];
  return Array.from({ length: count }, (_, i) => {
    const msg = logMessages[i % logMessages.length];
    const ts = new Date(Date.now() - (count - i) * 2000);
    return {
      timestamp: ts.toISOString().replace("T", " ").slice(0, 19),
      level: msg.level,
      source: source || sources[Math.floor(Math.random() * sources.length)],
      message: msg.message,
    };
  });
}

export const DEPLOYMENT_STEPS = [
  "Validate configuration",
  "Authenticate cloud provider",
  "Initialize Terraform",
  "Plan infrastructure changes",
  "Apply Terraform changes",
  "Build container images",
  "Push to registry",
  "Initialize Helm",
  "Deploy Helm chart",
  "Verify deployment health",
];

// ─── API Service Functions (with mock fallback) ─────

let mockFallbackWarned = false;

function warnMockFallback() {
  if (!mockFallbackWarned) {
    mockFallbackWarned = true;
    console.warn("[Codex] Using mock data — configure API base URL in Settings");
  }
}

export async function fetchOverview(): Promise<SystemOverview> {
  try {
    return await apiFetch<SystemOverview>("/api/overview");
  } catch {
    warnMockFallback();
    return mockOverview;
  }
}

export async function fetchActivity(): Promise<ActivityEvent[]> {
  try {
    return await apiFetch<ActivityEvent[]>("/api/activity");
  } catch {
    warnMockFallback();
    return mockActivity;
  }
}

export async function fetchDeployments(): Promise<Deployment[]> {
  try {
    return await apiFetch<Deployment[]>("/api/deployments");
  } catch {
    warnMockFallback();
    return mockDeployments;
  }
}

export async function fetchWorkers(): Promise<Worker[]> {
  try {
    return await apiFetch<Worker[]>("/api/workers");
  } catch {
    warnMockFallback();
    return mockWorkers;
  }
}

export async function fetchLogs(source?: string): Promise<LogEntry[]> {
  try {
    const query = source && source !== "all" ? `?source=${source}` : "";
    return await apiFetch<LogEntry[]>(`/api/logs${query}`);
  } catch {
    warnMockFallback();
    return generateMockLogs(20, source === "all" ? undefined : source);
  }
}

export async function triggerDeployment(config: {
  environment: string;
  gpuCount: string;
  autoScaling: boolean;
}): Promise<{ id: string; status: string }> {
  return apiFetch("/api/deployments", {
    method: "POST",
    body: JSON.stringify(config),
  });
}

export async function restartWorker(id: string): Promise<{ ok: boolean }> {
  return apiFetch(`/api/workers/${id}/restart`, { method: "POST" });
}

export async function stopWorker(id: string): Promise<{ ok: boolean }> {
  return apiFetch(`/api/workers/${id}/stop`, { method: "POST" });
}

export async function testConnection(): Promise<boolean> {
  try {
    await apiFetch<SystemOverview>("/api/overview");
    return true;
  } catch {
    return false;
  }
}
