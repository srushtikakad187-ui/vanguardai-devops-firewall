// Mock DevOps AI service: root-cause analysis and safe remediation steps.

const POD_ISSUES = [
  {
    keywords: ["crashloopbackoff", "crash loop backoff", "crashloop", "crashloopbackoffbackoff"],
    analysis:
      "The pod is stuck in CrashLoopBackOff. It repeatedly starts, crashes, and restarts because its container process is dying immediately. The most likely root cause is an application bug in the container (e.g., unhandled exception in entrypoint, missing dependency, or bad environment variable). Check the pod logs for the crash reason, inspect the container's image for missing modules, and validate environment variables.",
    remediation: [
      "Check `kubectl logs <pod> -c <container>` to see the crash reason.",
      "Review the container image build for missing dependencies or bad entrypoint.",
      "Validate environment variables for typos or missing required keys.",
      "Temporarily scale the deployment down to isolate the crash, or roll back the image.",
    ],
  },
  {
    keywords: ["oom", "memory limit", "resource limit", "out of memory"],
    analysis:
      "The pod is likely failing because it exceeds its memory limit (OOMKilled). Memory is being consumed by a leak (e.g., unbounded cache, accumulating logs) or by a workload that needs more resources than allocated.",
    remediation: [
      "Increase the memory limit in the Deployment/ReplicaSet spec.",
      "Search the code for memory leaks (growing caches, unbounded loops).",
      "Profile memory usage with tools like `kubectl top pods` and `node --heap-prof` for Node apps.",
    ],
  },
  {
    keywords: ["pending", "scheduling", "unschedulable", "node not found", "does not exist"],
    analysis:
      "The pod is Pending because it cannot be scheduled. Likely causes: no matching node/taint, insufficient resources on the cluster, or the node selectors/tolerations conflict with the node.",
    remediation: [
      "Run `kubectl describe pod <pod>` to see scheduling events.",
      "Check node capacity with `kubectl top nodes`.",
      "Verify nodeSelector/tolerations match a live node.",
    ],
  },
];

const DB_ISSUES = [
  {
    keywords: ["database down", "database unavailable", "connection refused", "timeout", "latency"],
    analysis:
      "The database is unreachable or timing out. Likely root causes: the database service is down, the connection string/credentials are wrong, the database is overloaded (high latency from slow queries), or the network between the app and database is blocked.",
    remediation: [
      "Check database connectivity from the app pod: `nc -z <db-host> <db-port>` or run a DB client there.",
      "Verify connection string, credentials, and database host/port configuration.",
      "Look for slow queries or lock contention in the database (check replication/latency metrics).",
      "Restart the database connection pool or restart the dependent service.",
    ],
  },
  {
    keywords: ["high latency", "slow query", "slow queries", "latency spike", "slow"],
    analysis:
      "Latency spikes point to slow database queries, missing indexes, N+1 query patterns, or a bottleneck in the database itself (CPU/IO saturation).",
    remediation: [
      "Enable query logging and identify slow queries.",
      "Add indexes for frequent lookups.",
      "Check for N+1 query patterns and batch fetches.",
      "Check database CPU/IO/disk saturation.",
    ],
  },
];

const GENERAL_ISSUES = [
  {
    keywords: ["error", "exception", "stack trace", "crash", "failed", "bad"],
    analysis:
      "The logs show an application error. Likely root causes: unhandled exception, invalid input handling, or an integration failure with another service.",
    remediation: [
      "Read the full stack trace to find the exact throw point.",
      "Check whether the failing service depends on another service that is down.",
      "Reproduce the error in a minimal script to isolate the cause.",
    ],
  },
  {
    keywords: ["deprecat", "warning", "deprecated", "security"],
    analysis:
      "Warnings or deprecations in the logs often precede failures; likely root cause is use of deprecated APIs that may be removed or unsafe in future versions.",
    remediation: [
      "Identify the deprecated API usage in the code.",
      "Replace deprecated calls with supported alternatives.",
      "Audit for security warnings (untrusted inputs, missing validation).",
    ],
  },
];

function pick(entries, prompt) {
  for (const entry of entries) {
    if (entry.keywords.some((k) => prompt.toLowerCase().includes(k))) {
      return entry;
    }
  }
  return null;
}

function generateDevOpsResponse(prompt, environment) {
  const p = (prompt || "").toString();

  let matched = null;
  for (const entries of [POD_ISSUES, DB_ISSUES, GENERAL_ISSUES]) {
    matched = pick(entries, p) || matched;
  }

  const analysis =
    matched && matched.analysis
      ? matched.analysis
      : "No specific issue was detected in the provided logs. The system appears to be operating normally, but review the full logs for warnings or errors.";

  const remediation = matched && matched.remediation ? matched.remediation : [];

  return {
    environment: environment || "development",
    analysis,
    remediation,
  };
}

module.exports = { generateDevOpsResponse };
