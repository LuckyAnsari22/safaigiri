# SIH research for Safaigiri

Research done 14 Dec 2026, one day before the Long Tail submission deadline. It reads the Smart India Hackathon problem statements for anything Safaigiri can learn from, and says plainly what could and could not be collected.

**Bottom line, before the tables**

1. Of **646** statements whose text I could read, only **31 (4.8%)** contain any blockchain or crypto term, and 6 of those are the generic "Student Innovation" boilerplate. SIH is not a crypto hackathon, so the useful material is small.
2. The strongest matches are all from **2026** and are written for law enforcement: **SIH26182** and **SIH26183** (Ministry of Home Affairs; SIH26182 names Solana), **SIH26146** (NTRO, Bitcoin traffic), plus **SIH1675** (NCB, 2024) and **SIH25228** (2025, title only). They ask for wallet attribution, fraud-linked address detection and explainable flags. **None asks for a consumer wallet tool.** Safaigiri is the consumer-side counterpart, not an implementation of them.
3. The most useful non-crypto match is **SIH26229** (Kabadiwala Connect): recover value from junk with a fair-price estimate and a documented handover. That is Safaigiri's story in another industry.
4. This research does **not** justify new build scope today. The scope freeze is 18:00 IST on 14 Dec. See section "What to do with this" at the end.

Nothing here is claimed as "exhaustive". The corpus I examined is defined in Part F.

---

## Part A. Master database

Full machine-readable list: [`research/sih-corpus.csv`](research/sih-corpus.csv) holds **749 rows** (every ID I could list, with official title, organisation, theme, category, source and tier). It contains no statement text.

Below are the **43** statements I classified. Titles are copied as published, including OCR-style typos such as "Al" for "AI". Rows where "Read" is `T` were judged from the title and matched terms only and should not be treated as read.

- **Tier 1** = direct crypto, blockchain, wallet or financial-security content.
- **Tier 2** = strongly adaptable technique.
- **Tier 3** = adjacent; suggests a consumer capability.
- **Read** `E` = I read the description/expected-solution excerpt (roughly the first 1,000 to 2,000 characters, not every line). `T` = title and keyword hits only.

| Tier | Year | Official PS ID | Original title (as published) | Organization | Theme | Cat. | Problem summary | Core technology | Safaigiri application | Read | Source | Verification |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 2024 | SIH1675 | Software solution to identify the end receiver of a cryptocurrency transaction | Narcotics Control Bureau (NCB) | Blockchain & Cybersecurity | Software | Follow the cryptocurrency trail from a wallet or tx hash to the real receiver in drug-trafficking cases. | transaction tracing across mixers/bridges | 'Where did this token come from' trail for a dust token: first inbound transfer, sender, mint. | E | github.com/Vigneshrdy/sih-ps-archive | Secondary only (archive) |
| 1 | 2025 | SIH25038 | Blockchain-Based Blue Carbon Registry and MRV System | Ministry of Earth Sciences (MoES) | Clean & Green Technology | Software | Blockchain registry for blue carbon with tokenised credits and verification. | smart contracts, tokenised credits, MRV (measure-report-verify) | MRV pattern = our measured-versus-estimated receipt. | E | github.com/Vigneshrdy/sih-ps-archive | ID cross-checked in 2 third-party listings; text from archive |
| 1 | 2025 | SIH25228 | Cryptocurrency address collection and categorization system | (not extracted) | (not extracted) |  | Title only (from the SIH 2025 navigator, secondary): a cryptocurrency address collection and categorisation system. | address collection and categorisation | Address categories (program, exchange, unknown) as a labelled lookup. | T | sih-nav.vercel.app (secondary) | Secondary only (title; ID not in archive) |
| 1 | 2026 | SIH26125 | Blockchain-Based Secure Platform for Identity,Access Control, and Digital Asset Management | Bharat Electronics Limited | Blockchain & Cybersecurity | Software | Blockchain platform for identity, access control and NFT-based digital-asset ownership. | decentralised identifiers, NFT ownership, smart contracts, RBAC | Idea only: verifiable ownership record. NFT/RBAC are not needed; Safaigiri stays wallet-signature based. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 1 | 2026 | SIH26146 | AI-Powered Monitoring & Analysis of Bitcoin Transaction Traffic | National Technical Research Organisation (NTRO) | Blockchain & Cybersecurity | Software | Offline system correlating Bitcoin tx metadata with network metadata; detect anomalies, cluster entities, produce explainable ranked leads. | entity graph, ML anomaly detection, explainable ranked alerts, synthetic dataset | Every flag shows why it fired (rules first, no black box), mirroring our evidence drawer. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 1 | 2026 | SIH26182 | Automated Attribution of Unknown Cryptocurrency Wallets to Nearest Virtual Asset Service Providers (VASPs) through Blockchain Intelligence APIs | Ministry of Home Affairs | Blockchain & Cybersecurity | Software | Attribute unknown crypto wallets to the nearest exchange/VASP through blockchain-intelligence APIs; lists Solana among chains; mixers, bridges, deposit addresses. | address clustering, graph tracing, confidence scoring | Label an address as program / known service / unknown with a stated confidence, and say 'unknown' when we cannot tell. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 1 | 2026 | SIH26183 | Real-Time Identification of Fraud-Linked Cryptocurrency Exchanges from Victim-Reported Suspect Wallet Addresses through Automated Blockchain Analytics | Ministry of Home Affairs | Blockchain & Cybersecurity | Software | Identify fraud-linked exchanges from victim-reported wallets; detect laundering intermediaries and cross-chain movement; risk-categorise wallets. | transaction-graph analysis, entity clustering, risk categorisation | Plain-language 'does this sender/destination look like a known scam pattern' using only public on-chain facts. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 2 | 2024 | SIH1709 | Comprehensive Automated Document Verification System for Official Documentation | Ministry of Power | Smart Automation | Software | Automated verification of official documents. | document verification, blockchain, tamper detection | Verify-then-trust pattern for receipts. | T | github.com/Vigneshrdy/sih-ps-archive | Secondary only (archive) |
| 2 | 2025 | SIH25002 | Smart Tourist Safety Monitoring & Incident Response System using Al, Geo-Fencing, and Blockchain-based Digital ID | Ministry of Development of North Eastern Region | Travel & Tourism | Software | Tourist safety with blockchain digital ID and incident response. | digital ID, geo-fencing, anomaly detection, blockchain evidence | Not adopted; evidence-integrity idea only. | E | github.com/Vigneshrdy/sih-ps-archive | ID cross-checked in 2 third-party listings; text from archive |
| 2 | 2025 | SIH25027 | Develop a blockchain-based system for botanical traceability of Ayurvedic herbs, including geo-tagging from the point of collection (farmers/wild collectors) to the final Ayurvedic formulation label. | Ministry of Ayush | Blockchain & Cybersecurity | Software | Botanical traceability of Ayurvedic herbs with geo-tagging. | blockchain traceability, smart contracts | Provenance pattern only. | T | github.com/Vigneshrdy/sih-ps-archive | ID cross-checked in 2 third-party listings; text from archive |
| 2 | 2025 | SIH25029 | Authenticity Validator for Academia | Government of Jharkhand | Smart Education | Software | Verify academic certificates and detect forged degrees. | certificate hashing, blockchain anchoring, authenticity check | Verifiable receipt: anyone can re-check a cleanup receipt against chain data. | E | github.com/Vigneshrdy/sih-ps-archive | ID cross-checked in 2 third-party listings; text from archive |
| 2 | 2025 | SIH25045 | Blockchain-Based Supply Chain Transparency for Agricultural Produce | Government of Odisha | Agriculture, FoodTech & Rural Development | Software | Farm-to-consumer produce tracing with transparent pricing and origin. | blockchain provenance, smart contracts | Token provenance: origin chain-of-events for a token. | E | github.com/Vigneshrdy/sih-ps-archive | ID cross-checked in 2 third-party listings; text from archive |
| 2 | 2025 | SIH25058 | Detection and Prevention of Tampering in Weighing and Measuring instruments | Ministry of Consumer Affairs, Food & Public Distribution (MoCA,F&PD) | Miscellaneous | Hardware | Prevent tampering in weighing and measuring instruments. | audit trail, tamper detection | Tamper-evident record pattern. | T | github.com/Vigneshrdy/sih-ps-archive | ID cross-checked in 2 third-party listings; text from archive |
| 2 | 2025 | SIH25070 | Secure Data Wiping for Trustworthy IT Asset Recycling | Ministry of Mines | Miscellaneous | Software | Secure data wiping with a digitally signed, tamper-proof certificate for e-waste recycling. | verified erasure, signed certificate (PDF/JSON), third-party verification | Signed/exportable cleanup receipt (JSON) that a third party can verify. | E | github.com/Vigneshrdy/sih-ps-archive | ID cross-checked in 2 third-party listings; text from archive |
| 2 | 2025 | SIH25159 | Real-Time AI/ML-Based Phishing Detection and Prevention System. | (not extracted) | (not extracted) |  | Title only (navigator): real-time AI/ML phishing detection and prevention. | phishing detection | Same as 26106. | T | sih-nav.vercel.app (secondary) | Secondary only (title; ID not in archive) |
| 2 | 2025 | SIH25200 | Blockchain-Based Skill Credentialing System | (not extracted) | (not extracted) |  | Title only (navigator): blockchain-based skill credentialing. | credential issuance on a ledger | Verifiable badge idea; we deliberately keep badges local. | T | sih-nav.vercel.app (secondary) | Secondary only (title; ID not in archive) |
| 2 | 2025 | SIH25205 | Cybersecurity Framework for Rural Digital Banking | (not extracted) | (not extracted) |  | Title only (navigator): cybersecurity framework for rural digital banking. | banking-security framework | Safe-by-default checklist patterns for first-time users. | T | sih-nav.vercel.app (secondary) | Secondary only (title; ID not in archive) |
| 2 | 2026 | SIH26021 | Honey Chain: A block chain-based system for honey traceability and smart beekeeping management. | Ministry of MSME | Agriculture, FoodTech & Rural Development | Software | Honey traceability and beekeeping management. | blockchain traceability | Provenance pattern only. | T | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 2 | 2026 | SIH26102 | Development of an AI-powered system to detect anomalies, fraud, and inefficiencies in MPLAD Scheme implementation regd. | MoSPI | Smart Automation | Software | Detect anomalies, fraud and inefficiency in MPLADS fund use. | anomaly detection on spend patterns, risk alerts | Anomaly checks on wallet history (e.g., one sender dominating inbound dust), already used in our wash-trade guard. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 2 | 2026 | SIH26104 | AI-Powered Real-Time Detection and Prevention of Voice Cloning Impersonation Attacks | All India Council for Technical Education (Cyber Security Cell) | Blockchain & Cybersecurity | Software | Detect voice-cloning impersonation during live calls; actionable risk score. | real-time risk score on audio artefacts | Scam-education card: voice-clone 'family emergency' pattern and a call-back rule. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 2 | 2026 | SIH26106 | AI-Powered Email Threat Detection, GeoLocation and Forensic Intelligence Platform | All India Council for Technical Education (Cyber Security Cell) | Blockchain & Cybersecurity | Software | Email threat detection: spoofed domains, BEC, credential theft. | phishing/spoof detection, forensic header analysis | Phishing-pattern education tied to fake airdrop links in token names. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 2 | 2026 | SIH26141 | Quantum-Inspired Cyber Threat Detection for Digital Signature Security | Egreen Quanta | Blockchain & Cybersecurity | Software | Quantum-inspired detection for digital-signature threats. | digital-signature security | Not adopted; background on signature risk. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 2 | 2026 | SIH26151 | Dark web threat actor de-anonymization | National Technical Research Organisation (NTRO) | Blockchain & Cybersecurity | Software | De-anonymise dark-web threat actors by linking footprints (incl. wallets) to real-world entities. | footprint linking, entity resolution, wallet linkage | Not adopted (de-anonymisation is out of scope); only the idea of linking addresses by public evidence. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 2 | 2026 | SIH26184 | Development of a Predictive Analytics Framework for Cybercrime Complaints to Forecast Likely Cash Withdrawal Locations in Advance, Enabling Generation of Actionable Intelligence for Timely and Proactive Cybercrime Intervention. | Ministry of Home Affairs | Blockchain & Cybersecurity | Software | Forecast likely cash-withdrawal locations from cybercrime complaints. | predictive analytics on complaint data | Pattern awareness only; no user-facing use. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 2 | 2026 | SIH26188 | Al-Based Fake Identity & Document Screening System | Ministry of Home Affairs | Blockchain & Cybersecurity | Software | AI screening for fake identity documents at borders. | document forgery detection, OCR, risk score | Not adopted; risk-score-with-reasons pattern. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 2 | 2026 | SIH26189 | AI-Powered Criminal Network Analysis System | Ministry of Home Affairs | Blockchain & Cybersecurity | Software | Criminal network analysis from FIRs, CDRs, financial records. | graph analytics over financial/communication records | Wallet-neighbourhood view: who sent me this dust (optional, heavy). | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 2 | 2026 | SIH26190 | Secure Digital Document Management System for Legal and Investigation Documents | Ministry of Home Affairs | Blockchain & Cybersecurity | Software | Secure digital document management for legal documents. | blockchain, evidence integrity | Evidence integrity pattern. | T | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 2 | 2026 | SIH26229 | Kabadiwala Connect – Bringing the Informal Collector into the Formal Recycling Chain | Ministry of Mines (MoM) | Clean & Green Technology | Software | Bring informal scrap collectors into the formal recycling chain with fair prices and a documented, traceable handover. | offline-tolerant vernacular app, fair-price discovery, documented handover | Closest to Safaigiri's spirit: recover value from junk, with a fair-price estimate and a documented receipt. Vernacular (Hinglish) copy. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 2 | 2026 | SIH26232 | Low-Cost loT Block chain Nodes for Farm-to-Fork Traceability | Ministry of Food Processing Industries (MoFPI) | Agriculture, FoodTech & Rural Development | Hardware | Low-cost IoT blockchain nodes for farm-to-fork traceability. | tamper-proof logging, IoT nodes | Tamper-evident local log idea. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 2 | 2026 | SIH26237 | Cryptographic Attribution and Immutable Decryption Provenance for Multi-Recipient Encrypted Document Distribution | Ministry of Defence | Blockchain & Cybersecurity | Software | Attribute leaks in multi-recipient encrypted distribution with immutable decryption provenance. | cryptographic attribution, immutable provenance log | Audit trail for who-did-what to a document; informs a tamper-evident session log. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 3 | 2024 | SIH1660 | Interactive gamified approach to Ocean Literacy | Ministry of Earth Sciences | Smart Automation | Software | Gamified approach to ocean literacy. | gamified literacy | Field-guide style learning. | T | github.com/Vigneshrdy/sih-ps-archive | Secondary only (archive) |
| 3 | 2024 | SIH1668 | Creating an application to identify the presence of government issued personally identifiable information (PII) embedded in documents and data, inadvertently or otherwise. | Ministry of Electronics and Information Technology | Blockchain & Cybersecurity | Software | Identify government-issued PII exposure. | PII detection | Privacy-first framing. | T | github.com/Vigneshrdy/sih-ps-archive | Secondary only (archive) |
| 3 | 2024 | SIH1722 | Gamification of Anti-Doping Information | Ministry of Youth Affairs & Sports | Smart Education | Software | Gamification of anti-doping information. | gamification | Education through play (guardrails apply). | T | github.com/Vigneshrdy/sih-ps-archive | Secondary only (archive) |
| 3 | 2025 | SIH25009 | Gamified Environmental Education Platform for Schools and Colleges | Government of Punjab | Smart Education | Software | Gamified environmental education. | gamified education | Same. | T | github.com/Vigneshrdy/sih-ps-archive | ID cross-checked in 2 third-party listings; text from archive |
| 3 | 2025 | SIH25059 | Enhancing Student Awareness on difference between Aadhaar linked and Direct Beneficiary Transfer(DBT) enabled Aadhaar seeded bank account. | Ministry of Social Justice & Empowerment (MoSJE) | Miscellaneous | Software | Student awareness of Aadhaar-linked versus DBT transfers. | awareness | Newcomer financial-literacy framing. | T | github.com/Vigneshrdy/sih-ps-archive | ID cross-checked in 2 third-party listings; text from archive |
| 3 | 2025 | SIH25075 | Gamified Platform to Promote Sustainable Farming Practices | Government of Kerala | Agriculture, FoodTech & Rural Development | Software | Gamified sustainable farming practices. | gamified behaviour change | Rewarding good habits, not volume. | T | github.com/Vigneshrdy/sih-ps-archive | ID cross-checked in 2 third-party listings; text from archive |
| 3 | 2025 | SIH25149 | Loan Utilization Tracking via Mobile | (not extracted) | (not extracted) |  | Title only (navigator): loan utilisation tracking via mobile. | loan tracking | None. | T | sih-nav.vercel.app (secondary) | Secondary only (title; ID not in archive) |
| 3 | 2025 | SIH25150 | Beneficiary Credit Scoring with Income Verification Layer for Direct Digital Lending | (not extracted) | (not extracted) |  | Title only (navigator): beneficiary credit scoring with income verification. | credit scoring | None (we do not score people). | T | sih-nav.vercel.app (secondary) | Secondary only (title; ID not in archive) |
| 3 | 2026 | SIH26045 | IP-SAKTI Sahayak a multilingual, RAG-based (source-cited) AI assistant for Intellectual Property and regulatory guidance in Ayurveda, across national and international regimes. | Ministry of Ayush | MedTech / BioTech / HealthTech | Software | Source-cited AI assistant for IP guidance. | source-cited RAG assistant | Every explanation cites its evidence. | T | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 3 | 2026 | SIH26088 | Multilingual Cooperative Governance & Legal Assistance Chatbot | Ministry of Cooperation | Agriculture, FoodTech & Rural Development | Hardware | Cooperative governance and legal assistance chatbot. | multilingual assistant | Vernacular help. | T | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 3 | 2026 | SIH26091 | AI-Driven Hyper-Local Business Advisory and Financial Structuring Assistant for Rural Micro-Entrepreneurs | Ministry of Social Justice and Empowerment (MoSJE) | Agriculture, FoodTech & Rural Development | Software | Business and financial advisory for rural micro-entrepreneurs. | financial structuring assistant | Plain-language money explanations. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 3 | 2026 | SIH26231 | Digital Companion for Field Drug Testing | Ministry of Home Affairs | MedTech / BioTech / HealthTech | Software | Digital companion creating a tamper-evident record of a drug field test. | tamper-evident record of a field test | Tamper-evident record pattern. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |
| 3 | 2026 | SIH26238 | Unified Scholarship Mobile Application for Tribal Students | Ministry of Tribal Affairs | Smart Automation | Software | Unified scholarship app combining three portals. | unified status view over disconnected portals | One status view across many token accounts. | E | sih.gov.in/sih2026PS | Official (sih.gov.in portal); ID also in archive for 2026 |


Tier counts: **7 / 23 / 13**. Read at excerpt depth: 24 of 43.

---

## Part B. Capabilities extracted, grouped into modules

| Module | Capability | Contributing statements | Already in Safaigiri? |
|---|---|---|---|
| Wallet intelligence | Show a wallet's holdings as classified buckets with reasons | 26146, 26189 | Yes (scan, field guide, tidiness score) |
| Address reputation | Label an address as program, service or unknown, with confidence | 26182, 26183, 25228 | No. Needs label data we do not have; see F4 |
| Transaction forensics | First inbound transfer, sender and path for a token | 1675, 26183 | Partly (we read accounts, not sender history) |
| Token provenance | Origin chain-of-events for a token | 25045, 25027, 26021, 1675 | Partly (mint/freeze authority, pool age) |
| Liquidity intelligence | Can this position be exited, and at what haircut | 26102 (anomaly on flows) | **Yes, core (exit engine, wash-trade guard)** |
| Fraud prevention | Pattern recognition for dust, poisoning, fake airdrops | 26183, 26104, 26106, 25159 | Partly (refusals, warnings); education cards are not built |
| Transaction safety | Simulate before signing, abort if accounts changed | 26146, 26188 (risk score with reasons) | **Yes, core** |
| Identity / authentication | Prove the signer is the scanned wallet | 26125 | Yes (wallet signature, no accounts) |
| Asset lifecycle | Close empty accounts, burn dust, recover rent | 26229, 25070 | **Yes, core** |
| Consumer education | Learn by seeing your own data | 1722, 1660, 25009, 25075, 26091 | Yes (field guide, badges); quests not built |
| Verifiable records | Receipt anyone can re-check | 25070, 25029, 26231, 26237, 25038 | Partly (receipt uses confirmed chain data); export not built |
| Risk prediction | Forecast bad outcomes | 26184, 26102 | No, and not wanted (we refuse to guess) |

---

## Part C. Feature ideas

Each idea is adapted, not copied. None stores keys or takes custody. Effort is for one person.

**F1. Provenance card: where did this token come from**
- Problem: a stranger's token appears in your wallet and you cannot tell why.
- From: SIH1675, SIH26183, SIH25045.
- Capability: show the first inbound transfer, the sender address, the token's mint and freeze authority, and pool age, in plain words.
- Journey: tap a token, then "Where did this come from?" and see three facts with the transaction link.
- Implementation: `getSignaturesForAddress` on the token account, then `getTransaction`; reuse the existing evidence drawer.
- Data: Solana RPC (Helius or Alchemy key), CoinGecko on-chain token data (already used).
- Dependencies: RPC rate limits; very old accounts need pagination. Difficulty: medium (about 3 to 4 hours). Demo: good. Value: high for newcomers.

**F2. Dust-attack and address-poisoning check**
- Problem: tiny transfers from lookalike addresses trick people into copying the wrong address.
- From: SIH26183, SIH26182, SIH26146.
- Capability: flag tokens that arrived as many tiny unsolicited transfers, with the reason shown.
- Implementation: rule-based on transfer count, amount and sender similarity; every flag lists its rule (no ML).
- Dependencies: F1 data. Difficulty: medium. Demo: good if the demo wallet has dust, which a throwaway wallet can have.

**F3. Explain-every-flag evidence ledger** (mostly built)
- From: SIH26146 (explainable ranked alerts), SIH26045 (source-cited answers).
- Extend the evidence drawer so each verdict lists rule, input value and source link. Difficulty: low.

**F4. Address context labels**
- From: SIH26182, SIH25228.
- Capability: label an address as a known program (System, Token, Jupiter, Raydium) or "unknown".
- Hard limit: I do not know of a free, redistributable label set for exchange addresses, so only program IDs can be labelled honestly. Exchange or VASP attribution would need a paid blockchain-intelligence API (unverified availability and terms). Not recommended for tomorrow.

**F5. Exportable cleanup receipt**
- From: SIH25070 (signed wipe certificate), SIH25029.
- Capability: download a JSON of the confirmed signatures, slots and measured SOL, so a third party can re-check on-chain. No server signing key is needed because the chain is the proof. Difficulty: low.

**F6. Measured-versus-estimated ledger** (built)
- From: SIH25038 (measure-report-verify), SIH26229.
- The success moment already shows measured net SOL against the estimate and says when they differ.

**F7. Practice run before any burn** (built)
- From: SIH26102, SIH26229 (documented handover).
- Simulation with a ghost coin labelled "SIMULATION · NOTHING WAS SENT".

**F8. Scam-pattern education cards in Hinglish**
- From: SIH26104, SIH26106, SIH26229 (vernacular, low-literacy).
- Capability: three short cards (fake airdrop link in a token name, "claim" sites, poisoned addresses) shown next to the user's own tokens that match. No XP for reading them beyond what the game already caps. Difficulty: low.

**F9. Wallet neighbourhood graph** (not recommended now)
- From: SIH26189, SIH26151. Needs an indexer and carries privacy risk. Skip.

**F10. Tamper-evident local session log**
- From: SIH26237, SIH26231. Hash-chain of the user's actions kept in the browser, exportable. Low demo value. Optional.

**F11. Vernacular low-literacy mode**
- From: SIH26229, SIH26088. Icon-first screens and a voice read-out. Optional.

**F12. Cross-chain fund tracing**
- From: SIH26182, SIH26183. Out of scope for a Solana consumer tool. Rejected.

---

## Part D. Architecture

Safaigiri stays **non-custodial**: no private keys, no seed phrases, no server signing. The wallet signs in the browser.

| Subsystem | What it does | APIs / SDKs | Client-only or backend | Status |
|---|---|---|---|---|
| Core wallet intelligence | Read token accounts, classify, tidiness score | `@solana/web3.js`, RPC | Client plus a server route for rate limits | Built |
| Token and asset intelligence | Price, pool, metadata | CoinGecko Pro (key held server-side only) | Backend route; demo fixtures offline | Built |
| Liquidity intelligence | Exit value (R1 to R4), refusals | CoinGecko on-chain pools and trades | Backend route; pure engine runs anywhere | Built |
| Risk and fraud | Warnings, refusals, wash-trade check | Engine rules | Client | Built; F2 would add dust rules |
| Transaction safety | Simulate, re-read accounts, wallet equality, hold-to-confirm | `simulateTransaction`, wallet-adapter | Client | Built; real-wallet test not done |
| Provenance and verification | Receipts from confirmed chain data | RPC `getTransaction` | Client | Built; F1 and F5 would extend |
| Asset lifecycle | Close accounts, burn, recover rent | Token program instructions | Client signs | Built; mainnet proof pending |
| Learning and gamification | XP, badges, field guide, tidiness | none (localStorage) | Client only | Built; quests not built |

Data flow: browser → server route (CoinGecko key, RPC key) → browser → wallet signs → RPC. There are no on-chain programs of our own; every action is a standard token-program instruction. An indexer would be needed only for F9 and F12, which are not recommended.

---

## Part E. Ranking

Weights: novelty 10, consumer usefulness 20, Solana relevance 10, feasibility 20 (in the time left), demo impact 15, trust and safety 15, effort 10 (low effort scores high). Scores are my judgement, 1 to 5; they are not measured.

| Rank | # | Feature | Novelty (10) | Consumer use (20) | Solana (10) | Feasibility (20) | Demo (15) | Trust/safety (15) | Effort, low=high (10) | **Score /100** |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | F7 | Practice run / blast-radius preview before any burn | 3 | 5 | 5 | 5 | 5 | 5 | 5 | **96** |
| 2 | F3 | Explain-every-flag evidence ledger (extend risk reasons) | 3 | 5 | 4 | 5 | 5 | 5 | 5 | **94** |
| 3 | F6 | Measured-vs-estimated accuracy ledger on every receipt | 4 | 4 | 5 | 5 | 5 | 5 | 5 | **94** |
| 4 | F1 | Provenance card: where did this token come from | 4 | 5 | 5 | 3 | 4 | 5 | 3 | **83** |
| 5 | F5 | Exportable, verifiable cleanup receipt (JSON) | 3 | 4 | 5 | 4 | 4 | 5 | 4 | **83** |
| 6 | F2 | Dust-attack / address-poisoning check | 4 | 4 | 5 | 3 | 4 | 4 | 3 | **76** |
| 7 | F8 | Scam-pattern education cards in Hinglish | 3 | 4 | 3 | 4 | 3 | 4 | 4 | **73** |
| 8 | F10 | Tamper-evident local session log | 3 | 3 | 3 | 4 | 3 | 4 | 4 | **69** |
| 9 | F4 | Address context labels (program / service / unknown) | 3 | 3 | 4 | 2 | 3 | 3 | 2 | **56** |
| 10 | F11 | Vernacular low-literacy mode (voice, icons) | 3 | 3 | 2 | 3 | 2 | 3 | 3 | **55** |
| 11 | F9 | Wallet neighbourhood graph (who funds my dust) | 4 | 2 | 4 | 1 | 4 | 3 | 1 | **51** |
| 12 | F12 | Cross-chain fund tracing | 3 | 1 | 2 | 1 | 2 | 2 | 1 | **32** |


**Must-haves (five):** F7 practice run, F3 evidence ledger and F6 measured-versus-estimated (all three already built; keep them polished), plus F5 receipt export and F8 education cards (the only two small enough to add).

**High-impact differentiators (three, not five):** F1 provenance card, F2 dust and poisoning check, F10 session log. I would rather list three than pad the list.

**Optional advanced (three):** F4 program labels, F11 vernacular mode, F9 neighbourhood graph. F12 cross-chain tracing is rejected, and SIH26125-style identifiers and NFT ownership are not needed.

I do not recommend building all of these. Only F5 and F8 are small enough for the time left.

---

## Part F. Research integrity

**What was examined**

| Edition | Statements with text read | How verified | Gaps |
|---|---|---|---|
| 2024 | 246 | Archive only (third party). Official `sih.gov.in/sih2024PS` returned a page with no statement data | 13 IDs missing per the archive's own README: 1551 1552 1553 1634 1635 1636 1662 1663 1665 1713 1763 1766 1769 |
| 2025 | 135 | IDs cross-checked against two third-party listings; text from the archive. Official `sih.gov.in/sih2025PS` had no statement data | The navigator lists **238** IDs (25001 to 25245); 103 IDs (25143 to 25245) have **no text read**. Titles were extracted for 82 of them and scanned by keyword only. The archive README's "142 IDs" looks too low, and I could not confirm the true total |
| 2026 | 265 | Official `sih.gov.in/sih2026PS` parsed directly (265 IDs, with descriptions) and compared with the archive's 233 | 32 IDs (26234 to 26265) are not in the archive. 7 archive records (26227 to 26233) had blank titles and were filled from the official page |
| 2017 to 2023 | **0** | Official URLs return 404 | Not collected. No reliable source found |

- **Unique IDs:** 646 with text (plus 103 title-or-ID-only 2025 rows) = **749 CSV rows**. No duplicate IDs.
- **Generic "Student Innovation" entries:** 102 of the 646.
- **Chain or crypto terms:** 31 of 646.
- **Candidates classified:** 43 (Tier 1: 7, Tier 2: 23, Tier 3: 13). 24 were read at excerpt depth; 19 on title and terms only.
- **Archive defect:** archive records for 26231 and 26232 carry headings with the wrong IDs inside the file ("SIH26031", "SIH26032"). I used the official portal's IDs.

**Sources consulted**

| Source | Result |
|---|---|
| `github.com/Vigneshrdy/sih-ps-archive` | Main 2024 to 2026 text. Its README says the 2026 data came from `vedantchalke36/sih-2026-problem-statements` (CC BY 4.0) |
| `sih.gov.in/sih2026PS` | Official; parsed; the best source |
| `sih2025probelmstatement.vercel.app` | 99 IDs for 2025, all in the archive; used for ID cross-check |
| `sih-nav.vercel.app` | 238 IDs for 2025, partial titles; used for the 103 extra IDs. Third party |
| `sih.gov.in/sih2024PS`, `sih2025PS` | Reachable, but no statement data in the page |
| `cgeccse.in/sih-statements`, `sih2026.vuce.in` | Reachable, but built by script; no usable IDs in the static page |
| `finale.sih.gov.in` | A 2024 finale landing page; no statements |
| `github.com/ArkS0001/Smart-India-Hackathon-24` | A team solution repo, not a statement archive; not used. The clone failed on Windows |

**Method limits.** Classification used a keyword scan over title and body, then my reading of excerpts. A statement that talks about the same problem in other words could have been missed. I did not run a title-similarity pass for cross-year duplicates; the only duplicates I know of are the repeated AICTE "Student Innovation" entries. Pre-2024 editions and the 103 unread 2025 IDs mean this is **not** a complete survey of SIH.

**Use and attribution.** The CSV holds only IDs, titles, organisations, themes and categories from the official portal and the archive. Statement text is not redistributed. Safaigiri is not affiliated with SIH or any ministry; the statements are cited as inspiration.

---

## What to do with this

- **Do not build F1 or F2 today.** The remaining blockers are the demo wallet address, an RPC key, the Vercel deploy and the video. Those win or lose the entry.
- **Use the research as one honest line in the README or video:** "India's own national hackathon problem statements in 2026 (SIH26182, SIH26183) ask for wallet-attribution tools for investigators. Safaigiri is the consumer side: it shows an ordinary user what is in their wallet and refuses to guess." Do not claim any SIH affiliation.
- **If you have two spare hours after the freeze items,** build F5 (JSON receipt export) first. It is small and it strengthens the "verifiable" story.
