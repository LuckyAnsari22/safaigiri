# Compliance checklist (disqualification traps)

Status as of 15 Dec 2026 (re-run the commands before submitting).

| Rule | Status | How to check |
|---|---|---|
| Public GitHub repo | PASS | `gh repo view LuckyAnsari22/safaigiri --json visibility` → PUBLIC |
| `.env` not committed | PASS | `git ls-files \| grep ^.env` → only `.env.example` |
| No API key in git history | PASS | `git log --all -p -S"<key>" --oneline` → empty |
| `.env.example` has no real values | PASS | open it; every value blank or a public URL |
| "Data by Coingecko API" on every data screen | PASS | footer of `/`, `/token/*`, `/scout`, `/demo`; scope film also shows it |
| README: setup, "How Coingecko API is used", "How Solana is used" | PASS | `README.md` |
| README: 2–4 screenshots/GIFs | PASS | `docs/screens/` (4 images, retaken 15 Dec from the live site) |
| README: what was built from 1 Dec | PASS | "Built during the hackathon" |
| Live demo link | PASS | https://safaigiri-39gdbm934-lucky-ansaris-projects.vercel.app |
| Demo video ≤ 3:00, public link | TODO (you) | see `03-RECORDING-RUNBOOK.md` |
| No mock-ups presented as real | PASS for app | sample wallet is labelled SIMULATED; fixtures are labelled `source: fixture`; video not yet verified |
| Attribution follows the guide (approved wording, linked, near the data, no partnership claims) | PASS in app | `Attribution.tsx`; verify attribution remains visible in the final video |
| Not a Builder Kit recipe with a new skin | PASS | engine, validation, tx builder are original |
| One project, one track | PASS | enter Trading only |
| Seed phrase / private key never requested | PASS | no code path asks for one |
| Rotate the CoinGecko key after judging | TODO (you) | CoinGecko dashboard → regenerate; update Vercel env |

## Retaking screenshots

Run `npx next dev`, open the app at 1440×900, and capture: front page, a scan result, `/scout` table, a token X-ray. Save over `docs/screens/01-front.jpg … 04-*.jpg` (or add `05-scout.jpg`), commit.

## Judge-run test (they will do this)

```powershell
git clone https://github.com/LuckyAnsari22/safaigiri
cd safaigiri
copy .env.example .env      # leave COINGECKO_API_KEY empty: runs on recorded snapshots
npm install --legacy-peer-deps
npm run dev
```
Open http://localhost:3000. With no key the app shows recorded snapshots (labelled), with a key it uses live data.
