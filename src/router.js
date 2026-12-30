import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  CANONICAL_URL,
  PAY_TO_ADDRESS,
  PRICING,
  SCOPEMINT_GUIDES,
  SERVICE_ID,
  SERVICE_NAME,
  SERVICE_VERSION,
} from "./config.js";
import { buildLlmsTxt, buildMcpManifest, buildOpenApiSpec, buildX402Catalog } from "./discovery.js";
import { MCP_TOOLS, handleMcpRequest } from "./mcp.js";
import { renderBadgeSvg, renderGuidePage, renderHomePage, renderReportPage } from "./pages.js";
import {
  SAMPLE_SABOTAGE_DIFF,
  auditDiffScope,
  calculateGovernanceTco,
  generateScopeContractArtifacts,
  generateScopeFixtures,
  getSampleAudit,
  getSampleContract,
  validateScopeInput,
} from "./scopeEngine.js";
import {
  buildSampleZipBuffer,
  buildZipBuffer,
  getKitManifest,
  verifyKitToken,
  verifyOnChainStablecoinOrder,
} from "./txVerifier.js";
import {
  buildCompactPaymentHeader,
  buildPaymentRequiredBody,
  encodeBase64Json,
  extractPaymentHeader,
  verifyAndSettleX402,
} from "./x402.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.resolve(__dirname, "..", "public");

function corsHeaders(extra = {}) {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, HEAD, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, PAYMENT-SIGNATURE, X-PAYMENT, Authorization",
    "Access-Control-Expose-Headers": "PAYMENT-REQUIRED, PAYMENT-RESPONSE, X-PAYMENT-RESPONSE",
    ...extra,
  };
}

function sendRaw(req, res, statusCode, body, headers = {}) {
  res.writeHead(statusCode, corsHeaders(headers));
  if (req.method === "HEAD") {
    res.end();
    return;
  }
  res.end(body);
}

function sendJson(req, res, statusCode, data, extraHeaders = {}) {
  sendRaw(req, res, statusCode, JSON.stringify(data, null, 2), {
    "Content-Type": "application/json; charset=utf-8",
    ...extraHeaders,
  });
}

function sendHtml(req, res, statusCode, html) {
  sendRaw(req, res, statusCode, html, {
    "Content-Type": "text/html; charset=utf-8",
  });
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  if (!raw) return {};
  return JSON.parse(raw);
}

function getBaseUrl(req) {
  const host = req.headers["x-forwarded-host"] || req.headers.host || "";
  if (host.includes("scopemint.psyverse.fun")) return CANONICAL_URL;
  if (!host) return CANONICAL_URL;
  const proto =
    req.headers["x-forwarded-proto"] ||
    (host.startsWith("127.0.0.1") || host.startsWith("localhost") ? "http" : "https");
  return `${proto}://${host}`;
}

async function handlePaidX402Route({
  req,
  res,
  baseUrl,
  amountAtomic,
  description,
  bazaarMeta,
  validateInput,
  runner,
}) {
  const resourceUrl = `${baseUrl}${new URL(req.url, baseUrl).pathname}`;
  const paymentPayload = extractPaymentHeader(req.headers);

  if (!paymentPayload) {
    const body = buildPaymentRequiredBody({ amountAtomic, resourceUrl, description, bazaarMeta });
    const encoded = encodeBase64Json(body);
    return sendJson(req, res, 402, body, {
      "PAYMENT-REQUIRED":
        encoded.length <= 8192 ? encoded : buildCompactPaymentHeader({ amountAtomic, resourceUrl, description }),
    });
  }

  const inputCheck = validateInput ? validateInput() : { ok: true };
  if (inputCheck && !inputCheck.ok) {
    return sendJson(req, res, 400, { error: inputCheck.error || "Invalid input" });
  }

  let settled;
  try {
    settled = await verifyAndSettleX402({ paymentPayload, amountAtomic, resourceUrl, description });
  } catch (err) {
    return sendJson(req, res, 400, { error: err?.message || "Invalid payment payload" });
  }

  if (!settled.ok) {
    const body = {
      ...buildPaymentRequiredBody({ amountAtomic, resourceUrl, description, bazaarMeta }),
      verificationFailedReason: settled.error,
    };
    const encoded = encodeBase64Json(body);
    return sendJson(req, res, 402, body, {
      "PAYMENT-REQUIRED":
        encoded.length <= 8192 ? encoded : buildCompactPaymentHeader({ amountAtomic, resourceUrl, description }),
    });
  }

  const result = await runner();
  const receiptHeader = encodeBase64Json({
    success: true,
    settlement: settled.settlement,
  });
  return sendJson(req, res, 200, { ...result, paymentSettled: true }, {
    "PAYMENT-RESPONSE": receiptHeader,
    "X-PAYMENT-RESPONSE": receiptHeader,
  });
}

function servePublicAsset(req, res, filename, contentType) {
  const filePath = path.join(PUBLIC_DIR, filename);
  if (!fs.existsSync(filePath)) return false;
  const buf = fs.readFileSync(filePath);
  sendRaw(req, res, 200, buf, {
    "Content-Type": contentType,
    "Cache-Control": "public, max-age=3600",
  });
  return true;
}

export async function routeRequest(req, res) {
  try {
    if (req.method === "OPTIONS") {
      res.writeHead(204, corsHeaders());
      res.end();
      return;
    }

    const baseUrl = getBaseUrl(req);
    const parsedUrl = new URL(req.url || "/", baseUrl);
    const pathname = parsedUrl.pathname;

    if (pathname === "/" && (req.method === "GET" || req.method === "HEAD")) {
      return sendHtml(req, res, 200, renderHomePage());
    }
    if (pathname === "/icon.svg" && (req.method === "GET" || req.method === "HEAD")) {
      if (servePublicAsset(req, res, "icon.svg", "image/svg+xml")) return;
    }
    if (pathname === "/og.png" && (req.method === "GET" || req.method === "HEAD")) {
      if (servePublicAsset(req, res, "og.png", "image/png")) return;
    }
    if (pathname === "/robots.txt" && (req.method === "GET" || req.method === "HEAD")) {
      return sendRaw(req, res, 200, `User-agent: *\nAllow: /\nSitemap: ${CANONICAL_URL}/sitemap.xml\n`, {
        "Content-Type": "text/plain; charset=utf-8",
      });
    }
    if (pathname === "/sitemap.xml" && (req.method === "GET" || req.method === "HEAD")) {
      const urls = [`${CANONICAL_URL}/`, ...SCOPEMINT_GUIDES.map((g) => `${CANONICAL_URL}/guides/${g.slug}`)];
      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
        .map((u) => `  <url><loc>${u}</loc></url>`)
        .join("\n")}\n</urlset>`;
      return sendRaw(req, res, 200, xml, { "Content-Type": "application/xml; charset=utf-8" });
    }
    if (pathname === "/llms.txt" && (req.method === "GET" || req.method === "HEAD")) {
      return sendRaw(req, res, 200, buildLlmsTxt(baseUrl), { "Content-Type": "text/plain; charset=utf-8" });
    }
    if (pathname === "/openapi.json" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, buildOpenApiSpec(baseUrl));
    }
    if ((pathname === "/.well-known/x402" || pathname === "/.well-known/x402.json") && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, buildX402Catalog(baseUrl));
    }
    if ((pathname === "/.well-known/mcp.json" || pathname === "/.well-known/mcp") && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, buildMcpManifest(baseUrl));
    }

    if (pathname.startsWith("/guides/") && (req.method === "GET" || req.method === "HEAD")) {
      const slug = pathname.replace("/guides/", "").replace(/\/+$/, "");
      const guide = SCOPEMINT_GUIDES.find((g) => g.slug === slug);
      if (guide) return sendHtml(req, res, 200, renderGuidePage(guide));
    }

    if (pathname === "/report" && (req.method === "GET" || req.method === "HEAD")) {
      const scenario = parsedUrl.searchParams.get("scenario") || "silent_sabotage_auth_bypass";
      return sendHtml(req, res, 200, renderReportPage(scenario, getSampleAudit(scenario)));
    }
    if (pathname === "/badge.svg" && (req.method === "GET" || req.method === "HEAD")) {
      const scenario = parsedUrl.searchParams.get("scenario") || "clean_scoped_feature_diff";
      return sendRaw(req, res, 200, renderBadgeSvg(getSampleAudit(scenario)), {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "public, max-age=300",
      });
    }

    if (pathname === "/api/health" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, {
        ok: true,
        service: SERVICE_NAME,
        serviceId: SERVICE_ID,
        version: SERVICE_VERSION,
        canonicalUrl: CANONICAL_URL,
        payTo: PAY_TO_ADDRESS,
        network: "eip155:8453",
        pricing: PRICING,
        mcpTools: MCP_TOOLS.length,
        kit: getKitManifest(),
      });
    }
    if (pathname === "/api/kit-manifest" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, getKitManifest());
    }
    if (pathname === "/api/sample/audit" && (req.method === "GET" || req.method === "HEAD")) {
      const scenario = parsedUrl.searchParams.get("scenario") || "silent_sabotage_auth_bypass";
      return sendJson(req, res, 200, getSampleAudit(scenario));
    }
    if (pathname === "/api/sample/contract" && (req.method === "GET" || req.method === "HEAD")) {
      const scenario = parsedUrl.searchParams.get("scenario") || "silent_sabotage_auth_bypass";
      return sendJson(req, res, 200, getSampleContract(scenario));
    }
    if (pathname === "/api/sample/tco" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(
        req,
        res,
        200,
        calculateGovernanceTco({
          developers: Number(parsedUrl.searchParams.get("developers") || 4),
          monthlyPrReviewerSaasUsd: Number(parsedUrl.searchParams.get("monthlyPrReviewerSaasUsd") || 99),
          monthlyIncidentHours: Number(parsedUrl.searchParams.get("monthlyIncidentHours") || 6),
        })
      );
    }
    if (pathname === "/api/sample/fixtures" && (req.method === "GET" || req.method === "HEAD")) {
      return sendJson(req, res, 200, generateScopeFixtures());
    }
    if (pathname === "/api/sample-kit" && (req.method === "GET" || req.method === "HEAD")) {
      const buf = buildSampleZipBuffer();
      return sendRaw(req, res, 200, buf, {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="scopemint-sample-kit.zip"',
      });
    }

    if (pathname === "/api/preview" && req.method === "POST") {
      const body = await readJsonBody(req);
      const mode = body.mode || "audit";
      if (mode === "tco") return sendJson(req, res, 200, calculateGovernanceTco(body));
      if (mode === "contract") {
        const check = validateScopeInput(body);
        if (!check.ok) return sendJson(req, res, 400, { error: check.error });
        if (body.diffText) {
          return sendJson(req, res, 200, generateScopeContractArtifacts({ diffText: body.diffText, ...(body.contract || {}) }));
        }
        return sendJson(req, res, 200, getSampleContract(body.scenario || "silent_sabotage_auth_bypass"));
      }
      if (body.diffText) {
        const check = validateScopeInput(body);
        if (!check.ok) return sendJson(req, res, 400, { error: check.error });
        return sendJson(req, res, 200, auditDiffScope({ diffText: body.diffText, contract: body.contract, environment: "preview" }));
      }
      return sendJson(req, res, 200, getSampleAudit(body.scenario || "silent_sabotage_auth_bypass"));
    }

    if (pathname === "/api/verify-tx" && req.method === "POST") {
      const body = await readJsonBody(req);
      const result = await verifyOnChainStablecoinOrder({ chain: body.chain, txHash: body.txHash });
      return sendJson(req, res, result.ok ? 200 : 400, result);
    }

    if (pathname === "/api/download-kit" && (req.method === "GET" || req.method === "HEAD")) {
      const token = parsedUrl.searchParams.get("token") || "";
      const check = verifyKitToken(token);
      if (!check.valid) return sendJson(req, res, 403, { error: check.reason });
      const zipBuf = buildZipBuffer();
      return sendRaw(req, res, 200, zipBuf, {
        "Content-Type": "application/zip",
        "Content-Disposition": 'attachment; filename="scopemint-contract-kit-v1.0.zip"',
      });
    }

    if (pathname === "/api/scope/audit" && (req.method === "POST" || req.method === "GET")) {
      const body = req.method === "POST" ? await readJsonBody(req) : {};
      const sampleAudit = getSampleAudit("silent_sabotage_auth_bypass");
      return handlePaidX402Route({
        req,
        res,
        baseUrl,
        amountAtomic: PRICING.auditAtomic,
        description: "10-Rule AI Agent Anti-Sabotage Diff Audit ($0.002 Base USDC)",
        bazaarMeta: {
          method: "POST",
          name: "ScopeMint 10-Rule Anti-Sabotage Diff Audit",
          bodyParams: {
            diffText: SAMPLE_SABOTAGE_DIFF.slice(0, 180),
            environment: "ci",
          },
          outputExample: {
            ok: true,
            verdict: sampleAudit.verdict,
            riskScore: sampleAudit.riskScore,
            findingsCount: sampleAudit.findingsCount,
          },
        },
        validateInput: () => validateScopeInput(body),
        runner: async () =>
          body.diffText
            ? auditDiffScope({ diffText: body.diffText, contract: body.contract, environment: body.environment || "api" })
            : getSampleAudit(body.scenario || "silent_sabotage_auth_bypass"),
      });
    }

    if (pathname === "/api/scope/contract" && (req.method === "POST" || req.method === "GET")) {
      const body = req.method === "POST" ? await readJsonBody(req) : {};
      const sampleContract = getSampleContract("silent_sabotage_auth_bypass");
      return handlePaidX402Route({
        req,
        res,
        baseUrl,
        amountAtomic: PRICING.contractAtomic,
        description: "ScopeMint Contract, Claude Code Hook & CI Gate Generator ($0.003 Base USDC)",
        bazaarMeta: {
          method: "POST",
          name: "ScopeMint Contract & Hook Generator",
          bodyParams: {
            allowedPaths: ["src/ui/**"],
            maxFiles: 5,
            maxDeletedLines: 40,
          },
          outputExample: {
            ok: true,
            verdict: sampleContract.verdict,
            findingsCount: sampleContract.findingsCount,
          },
        },
        validateInput: () => validateScopeInput(body),
        runner: async () =>
          body.scenario ? getSampleContract(body.scenario) : generateScopeContractArtifacts(body),
      });
    }

    if (pathname === "/api/scope/tco" && (req.method === "POST" || req.method === "GET")) {
      const body = req.method === "POST" ? await readJsonBody(req) : {};
      const sampleTco = calculateGovernanceTco();
      return handlePaidX402Route({
        req,
        res,
        baseUrl,
        amountAtomic: PRICING.tcoAtomic,
        description: "AI PR Governance SaaS TCO & Incident Savings Calculator ($0.002 Base USDC)",
        bazaarMeta: {
          method: "POST",
          name: "ScopeMint PR Governance TCO Calculator",
          bodyParams: {
            developers: 4,
            monthlyPrReviewerSaasUsd: 99,
            monthlyIncidentHours: 6,
          },
          outputExample: {
            ok: true,
            annualSaasTaxSavedUsd: sampleTco.annualSaasTaxSavedUsd,
            totalFirstYearNetSavingsUsd: sampleTco.totalFirstYearNetSavingsUsd,
          },
        },
        runner: async () => calculateGovernanceTco(body),
      });
    }

    if (pathname === "/api/scope/fixtures" && req.method === "GET") {
      return handlePaidX402Route({
        req,
        res,
        baseUrl,
        amountAtomic: PRICING.fixturesAtomic,
        description: "Calibrated AI Sabotage & Codex PR Diff Fixtures ($0.002 Base USDC)",
        bazaarMeta: {
          method: "GET",
          name: "ScopeMint Anti-Sabotage Fixtures",
          queryParams: { scenario: "all" },
          outputExample: { ok: true, fixtureCount: 4 },
        },
        runner: async () => generateScopeFixtures(),
      });
    }

    if (pathname === "/mcp") {
      if (req.method === "GET" || req.method === "HEAD") {
        return sendJson(req, res, 200, buildMcpManifest(baseUrl));
      }
      if (req.method === "POST") {
        let rpc;
        try {
          rpc = await readJsonBody(req);
        } catch (parseErr) {
          return sendJson(req, res, 200, {
            jsonrpc: "2.0",
            id: null,
            error: { code: -32700, message: `Parse error: ${parseErr.message}` },
          });
        }
        const reply = await handleMcpRequest(rpc, { baseUrl, headers: req.headers });
        if (reply === null) {
          res.writeHead(204, corsHeaders());
          res.end();
          return;
        }
        return sendJson(req, res, 200, reply);
      }
    }

    return sendJson(req, res, 404, { error: "Not found" });
  } catch (err) {
    return sendJson(req, res, 500, { error: err?.message || "Internal server error" });
  }
}
