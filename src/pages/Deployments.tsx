import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchDeployments, type DeploymentStatus } from "@/lib/api";
import { ChevronDown, Search } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

const statusStyles: Record<DeploymentStatus, string> = {
  running: "bg-primary/20 text-primary border-primary/30",
  completed: "bg-primary/10 text-primary/70 border-primary/20",
  failed: "bg-destructive/20 text-destructive border-destructive/30",
  deploying: "bg-warning/20 text-warning border-warning/30",
};

export default function Deployments() {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const { data: deployments = [], isLoading } = useQuery({
    queryKey: ["deployments"],
    queryFn: fetchDeployments,
    refetchInterval: 15000,
  });

  const filtered = deployments.filter((d) => {
    const matchesSearch = d.id.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || d.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold font-display text-foreground">Deployments</h1>
        <p className="text-sm text-muted-foreground mt-1">View and manage all deployment runs</p>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-card border-border text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40 bg-card border-border">
            <SelectValue placeholder="Filter status" />
          </SelectTrigger>
          <SelectContent className="bg-card border-border">
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="running">Running</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="failed">Failed</SelectItem>
            <SelectItem value="deploying">Deploying</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card className="bg-card border-border overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="border-border hover:bg-transparent">
              <TableHead className="text-muted-foreground text-xs uppercase tracking-wider">ID</TableHead>
              <TableHead className="text-muted-foreground text-xs uppercase tracking-wider">Status</TableHead>
              <TableHead className="text-muted-foreground text-xs uppercase tracking-wider">Started</TableHead>
              <TableHead className="text-muted-foreground text-xs uppercase tracking-wider">Duration</TableHead>
              <TableHead className="text-muted-foreground text-xs uppercase tracking-wider">Triggered By</TableHead>
              <TableHead className="text-muted-foreground text-xs uppercase tracking-wider">Env</TableHead>
              <TableHead />
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading
              ? Array.from({ length: 3 }).map((_, i) => (
                  <TableRow key={i} className="border-border">
                    {Array.from({ length: 7 }).map((_, j) => (
                      <TableCell key={j}><Skeleton className="h-4 w-full" /></TableCell>
                    ))}
                  </TableRow>
                ))
              : filtered.map((dep) => (
                  <Collapsible key={dep.id} open={expandedId === dep.id} onOpenChange={(open) => setExpandedId(open ? dep.id : null)} asChild>
                    <>
                      <CollapsibleTrigger asChild>
                        <TableRow className="border-border cursor-pointer hover:bg-secondary/30">
                          <TableCell className="font-mono text-sm text-primary">{dep.id}</TableCell>
                          <TableCell>
                            <Badge className={`${statusStyles[dep.status]} text-xs uppercase`}>{dep.status}</Badge>
                          </TableCell>
                          <TableCell className="text-sm">{dep.startedAt}</TableCell>
                          <TableCell className="text-sm">{dep.duration}</TableCell>
                          <TableCell className="text-sm">{dep.triggeredBy}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">{dep.environment}</Badge>
                          </TableCell>
                          <TableCell>
                            <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${expandedId === dep.id ? "rotate-180" : ""}`} />
                          </TableCell>
                        </TableRow>
                      </CollapsibleTrigger>
                      <CollapsibleContent asChild>
                        <tr>
                          <td colSpan={7} className="bg-muted/30 px-6 py-4 border-b border-border">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                              {dep.terraformSummary && (
                                <div>
                                  <p className="text-xs text-muted-foreground uppercase mb-1">Terraform Plan</p>
                                  <p className="text-foreground">{dep.terraformSummary}</p>
                                </div>
                              )}
                              {dep.helmRelease && (
                                <div>
                                  <p className="text-xs text-muted-foreground uppercase mb-1">Helm Release</p>
                                  <p className="text-primary">{dep.helmRelease}</p>
                                </div>
                              )}
                              {dep.errorMessage && (
                                <div className="md:col-span-3">
                                  <p className="text-xs text-destructive uppercase mb-1">Error</p>
                                  <p className="text-destructive">{dep.errorMessage}</p>
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      </CollapsibleContent>
                    </>
                  </Collapsible>
                ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}
