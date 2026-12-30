import { CANONICAL_URL, PRICING, SERVICE_ID, SERVICE_NAME, SERVICE_VERSION } from "./config.js";
import {
  auditDiffScope,
  calculateGovernanceTco,
  generateScopeContractArtifacts,
  getSampleAudit,
  getSampleContract,
  validateScopeInput,
} from "./scopeEngine.js";
import { buildPaymentRequiredBody, extractPaymentHeader, verifyAndSettleX402 } from "./x402.js";

const TOOL_LIST = [
  {
    name: "audit_agent_diff",
    description:
      "Deterministic 10-rule AI coding agent anti-sabotage git diff auditor detecting out-of-scope file edits, deleted assertions, auth/paywall bypasses, @ts-ignore suppression, wallet tampering, and covert eval/fetch calls.",
    annotations: {
      title: "10-Rule AI Agent Anti-Sabotage Diff Audit",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        diffText: { type: "string", maxLength: 524288, description: "Unified git diff output to audit" },
        contract: { type: "object", description: "Optional scope contract (allowedPaths, forbiddenPaths, maxFiles, maxDeletedLines)" },
        environment: { type: "string", description: "Target environment label (pre-commit, ci, claude-hook)" },
        sample: { type: "boolean", description: "Return calibrated silent-sabotage audit sample" },
      },
    },
  },
  {
    name: "generate_scope_contract",
    description:
      "Generate ready-to-drop .scopemint.json contract, Claude Code PreToolUse/git pre-commit hook script, and GitHub Actions anti-sabotage workflow YAML.",
    annotations: {
      title: "ScopeMint Contract & CI Hook Generator",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        diffText: { type: "string", maxLength: 524288, description: "Optional unified git diff to validate against generated contract" },
        allowedPaths: { type: "array", items: { type: "string" }, description: "Permitted file globs" },
        forbiddenPaths: { type: "array", items: { type: "string" }, description: "Protected file globs" },
        maxFiles: { type: "number", minimum: 1, description: "Maximum permitted files modified" },
        maxDeletedLines: { type: "number", minimum: 1, description: "Maximum permitted deleted lines" },
        sample: { type: "boolean", description: "Return calibrated contract, hook & workflow bundle" },
      },
    },
  },
  {
    name: "calculate_governance_tco",
    description:
      "Calculate annual SaaS & incident hours savings comparing cloud AI PR governance suites ($99/seat/mo) vs $0/mo self-hosted ScopeMint.",
    annotations: {
      title: "AI PR Governance TCO Calculator",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {
        developers: { type: "number", minimum: 1, description: "Number of developers/agents committing PRs" },
        monthlyPrReviewerSaasUsd: { type: "number", minimum: 0, description: "Monthly PR governance SaaS fee per seat" },
        monthlyIncidentHours: { type: "number", minimum: 0, description: "Monthly engineering hours spent debugging regressions" },
      },
    },
  },
  {
    name: "get_scopemint_health",
    description: "Check ScopeMint x402 service health, Base USDC treasury address & anti-sabotage readiness.",
    annotations: {
      title: "ScopeMint Service Health",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: false,
    },
    inputSchema: {
      type: "object",
      additionalProperties: false,
      properties: {},
    },
  },
];

export const MCP_TOOLS = TOOL_LIST;

const SUPPORTED_PROTOCOL_VERSIONS = ["2026-07-28", "2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];
const SERVER_INSTRUCTIONS =
  "Use get_scopemint_health, audit_agent_diff, generate_scope_contract, and calculate_governance_tco to block silent AI agent sabotage and out-of-scope PR edits before commit. Sample inputs work anonymously; paid x402 headers settle via Base USDC.";

function jsonRpcResult(id, result) {
  return { jsonrpc: "2.0", id: id ?? null, result };
}

function jsonRpcError(id, code, message) {
  return { jsonrpc: "2.0", id: id ?? null, error: { code, message } };
}

async function runWithOptionalX402({ headers, baseUrl, pathname, amountAtomic, description, runner }) {
  const paymentPayload = extractPaymentHeader(headers);
  if (paymentPayload) {
    const resourceUrl = `${baseUrl}${pathname}`;
    const settled = await verifyAndSettleX402({ paymentPayload, amountAtomic, resourceUrl, description });
    if (!settled.ok) {
      return {
        isError: true,
        content: [{ type: "text", text: JSON.stringify(buildPaymentRequiredBody({ amountAtomic, resourceUrl, description })) }],
      };
    }
  }
  const output = await runner();
  return {
    content: [{ type: "text", text: JSON.stringify(output, null, 2) }],
  };
}

export async function handleMcpRequest(rpc, { baseUrl = CANONICAL_URL, headers = {} } = {}) {
  if (!rpc || typeof rpc !== "object") {
    return jsonRpcError(null, -32600, "Invalid JSON-RPC request");
  }

  const { id, method, params } = rpc;

  if (method === "notifications/initialized" || method === "notifications/cancelled") {
    return null;
  }

  if (method === "initialize") {
    const requested = typeof params?.protocolVersion === "string" ? params.protocolVersion.trim() : "";
    const negotiated = SUPPORTED_PROTOCOL_VERSIONS.includes(requested) ? requested : SUPPORTED_PROTOCOL_VERSIONS[0];
    return jsonRpcResult(id, {
      protocolVersion: negotiated,
      capabilities: { tools: { listChanged: false } },
      serverInfo: { name: SERVICE_ID, title: SERVICE_NAME, version: SERVICE_VERSION },
      instructions: SERVER_INSTRUCTIONS,
    });
  }

  if (method === "ping") {
    return jsonRpcResult(id, {});
  }

  if (method === "tools/list") {
    return jsonRpcResult(id, { tools: TOOL_LIST });
  }

  if (method === "tools/call") {
    const toolName = params?.name;
    const args = params?.arguments || {};

    if (toolName === "get_scopemint_health") {
      return jsonRpcResult(id, {
        content: [
          {
            type: "text",
            text: JSON.stringify(
              { ok: true, service: SERVICE_NAME, version: SERVICE_VERSION, canonicalUrl: CANONICAL_URL, pricing: PRICING },
              null,
              2
            ),
          },
        ],
      });
    }

    if (toolName === "audit_agent_diff") {
      const check = validateScopeInput(args);
      if (!check.ok) return jsonRpcResult(id, { isError: true, content: [{ type: "text", text: check.error }] });
      const res = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/scope/audit",
        amountAtomic: PRICING.auditAtomic,
        description: "10-Rule AI Agent Anti-Sabotage Diff Audit ($0.002 Base USDC)",
        runner: async () =>
          args.diffText
            ? auditDiffScope({ diffText: args.diffText, contract: args.contract, environment: args.environment || "mcp" })
            : getSampleAudit("silent_sabotage_auth_bypass"),
      });
      return jsonRpcResult(id, res);
    }

    if (toolName === "generate_scope_contract") {
      const check = validateScopeInput(args);
      if (!check.ok) return jsonRpcResult(id, { isError: true, content: [{ type: "text", text: check.error }] });
      const res = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/scope/contract",
        amountAtomic: PRICING.contractAtomic,
        description: "ScopeMint Contract & Hook Generator ($0.003 Base USDC)",
        runner: async () =>
          args.sample
            ? getSampleContract("silent_sabotage_auth_bypass")
            : generateScopeContractArtifacts(args),
      });
      return jsonRpcResult(id, res);
    }

    if (toolName === "calculate_governance_tco") {
      const res = await runWithOptionalX402({
        headers,
        baseUrl,
        pathname: "/api/scope/tco",
        amountAtomic: PRICING.tcoAtomic,
        description: "AI PR Governance TCO Calculator ($0.002 Base USDC)",
        runner: async () => calculateGovernanceTco(args),
      });
      return jsonRpcResult(id, res);
    }

    return jsonRpcError(id, -32601, `Unknown tool: ${toolName}`);
  }

  return jsonRpcError(id, -32601, `Method not found: ${method}`);
}
