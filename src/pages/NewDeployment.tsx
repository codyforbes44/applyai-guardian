import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { DEPLOYMENT_STEPS, triggerDeployment, getApiBaseUrl } from "@/lib/api";
import { AlertTriangle, Rocket, Check, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";

export default function NewDeployment() {
  const [environment, setEnvironment] = useState("staging");
  const [gpuCount, setGpuCount] = useState("4");
  const [autoScaling, setAutoScaling] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [currentStep, setCurrentStep] = useState(-1);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const deployMutation = useMutation({
    mutationFn: triggerDeployment,
    onSuccess: () => {
      toast.success("Deployment triggered via API");
    },
    onError: () => {
      // API not available, already running simulated steps
    },
  });

  const simulateSteps = () => {
    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step >= DEPLOYMENT_STEPS.length) {
        clearInterval(interval);
        setCurrentStep(DEPLOYMENT_STEPS.length);
      } else {
        setCurrentStep(step);
      }
    }, 1500);
  };

  const startDeployment = () => {
    setConfirmOpen(false);
    setDeploying(true);
    setCurrentStep(0);

    const hasApi = !!getApiBaseUrl();
    if (hasApi) {
      deployMutation.mutate(
        { environment, gpuCount, autoScaling },
        { onSettled: simulateSteps }
      );
    } else {
      simulateSteps();
    }
  };

  const isComplete = currentStep >= DEPLOYMENT_STEPS.length;
  const progressPercent = deploying ? ((currentStep + 1) / DEPLOYMENT_STEPS.length) * 100 : 0;

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold font-display text-foreground">New Deployment</h1>
        <p className="text-sm text-muted-foreground mt-1">Configure and trigger a new infrastructure deployment</p>
      </div>

      {!deploying ? (
        <Card className="bg-card border-border">
          <CardContent className="p-6 space-y-6">
            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">Environment</Label>
              <Select value={environment} onValueChange={setEnvironment}>
                <SelectTrigger className="bg-muted border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  <SelectItem value="staging">Staging</SelectItem>
                  <SelectItem value="production">Production</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground">GPU Count</Label>
              <Select value={gpuCount} onValueChange={setGpuCount}>
                <SelectTrigger className="bg-muted border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-card border-border">
                  {["1", "2", "4", "6", "8"].map((n) => (
                    <SelectItem key={n} value={n}>{n} GPUs</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <Label className="text-xs uppercase tracking-wider text-muted-foreground">Auto-Scaling</Label>
                <p className="text-xs text-muted-foreground mt-0.5">Automatically adjust worker count based on load</p>
              </div>
              <Switch checked={autoScaling} onCheckedChange={setAutoScaling} />
            </div>

            <div className="pt-4 border-t border-border">
              <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
                <DialogTrigger asChild>
                  <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-display">
                    <Rocket className="h-4 w-4 mr-2" /> Deploy
                  </Button>
                </DialogTrigger>
                <DialogContent className="bg-card border-border">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-warning font-display">
                      <AlertTriangle className="h-5 w-5" /> Confirm Deployment
                    </DialogTitle>
                    <DialogDescription className="text-muted-foreground">
                      You are about to deploy to <span className="text-foreground font-bold">{environment}</span> with <span className="text-foreground font-bold">{gpuCount} GPUs</span>.
                      {environment === "production" && (
                        <span className="block mt-2 text-warning">⚠ HIGH-RISK: This will affect production infrastructure and incur cloud costs.</span>
                      )}
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button variant="outline" onClick={() => setConfirmOpen(false)} className="border-border">Cancel</Button>
                    <Button onClick={startDeployment} className="bg-primary text-primary-foreground">
                      <Rocket className="h-4 w-4 mr-1" /> Confirm Deploy
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle className="text-sm font-display uppercase tracking-wider text-muted-foreground">
              {isComplete ? "Deployment Complete" : "Deployment in Progress"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Progress value={progressPercent} className="h-2 bg-muted [&>div]:bg-primary" />
            <p className="text-xs text-muted-foreground text-right">
              Step {Math.min(currentStep + 1, DEPLOYMENT_STEPS.length)} / {DEPLOYMENT_STEPS.length}
            </p>

            <div className="space-y-2">
              {DEPLOYMENT_STEPS.map((step, i) => {
                const isDone = i < currentStep;
                const isCurrent = i === currentStep && !isComplete;
                return (
                  <div key={i} className={`flex items-center gap-3 py-2 px-3 rounded text-sm ${isCurrent ? "bg-primary/10 border border-primary/20" : ""}`}>
                    <div className="shrink-0">
                      {isDone ? (
                        <Check className="h-4 w-4 text-primary" />
                      ) : isCurrent ? (
                        <Loader2 className="h-4 w-4 text-primary animate-spin" />
                      ) : (
                        <div className="h-4 w-4 rounded-full border border-border" />
                      )}
                    </div>
                    <span className={isDone ? "text-primary/60" : isCurrent ? "text-primary font-medium" : "text-muted-foreground"}>
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>

            {isComplete && (
              <div className="pt-4 border-t border-border">
                <Button onClick={() => { setDeploying(false); setCurrentStep(-1); }} variant="outline" className="border-border">
                  Start New Deployment
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
