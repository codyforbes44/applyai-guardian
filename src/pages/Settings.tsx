import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { getApiBaseUrl, setApiBaseUrl, testConnection } from "@/lib/api";
import { Save, Wifi, WifiOff, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function Settings() {
  const [url, setUrl] = useState(getApiBaseUrl);
  const [testing, setTesting] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<"unknown" | "connected" | "failed">("unknown");

  const handleSave = () => {
    setApiBaseUrl(url.replace(/\/+$/, ""));
    setConnectionStatus("unknown");
    toast.success("API base URL saved", { description: url || "Cleared — using mock data" });
  };

  const handleTest = async () => {
    if (!url) {
      toast.error("Enter an API base URL first");
      return;
    }
    setTesting(true);
    // Save first so apiFetch uses it
    setApiBaseUrl(url.replace(/\/+$/, ""));
    const ok = await testConnection();
    setConnectionStatus(ok ? "connected" : "failed");
    setTesting(false);
    if (ok) {
      toast.success("Connection successful", { description: "API is reachable" });
    } else {
      toast.error("Connection failed", { description: "Could not reach the API. Check the URL and CORS settings." });
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold font-display text-foreground">Settings</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure your REST API connection</p>
      </div>

      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-display uppercase tracking-wider text-muted-foreground">API Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Base URL</Label>
            <Input
              placeholder="https://your-api.example.com"
              value={url}
              onChange={(e) => { setUrl(e.target.value); setConnectionStatus("unknown"); }}
              className="bg-muted border-border font-mono text-sm"
            />
            <p className="text-xs text-muted-foreground">
              Leave empty to use mock data. Endpoints like <code className="text-primary/70">/api/overview</code> will be appended automatically.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button onClick={handleSave} className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Save className="h-4 w-4 mr-2" /> Save
            </Button>
            <Button onClick={handleTest} variant="outline" className="border-border" disabled={testing}>
              {testing ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Wifi className="h-4 w-4 mr-2" />}
              Test Connection
            </Button>
            {connectionStatus === "connected" && (
              <Badge className="bg-primary/20 text-primary border-primary/30">
                <Wifi className="h-3 w-3 mr-1" /> Connected
              </Badge>
            )}
            {connectionStatus === "failed" && (
              <Badge className="bg-destructive/20 text-destructive border-destructive/30">
                <WifiOff className="h-3 w-3 mr-1" /> Failed
              </Badge>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="bg-card border-border">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm font-display uppercase tracking-wider text-muted-foreground">Expected Endpoints</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="font-mono text-xs space-y-1.5 text-muted-foreground">
            <p><span className="text-primary/70">GET</span>  /api/overview</p>
            <p><span className="text-primary/70">GET</span>  /api/activity</p>
            <p><span className="text-primary/70">GET</span>  /api/deployments</p>
            <p><span className="text-primary/70">GET</span>  /api/workers</p>
            <p><span className="text-primary/70">GET</span>  /api/logs?source=...</p>
            <p><span className="text-warning/70">POST</span> /api/deployments</p>
            <p><span className="text-warning/70">POST</span> /api/workers/:id/restart</p>
            <p><span className="text-warning/70">POST</span> /api/workers/:id/stop</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
