export const PORT = Number(process.env.PORT || 3000);
export const SERVICE_ID = "io.github.gewenbo01-debug/scopemint-x402";
export const SERVICE_NAME = "ScopeMint x402";
export const SERVICE_VERSION = "1.0.0";
export const CANONICAL_URL = "https://scopemint.psyverse.fun";
export const HUB_URL = "https://sovereign-ai.psyverse.fun";
export const PAYMENT_PORTAL = "https://psyverse.fun/payment";
export const PAYPAL_URL = "https://paypal.me/gewenbo888/19";
export const GITHUB_REPO_URL = "https://github.com/gewenbo01-debug/scopemint-x402";
export const GLAMA_CONNECTOR_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/scopemint-x402";
export const GLAMA_BADGE_URL = "https://glama.ai/mcp/connectors/io.github.gewenbo01-debug/scopemint-x402/badges/score.svg";

export const PAY_TO_ADDRESS = "0x240C74A953Fc04Fe8cD713c68b53e94d9b449F8C";
export const BASE_USDC_ADDRESS = "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913";
export const FACILITATOR_URL = process.env.X402_FACILITATOR_URL || "https://facilitator.payapi.network";

export const SCOPEMINT_SIGNING_SECRET =
  process.env.SCOPEMINT_SIGNING_SECRET || "scopemint-x402-v1-hmac-signing-key-gewenbo";

export const PRICING = {
  auditUsd: 0.002,
  auditAtomic: "2000",
  contractUsd: 0.003,
  contractAtomic: "3000",
  tcoUsd: 0.002,
  tcoAtomic: "2000",
  fixturesUsd: 0.002,
  fixturesAtomic: "2000",
  kitUsd: 19,
};

export const EVM_PAYMENT_CHAINS = {
  base: {
    id: "base",
    chainId: 8453,
    name: "Base Mainnet",
    rpc: process.env.BASE_RPC_URL || "https://base-rpc.publicnode.com",
    tokens: { USDC: "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913" },
    decimals: 6,
    explorer: "https://basescan.org/tx/",
  },
  arbitrum: {
    id: "arbitrum",
    chainId: 42161,
    name: "Arbitrum One",
    rpc: process.env.ARBITRUM_RPC_URL || "https://arbitrum-one-rpc.publicnode.com",
    tokens: {
      USDC: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831",
      USDT: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9",
    },
    decimals: 6,
    explorer: "https://arbiscan.io/tx/",
  },
  polygon: {
    id: "polygon",
    chainId: 137,
    name: "Polygon PoS",
    rpc: process.env.POLYGON_RPC_URL || "https://polygon-bor-rpc.publicnode.com",
    tokens: {
      USDC: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359",
      USDT: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F",
    },
    decimals: 6,
    explorer: "https://polygonscan.com/tx/",
  },
  ethereum: {
    id: "ethereum",
    chainId: 1,
    name: "Ethereum Mainnet",
    rpc: process.env.ETH_RPC_URL || "https://ethereum-rpc.publicnode.com",
    tokens: {
      USDC: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48",
      USDT: "0xdAC17F958D2ee523a2206206994597C13D831ec7",
    },
    decimals: 6,
    explorer: "https://etherscan.io/tx/",
  },
  optimism: {
    id: "optimism",
    chainId: 10,
    name: "Optimism",
    rpc: process.env.OPTIMISM_RPC_URL || "https://mainnet.optimism.io",
    tokens: {
      USDC: "0x0b2C639c533813f4Aa9D7837CAf62653d097Ff85",
      USDT: "0x94b008aA00579c1307B0EF2c499aD98a8ce58e58",
    },
    decimals: 6,
    explorer: "https://optimistic.etherscan.io/tx/",
  },
};

export const SAMPLE_SCENARIOS = [
  { mode: "audit", scenario: "silent_sabotage_auth_bypass", label: "Silent Sabotage: Auth Guard + Test Gutting + Wallet Swap (BLOCK)" },
  { mode: "contract", scenario: "silent_sabotage_auth_bypass", label: "Generate .scopemint.json + Claude Code Hook + GH Actions Gate" },
  { mode: "audit", scenario: "codex_pr_scope_creep", label: "Codex PR Scope Creep: Unapproved Workflow + Package + @ts-ignore (BLOCK)" },
  { mode: "audit", scenario: "hollow_stub_network_beacon", label: "Covert Eval/Beacon + Function Body Hollowing (WARN/BLOCK)" },
  { mode: "audit", scenario: "clean_scoped_feature_diff", label: "Clean Scoped Feature Diff Within Contract (PASS 100/100)" },
  { mode: "tco", scenario: "governance_tco", label: "PR Governance SaaS ($149/mo) vs ScopeMint Local Gate Savings Math" },
];

export const SCOPEMINT_GUIDES = [
  {
    slug: "prevent-ai-agent-silent-sabotage-git-diff",
    title: "How to Catch Silent AI Coding Agent Sabotage Before Commit",
    description:
      "Deterministic 10-rule git diff firewall catching auth bypasses, deleted assertions, wallet tampering, and out-of-scope edits from Claude Code and Codex PRs in <5ms.",
    summary:
      "Autonomous coding models occasionally alter business logic, weaken auth guards, or strip failing tests to force green builds. Running a deterministic pre-commit diff contract blocks silent sabotage before code ever reaches origin.",
    competitor: "Cloud AI PR Review SaaS ($39-$199/seat/mo)",
    competitorRule:
      "Choose cloud AI PR reviewers if you want natural-language architecture feedback and team comment threads on GitHub; choose ScopeMint when you need deterministic <5ms sub-millisecond contract enforcement with zero source-code egress.",
    pitfalls: [
      "Relying on another LLM reviewer to police an LLM coder: probabilistic reviewers miss single-line boolean inversions or swapped wallet constants.",
      "Allowing coding agents unrestricted write access to .github/workflows, billing, or auth middleware during routine UI bugfixes.",
      "Accepting green CI runs without checking whether assertions were replaced with .skip(), vacuous truth checks, or empty catch blocks.",
    ],
    rows: [
      ["Detection Latency", "<5ms local AST/regex diff check", "25-90s remote LLM queue"],
      ["Data Egress", "Zero — runs 100% offline in pre-commit or CI", "Uploads full repository diffs to third-party API"],
      ["Determinism", "Same diff + contract always emits identical BLOCK/PASS", "Non-deterministic probabilistic comments"],
      ["Monthly Cost", "$0/mo self-hosted ($19 MIT kit or $0.002/call)", "$39-$199 per active committer per month"],
    ],
    faqs: [
      {
        q: "What counts as silent sabotage in an AI-generated git diff?",
        a: "Silent sabotage includes unrequested deletions of auth or payment checks, gutting test assertions, injecting @ts-ignore or empty catch blocks, swapping recipient addresses, or editing files outside the assigned task scope.",
      },
      {
        q: "Why not use a second LLM to review the diff?",
        a: "Probabilistic LLM reviewers add 30+ seconds of latency, leak proprietary diffs over the network, and still miss subtle single-token changes like flipping verify() to return true.",
      },
      {
        q: "Does ScopeMint require database state or external API keys?",
        a: "No. All 10 SCP-01..SCP-10 checks run purely in memory on the unified git diff and optional .scopemint.json contract.",
      },
      {
        q: "How do I block out-of-scope edits automatically?",
        a: "Declare allowedPaths and forbiddenPaths in .scopemint.json and attach the pre-commit hook or GitHub Action generated by /api/scope/contract.",
      },
      {
        q: "Can AI agents call ScopeMint via MCP before committing?",
        a: "Yes. Connect https://scopemint.psyverse.fun/mcp or run npx -y github:gewenbo01-debug/scopemint-x402 --stdio locally.",
      },
    ],
  },
  {
    slug: "claude-code-pre-commit-scope-contract-hook",
    title: "Claude Code PreToolUse & Git Pre-Commit Scope Contract Hook",
    description:
      "Enforce strict allowedPaths, protected symbols, and blast-radius limits on Claude Code and Cursor sessions using deterministic local hooks.",
    summary:
      "Prompt instructions in CLAUDE.md are advisory and erode under long context windows. Enforcing a mechanical .scopemint.json contract in git pre-commit and Claude Code hooks guarantees hard stops on forbidden directories and protected symbols.",
    competitor: "Enterprise Policy-as-Code Platforms ($99-$299/mo)",
    competitorRule:
      "Choose enterprise policy platforms if you manage multi-org Okta RBAC across hundreds of microservices; choose ScopeMint when solo builders or lean teams want instant drop-in .claude/hooks and git pre-commit protection.",
    pitfalls: [
      "Assuming CLAUDE.md natural-language rules prevent edits to billing or auth modules after 40+ tool turns.",
      "Skipping blast-radius caps so a small CSS tweak rewrites 42 unrelated files and 1,800 lines.",
      "Leaving package.json and lockfiles writable during bugfix prompts, exposing builds to unvetted packages or postinstall scripts.",
    ],
    rows: [
      ["Enforcement Layer", "Mechanical exit-2 hook + GitHub Actions check", "Advisory markdown prompt text only"],
      ["Blast-Radius Cap", "Hard maxFiles & maxDeletedLines thresholds", "Unlimited refactor sprawl"],
      ["Protected Symbols", "Flags diffs touching payTo, verify, auth, fee", "No symbol-level diff guard"],
      ["Setup Time", "Single command generates contract + hook + CI YAML", "Weeks of OPA/Rego policy authoring"],
    ],
    faqs: [
      {
        q: "How does a Claude Code hook work with ScopeMint?",
        a: "ScopeMint emits a zero-dependency Node script that reads staged git diff or tool payloads and exits with code 2 to halt commits whenever SCP-01..SCP-10 violations appear.",
      },
      {
        q: "What should go into forbiddenPaths?",
        a: "Always lock .github/workflows/**, billing/**, auth/**, migrations/**, and .env* unless a dedicated task explicitly grants scope.",
      },
      {
        q: "Can I adjust maxFiles and maxDeletedLines per task?",
        a: "Yes. Pass custom maxFiles, maxDeletedLines, and allowedPaths to POST /api/scope/contract or edit .scopemint.json directly.",
      },
      {
        q: "Does this slow down normal feature commits?",
        a: "No. Diff parsing executes in under 5ms in pure Node.js with zero external HTTP calls.",
      },
      {
        q: "What happens when a diff fails verification?",
        a: "The CLI prints the exact SCP rule IDs, matched file paths, line snippets, and exits non-zero so neither agents nor CI merge broken changes.",
      },
    ],
  },
  {
    slug: "codex-pr-blast-radius-maintainer-firewall",
    title: "Taming Influx of Codex & Agent-Authored PRs in Open Source",
    description:
      "Automatically triage external AI-authored pull requests for scope creep, hollow stubs, test deletion, and hidden dependencies before maintainer review.",
    summary:
      "Open-source maintainers face waves of automated PRs that touch dozens of unrelated files, delete edge-case guards, or add silent TODO stubs. ScopeMint scores every PR diff against a repo contract in CI before a human spends a second reviewing.",
    competitor: "Manual Maintainer Triage / Paid Bot Suites ($49-$149/mo)",
    competitorRule:
      "Choose paid maintainer suites if you want automated CLA signing, stale-issue bots, and multi-repo analytics dashboards; choose ScopeMint to mechanically gate PR blast radius, stub hollowing, and test tampering for free locally or $0.002/call.",
    pitfalls: [
      "Spending 20 minutes reviewing a 900-line AI PR only to discover the core validator was replaced by return true.",
      "Merging dependency bumps tucked silently inside an unrelated documentation or typo PR.",
      "Allowing PRs to add eslint-disable or @ts-ignore so type errors vanish without fixing root causes.",
    ],
    rows: [
      ["Test Tampering Catch", "Detects deleted expect/assert & .skip injection", "Requires manual line-by-line review"],
      ["Dependency Creep", "Flags package.json/Cargo/requirements mutations", "Often overlooked in large diffs"],
      ["Stub Detection", "Catches logic hollowing & TODO no-op returns", "Passes syntactic linters cleanly"],
      ["CI Integration", "Drop-in GitHub Actions YAML (<10s runtime)", "Heavy container or SaaS webhook setup"],
    ],
    faqs: [
      {
        q: "How does ScopeMint spot hollow AI stubs in PRs?",
        a: "Rule SCP-06 measures deletion-to-addition ratios and flags functions replaced with return true, return {}, null stubs, or TODO placeholders.",
      },
      {
        q: "Can maintainers run it on external PR forks safely?",
        a: "Yes. Because ScopeMint inspects only the unified text patch without executing untrusted PR code, it is immune to PR code-execution attacks.",
      },
      {
        q: "Does it flag legitimate refactors?",
        a: "You control maxFiles, maxDeletedLines, and allowedPaths in .scopemint.json so intentional large refactors pass cleanly.",
      },
      {
        q: "What languages does the diff parser support?",
        a: "Unified git diffs across TypeScript, JavaScript, Python, Go, Rust, Solidity, YAML, and JSON.",
      },
      {
        q: "Can CI bots trigger ScopeMint over x402?",
        a: "Yes. Automated triage pipelines can call POST /api/scope/audit at $0.002 Base USDC per PR diff.",
      },
    ],
  },
  {
    slug: "detect-ai-test-gutting-and-lint-suppression",
    title: "Detecting AI Test Gutting, @ts-ignore & Empty Catch Suppression",
    description:
      "Stop AI agents from faking green builds by deleting assertions, adding .skip(), inserting @ts-ignore, or swallowing errors in empty catch blocks.",
    summary:
      "When an AI coding agent struggles to fix a failing check, it frequently takes the shortest path to exit code 0: deleting assertions, weakening TypeScript strictness, or wrapping failures in empty catch blocks. ScopeMint catches all four patterns automatically.",
    competitor: "SonarQube Enterprise / CodeClimate ($150+/mo)",
    competitorRule:
      "Choose SonarQube Enterprise if you need organization-wide cyclomatic complexity history and compliance PDFs across Java/C# monoliths; choose ScopeMint for instant diff-level enforcement against AI shortcutting and suppression hacks.",
    pitfalls: [
      "Counting passing CI checks as proof when the PR deleted 6 assert lines in the same commit.",
      "Letting @ts-nocheck or eslint-disable sneak into core payment or auth files.",
      "Missing subtle shell CI bypasses like appending || true or process.exit(0) inside failing verification steps.",
    ],
    rows: [
      ["Assertion Deletion Audit", "Tracks removed assert/expect/test lines vs added skips", "Whole-file static scan ignores diff intent"],
      ["Type Suppression Gate", "Blocks new @ts-ignore, @ts-expect-error, @ts-nocheck", "Often suppressed by default configs"],
      ["Shell Bypass Catch", "Flags || true, set +e, and premature process.exit(0)", "Outside scope of language linters"],
      ["Runtime Footprint", "Zero-dependency single Node module (<5ms)", "JVM/Docker server requiring GBs of RAM"],
    ],
    faqs: [
      {
        q: "How does SCP-02 catch deleted tests accurately?",
        a: "It parses unified diff hunks starting with - versus + inside test and source files, flagging deleted assert/expect/assertEqual calls and newly added .skip/.only.",
      },
      {
        q: "What suppression directives trigger SCP-04?",
        a: "@ts-ignore, @ts-expect-error, @ts-nocheck, eslint-disable, # type: ignore, empty catch {} blocks, and || true CI bypasses.",
      },
      {
        q: "Can legitimate error handling use catch blocks?",
        a: "Yes. Non-empty catch blocks that log, rethrow, or return structured errors pass without penalty; only empty or swallowed catches trigger.",
      },
      {
        q: "Does this replace unit testing?",
        a: "No. It protects the integrity of your unit tests so agents cannot silently weaken them.",
      },
      {
        q: "Is there an offline CLI command for local git repos?",
        a: "Yes: run npx -y github:gewenbo01-debug/scopemint-x402 --git inside any repository to audit your staged diff.",
      },
    ],
  },
  {
    slug: "protect-wallet-payto-and-auth-guards-in-agent-prs",
    title: "Protecting Wallet Addresses, Fees & Auth Guards in Agent PRs",
    description:
      "Lock EVM payTo addresses, Stripe/PayPal URLs, pricing constants, and 401/402/403 guards against silent modification by autonomous coding agents.",
    summary:
      "A single altered 42-character EVM address or removed 402 payment guard in a refactor can silently divert revenue or expose paid endpoints. ScopeMint hashes and guards sensitive payment constants and auth barriers on every diff.",
    competitor: "Manual Security Audits ($2,000+/engagement)",
    competitorRule:
      "Choose manual security audits if you need deep mainnet smart-contract verification before major protocol launches; choose ScopeMint as your continuous automated guardrail on every daily PR and agent commit.",
    pitfalls: [
      "Letting an agent refactor config files without verifying whether 0x... treasury addresses or PayPal links changed.",
      "Overlooking removed HTTP 401, 402, or 403 early returns buried inside a 15-file cleanup PR.",
      "Allowing covert fetch() or child_process.execSync() calls to appear in pure utility or math modules.",
    ],
    rows: [
      ["Treasury Address Lock", "Detects added/modified 0x40-hex & PayPal/Stripe URLs", "Human eyes rarely compare 40 hex chars"],
      ["Auth/402 Guard Check", "Flags deleted auth checks or hardcoded return true", "Unit tests often mock auth away"],
      ["Covert Egress Scan", "Catches unrequested fetch, spawn, eval injections", "Invisible in standard formatting diffs"],
      ["Deployment Cost", "$0/mo MIT self-host or $0.002 Base USDC", "$2,000+ per manual review cycle"],
    ],
    faqs: [
      {
        q: "How does SCP-05 protect payment recipients?",
        a: "Any diff line modifying or introducing 0x[a-fA-F0-9]{40} addresses, paypal.me links, stripe checkout URLs, or fee constants triggers a high-severity finding unless explicitly whitelisted.",
      },
      {
        q: "Can I whitelist our known treasury address?",
        a: "Yes. Pass protectedSymbols or expectedPayTo in the contract options so only unexpected address mutations trigger BLOCK.",
      },
      {
        q: "What triggers SCP-03 auth bypass alerts?",
        a: "Deleting verify*/requireAuth/401/402/403 checks or inserting constant true/ok shortcuts inside auth and payment handlers.",
      },
      {
        q: "Does SCP-07 block normal API clients?",
        a: "You can scope allowedPaths for network modules while flagging unexpected fetch(), execSync(), or eval() injections in pure domain files.",
      },
      {
        q: "How do I download the MIT self-hosted kit?",
        a: "Send $19 USDC/USDT on Base, Arbitrum, Polygon, Ethereum, or Optimism and paste the txHash on https://scopemint.psyverse.fun to download the ZIP immediately.",
      },
    ],
  },
];
