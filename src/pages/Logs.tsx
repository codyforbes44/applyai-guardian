import { useState, useEffect, useRef, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { fetchLogs, type LogEntry, type LogLevel } from "@/lib/api";
import { Pause, Play, Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const levelColors: Record<LogLevel, string> = {
  INFO: "text-foreground",
  WARN: "text-warning",
  ERROR: "text-destructive",
  DEBUG: "text-muted-foreground",
};

const sources = [
  { value: "all", label: "All Sources" },
  { value: "master", label: "Master" },
  { value: "worker-gpu-0", label: "Worker GPU 0" },
  { value: "worker-gpu-1", label: "Worker GPU 1" },
  { value: "worker-gpu-2", label: "Worker GPU 2" },
  { value: "worker-gpu-3", label: "Worker GPU 3" },
];

export default function Logs() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [source, setSource] = useState("all");
  const [search, setSearch] = useState("");
  const [paused, setPaused] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const { data: newLogs } = useQuery({
    queryKey: ["logs", source],
    queryFn: () => fetchLogs(source),
    refetchInterval: paused ? false : 3000,
  });

  // Append new logs
  useEffect(() => {
    if (newLogs && newLogs.length > 0) {
      setLogs((prev) => {
        const combined = [...prev, ...newLogs];
        return combined.slice(-200);
      });
    }
  }, [newLogs]);

  // Reset logs when source changes
  const handleSourceChange = useCallback((val: string) => {
    setSource(val);
    setLogs([]);
  }, []);

  // Auto-scroll
  useEffect(() => {
    if (!paused && containerRef.current) {
      containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }
  }, [logs, paused]);

  const filtered = logs.filter((log) => {
    const matchesSource = source === "all" || log.source === source;
    const matchesSearch = !search || log.message.toLowerCase().includes(search.toLowerCase());
    return matchesSource && matchesSearch;
  });

  return (
    <div className="space-y-4 h-[calc(100vh-7rem)] flex flex-col">
      <div>
        <h1 className="text-2xl font-bold font-display text-foreground">Live Logs</h1>
        <p className="text-sm text-muted-foreground mt-1">Real-time log streaming from all sources</p>
      </div>

      <div className="flex gap-3 items-center">
        <Select value={source} onValueChange={handleSourceChange}>
          <SelectTrigger className="w-44 bg-card border-border">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            {sources.map((s) => (
              <SelectItem key={s.value} value={s.value}>{s.label}</SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Filter logs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-card border-border"
          />
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setPaused(!paused)}
          className={`border-border ${paused ? "text-warning" : "text-muted-foreground"}`}
        >
          {paused ? <Play className="h-3.5 w-3.5 mr-1" /> : <Pause className="h-3.5 w-3.5 mr-1" />}
          {paused ? "Resume" : "Pause"}
        </Button>
      </div>

      <Card className="flex-1 bg-[hsl(0_0%_3%)] border-border overflow-hidden">
        <div ref={containerRef} className="h-full overflow-y-auto p-4 font-mono text-xs leading-relaxed">
          {filtered.map((log, i) => (
            <div key={i} className="flex gap-3 hover:bg-muted/20 px-2 py-0.5 rounded">
              <span className="text-muted-foreground shrink-0 w-[150px]">{log.timestamp}</span>
              <span className={`shrink-0 w-[50px] font-bold ${levelColors[log.level]}`}>{log.level}</span>
              <span className="text-primary/50 shrink-0 w-[120px] truncate">{log.source}</span>
              <span className={levelColors[log.level]}>{log.message}</span>
            </div>
          ))}
          <div className="flex items-center gap-1 mt-1 text-primary/50">
            <span className="animate-blink">█</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
