# SIH coverage: what Safaigiri actually does with each of the 43 statements

Updated 14 Dec 2026, after the "Safai Chowk" build. Statuses describe the code in this repository, not intentions.

- **BUILT**: the product does the core of it.
- **PARTIAL**: a small, real piece exists, with the limit stated.
- **NOT BUILT**: with the reason. Four of these are deliberate refusals: de-anonymising people (26151), screening identity documents (26188), credit scoring (25150), and location tracking (25002).

**Totals: 12 built, 19 partial, 12 not built (of 43).**
So 31 of 43 have a real basis in code. None is "solved" in the sense the statement asks for: the statements are written for institutions and Safaigiri is a consumer tool, so each is adapted to a small, honest piece. Statements judged on title alone are marked in the limit column. Safaigiri is not affiliated with SIH or any ministry.

## The storyline

Dusty is the neighbourhood kabadiwala, from SIH26229 (Kabadiwala Connect). A kabadiwala weighs your junk fairly, sorts it, and gives you a receipt so nobody is cheated. In your wallet the junk is dust tokens and empty accounts, so the product is one trade in five steps:

1. **Taul** (weigh): the exit engine says what each token would really sell for, or refuses to guess.
2. **Pehchaan** (identify): where did a token come from, who paid for it, and sign a message to prove a wallet is yours.
3. **Thagi desk** (spot the scam): patterns for fake claims, cloned voices, look-alike sites; a privacy check for numbers you should not share.
4. **Safai** (clean): practice run, simulation, hold-to-confirm, your wallet signs.
5. **Raseed** (receipt) and **Muhar** (seal): a receipt anyone can re-check on chain, and a tamper-evident log for your own papers.

## Matrix

| # | SIH ID | Title (as published) | Status | Where in the app | Honest limit |
|---|---|---|---|---|---|
| 1 | SIH26182 | Automated Attribution of Unknown Cryptocurrency Wallets to Nearest Virtual Asset Service Providers (VASPs) through Blockchain Intelligence APIs | PARTIAL | Address label (Safai Chowk); payer label in the trace | Labels about ten well-known programs only. No exchange or VASP attribution: that needs paid data, and a wrong label can hurt someone. |
| 2 | SIH26183 | Real-Time Identification of Fraud-Linked Cryptocurrency Exchanges from Victim-Reported Suspect Wallet Addresses through Automated Blockchain Analytics | PARTIAL | Dust check; 'Where did this come from?' | Rule-based patterns on up to 10 tokens, not proof, no fund tracing. Never run against a real wallet's history yet. |
| 3 | SIH1675 | Software solution to identify the end receiver of a cryptocurrency transaction | PARTIAL | 'Where did this come from?' | Reads the first transaction of one token account, not the whole money trail. |
| 4 | SIH26146 | AI-Powered Monitoring & Analysis of Bitcoin Transaction Traffic | PARTIAL | 'Why this verdict?' drawer; dust reasons | Explains every flag with its rule. No Bitcoin, no ML, no network metadata. |
| 5 | SIH25228 | Cryptocurrency address collection and categorization system | PARTIAL | Address label | Same short program list; no categorisation of wallets. |
| 6 | SIH26125 | Blockchain-Based Secure Platform for Identity,Access Control, and Digital Asset Management | PARTIAL | Pehchaan desk (wallet-signed attestation) | Proves control of a wallet by signature. No NFTs, no role-based access, no on-chain identifiers. |
| 7 | SIH25038 | Blockchain-Based Blue Carbon Registry and MRV System | BUILT | Receipt: measured versus expected SOL | Adapted idea only; no carbon credits or tokens. |
| 8 | SIH26151 | Dark web threat actor de-anonymization | NOT BUILT | - | Will not build: de-anonymising people is a harm risk, and not a wallet-cleanup job. |
| 9 | SIH26189 | AI-Powered Criminal Network Analysis System | NOT BUILT | - | Needs law-enforcement data and a graph indexer; out of scope. |
| 10 | SIH26184 | Development of a Predictive Analytics Framework for Cybercrime Complaints to Forecast Likely Cash Withdrawal Locations in Advance, Enabling Generation of Actionable Intelligence for Timely and Proactive Cybercrime Intervention. | NOT BUILT | - | Forecasting from complaint data; no data, not a consumer feature. |
| 11 | SIH26104 | AI-Powered Real-Time Detection and Prevention of Voice Cloning Impersonation Attacks | PARTIAL | Thagi desk (family-emergency pattern, five scams card) | Text patterns only. No audio or live-call analysis. |
| 12 | SIH26106 | AI-Powered Email Threat Detection, GeoLocation and Forensic Intelligence Platform | PARTIAL | Thagi desk (links and wording) | A short list of rules. No email headers, no geolocation, no forensics. |
| 13 | SIH25159 | Real-Time AI/ML-Based Phishing Detection and Prevention System. | PARTIAL | Thagi desk | Same rules; no machine learning. Title only was read. |
| 14 | SIH25205 | Cybersecurity Framework for Rural Digital Banking | BUILT | Safe habits checklist; simulate-first, hold-to-confirm, no keys | Habits and safeguards, not a banking framework. |
| 15 | SIH25029 | Authenticity Validator for Academia | PARTIAL | Muhar desk (seal and verify a file) | Proves a file is unchanged since you sealed it, locally. No issuer, no registry, no blockchain anchoring. |
| 16 | SIH25045 | Blockchain-Based Supply Chain Transparency for Agricultural Produce | PARTIAL | 'Where did this come from?' | The idea of provenance, for a token account only. |
| 17 | SIH25027 | Develop a blockchain-based system for botanical traceability of Ayurvedic herbs, including geo-tagging from the point of collection (farmers/wild collectors) to the final Ayurvedic formulation label. | NOT BUILT | - | Herb supply-chain tracing; unrelated to wallets. |
| 18 | SIH26021 | Honey Chain: A block chain-based system for honey traceability and smart beekeeping management. | NOT BUILT | - | Honey supply-chain tracing; unrelated to wallets. |
| 19 | SIH26232 | Low-Cost loT Block chain Nodes for Farm-to-Fork Traceability | NOT BUILT | - | Needs hardware sensors; out of scope. |
| 20 | SIH25002 | Smart Tourist Safety Monitoring & Incident Response System using Al, Geo-Fencing, and Blockchain-based Digital ID | NOT BUILT | - | Tourist tracking and geo-fencing would collect location; contrary to our no-tracking design. |
| 21 | SIH26237 | Cryptographic Attribution and Immutable Decryption Provenance for Multi-Recipient Encrypted Document Distribution | PARTIAL | Muhar desk (hash-chained log) | Tamper-evident local log of files you sealed. No encryption or recipient attribution. |
| 22 | SIH1709 | Comprehensive Automated Document Verification System for Official Documentation | PARTIAL | Muhar desk | File fingerprint check only. No official-document or OCR verification. Title only was read. |
| 23 | SIH26190 | Secure Digital Document Management System for Legal and Investigation Documents | PARTIAL | Muhar desk | Tamper-evident log, local to one browser. No access control. Title only was read. |
| 24 | SIH25058 | Detection and Prevention of Tampering in Weighing and Measuring instruments | PARTIAL | Muhar desk (hash-chained log) | Same log. Nothing about weighing instruments. Title only was read. |
| 25 | SIH26102 | Development of an AI-powered system to detect anomalies, fraud, and inefficiencies in MPLAD Scheme implementation regd. | BUILT | Wash-trade check in the exit engine | One rule on one pool's recent trades. |
| 26 | SIH26188 | Al-Based Fake Identity & Document Screening System | NOT BUILT | - | Screening people's identity documents is out of scope and a harm risk. |
| 27 | SIH25070 | Secure Data Wiping for Trustworthy IT Asset Recycling | PARTIAL | Receipt JSON download; /verify; attestation | No data wiping and no signed PDF certificate. The receipt can be checked against the chain. |
| 28 | SIH26229 | Kabadiwala Connect – Bringing the Informal Collector into the Formal Recycling Chain | BUILT | The whole story: Dusty the kabadiwala, fair price, documented handover (receipt) | Adapted from e-waste to wallet dust. No marketplace or recyclers. |
| 29 | SIH25200 | Blockchain-Based Skill Credentialing System | PARTIAL | Pehchaan desk | A signed message, not a credential system. Title only was read. |
| 30 | SIH26141 | Quantum-Inspired Cyber Threat Detection for Digital Signature Security | NOT BUILT | - | Quantum-signature research; out of scope. |
| 31 | SIH1722 | Gamification of Anti-Doping Information | BUILT | XP, badges, field guide (guardrails enforced by tests) | Learning only; no XP for transactions. |
| 32 | SIH1660 | Interactive gamified approach to Ocean Literacy | BUILT | Field guide | As above. |
| 33 | SIH25009 | Gamified Environmental Education Platform for Schools and Colleges | BUILT | Game mode | As above. |
| 34 | SIH25075 | Gamified Platform to Promote Sustainable Farming Practices | BUILT | Rewards for understanding, never for volume | As above. |
| 35 | SIH26091 | AI-Driven Hyper-Local Business Advisory and Financial Structuring Assistant for Rural Micro-Entrepreneurs | BUILT | Rent 101 and plain verdict sentences | Not a financial adviser. |
| 36 | SIH26088 | Multilingual Cooperative Governance & Legal Assistance Chatbot | NOT BUILT | - | A chatbot adds risk of wrong answers about money; not built. |
| 37 | SIH25059 | Enhancing Student Awareness on difference between Aadhaar linked and Direct Beneficiary Transfer(DBT) enabled Aadhaar seeded bank account. | BUILT | Rent 101; Hinglish toggle | Newcomer guide; no scheme-specific content. |
| 38 | SIH26238 | Unified Scholarship Mobile Application for Tribal Students | BUILT | One scan across all token accounts | Token accounts only. |
| 39 | SIH26045 | IP-SAKTI Sahayak a multilingual, RAG-based (source-cited) AI assistant for Intellectual Property and regulatory guidance in Ayurveda, across national and international regimes. | PARTIAL | Each verdict names its data sources and capture time | Not a retrieval assistant. |
| 40 | SIH26231 | Digital Companion for Field Drug Testing | PARTIAL | Muhar desk | Tamper-evident record of a file; no field testing or camera.  |
| 41 | SIH1668 | Creating an application to identify the presence of government issued personally identifiable information (PII) embedded in documents and data, inadvertently or otherwise. | BUILT | Privacy check (Aadhaar with checksum, PAN, phone, email, seed phrase) | Pattern matching on text you paste; nothing is uploaded. |
| 42 | SIH25149 | Loan Utilization Tracking via Mobile | NOT BUILT | - | Loan tracking; unrelated to wallets. |
| 43 | SIH25150 | Beneficiary Credit Scoring with Income Verification Layer for Direct Digital Lending | NOT BUILT | - | Will not build: scoring people's creditworthiness is out of scope and a harm risk. |

## What none of this proves

Nothing here has been run with a real wallet or on mainnet. The dust check and the trace read real chain history, but only unit tests on hand-built transactions have exercised them. See DOCUMENTATION.md, "Known limits".
