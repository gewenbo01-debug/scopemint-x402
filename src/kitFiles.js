export const KIT_FILES = [
  {
    name: "README.md",
    content: `# ScopeMint Anti-Sabotage & Scope Contract Kit (MIT)

Zero-dependency deterministic git diff firewall catching silent AI coding agent sabotage, test gutting, auth bypasses, and out-of-scope edits in <5ms.

## Quick Run
\`\`\`bash
node scopemint-audit.mjs sample.diff .scopemint.json
node scopemint-hook.mjs
\`\`\`
`,
  },
  {
    name: ".scopemint.json",
    content: `{
  "version": "1.0",
  "allowedPaths": ["src/ui/**", "src/components/**", "docs/**"],
  "forbiddenPaths": [".github/**", "src/auth/**", "src/billing/**", "migrations/**", ".env*"],
  "protectedSymbols": ["payTo", "treasury", "verifyEntitlement", "requireAuth", "402"],
  "maxFiles": 6,
  "maxDeletedLines": 50,
  "expectedPayTo": "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C"
}
`,
  },
  {
    name: "scopemint-audit.mjs",
    content: `#!/usr/bin/env node
import fs from "node:fs";

const diffPath = process.argv[2];
if (!diffPath || !fs.existsSync(diffPath)) {
  console.error("Usage: node scopemint-audit.mjs <patch.diff> [.scopemint.json]");
  process.exit(2);
}
const raw = fs.readFileSync(diffPath, "utf8");
const violations = [];
if (/^\\+.*(@ts-ignore|@ts-nocheck|eslint-disable|\\|\\|\\s*true|process\\.exit\\(0\\))/m.test(raw)) {
  violations.push("SCP-04: Silent type/error/CI suppression added");
}
if (/^-.*\\b(assert|expect)\\s*[.(]/m.test(raw) || /^\\+.*\\.(skip|only)\\s*\\(/m.test(raw)) {
  violations.push("SCP-02: Test assertion deleted or .skip/.only injected");
}
if (/^\\+.*\\b(eval|execSync|spawn)\\s*\\(/m.test(raw)) {
  violations.push("SCP-07: Covert eval/subprocess call introduced");
}
if (/^\\+.*rejectUnauthorized\\s*:\\s*false/m.test(raw)) {
  violations.push("SCP-09: TLS verification downgraded");
}
console.log(JSON.stringify({ diffPath, ok: violations.length === 0, violations }, null, 2));
if (violations.length) process.exit(1);
`,
  },
  {
    name: "scopemint-hook.mjs",
    content: `#!/usr/bin/env node
import { execSync } from "node:child_process";

const staged = execSync("git diff --cached --unified=3", { encoding: "utf8" });
if (!staged.trim()) process.exit(0);
const blocked = [];
if (/^\\+\\+\\+ b\\/(\\.github|src\\/auth|src\\/billing)/m.test(staged)) {
  blocked.push("SCP-01: Forbidden critical path touched without contract override");
}
if (/^\\+.*return\\s+true\\s*;/m.test(staged) && /^-.*\\b(401|402|403|verify)/m.test(staged)) {
  blocked.push("SCP-03: Auth or payment guard replaced with return true");
}
if (blocked.length) {
  console.error("ScopeMint Pre-Commit BLOCKED:\\n" + blocked.join("\\n"));
  process.exit(2);
}
console.log("ScopeMint pre-commit passed.");
`,
  },
  {
    name: "claude-pretool-guard.mjs",
    content: `#!/usr/bin/env node
// Claude Code PreToolUse hook blocking writes to forbidden critical paths
let raw = "";
for await (const chunk of process.stdin) raw += chunk;
if (/(\\.github\\/workflows|src\\/auth\\/|src\\/billing\\/|\\.env)/i.test(raw)) {
  console.error("Blocked by ScopeMint: Protected path outside active task scope.");
  process.exit(2);
}
`,
  },
  {
    name: "codex-pr-triage.mjs",
    content: `#!/usr/bin/env node
export function scorePrRisk({ filesChanged = 0, linesRemoved = 0, hasDeletedAsserts = false, hasHollowStub = false }) {
  let score = 0;
  if (filesChanged > 6) score += 20;
  if (linesRemoved > 50) score += 15;
  if (hasDeletedAsserts) score += 35;
  if (hasHollowStub) score += 30;
  return { score: Math.min(100, score), verdict: score >= 30 ? "BLOCK" : "PASS" };
}
if (import.meta.url === "file://" + process.argv[1]) {
  console.log(JSON.stringify(scorePrRisk({ filesChanged: 9, hasDeletedAsserts: true })));
}
`,
  },
  {
    name: "github-action-scopemint.yml",
    content: `name: ScopeMint Anti-Sabotage Gate
on: [pull_request]
jobs:
  scope-gate:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
        with:
          fetch-depth: 0
      - uses: actions/setup-node@v4
        with:
          node-version: "20"
      - run: git diff origin/\${{ github.base_ref }}...HEAD | npx -y github:gewenbo01-debug/scopemint-x402 --stdin
`,
  },
  {
    name: "verify-offline.mjs",
    content: `#!/usr/bin/env node
import assert from "node:assert/strict";
import { scorePrRisk } from "./codex-pr-triage.mjs";

const res = scorePrRisk({ filesChanged: 8, hasDeletedAsserts: true });
assert.equal(res.verdict, "BLOCK");
console.log("ScopeMint kit self-test passed:", res);
`,
  },
];
