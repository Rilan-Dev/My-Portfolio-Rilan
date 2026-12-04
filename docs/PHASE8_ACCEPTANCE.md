# Phase 8 — PostgreSQL backend and independent acceptance

## Backend
Added standalone Node serverless backend under backend/, with pinned Neon driver and lockfile, SQL schema, owner-only GitHub OIDC checks, known-entry allowlist, atomic insert/update with expected revision, bounded opt-in analytics and protected aggregate endpoint. The local request tests use an injected store; they do not prove deployment, actual OIDC delivery or a remote API connection. The runtime database role independently passed a live Neon SQL write/read probe. Draft and analytics tables remained empty. No credential was stored in Git or transferred through chat. The static public site and legacy shared Firebase database remain unchanged. The previous credential transfer was blocked; follow backend/README.md for direct protected environment configuration and subsequent live acceptance.

## Independent acceptance
- Chromium desktop and mobile viewport, Firefox desktop and narrow viewport: 32/32 live route checks passed (HTTP, headings, horizontal overflow, RTL and page errors).
- Five CV PDFs: each tagged and one page; all five expected section headings in reading order, zero replacement characters, 97.07–97.55% normalized word-token overlap with companion TXT. This is a parser/extraction check, not independent commercial ATS acceptance. Scripts: qa-cross-browser.cjs and qa-cv-extraction.py.
- Search Console: signed-in welcome page reached; Add a website click-delivery unverified; independent snapshot still displayed the button. Ownership and sitemap submission not verified.
- Windows ADB executable accessible, zero ready devices. No physical iOS device test.
- Existing phase 7 inventory: 78 repositories, 48 current source scans (13,700 files / 2,450,510 lines), 20 forks, 6 empty/unavailable, 4 fresh retrieval failures. Two of those failures covered using prior local checkouts: BridgeHead 303 files / 63,028 lines, Dynamic UI Render 5,132 files / 946,650 lines. These are older revision scans, not current source verification. EquiTenant web and cyberbullying backend fresh retrieval remain incomplete. Full manual review remains unverified.

## Remaining
Production API activation, live OIDC persistence, end-to-end consent/analytics readback, full Arabic translations (summaries already published), authenticated private project demonstrations, physical-device testing, independent ATS vendor testing and Search Console ownership. No fabricated demo screenshots, third-party submissions or claims of exhaustive manual review.
