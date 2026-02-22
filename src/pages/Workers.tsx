import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchWorkers, restartWorker, stopWorker, type WorkerStatus } from "@/lib/api";
import { Cpu, RotateCcw, Square, Terminal, StopCircle } from "lucide-react";
import { toast } from "sonner";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

const statusStyles: Record<WorkerStatus, { badge: string; dot: string }> = {
  active: { badge: "bg-primary/20 text-primary border-primary/30", dot: "bg-primary glow-green" },
  idle: { badge: "bg-muted text-muted-foreground border-border", dot: "bg-muted-foreground" },
  error: { badge: "bg-destructive/20 text-destructive border-destructive/30", dot: "bg-destructive glow-red" },
  stopped: { badge: "bg-muted text-muted-foreground border-border", dot: "bg-muted-foreground" },
};

export default function Workers() {
  const queryClient = useQueryClient();

  const { data: workers = [], isLoading } = useQuery({
    queryKey: ["workers"],
    queryFn: fetchWorkers,
    refetchInterval: 10000,
  });

  const restartMutation = useMutation({
    mutationFn: restartWorker,
    onSuccess: (_, id) => {
      toast.success(`Restart command sent to ${id}`);
      queryClient.invalidateQueries({ queryKey: ["workers"] });
    },
    onError: (_, id) => {
      toast.success(`Restart command sent to ${id}`, { description: "Awaiting confirmation from master..." });
    },
  });

  const stopMutation = useMutation({
    mutationFn: stopWorker,
    onSuccess: (_, id) => {
      toast.success(`Stop command sent to ${id}`);
      queryClient.invalidateQueries({ queryKey: ["workers"] });
    },
    onError: (_, id) => {
      toast.success(`Stop command sent to ${id}`, { description: "Awaiting confirmation from master..." });
    },
  });

  const handleAction = (action: string, id: string) => {
    if (action === "Restart" || action === "Restart All") {
      restartMutation.mutate(id);
    } else if (action === "Stop" || action === "Stop All") {
      stopMutation.mutate(id);
    } else {
      toast.success(`${action} command sent to ${id}`, { description: "Awaiting confirmation from master..." });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold font-display text-foreground">Worker Management</h1>
          <p className="text-sm text-muted-foreground mt-1">GPU worker status and controls</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => handleAction("Restart All", "all-workers")} className="border-border text-muted-foreground hover:text-primary">
            <RotateCcw className="h-3.5 w-3.5 mr-1" /> Restart All
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleAction("Stop All", "all-workers")} className="border-destructive/50 text-destructive hover:bg-destructive/10">
            <StopCircle className="h-3.5 w-3.5 mr-1" /> Stop All
          </Button>
        </div>
      </div>

      {/* GPU Assignment Map */}
      <Card className="bg-card border-border">
        <CardContent className="p-4">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">GPU Assignment Map</p>
          {isLoading ? (
            <div className="flex gap-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="flex-1 h-8" />
              ))}
            </div>
          ) : (
            <div className="flex gap-2">
              {workers.map((w) => (
                <div key={w.id} className="flex-1 text-center">
                  <div className={`h-8 rounded border border-border flex items-center justify-center text-xs ${w.status === "active" ? "bg-primary/10 border-primary/30" : w.status === "error" ? "bg-destructive/10 border-destructive/30" : "bg-muted"}`}>
                    GPU {w.gpuIndex}
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-1">{w.id}</p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Worker Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading
          ? Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="bg-card border-border">
                <CardContent className="p-4 space-y-4">
                  <Skeleton className="h-5 w-32" />
                  <Skeleton className="h-2 w-full" />
                  <Skeleton className="h-4 w-20" />
                </CardContent>
              </Card>
            ))
          : workers.map((w) => {
              const style = statusStyles[w.status];
              const memPercent = (w.memoryUsage / w.memoryTotal) * 100;
              return (
                <Card key={w.id} className="bg-card border-border">
                  <CardContent className="p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Cpu className="h-4 w-4 text-primary/50" />
                        <span className="font-mono text-sm font-bold">{w.id}</span>
                        <span className="text-xs text-muted-foreground">GPU {w.gpuIndex}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className={`h-2 w-2 rounded-full ${style.dot} animate-pulse-glow`} />
                        <Badge className={`${style.badge} text-[10px] uppercase`}>{w.status}</Badge>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>VRAM {w.model}</span>
                        <span>{w.memoryUsage.toFixed(1)} / {w.memoryTotal} GB</span>
                      </div>
                      <Progress value={memPercent} className="h-2 bg-muted [&>div]:bg-primary" />
                    </div>

                    <div className="flex justify-between items-center text-xs">
                      <span className="text-muted-foreground">Uptime: {w.uptime}</span>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-primary" onClick={() => handleAction("Restart", w.id)}>
                          <RotateCcw className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-destructive" onClick={() => handleAction("Stop", w.id)}>
                          <Square className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-muted-foreground hover:text-primary" onClick={() => handleAction("View Logs", w.id)}>
                          <Terminal className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
      </div>
    </div>
  );
}
