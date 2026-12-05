# Coverage

Built from sources read on 2026-12-05 (see `RESEARCH_NOTES.md`). Items marked
**Unverified** are also listed in `UNVERIFIED.md` and called out inline.

## Required pages

| Required area | Page(s) | Status |
| --- | --- | --- |
| Introduction / overview | `content/docs/index.mdx` | Done |
| Quickstart | `content/docs/quickstart.mdx` | Done |
| Authentication | `content/docs/authentication.mdx` | Done |
| API reference (one page per endpoint) | `content/docs/api-reference/**` | Done (13 endpoint pages + index) |
| Public bot endpoint | `content/docs/api-reference/public/bots.mdx` | Done (live-probed) |
| Public server endpoint | `content/docs/api-reference/public/servers.mdx` | Done (live-probed) |
| Vote system | `content/docs/voting.mdx` | Done |
| Webhooks overview | `content/docs/webhooks/index.mdx` | Done |
| Webhook security | `content/docs/webhooks/security.mdx` | Done |
| Webhook events/payloads | `content/docs/webhooks/events.mdx` | Done |
| SDKs overview + per-language | `content/docs/sdks/index.mdx`, `javascript.mdx`, `python.mdx`, `go.mdx` | Done |
| Guides | `content/docs/guides/discord-js.mdx`, `discord-py.mdx`, `webhook-receiver.mdx` | Done |
| Errors & rate limits | `content/docs/errors.mdx` | Done |
| FAQ / Support | `content/docs/faq.mdx` | Done (`discord.gg/bothub`) |

## Endpoint coverage

| Endpoint | Doc page | Verified |
| --- | --- | --- |
| `GET /bots` | `api-reference/public/bots.mdx` | Live 200 + response shape |
| `GET /bots/:idOrClientId` | `api-reference/public/bots.mdx` | Live 200 + response shape |
| `GET /servers` | `api-reference/public/servers.mdx` | Live 200 + response shape |
| `GET /servers/:idOrGuildId` | `api-reference/public/servers.mdx` | Live 200 + response shape |
| `GET /categories` | `api-reference/public/categories.mdx` | Live 200 + response shape |
| `GET /api/v1/bots` (+ aliases) | `api-reference/bots/get-profile.mdx` | Docs + SDK + live 401/shape |
| `PUT|POST /api/v1/bots/commands` | `api-reference/bots/sync-commands.mdx` | Docs + SDK |
| `GET /api/v1/bots/votes/:discordId` | `api-reference/bots/check-vote.mdx` | Docs + SDK |
| `POST /api/v1/bots/stats` | `api-reference/bots/post-stats.mdx` | Docs + SDK |
| `POST https://bot-monitor.discordbots.in/api/v1/heartbeat` | `api-reference/bots/heartbeat.mdx` | Docs + SDK + live 401/405 |
| `GET /api/v1/servers` (+ aliases) | `api-reference/servers/get-profile.mdx` | Docs + SDK |
| `POST /api/v1/servers/stats` | `api-reference/servers/post-stats.mdx` | Docs + SDK |
| `GET /api/v1/servers/votes/:discordId` | `api-reference/servers/check-vote.mdx` | Docs + SDK |

## Source coverage

| Source | Status |
| --- | --- |
| `https://discordbots.in/docs` | Read (HTML rendered text extracted) |
| `https://discordbots.in/docs.md` | Read |
| `https://discordbots.in/faq` | Read |
| `https://discordbots.in/sitemap.xml` | Read |
| `https://discordbots.in/llms.txt` | Read |
| `https://api.discordbots.in` | Probed (landing only) |
| `https://api.discordbots.in/bots|servers|categories` | Probed live |
| `https://bot-monitor.discordbots.in/api/v1/heartbeat` | Probed live |
| `@discordbots/sdk@1.0.8` (npm tarball) | Read (source + types + README) |
| `discordbots-sdk==1.0.8` (PyPI wheel) | Read (source + README metadata) |
| `github.com/discordbots-in/golang-sdk` (`main`, 2026-12-05) | Read (source + README) |
| `openapi.json` / `openapi.yaml` | Not found (404) — recorded |

## Discrepancies resolved / flagged

| Discrepancy | Resolution |
| --- | --- |
| `docs.md` vs rendered `/docs` vote fields | Rendered docs treated as current (`lastVoteAt`, `expiresAt`, `remainingMs`, `voteWeight`, `userTotalVotes`); older fields documented as possible legacy aliases. |
| `docs.md` nested error object vs live string `error` | Live/rendered string form documented as canonical; legacy nested form noted. |
| Stats rate limit 60/min (`docs.md`) vs 30/min (rendered/Go README) | Documented as 30/min; conflict called out. |
| `Authorization: Bearer` vs `x-api-key` | Both documented; both accepted by live API/SDKs. |
| Bot/server key prefixes | `bot_sec_` / `srv_sec_` documented with source caveat. |
| JS SDK public base `https://discordbots.in/api` | Flagged as broken against live API; raw `https://api.discordbots.in` documented. |
| JS SDK public response normalization | Flagged; live `{success,data,pagination}` shape documented. |
| Python/JS missing server clients | Documented as SDK gap; raw HTTP documented. |
| Webhook `event`/`type` vs SDK listener names | Both documented (`VOTE`/`BOT_VOTE` vs `botVote` etc.). |
| `DISCORDBOTS_API_KEY` vs `DISCORDBOTS_BOT_API_KEY` | Both documented as conventions. |

## Security checklist (webhooks)

- Raw-body HMAC-SHA256 verification documented.
- Constant-time comparison documented.
- 5-minute timestamp replay window documented.
- `requireTimestamp`/`RequireTimestamp` explicitly recommended (SDK defaults noted).
- Signature-over-fallback precedence documented.
- Idempotency (`vote.id` / `X-Webhook-Delivery`) documented.
- No client-side secrets documented.
- Secret rotation procedure documented (with dashboard limitation noted).
- HTTPS-only documented.
- Fast 2xx + async processing documented.
- Raw-body framework pitfalls documented (Express/Fastify/Next/Flask/FastAPI/Go).

## Quality gates

| Check | Result |
| --- | --- |
| `next build` | Passed (static export of docs pages generated) |
| Python snippets (`py_compile`) | Passed (25 blocks, after dedent) |
| Go snippets (`gofmt -e`) | Passed (19 blocks) |
| TypeScript snippets (`tsc --noEmit` with stubbed modules) | Passed (TS blocks parsed/type-checked in stubbed mode) |
| Broken links | No broken-link build failure; links use existing routes |
| Fumadocs components used | `Tabs`/`Tab`, `Steps`/`Step`, `Callout`, `Cards`/`Card`, `TypeTable` |
| Search/TOC/copy-code/OG/sitemap/robots | Present (Fumadocs defaults + configured routes/metadata) |
| No invented endpoints/fields | Enforced by source map; unknowns in `UNVERIFIED.md` |
| No fake stats/emojis | None added |

## Known unverified items (see `UNVERIFIED.md`)

- No OpenAPI spec exists.
- Error envelope legacy nested form not observed live.
- Stats rate-limit conflict (30 vs 60).
- `shards` array form not confirmed.
- Legacy vote field names not observed live.
- Webhook retry/timeout policy not documented.
- `X-Webhook-Event`/`X-Webhook-Delivery` not fully documented by platform.
- JS public SDK broken against live public API.
- Go module tagged release version not confirmed.
- Some dashboard rotation/revoke details not documented.
