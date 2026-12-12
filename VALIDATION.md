# Validation: Safaigiri exit estimate vs Jupiter quotes

Run: 2026-12-11T16:18:49.166Z · source file `validation/raw-2026-12-11T16-18-49-165Z.json` · protocol: `VALIDATION_PROTOCOL.md` (written before results).
Tokens sampled: 68 · rows: 280 · scored (we estimated AND Jupiter quoted): 147.

**Read this first.** The measured haircut is relative to Jupiter's own $10 quote, so a price-basis difference between CoinGecko and Jupiter cancels out. Jupiter quotes are indicative, not executed trades. Everything below is one pass; it is a snapshot, not a guarantee.

**Reference check.** Rows scored with a reliable Jupiter baseline: 147. Excluded because Jupiter's own $10 quote was more than 25% away from CoinGecko's spot value: 17 rows across 7 tokens (mostly very new pools Jupiter does not route sensibly). Unfiltered results are shown below the main tables so nothing is hidden.

### By trade size (reliable reference only)

| group | n | median abs error (pts) | p90 abs error (pts) | bias (pts, + = we overstate haircut) |
|---|---|---|---|---|
| 10 | 40 | 0.0 | 0.0 | 0.0 |
| 100 | 39 | 0.0 | 0.2 | -0.0 |
| 1000 | 38 | 0.1 | 0.6 | 0.1 |
| 10000 | 30 | 0.5 | 3.0 | 0.9 |

### By method used

| group | n | median abs error (pts) | p90 abs error (pts) | bias (pts, + = we overstate haircut) |
|---|---|---|---|---|
| R1_cpmm_reserves | 52 | 0.0 | 0.4 | 0.0 |
| R3_interval | 95 | 0.0 | 1.1 | 0.3 |

### By pool type (our DEX-id mapping; a proposal, not verified)

| group | n | median abs error (pts) | p90 abs error (pts) | bias (pts, + = we overstate haircut) |
|---|---|---|---|---|
| cpmm | 56 | 0.0 | 0.4 | 0.0 |
| clmm | 46 | 0.0 | 2.0 | 0.6 |
| dlmm | 31 | 0.1 | 1.1 | 0.2 |
| unknown | 14 | 0.0 | 0.1 | 0.0 |

### Ranges (concentrated pools)

Intervals scored: 95. Measured haircut fell inside our range: 93 (98%). Mean range width: 4.3 points of haircut (a range that is always right but very wide is not useful; the width is the cost of that coverage).

### Unfiltered (every scored row, including unreliable Jupiter baselines)

| size | n | median abs error (pts) | p90 abs error (pts) | worst (pts) |
|---|---|---|---|---|
| $10 | 47 | 0.0 | 0.0 | 0.4 |
| $100 | 46 | 0.0 | 89.2 | 89.5 |
| $1000 | 41 | 0.1 | 1.1 | 91.6 |
| $10000 | 30 | 0.5 | 3.0 | 9.6 |

### Refusals

| size | rows | refused | refusal rate |
|---|---|---|---|
| $10 | 70 | 22 | 31% |
| $100 | 70 | 23 | 33% |
| $1000 | 70 | 29 | 41% |
| $10000 | 70 | 40 | 57% |

Refusal precision: of 114 refusals, 73 were cases where Jupiter had no route or the real haircut exceeded 25% (64%). A low number means we refuse tokens that were actually easy to sell.

### Refusal reasons

| reason | count |
|---|---|
| POOL_TOO_NEW | 56 |
| ANOMALOUS_VOLUME | 20 |
| POSITION_TOO_LARGE | 16 |
| PRICE_DISAGREEMENT | 12 |
| UNKNOWN_DEX_LARGE_SIZE | 10 |

### Ten worst estimates

| token | size | pool type | method | predicted haircut | Jupiter haircut | error (pts) |
|---|---|---|---|---|---|---|
| jupSoL… | $10000 | clmm (orca) | R3_interval | 9.5% | -0.1% | 9.6 |
| DJTu7v… | $10000 | dlmm (meteora) | R3_interval | 9.6% | 1.7% | 7.9 |
| C8fU5G… | $10000 | dlmm (meteora) | R3_interval | 1.1% | 8.1% | -7.0 |
| BdpN5F… | $1000 | clmm (raydium-clmm) | R3_interval | 3.8% | 0.5% | 3.3 |
| PreweJ… | $10000 | clmm (raydium-clmm) | R3_interval | 4.3% | 1.3% | 3.0 |
| DEW9dS… | $10000 | dlmm (meteora) | R3_interval | 5.6% | 2.7% | 2.9 |
| TSLAqB… | $10000 | clmm (orca) | R3_interval | 2.0% | 0.1% | 2.0 |
| Xsv9hR… | $10000 | clmm (orca) | R3_interval | 2.2% | 0.2% | 2.0 |
| NVDAVu… | $10000 | clmm (raydium-clmm) | R3_interval | 1.4% | 0.0% | 1.4 |
| C8fU5G… | $1000 | dlmm (meteora) | R3_interval | 0.1% | 1.2% | -1.1 |

### Sample by band

| band | tokens |
|---|---|
| small(<50k) | 20 |
| mid(50k-500k) | 20 |
| large(500k-5M) | 20 |
| stress-new | 10 |

Cells with few rows (n under 10) are not enough to support a claim; they are shown so you can see where data is thin.
