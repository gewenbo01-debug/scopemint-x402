#!/usr/bin/env node
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import readline from "node:readline";
import { handleMcpRequest } from "../src/mcp.js";
import {
  auditDiffScope,
  calculateGovernanceTco,
  generateScopeContractArtifacts,
  generateScopeFixtures,
  getSampleAudit,
  getSampleContract,
} from "../src/scopeEngine.js";

const args = process.argv.slice(2);

function getArg(flag, fallback = null) {
  const idx = args.indexOf(flag);
  if (idx !== -1 && args[idx + 1] && !args[idx + 1].startsWith("--")) return args[idx + 1];
  return fallback;
}

function loadContract(rootDir = ".") {
  const p = path.resolve(rootDir, ".scopemint.json");
  if (!fs.existsSync(p)) return null;
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

if (args.includes("--stdio")) {
  const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });
  rl.on("line", async (line) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    try {
      const rpc = JSON.parse(trimmed);
      const reply = await handleMcpRequest(rpc);
      if (reply !== null) process.stdout.write(`${JSON.stringify(reply)}\n`);
    } catch (err) {
      process.stdout.write(
        `${JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32700, message: err.message } })}\n`
      );
    }
  });
} else if (args.includes("--git")) {
  const diffText = execSync("git diff --cached --unified=3", { encoding: "utf8" });
  if (!diffText.trim()) {
    console.log(JSON.stringify({ ok: true, verdict: "PASS", message: "No staged changes." }, null, 2));
  } else {
    const out = auditDiffScope({ diffText, contract: loadContract("."), environment: "git-pre-commit" });
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  }
} else if (args.includes("--stdin")) {
  let diffText = "";
  for await (const chunk of process.stdin) diffText += chunk;
  const out = auditDiffScope({ diffText, contract: loadContract("."), environment: "stdin-ci" });
  console.log(JSON.stringify(out, null, 2));
  if (out.verdict === "BLOCK") process.exitCode = 1;
} else if (args.includes("--audit")) {
  const target = getArg("--audit");
  if (args.includes("--sample") || !target) {
    const out = getSampleAudit("silent_sabotage_auth_bypass");
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  } else {
    const text = fs.existsSync(target) ? fs.readFileSync(target, "utf8") : target;
    const out = auditDiffScope({ diffText: text, contract: loadContract("."), environment: "cli" });
    console.log(JSON.stringify(out, null, 2));
    if (out.verdict === "BLOCK") process.exitCode = 1;
  }
} else if (args.includes("--contract")) {
  if (args.includes("--sample")) {
    console.log(JSON.stringify(getSampleContract("silent_sabotage_auth_bypass"), null, 2));
  } else {
    console.log(JSON.stringify(generateScopeContractArtifacts({}), null, 2));
  }
} else if (args.includes("--tco")) {
  console.log(
    JSON.stringify(
      calculateGovernanceTco({
        developers: Number(getArg("--devs", "4")),
        monthlyPrReviewerSaasUsd: Number(getArg("--saas", "99")),
        monthlyIncidentHours: Number(getArg("--hours", "6")),
      }),
      null,
      2
    )
  );
} else if (args.includes("--fixtures")) {
  console.log(JSON.stringify(generateScopeFixtures(), null, 2));
} else {
  console.log(`ScopeMint x402 CLI (https://scopemint.psyverse.fun)
Usage:
  scopemint-x402 --stdio
  scopemint-x402 --git
  git diff HEAD~1 | scopemint-x402 --stdin
  scopemint-x402 --audit --sample
  scopemint-x402 --contract --sample
  scopemint-x402 --tco --devs 4 --saas 99
`);
}
