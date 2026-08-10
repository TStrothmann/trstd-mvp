# #trstd knowledge base

Source documents (full text extracted to `uploads/extracted/*.txt`):

| Digest | Source file | Extracted text |
|---|---|---|
| White Paper (customer & partner, Jul 2026) | `260729 trstd_Trust_Infrastructure_Customer_Partner_White_Paper.docx` | `doc-white-paper.txt` |
| Commercial Model | `260712 trstd Commercial Model[31].docx` | `doc-commercial-model.txt` |
| Standards for #trstd | `260713 Standards for trstd[31].docx` | `doc-standards.txt` |
| AI Agents Data Trails | `260713 AI Agents Data Trails for trstd[13].docx` | `doc-data-trails.txt` |
| AI Agent as good citizen | `260713 trstd AI Agent as good citizen[19].docx` | `doc-good-citizen.txt` |
| Target architecture for assessing AI | `260721 Target architecture for assessing AI[92].docx` | `doc-target-architecture.txt` |
| Overview (2 pages) | `270723 trstd overview[99].pdf` | image-only PDF, no extractable text |

Use these as the factual source for site copy. Quote verbatim where possible; do not invent product claims.

## Core proposition
- #trstd is the trust infrastructure for People, Brands and AI. "In the Age of AI, Trust Must Be Verifiable."
- It is a shared trust infrastructure, **not** a checkout system, not a universal social score, not blind acceptance, not a public data pool.
- "Identity tells us who is acting. A mandate tells us what is authorised. Behaviour tells us whether that participant should continue to be trusted."
- A Trust Authority (Trusted Shops) verifies evidence, signs it, issues credentials, observes outcomes, maintains a current Trust Level and answers verification requests in real time.
- Share the decision and the proof, not the dossier.

## Three directions of trust
1. **People verify Brands** — #trstd Login with a personal #trstd Secret; a lookalike site cannot reproduce the authenticated proof.
2. **AI Agents verify Brands** — machine-readable #trstd profile: verified identity, trust status, authentic experience signals, assurance/protection, risk signals, proof and provenance.
3. **Brands verify AI Agents** — credential plus reputation; Brand policy decides allow / allow with limits / challenge / deny / block.

## Facts and figures (with sources named in the paper)
- 53% of web traffic automated in 2025; 40% of all traffic classified as malicious (Thales 2026 Bad Bot Report).
- 12.5× growth in AI-enabled bot attacks in one year (Thales).
- Verbraucherzentrale NRW Fake-Shop Finder: 86,000 fraudulent shops identified, ~1,200 added per month.
- The false choice: block everything (invisible to legitimate AI) vs. open everything (scraping, scalping, fraud). #trstd offers differentiated access based on verifiable trust.

## Actors (7 types, never collapsed into one identity)
AI Agent Operator (AO), AI Agent (AI), AI Agent User (AU), Service Provider / Brand (SP), Tool / Sub-agent Provider, Trust Authority (TA), Independent Evidence Provider.
Role convergence: one organisation can hold several roles; rights, obligations and pricing attach to the role and the value received.

## Trust model
- Three separate concepts: **Trust Level** (demonstrated trustworthiness), **Evidence confidence** (how much reliable evidence exists), **Current risk state** (active warnings, anomalies, incidents).
- Trust is capability- and context-specific: `Trust = f(agent, operator, capability, counterparty, jurisdiction, mandate, time)`. One agent can be T4 for search and T1 for payment initiation.
- TSAI-compatible levels: **T0 Unknown, T1 Identified, T2 Observed, T3 Trusted, T4 Assured, TX Restricted, TR Revoked**.
- Agent-facing labels (good-citizen paper): 0 Not known, 1 Identified, 2 Observed, 3 Reliable, 4 Trusted, 5 Trustworthy. Overlay states: Under review, Restricted, Suspended, Revoked, Dormant, Recovering.
- Promotion needs score + confidence + no disqualifying incident. Demotion is asymmetric: trust is earned gradually, lost quickly.
- Trust dimensions with indicative weights: mandate fidelity 20%, outcome reliability 20%, safety & harm prevention 15%, security & privacy 15%, identity & accountability 10%, transparency & integrity 10%, policy cooperation 5%, remediation 5%.
- Mandatory gates override weighting: revoked credential, invalid signature, missing mandate for purchase, suspended operator, unresolved critical incident.
- Every decision returns machine-readable reason codes and constraints, never an unexplained number.

## Evidence and data trails
- Trust is derived from passive, signed data trails: identity/continuity, network, request/API, behavioural sequence, policy response, autonomy & confirmation, data access, transactions, outcomes, security, transparency, remediation, cross-ecosystem patterns.
- Dual-sided evidence: the agent signs the request, the service provider signs the observed action and outcome; both link via `interaction_id`. Disagreement is itself a trust signal.
- Categories and value bands instead of raw personal data (e.g. `payment_data`, `EUR_50_100`).
- Weight evidence by provenance, recency (time decay), volume (diminishing returns), diversity, severity and independence (Sybil resistance).
- Passive trails cannot establish intent, informed consent, internal reasoning or unreported harm — the result is an *observed behavioural trust level*, not a guarantee.

## Standards position
"Authenticate with any recognised standard. Build trust through #trstd." Standards establish who acted and what happened; #trstd establishes whether that actor behaved trustworthily over time.

| Layer | Standards |
|---|---|
| Request authentication | Web Bot Auth, HTTP Message Signatures (RFC 9421) |
| Agent identity | HTTPS identifiers, DID (did:web supported, not required) |
| Credentials | W3C Verifiable Credentials 2.0 |
| Authorisation | OAuth / OIDC, TSAI |
| Agent communication | A2A |
| Tool interaction | MCP |
| Behavioural evidence | new #trstd Trust Evidence Receipt |
| Reputation | #trstd Trust Level |

Credential profiles: AgentOperatorCredential, AgentIdentityCredential, AgentAssuranceCredential, AgentTrustCredential.
Behavioural vocabulary: action classes (discover, search, read, compare, recommend, negotiate, reserve, purchase, pay, cancel, return, refund, review, delegate), policy results (allowed, allowed_with_confirmation, restricted, challenged, blocked), outcomes (completed, partially_completed, failed, rejected, cancelled, reversed, disputed, unknown), negative behaviours, remediation events.
#trstd complements commerce protocols (UCP, AP2) rather than competing with them.

## Platform architecture
Five services: Identity & Credential Service, Interaction Evidence Service, Trust Graph Service, Trust Intelligence Service, Trust Decision Service.
Storage layers: identity/credential registry, immutable evidence log (append-only, tamper-evident — no public blockchain required), event store, privacy vault, feature store, graph database, trust-score history (never overwritten).
Governance separation: credential issuer / evidence processor / trust-score & policy provider.
API surface: `POST /v1/trust/assess`, `GET /v1/credentials/{id}/status`, `GET /v1/agents/{id}/trust?capability=`, `POST /v1/interactions/{id}/incidents`, `POST /v1/interactions/{id}/receipts`, plus event streams/webhooks.
MVP scope: operator, agent, service provider, #trstd as Trust Authority; capabilities public content access, product search, comparison, purchase initiation; levels T0–T3, TX, TR.

## Commercial model
- Objective is global trust infrastructure, not short-term revenue. Critical mass first: **core protocol access and basic trust signals stay free**, including for strategic AI Agent Operators. Premium monetises assurance, control, risk reduction, analytics, protection and service levels — never access to the network.
- Free = "basic #trstd membership" (highly automated self-service); paid = "Plus membership".
- Basic/Plus per actor: People, Brands/Service Providers, AI Agents, AI Agent Operators, Commerce & Agent Marketplaces, Trust Infrastructure Partners.
- Premium services: #trstd Plus (People, €20–100/yr), Brand #trstd Plus (€500–10,000+/yr), AI Operator #trstd Plus (€5,000–100,000+/yr), Marketplace/Ecosystem Enterprise, Seller Protection (0.2–0.8% low risk, 0.8–2.0% average, 2–5% high risk), AI Agent Protection Program (€20–300/yr), KYC/KYB cost-plus, Trust Intelligence API.
- Revenue priority order: Brand Plus → marketplace/platform enterprise → Seller Protection → AI Agent Protection → verification/attestation → premium Trust Intelligence → AI Operator Plus (upside only).
- The conservative case must not depend on large LLM providers paying for basic access.
- Flywheel: free services → more participants → more trust interactions → more Data Trails → better behaviour analysis → more accurate Trust Levels → premium trust services → revenue → better infrastructure → better free services.
- "The most valuable asset of #trstd is … the continuously growing Trust Graph built from real-world interactions."

## Products named in the documents
#trstd App, #trstd Login, #trstd Secret, #trstd Profile, #trstd Reviews, #trstd \<protocol\>, Fake Radar, Brand Control Center, AI Operator Console, Trust Intelligence API, AI Agent Protection Program, Seller Protection, Trustbadge AI+.
