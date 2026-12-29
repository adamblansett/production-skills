---
name: k8s-helm-security-guard
description: >-
  Harden Kubernetes manifests, Helm charts, and admission policies against
  privileged containers, root execution, writable root filesystems, missing
  NetworkPolicies, unpinned images, overbroad RBAC, and unverified supply chains.
---

# Kubernetes & Helm Security Guard

Apply every rule below when creating, modifying, or reviewing Kubernetes YAML manifests, Helm charts, OPA/Rego policies, Kyverno ClusterPolicies, or container release workflows.

## 1. Mandatory Workload & Admission Controls (`K8S-001`–`K8S-006`)

1. **`K8S-001` — No privileged containers:** Never set `securityContext.privileged: true`. Never mount host namespaces (`hostNetwork`, `hostPID`, `hostIPC`) or host Docker/containerd sockets unless explicitly justified and isolated in a dedicated node DaemonSet.
2. **`K8S-002` — Non-root execution with dropped capabilities:** Set pod-level and container-level security contexts explicitly:
   ```yaml
   securityContext:
     runAsNonRoot: true
     runAsUser: 10001
     fsGroup: 10001
     seccompProfile:
       type: RuntimeDefault
   containers:
     - name: app
       securityContext:
         allowPrivilegeEscalation: false
         readOnlyRootFilesystem: true
         capabilities:
           drop: ["ALL"]
   ```
   Mount writable `emptyDir` volumes explicitly for `/tmp` or framework caches when `readOnlyRootFilesystem: true` breaks runtime writes.
3. **`K8S-003` — Pinned image references & no `:latest`:** Never deploy `:latest` tags in production Helm `values.yaml`. Pin immutable tags or SHA-256 digests (`image@sha256:...`) and set `imagePullPolicy: IfNotPresent` for versioned tags.
4. **`K8S-004` — Explicit resource requests & limits:** Define CPU and memory `requests` and `limits` on every container to prevent noisy-neighbor eviction and cluster DoS.
5. **`K8S-005` — Default-deny `NetworkPolicy`:** Ship a default-deny ingress/egress `NetworkPolicy` per namespace/release and allow only documented service ports (API -> DB, API -> Redis, ingress controller -> API).
6. **`K8S-006` — Least-privilege RBAC & ServiceAccounts:** Set `automountServiceAccountToken: false` on pods that do not call the Kubernetes API. Never bind workloads to `cluster-admin` or wildcard `verbs: ["*"]` / `resources: ["*"]`.

## 2. Supply-Chain & Secrets Hygiene

- Never embed secrets or API keys directly in `values.yaml` or `ConfigMap` manifests. Reference Kubernetes `Secret` objects provisioned via External Secrets Operator, Sealed Secrets, or Vault CSI.
- Attach SPDX SBOMs (`anchore/sbom-action`) and signed SLSA build provenance (`actions/attest-build-provenance`, `actions/attest-sbom`) to every GHCR image published on release.
- Enforce rules continuously with **OPA Gatekeeper**, **Kyverno**, or **`ai-security-brain` (AegisBrain)** admission webhooks in `audit` mode first, then `enforce` mode once existing workloads pass cleanly.

## 3. Verification Gate

- Run `helm lint <chart>` and `helm template <release> <chart>` (or YAML validation) after every change.
- Validate zero `:latest` references, zero `privileged: true`, and present `readOnlyRootFilesystem`, `drop: ["ALL"]`, `resources`, and `NetworkPolicy` templates before merging.
