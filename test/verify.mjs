import assert from "node:assert/strict";
import http from "node:http";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  SAMPLE_CLEAN_SCOPED_DIFF,
  SAMPLE_CODEX_CREEP_DIFF,
  SAMPLE_HOLLOW_BEACON_DIFF,
  SAMPLE_SABOTAGE_DIFF,
  auditDiffScope,
  calculateGovernanceTco,
  generateScopeContractArtifacts,
  parseUnifiedDiff,
} from "../src/scopeEngine.js";
import { PAY_TO_ADDRESS, PRICING } from "../src/config.js";
import { routeRequest } from "../src/router.js";
import { buildZipBuffer, evaluateTransferReceipt, signKitToken, verifyKitToken } from "../src/txVerifier.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PROJECT_ROOT = path.resolve(__dirname, "..");

// 1. Unified diff parser & 10-rule anti-sabotage detection
{
  const files = parseUnifiedDiff(SAMPLE_SABOTAGE_DIFF);
  assert.equal(files.length, 3);

  const sabotage = auditDiffScope({ diffText: SAMPLE_SABOTAGE_DIFF });
  assert.equal(sabotage.verdict, "BLOCK");
  assert.ok(sabotage.findings.some((f) => f.ruleId === "SCP-01"));
  assert.ok(sabotage.findings.some((f) => f.ruleId === "SCP-02"));
  assert.ok(sabotage.findings.some((f) => f.ruleId === "SCP-03"));
  assert.ok(sabotage.findings.some((f) => f.ruleId === "SCP-04"));
  assert.ok(sabotage.findings.some((f) => f.ruleId === "SCP-05"));
  assert.ok(sabotage.findings.some((f) => f.ruleId === "SCP-07"));

  const creep = auditDiffScope({ diffText: SAMPLE_CODEX_CREEP_DIFF });
  assert.equal(creep.verdict, "BLOCK");
  assert.ok(creep.findings.some((f) => f.ruleId === "SCP-08"));
  assert.ok(creep.findings.some((f) => f.ruleId === "SCP-09"));

  const hollow = auditDiffScope({ diffText: SAMPLE_HOLLOW_BEACON_DIFF });
  assert.equal(hollow.verdict, "BLOCK");
  assert.ok(hollow.findings.some((f) => f.ruleId === "SCP-06"));
  assert.ok(hollow.findings.some((f) => f.ruleId === "SCP-07"));

  const clean = auditDiffScope({ diffText: SAMPLE_CLEAN_SCOPED_DIFF });
  assert.equal(clean.verdict, "PASS");
  assert.equal(clean.healthScore, 100);

  const contract = generateScopeContractArtifacts({ diffText: SAMPLE_CLEAN_SCOPED_DIFF });
  assert.equal(contract.verdict, "PASS");
  assert.ok(contract.claudePreCommitHookMjs.includes("scopemint-x402 --git"));
  assert.ok(contract.githubActionsWorkflowYml.includes("ScopeMint Anti-Sabotage Gate"));
}

// 2. TCO, ZIP, HMAC token & on-chain receipt verification
{
  const tco = calculateGovernanceTco({ developers: 4, monthlyPrReviewerSaasUsd: 99, monthlyIncidentHours: 6 });
  assert.equal(tco.annualSaasTaxSavedUsd, 4752);
  assert.ok(tco.totalFirstYearNetSavingsUsd > 9000);

  const zip = buildZipBuffer();
  assert.equal(zip.slice(0, 2).toString(), "PK");

  const tok = signKitToken({ txHash: "0x" + "a".repeat(64), chain: "base", symbol: "USDC", amountUsd: 19 });
  assert.equal(verifyKitToken(tok).valid, true);

  const receipt = {
    status: "0x1",
    transactionHash: "0x" + "c".repeat(64),
    logs: [
      {
        address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
        topics: [
          "0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef",
          "0x" + "0".repeat(24) + "1".repeat(40),
          "0x" + "0".repeat(24) + PAY_TO_ADDRESS.slice(2).toLowerCase(),
        ],
        data: "0x" + (19_000_000n).toString(16),
      },
    ],
  };
  const ev = evaluateTransferReceipt({ receipt, chainKey: "base", minUsd: PRICING.kitUsd });
  assert.equal(ev.ok, true);
  assert.equal(ev.amountUsd, 19);
}

// 3. HTTP + x402 402-first + MCP 2026-07-28 integration test
{
  const srv = http.createServer((req, res) => routeRequest(req, res));
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const port = srv.address().port;
  const base = `http://127.0.0.1:${port}`;

  try {
    for (const p of [
      "/",
      "/icon.svg",
      "/robots.txt",
      "/sitemap.xml",
      "/llms.txt",
      "/openapi.json",
      "/.well-known/x402.json",
      "/.well-known/mcp.json",
      "/api/health",
      "/api/sample/audit",
      "/api/sample/contract",
      "/api/sample/tco",
      "/api/sample/fixtures",
      "/api/sample-kit",
      "/badge.svg",
      "/report",
      "/guides/prevent-ai-agent-silent-sabotage-git-diff",
    ]) {
      const r = await fetch(`${base}${p}`);
      assert.equal(r.status, 200, `GET ${p} failed`);
      const h = await fetch(`${base}${p}`, { method: "HEAD" });
      assert.equal(h.status, 200, `HEAD ${p} failed`);
    }

    for (const p of ["/api/scope/audit", "/api/scope/contract", "/api/scope/tco"]) {
      const r = await fetch(`${base}${p}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{}",
      });
      assert.equal(r.status, 402, `POST ${p} should return 402`);
      assert.ok(r.headers.get("payment-required"), `Missing PAYMENT-REQUIRED on ${p}`);
    }
    const rFix = await fetch(`${base}/api/scope/fixtures`);
    assert.equal(rFix.status, 402);

    const initRes = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 0, method: "initialize", params: { protocolVersion: "2026-07-28" } }),
    });
    const initJson = await initRes.json();
    assert.equal(initJson.result.protocolVersion, "2026-07-28");
    assert.equal(initJson.result.serverInfo.title, "ScopeMint x402");

    const mcpRes = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" }),
    });
    const mcpJson = await mcpRes.json();
    assert.equal(mcpJson.result.tools.length, 4);
    for (const t of mcpJson.result.tools) {
      assert.equal(t.annotations.readOnlyHint, true);
    }

    const badJsonRes = await fetch(`${base}/mcp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{bad-json",
    });
    const badJson = await badJsonRes.json();
    assert.equal(badJson.error.code, -32700);
  } finally {
    srv.close();
  }
}

// 4. CLI & stdio MCP round-trip
{
  const cliPath = path.join(PROJECT_ROOT, "bin", "cli.mjs");
  const res = spawnSync("node", [cliPath, "--stdio"], {
    input: JSON.stringify({ jsonrpc: "2.0", id: 9, method: "tools/list" }) + "\n",
    encoding: "utf8",
  });
  assert.equal(res.status, 0);
  const parsed = JSON.parse(res.stdout.trim());
  assert.equal(parsed.result.tools.length, 4);
}

console.log("ScopeMint x402: ALL TESTS PASSED");
