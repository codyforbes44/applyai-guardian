import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { mockOverview, mockActivity, type HealthStatus } from "@/lib/api";
import { Activity, Cpu, HardDrive, Clock, Server, GitBranch, Shield, Users } from "lucide-react";

function HealthDot({ status }: { status: HealthStatus }) {
  const colors: Record<HealthStatus, string> = {
    healthy: "bg-primary glow-green",
    degraded: "bg-warning glow-amber",
    down: "bg-destructive glow-red",
  };
  return (
    <div className={`h-2.5 w-2.5 rounded-full ${colors[status]} animate-pulse-glow`} />
  );
}

function ActivityIcon({ type }: { type: string }) {
  const icons: Record<string, typeof Activity> = {
    deployment: GitBranch,
    alert: Shield,
    worker: Cpu,
    system: Server,
  };
  const Icon = icons[type] || Activity;
  return <Icon className="h-3.5 w-3.5 text-muted-foreground" />;
}

const stats = [
  { label: "Total Deployments", value: mockOverview.totalDeployments, icon: HardDrive },
  { label: "Active Workers", value: mockOverview.activeWorkers, icon: Users },
  { label: "GPU Utilization", value: `${mockOverview.gpuUtilization}%`, icon: Cpu },
  { label: "Uptime", value: mockOverview.uptime, icon: Clock },
];

const healthEntries = Object.entries(mockOverview.health) as [string, HealthStatus][];

export default function Dashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-foreground">System Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-1">Real-time infrastructure overview</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="bg-card border-border">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                  <p className="text-2xl font-bold text-primary font-display mt-1">{stat.value}</p>
                </div>
                <stat.icon className="h-8 w-8 text-primary/20" />
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Health Status */}
        <Card className="bg-card border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-display uppercase tracking-wider text-muted-foreground">Subsystem Health</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {healthEntries.map(([name, status]) => (
              <div key={name} className="flex items-center justify-between py-2 border-b border-border last:border-0">
                <span className="text-sm capitalize">{name}</span>
                <div className="flex items-center gap-2">
                  <HealthDot status={status} />
                  <span className="text-xs text-muted-foreground uppercase">{status}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Activity Feed */}
        <Card className="bg-card border-border lg:col-span-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-display uppercase tracking-wider text-muted-foreground">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {mockActivity.map((event) => (
              <div key={event.id} className="flex items-start gap-3 py-2 border-b border-border last:border-0">
                <div className="mt-0.5">
                  <ActivityIcon type={event.type} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-foreground truncate">{event.message}</p>
                  <p className="text-xs text-muted-foreground">{event.timestamp}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
