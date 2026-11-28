# Codex Guardian

#!/bin/bash
# sovereign_executor_full.sh
# Fully autonomous Architect Codex AI executor with scaling, GPU logging, and auto-recovery

set -e
START=$(date +%s)
BASE_DIR=$(cd "$(dirname "$0")"; pwd)
TF_DIR="$BASE_DIR/terraform"
HELM_DIR="$BASE_DIR/helm"
AGENT_DIR="$BASE_DIR/agents"
DJ_DIR="$BASE_DIR/dj_harness"

echo "[0/12] Starting FULL sovereign deployment..."

# -----------------------------
# 1. Verify Python + Dependencies
if ! command -v python3 &>/dev/null; then
    echo "[ERROR] Python3 not found. Aborting."
    exit 1
fi
pip install --quiet --upgrade pip
pip install torch jax numpy cryptography --quiet
echo "[1/12] Python packages installed."

# -----------------------------
# 2. Decrypt Terraform secrets
if [[ -f "$TF_DIR/decrypt_secrets.py" ]]; then
    echo "[2/12] Decrypting Terraform secrets..."
    python3 "$TF_DIR/decrypt_secrets.py"
fi

# -----------------------------
# 3. Terraform Provisioning
echo "[3/12] Terraform init & apply (HIGH-RISK!)..."
cd "$TF_DIR"
terraform init -input=false
terraform apply -auto-approve
cd "$BASE_DIR"

# -----------------------------
# 4. Helm Deploy
echo "[4/12] Deploying Helm charts..."
helm upgrade --install codex-ai "$HELM_DIR" -f "$HELM_DIR/values.yaml"

# -----------------------------
# 5. GPU Detection
echo "[5/12] Detecting GPUs..."
PY_GPU_DETECT=$(python3 - <<'EOF'
import torch
gpus = [i for i in range(torch.cuda.device_count()) if torch.cuda.get_device_properties(i).total_memory > 8*1024**3]
print(",".join(map(str,gpus)) if gpus else "-1")
EOF
)
IFS=',' read -ra GPU_LIST <<< "$PY_GPU_DETECT"
echo "[5/12] GPU indices: ${GPU_LIST[*]}"

# -----------------------------
# 6. Launch Codex Master
echo "[6/12] Launching Codex Master..."
nohup python3 "$AGENT_DIR/codex_master.py" > "$BASE_DIR/codex_master.log" 2>&1 &
MASTER_PID=$!
echo "[6/12] Master PID: $MASTER_PID"

# -----------------------------
# 7. Launch Codex Workers
declare -A WORKER_PIDS
echo "[7/12] Launching Codex Workers..."
for gpu in "${GPU_LIST[@]}"; do
    LOG="$BASE_DIR/codex_worker_gpu${gpu}.log"
    nohup python3 "$AGENT_DIR/codex_worker.py" --gpu_region "$gpu" > "$LOG" 2>&1 &
    WORKER_PIDS[$gpu]=$!
    echo "  Worker GPU $gpu PID: ${WORKER_PIDS[$gpu]}"
done

# -----------------------------
# 8. Auto-Scaling & Recovery Loop
echo "[8/12] Starting continuous monitoring and auto-recovery..."
while true; do
    sleep 30

    # 8a. Check Helm HPA scaling
    echo "[HPA Check] Scaling info:"
    kubectl get hpa codex-ai-worker || echo "[HPA] Not found or pending"

    # 8b. Check worker PIDs, relaunch if any died
    for gpu in "${GPU_LIST[@]}"; do
        pid=${WORKER_PIDS[$gpu]}
        if ! kill -0 "$pid" 2>/dev/null; then
            echo "[Recovery] Worker GPU $gpu crashed. Relaunching..."
            LOG="$BASE_DIR/codex_worker_gpu${gpu}.log"
            nohup python3 "$AGENT_DIR/codex_worker.py" --gpu_region "$gpu" > "$LOG" 2>&1 &
            WORKER_PIDS[$gpu]=$!
            echo "  New PID: ${WORKER_PIDS[$gpu]}"
        fi
    done

    # 8c. Log GPU utilization
    echo "[GPU Load]"
    nvidia-smi --query-gpu=index,name,memory.used,memory.total,utilization.gpu --format=csv,nounits
done &

MONITOR_PID=$!
echo "[8/12] Monitoring PID: $MONITOR_PID"

# -----------------------------
# 9. Chaos Script Reminder
echo "[9/12] Chaos scripts available: $BASE_DIR/chaos/chaos_test.sh"

# -----------------------------
# 10. Log Locations
echo "[10/12] Logs:"
echo "  Master: $BASE_DIR/codex_master.log"
for gpu in "${GPU_LIST[@]}"; do
    echo "  Worker GPU $gpu: $BASE_DIR/codex_worker_gpu${gpu}.log"
done

# -----------------------------
# 11. Final Warning
echo "[11/12] HIGH-RISK: cloud resources provisioned, GPUs engaged, auto-scaling enabled."

# -----------------------------
# 12. Completion Timestamp
END=$(date +%s)
ELAPSED=$((END-START))
echo "[12/12] Deployment started at $(date -d @$START), elapsed: $ELAPSED seconds."
echo "[!] Continuous monitoring and auto-recovery loop is running (PID: $MONITOR_PID)"
echo "[!] To stop all processes: kill $MASTER_PID ${WORKER_PIDS[*]} $MONITOR_PID"

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/1a926de4-57c0-44e2-9444-c7f681e64e42).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
