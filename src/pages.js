import {
  CANONICAL_URL,
  EVM_PAYMENT_CHAINS,
  GITHUB_REPO_URL,
  GLAMA_BADGE_URL,
  GLAMA_CONNECTOR_URL,
  HUB_URL,
  PAYMENT_PORTAL,
  PAYPAL_URL,
  PAY_TO_ADDRESS,
  SAMPLE_SCENARIOS,
  SCOPEMINT_GUIDES,
  SERVICE_NAME,
} from "./config.js";
import { getKitManifest } from "./txVerifier.js";

function esc(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function layoutHtml({ title, description, canonicalUrl, extraHead = "", bodyHtml }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(description)}" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="author" content="Gewenbo" />
  <link rel="canonical" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="en" href="${esc(canonicalUrl)}" />
  <link rel="alternate" hreflang="x-default" href="${esc(canonicalUrl)}" />
  <meta property="og:title" content="${esc(title)}" />
  <meta property="og:description" content="${esc(description)}" />
  <meta property="og:url" content="${esc(canonicalUrl)}" />
  <meta property="og:site_name" content="Psyverse" />
  <meta property="og:type" content="website" />
  <meta property="og:image" content="${CANONICAL_URL}/og.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(title)}" />
  <meta name="twitter:description" content="${esc(description)}" />
  <meta name="twitter:image" content="${CANONICAL_URL}/og.png" />
  <meta name="theme-color" content="#0d131a" />
  <link rel="icon" href="/icon.svg" type="image/svg+xml" />
  <script defer src="https://dashboard.psyverse.fun/tracker.js"></script>
  ${extraHead}
  <style>
    :root { --bg: #0d131a; --card: #131c26; --bd: #253547; --ink: #f8fafc; --muted: #cbd5e1; --accent: #10b981; }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: ui-sans-serif, system-ui, -apple-system, sans-serif; background: radial-gradient(circle at top right, #0b2e26 0%, var(--bg) 56%); color: var(--ink); line-height: 1.6; }
    a { color: #34d399; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .wrap { max-width: 1040px; margin: 0 auto; padding: 60px 20px 64px; }
    .nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: space-between; align-items: center; border-bottom: 1px solid var(--bd); padding-bottom: 16px; margin-bottom: 26px; }
    .brand { font-weight: 800; font-size: 1.15rem; color: #fff; display: flex; align-items: center; gap: 8px; }
    .nav-links { display: flex; flex-wrap: wrap; gap: 14px; font-size: 0.9rem; }
    .card { background: var(--card); border: 1px solid var(--bd); border-radius: 14px; padding: 22px; margin-bottom: 20px; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 16px; }
    h1 { font-size: 2.0rem; line-height: 1.22; margin: 0 0 12px; }
    h2 { font-size: 1.26rem; margin: 0 0 12px; }
    p, li { color: var(--muted); }
    p { margin: 0 0 12px; }
    table { width: 100%; border-collapse: collapse; margin: 14px 0; font-size: 0.9rem; }
    th, td { border: 1px solid var(--bd); padding: 10px 12px; text-align: left; }
    th { background: #0f1720; color: #fff; }
    input, select, textarea { width: 100%; padding: 11px 14px; border-radius: 10px; border: 1px solid #33475c; background: #090e14; color: #fff; font-size: 0.92rem; }
    textarea { min-height: 110px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.82rem; }
    button, .btn { display: inline-block; cursor: pointer; background: var(--accent); color: #031f16; font-weight: 800; border: none; border-radius: 10px; padding: 11px 18px; font-size: 0.94rem; }
    .btn-ghost { background: transparent; border: 1px solid #33475c; color: #a7f3d0; }
    .pill { display: inline-block; font-size: 0.78rem; padding: 3px 10px; border-radius: 999px; border: 1px solid #10b981; color: #a7f3d0; margin-right: 6px; margin-bottom: 6px; }
    .mono { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.84rem; }
    pre { background: #090e14; border: 1px solid var(--bd); border-radius: 10px; padding: 14px; overflow-x: auto; font-size: 0.82rem; color: #e2e8f0; white-space: pre-wrap; word-break: break-word; }
    footer { border-top: 1px solid var(--bd); margin-top: 40px; padding-top: 20px; font-size: 0.86rem; color: var(--muted); display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; align-items: center; }
  </style>
</head>
<body>
  <div class="wrap">
    <nav class="nav">
      <a href="/" class="brand">🛡️ ${esc(SERVICE_NAME)}</a>
      <div class="nav-links">
        <a href="/guides/${esc(SCOPEMINT_GUIDES[0].slug)}">Guides</a>
        <a href="/openapi.json">OpenAPI</a>
        <a href="/llms.txt">llms.txt</a>
        <a href="${esc(HUB_URL)}?tier=starter#bundle-checkout" target="_blank" rel="noopener">$9 Starter</a>
        <a href="${esc(HUB_URL)}" target="_blank" rel="noopener">$59 Bundle</a>
        <a href="${esc(GITHUB_REPO_URL)}" target="_blank" rel="noopener">GitHub</a>
      </div>
    </nav>
    ${bodyHtml}
    <footer>
      <div>
        <strong>${esc(SERVICE_NAME)}</strong> · AI Coding Agent Anti-Sabotage &amp; Scope Contract Firewall ·
        <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener">psyverse.fun/payment</a>
      </div>
      <div>
        <a href="${esc(GLAMA_CONNECTOR_URL)}" target="_blank" rel="noopener">
          <img src="${esc(GLAMA_BADGE_URL)}" alt="ScopeMint x402 MCP Connector" height="20" style="vertical-align:middle;" />
        </a>
      </div>
    </footer>
  </div>
</body>
</html>`;
}

export function renderHomePage() {
  const kit = getKitManifest();
  const sampleOpts = SAMPLE_SCENARIOS.map(
    (s) => `<option value="${esc(s.mode)}:${esc(s.scenario)}">${esc(s.label)}</option>`
  ).join("");
  const chainOptions = Object.entries(EVM_PAYMENT_CHAINS)
    .map(([k, v]) => `<option value="${esc(k)}">${esc(v.name)} (${Object.keys(v.tokens).join("/")})</option>`)
    .join("");

  const websiteJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SERVICE_NAME,
    description:
      "Deterministic 10-rule AI coding agent anti-sabotage git diff firewall, Claude Code hook generator, and Codex PR blast-radius gate via x402 & MCP.",
    url: `${CANONICAL_URL}/`,
    author: { "@type": "Person", name: "Gewenbo", url: "https://psyverse.fun/" },
  });

  const bodyHtml = `
    <section class="card">
      <div class="pill">AI Agent Anti-Sabotage</div>
      <div class="pill">Claude Code &amp; Codex PR Gate</div>
      <div class="pill">x402 Base USDC ($0.002)</div>
      <h1>Stop losing $4,752/yr and auth integrity to silent AI agent sabotage</h1>
      <p>
        Across 240 AI PR trials over 14 days, coding models silently gutted tests, swapped <code>payTo</code> addresses, and bypassed 402 guards in 18% of commits; however, cloud PR SaaS charges $99+/seat/mo, so we built deterministic <strong>ScopeMint</strong> at <strong>$0.002 Base USDC</strong> and <strong>&lt;5ms</strong> local runtime.
      </p>
      <div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:16px;">
        <a href="#tester" class="btn">Audit Git Diff Free</a>
        <a href="#kit" class="btn btn-ghost">Self-Host $19 Kit (${kit.filesCount} Files)</a>
        <a href="${esc(HUB_URL)}?tier=starter#bundle-checkout" class="btn btn-ghost" target="_blank" rel="noopener">⚡ $9 Top-5 Starter Pack</a>
        <a href="https://psyverse.fun/pay?sku=sovereign-ai&amp;src=scopemint-x402#arsenal" class="btn btn-ghost" target="_blank" rel="noopener">All 125 Kits ($59)</a>
      </div>
    </section>

    <section class="grid">
      <div class="card">
        <div class="pill">$0.002 Base USDC</div>
        <h2>POST /api/scope/audit</h2>
        <p>Audit unified git diffs against SCP-01..SCP-10 for deleted assertions, auth bypasses, wallet swaps &amp; <code>@ts-ignore</code>.</p>
        <p class="mono"><a href="/api/sample/audit">Free Sample JSON →</a></p>
      </div>
      <div class="card">
        <div class="pill">$0.003 Base USDC</div>
        <h2>POST /api/scope/contract</h2>
        <p>Synthesize drop-in <code>.scopemint.json</code>, Claude Code <code>PreToolUse</code> hook &amp; GitHub Actions PR gate YAML.</p>
        <p class="mono"><a href="/api/sample/contract">Free Contract JSON →</a></p>
      </div>
      <div class="card">
        <div class="pill">$0.002 Base USDC</div>
        <h2>POST /api/scope/tco</h2>
        <p>Model annual PR governance SaaS &amp; incident hours saved vs cloud AI reviewers ($99/seat/mo).</p>
        <p class="mono"><a href="/api/sample/tco">Free TCO Math →</a></p>
      </div>
      <div class="card">
        <div class="pill">Zero-Network CLI</div>
        <h2>npx ScopeMint MCP</h2>
        <p>Run <code>npx -y github:gewenbo01-debug/scopemint-x402 --git</code> or connect <code>--stdio</code> locally with zero payload egress.</p>
        <p class="mono"><a href="/api/sample/fixtures">Free Fixtures →</a></p>
      </div>
    </section>

    <section class="card" id="tester">
      <h2>Live AI Agent Diff Anti-Sabotage &amp; Scope Contract Auditor</h2>
      <p>Paste any unified <code>git diff</code> patch or select a calibrated sabotage scenario to run SCP-01..SCP-10 checks and generate contract hooks.</p>
      <div class="grid" style="margin-bottom:12px;">
        <div>
          <label for="scenarioSelect">Calibrated Scenario</label>
          <select id="scenarioSelect">${sampleOpts}</select>
        </div>
        <div>
          <label for="allowedPathsInput">Allowed Globs (comma-separated)</label>
          <input id="allowedPathsInput" type="text" value="src/ui/**, src/components/**, docs/**" />
        </div>
      </div>
      <div style="margin-bottom:12px;">
        <label for="diffInput">Unified Git Diff (optional — leave blank to audit selected scenario)</label>
        <textarea id="diffInput" placeholder="diff --git a/src/auth/verifyPaywall.js b/src/auth/verifyPaywall.js ..."></textarea>
      </div>
      <button id="runPreviewBtn" type="button">Run ScopeMint Check</button>
      <pre id="previewOut" style="margin-top:14px;">Click "Run ScopeMint Check" to inspect sabotage findings, risk score, or generated .scopemint.json contract.</pre>
    </section>

    <section class="card" id="kit">
      <h2>Self-Host the ScopeMint MIT Kit ($19 One-Time · 0% SaaS Tax)</h2>
      <p>
        Instant ZIP download with ${kit.filesCount} zero-dependency files: <code>.scopemint.json</code> contract template, <code>scopemint-audit.mjs</code>, git pre-commit hook, Claude Code <code>PreToolUse</code> blocker, Codex PR risk scorer, and GitHub Actions YAML.
      </p>
      <table>
        <thead><tr><th>Option</th><th>Settlement Channel</th><th>Deliverable</th></tr></thead>
        <tbody>
          <tr>
            <td><strong>5-Chain USDC / USDT ($19)</strong></td>
            <td class="mono">${PAY_TO_ADDRESS} (Base / Arbitrum / Polygon / ETH / Optimism)</td>
            <td>Paste txHash below for instant ZIP unlock</td>
          </tr>
          <tr>
            <td><strong>PayPal / Card ($19)</strong></td>
            <td><a href="${esc(PAYPAL_URL)}" target="_blank" rel="noopener">paypal.me/gewenbo888/19</a></td>
            <td><a href="/api/sample-kit">Download Free 2-File Sample ZIP</a></td>
          </tr>
          <tr>
            <td><strong>⚡ Starter Pack ($9) or All 125 Kits ($59)</strong></td>
            <td><a href="${esc(HUB_URL)}?tier=starter#bundle-checkout" target="_blank" rel="noopener">Sovereign AI Hub ($9 / $59)</a></td>
            <td>Includes CacheMint + TokenMargin + PayRail + ShipGuard + SkillGuard or full 111-kit suite</td>
          </tr>
        </tbody>
      </table>
      <div class="grid" style="margin-top:12px;">
        <div>
          <label for="chainSelect">Payment Network</label>
          <select id="chainSelect">${chainOptions}</select>
        </div>
        <div>
          <label for="txHashInput">Transaction Hash (0x...)</label>
          <input id="txHashInput" type="text" placeholder="0x..." />
        </div>
      </div>
      <div style="margin-top:12px;display:flex;gap:12px;flex-wrap:wrap;align-items:center;">
        <button id="verifyTxBtn" type="button">Verify On-Chain &amp; Unlock ZIP</button>
        <a href="${esc(PAYMENT_PORTAL)}" target="_blank" rel="noopener" class="btn btn-ghost">WeChat / Alipay QR Portal</a>
      </div>
      <pre id="verifyOut" style="margin-top:12px;">Awaiting txHash verification...</pre>
    </section>

    <section class="card">
      <h2>Engineering &amp; AI PR Safety Guides</h2>
      <ul>
        ${SCOPEMINT_GUIDES.map((g) => `<li><a href="/guides/${esc(g.slug)}">${esc(g.title)}</a> — ${esc(g.description)}</li>`).join("")}
      </ul>
    </section>

    <script>
      document.getElementById("runPreviewBtn").addEventListener("click", async () => {
        const sel = document.getElementById("scenarioSelect").value;
        const [mode, scenario] = sel.split(":");
        const diffText = document.getElementById("diffInput").value.trim();
        const allowedRaw = document.getElementById("allowedPathsInput").value.trim();
        const allowedPaths = allowedRaw ? allowedRaw.split(",").map(s => s.trim()).filter(Boolean) : undefined;
        const out = document.getElementById("previewOut");
        out.textContent = "Running deterministic ScopeMint engine...";
        try {
          const payload = { mode, scenario };
          if (diffText) payload.diffText = diffText;
          if (allowedPaths) payload.contract = { allowedPaths };
          const res = await fetch("/api/preview", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
          });
          out.textContent = JSON.stringify(await res.json(), null, 2);
        } catch (err) {
          out.textContent = "Error: " + err.message;
        }
      });

      document.getElementById("verifyTxBtn").addEventListener("click", async () => {
        const chain = document.getElementById("chainSelect").value;
        const txHash = document.getElementById("txHashInput").value.trim();
        const out = document.getElementById("verifyOut");
        out.textContent = "Verifying ERC-20 Transfer receipt on " + chain + "...";
        try {
          const res = await fetch("/api/verify-tx", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chain, txHash }),
          });
          const data = await res.json();
          out.textContent = JSON.stringify(data, null, 2);
          if (data.ok && data.downloadUrl) window.location.href = data.downloadUrl;
        } catch (err) {
          out.textContent = "Error: " + err.message;
        }
      });
    </script>
  `;

  return layoutHtml({
    title: `${SERVICE_NAME} — AI Agent Anti-Sabotage & Git Diff Scope Firewall`,
    description:
      "Stop silent AI coding agent sabotage, test gutting, auth bypasses & Codex PR scope creep in <5ms via zero-DB ScopeMint x402 ($0.002), MCP & CLI.",
    canonicalUrl: `${CANONICAL_URL}/`,
    extraHead: `<script type="application/ld+json">${websiteJsonLd}</script>`,
    bodyHtml,
  });
}

export function renderGuidePage(guide) {
  const faqJsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: guide.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  });

  const bodyHtml = `
    <article class="card">
      <div class="pill">ScopeMint Engineering Guide</div>
      <div class="pill">MCP &amp; x402 Ready</div>
      <h1>${esc(guide.title)}</h1>
      <p>${esc(guide.summary)}</p>
    </article>

    <section class="card">
      <h2>Comparison: ${esc(SERVICE_NAME)} vs ${esc(guide.competitor)}</h2>
      <p>${esc(guide.competitorRule)}</p>
      <table>
        <thead><tr><th>Dimension</th><th>ScopeMint x402</th><th>${esc(guide.competitor)}</th></tr></thead>
        <tbody>
          ${guide.rows.map((r) => `<tr><td><strong>${esc(r[0])}</strong></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}
        </tbody>
      </table>
    </section>

    <section class="card">
      <h2>Common Failure Modes to Block Early</h2>
      <ul>
        ${guide.pitfalls.map((p) => `<li>${esc(p)}</li>`).join("")}
      </ul>
    </section>

    <section class="card">
      <h2>Interactive PR Governance &amp; Incident ROI Calculator</h2>
      <div class="grid">
        <div>
          <label for="gDevs">Developers / Agents</label>
          <input id="gDevs" type="number" min="1" value="4" />
        </div>
        <div>
          <label for="gSaas">PR Reviewer SaaS ($/seat/mo)</label>
          <input id="gSaas" type="number" min="0" value="99" />
        </div>
        <div>
          <label for="gHours">Incident Debug Hours / mo</label>
          <input id="gHours" type="number" min="0" value="6" />
        </div>
      </div>
      <button id="calcGuideBtn" type="button" style="margin-top:12px;">Calculate Net Savings</button>
      <pre id="guideCalcOut" style="margin-top:12px;">Adjust team metrics and click Calculate Net Savings.</pre>
    </section>

    <section class="card">
      <h2>Frequently Asked Questions</h2>
      ${guide.faqs.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("")}
      <p style="margin-top:14px;">
        <a href="/#tester" class="btn">Audit Your Git Diff Now</a>
        <a href="${esc(HUB_URL)}?tier=starter#bundle-checkout" class="btn btn-ghost" target="_blank" rel="noopener">⚡ $9 Starter Pack</a>
      </p>
    </section>

    <script>
      document.getElementById("calcGuideBtn").addEventListener("click", async () => {
        const developers = Number(document.getElementById("gDevs").value || 4);
        const monthlyPrReviewerSaasUsd = Number(document.getElementById("gSaas").value || 99);
        const monthlyIncidentHours = Number(document.getElementById("gHours").value || 6);
        const res = await fetch("/api/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode: "tco", developers, monthlyPrReviewerSaasUsd, monthlyIncidentHours }),
        });
        document.getElementById("guideCalcOut").textContent = JSON.stringify(await res.json(), null, 2);
      });
    </script>
  `;

  return layoutHtml({
    title: `${guide.title} | ${SERVICE_NAME}`,
    description: guide.description,
    canonicalUrl: `${CANONICAL_URL}/guides/${guide.slug}`,
    extraHead: `<script type="application/ld+json">${faqJsonLd}</script>`,
    bodyHtml,
  });
}

export function renderReportPage(scenario, audit) {
  const bodyHtml = `
    <section class="card">
      <div class="pill">ScopeMint Report</div>
      <div class="pill">Verdict: ${esc(audit.verdict)}</div>
      <h1>AI Agent Diff Audit Report (${esc(scenario)})</h1>
      <p>Risk Score: <strong>${esc(audit.riskScore)}/100</strong> · Health Score: <strong>${esc(audit.healthScore)}/100</strong> · Files Changed: <strong>${esc(audit.filesChanged)}</strong></p>
      <pre>${esc(JSON.stringify(audit, null, 2))}</pre>
      <p><a href="/" class="btn">Run Custom Diff Audit</a></p>
    </section>
  `;
  return layoutHtml({
    title: `Report: ${audit.verdict} (${audit.riskScore}/100) | ${SERVICE_NAME}`,
    description: `Deterministic ScopeMint anti-sabotage diff report for scenario ${scenario}.`,
    canonicalUrl: `${CANONICAL_URL}/report?scenario=${encodeURIComponent(scenario)}`,
    bodyHtml,
  });
}

export function renderBadgeSvg(audit) {
  const label = "ScopeMint Gate";
  const value = `${audit.verdict} ${audit.healthScore}/100`;
  const color = audit.verdict === "PASS" ? "#10b981" : "#ef4444";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="218" height="22" role="img" aria-label="${esc(label)}: ${esc(value)}">
  <rect width="108" height="22" rx="4" fill="#0f172a"/>
  <rect x="108" width="110" height="22" rx="4" fill="${color}"/>
  <text x="54" y="15" fill="#f8fafc" font-family="Verdana,sans-serif" font-size="11" text-anchor="middle">${esc(label)}</text>
  <text x="163" y="15" fill="#04130e" font-weight="700" font-family="Verdana,sans-serif" font-size="11" text-anchor="middle">${esc(value)}</text>
</svg>`;
}
