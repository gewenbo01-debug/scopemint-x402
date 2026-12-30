import {
  BASE_USDC_ADDRESS,
  CANONICAL_URL,
  GITHUB_REPO_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAY_TO_ADDRESS,
  PRICING,
  SCOPEMINT_GUIDES,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import {
  calculateGovernanceTco,
  generateScopeFixtures,
  getSampleAudit,
  getSampleContract,
} from "./scopeEngine.js";

function buildAccept(amountAtomic, description, resourceUrl) {
  return [
    {
      scheme: "exact",
      network: "eip155:8453",
      amount: String(amountAtomic),
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      maxTimeoutSeconds: 120,
      extra: {
        name: "USD Coin",
        version: "2",
        resource: resourceUrl,
        description,
      },
    },
  ];
}

export function buildX402Catalog(baseUrl = CANONICAL_URL) {
  const endpoints = [
    {
      method: "POST",
      url: `${baseUrl}/api/scope/audit`,
      pricing: "$0.002 USDC (Base)",
      description:
        "10-rule AI coding agent anti-sabotage & scope contract diff auditor ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.auditAtomic,
        "10-Rule AI Agent Anti-Sabotage & Scope Contract Diff Audit ($0.002 Base USDC)",
        `${baseUrl}/api/scope/audit`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/scope/contract`,
      pricing: "$0.003 USDC (Base)",
      description:
        "Generate .scopemint.json contract, Claude Code PreToolUse hook & GitHub Actions gate ($0.003 Base USDC)",
      accepts: buildAccept(
        PRICING.contractAtomic,
        "ScopeMint Contract, Claude Code Hook & CI Gate Generator ($0.003 Base USDC)",
        `${baseUrl}/api/scope/contract`
      ),
    },
    {
      method: "POST",
      url: `${baseUrl}/api/scope/tco`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Calculate annual PR governance SaaS & incident hours saved vs ScopeMint ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.tcoAtomic,
        "AI PR Governance TCO & Incident Savings Calculator ($0.002 Base USDC)",
        `${baseUrl}/api/scope/tco`
      ),
    },
    {
      method: "GET",
      url: `${baseUrl}/api/scope/fixtures`,
      pricing: "$0.002 USDC (Base)",
      description:
        "Calibrated AI sabotage, Codex PR scope-creep, hollow-stub & clean diff fixtures ($0.002 Base USDC)",
      accepts: buildAccept(
        PRICING.fixturesAtomic,
        "Calibrated AI Agent Anti-Sabotage Diff Fixtures ($0.002 Base USDC)",
        `${baseUrl}/api/scope/fixtures`
      ),
    },
  ];

  return {
    version: "x402/2",
    x402Version: 2,
    service: `${SERVICE_NAME} — AI Agent Anti-Sabotage & Scope Contract Firewall`,
    payTo: PAY_TO_ADDRESS,
    network: "eip155:8453",
    sampleUrl: `${baseUrl}/api/sample/audit`,
    resources: endpoints.map((e) => e.url),
    accepts: endpoints[0].accepts,
    endpoints,
    discovery: {
      mcp: `${baseUrl}/mcp`,
      mcpManifest: `${baseUrl}/.well-known/mcp.json`,
      openapi: `${baseUrl}/openapi.json`,
      llms: `${baseUrl}/llms.txt`,
    },
    hub: HUB_URL,
  };
}

export function buildMcpManifest(baseUrl = CANONICAL_URL) {
  return {
    name: SERVICE_ID,
    displayName: SERVICE_NAME,
    version: SERVICE_VERSION,
    description:
      "Zero-DB AI coding agent anti-sabotage git diff auditor, Claude Code pre-commit scope contract hook, and PR blast-radius firewall via x402 ($0.002), MCP & CLI.",
    url: baseUrl,
    mcpEndpoint: `${baseUrl}/mcp`,
    protocol: "streamable-http",
    protocolVersions: ["2026-07-28", "2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"],
    payment: {
      protocol: "x402",
      network: "eip155:8453",
      asset: BASE_USDC_ADDRESS,
      payTo: PAY_TO_ADDRESS,
      portal: PAYMENT_PORTAL,
    },
    repository: GITHUB_REPO_URL,
    tools: [
      "audit_agent_diff",
      "generate_scope_contract",
      "calculate_governance_tco",
      "get_scopemint_health",
    ],
  };
}

export function buildOpenApiSpec(baseUrl = CANONICAL_URL) {
  const sampleAudit = getSampleAudit("silent_sabotage_auth_bypass");
  const sampleContract = getSampleContract("silent_sabotage_auth_bypass");
  const sampleTco = calculateGovernanceTco();
  const sampleFixtures = generateScopeFixtures();

  return {
    openapi: "3.1.0",
    info: {
      title: `${SERVICE_NAME} API`,
      version: SERVICE_VERSION,
      description:
        "Deterministic 10-rule AI coding agent anti-sabotage diff auditor and scope contract generator with x402 Base USDC settlement.",
    },
    servers: [{ url: baseUrl }],
    paths: {
      "/api/health": {
        get: {
          summary: "Service health & pricing metadata",
          responses: { "200": { description: "OK" } },
        },
      },
      "/api/sample/audit": {
        get: {
          summary: "Free calibrated sample sabotage diff audit",
          responses: {
            "200": {
              description: "Sample sabotage audit JSON",
              content: { "application/json": { example: sampleAudit } },
            },
          },
        },
      },
      "/api/scope/audit": {
        post: {
          summary: "Paid x402 10-rule AI anti-sabotage git diff audit ($0.002 Base USDC)",
          "x-payment-info": { priceUsd: 0.002, network: "eip155:8453", asset: BASE_USDC_ADDRESS },
          requestBody: {
            required: false,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    diffText: { type: "string" },
                    contract: { type: "object" },
                    environment: { type: "string" },
                    scenario: { type: "string" },
                  },
                },
              },
            },
          },
          responses: {
            "200": { description: "Settled diff audit result", content: { "application/json": { example: sampleAudit } } },
            "402": { description: "Payment Required (x402)" },
          },
        },
      },
      "/api/scope/contract": {
        post: {
          summary: "Paid x402 .scopemint.json + Claude Code hook + GH Actions workflow ($0.003 Base USDC)",
          "x-payment-info": { priceUsd: 0.003, network: "eip155:8453", asset: BASE_USDC_ADDRESS },
          responses: {
            "200": { description: "Generated contract artifacts", content: { "application/json": { example: sampleContract } } },
            "402": { description: "Payment Required (x402)" },
          },
        },
      },
      "/api/scope/tco": {
        post: {
          summary: "Paid x402 PR governance SaaS TCO & incident savings calculator ($0.002 Base USDC)",
          "x-payment-info": { priceUsd: 0.002, network: "eip155:8453", asset: BASE_USDC_ADDRESS },
          responses: {
            "200": { description: "TCO breakdown", content: { "application/json": { example: sampleTco } } },
            "402": { description: "Payment Required (x402)" },
          },
        },
      },
      "/api/scope/fixtures": {
        get: {
          summary: "Paid x402 calibrated AI sabotage & Codex PR diff fixtures ($0.002 Base USDC)",
          "x-payment-info": { priceUsd: 0.002, network: "eip155:8453", asset: BASE_USDC_ADDRESS },
          responses: {
            "200": { description: "Fixtures payload", content: { "application/json": { example: sampleFixtures } } },
            "402": { description: "Payment Required (x402)" },
          },
        },
      },
    },
  };
}

export function buildLlmsTxt(baseUrl = CANONICAL_URL) {
  return `# ${SERVICE_NAME}
> Deterministic AI coding agent anti-sabotage & scope contract firewall for git diffs, Claude Code hooks, and Codex PR triage (<5ms, zero DB, zero payload retention).

## Live Endpoints
- Home & Interactive Tester: ${baseUrl}/
- Remote MCP (Streamable HTTP 2026-07-28): ${baseUrl}/mcp
- MCP Manifest: ${baseUrl}/.well-known/mcp.json
- x402 Catalog: ${baseUrl}/.well-known/x402.json
- OpenAPI Spec: ${baseUrl}/openapi.json
- Free Sample Audit: ${baseUrl}/api/sample/audit
- Paid x402 Diff Audit ($0.002 Base USDC): ${baseUrl}/api/scope/audit
- Paid x402 Contract & Hook Generator ($0.003 Base USDC): ${baseUrl}/api/scope/contract
- Paid x402 Governance TCO ($0.002 Base USDC): ${baseUrl}/api/scope/tco
- Paid x402 Chaos Fixtures ($0.002 Base USDC): ${baseUrl}/api/scope/fixtures

## Local Zero-Network CLI
- npx -y github:gewenbo01-debug/scopemint-x402 --stdio
- npx -y github:gewenbo01-debug/scopemint-x402 --audit --sample
- npx -y github:gewenbo01-debug/scopemint-x402 --git

## Guides
${SCOPEMINT_GUIDES.map((g) => `- ${g.title}: ${baseUrl}/guides/${g.slug}`).join("\n")}

## Settlement & Bundle
- Base USDC Treasury: ${PAY_TO_ADDRESS}
- Self-Hosted MIT Kit ($19): ${baseUrl}/#kit
- Sovereign AI Bundle: ${HUB_URL}
`;
}
