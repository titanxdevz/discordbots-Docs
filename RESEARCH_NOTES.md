# Research notes

All facts below were read on **2026-12-05** from the sources named in each
section. No endpoint, field, header, limit, or error code is inferred from
top.gg or from another bot list.

## Primary sources

| Source | What it established |
| --- | --- |
| `https://discordbots.in/docs.md` | API version 1.0.0, base URL, auth headers, key prefix scoping, bot/server endpoint list, older error envelope, older vote fields, heartbeat, webhook verification |
| `https://discordbots.in/docs` (rendered HTML) | Newer endpoint text, 30/min stats and command sync limits, current string error envelope, current vote fields, heartbeat, webhook verification, SDK table |
| `https://discordbots.in/faq` | Product description, 12-hour voting, support server `https://discord.gg/bothub` |
| `https://discordbots.in/sitemap.xml` | Published routes (docs, faq, explore, etc.) |
| `https://discordbots.in/llms.txt` | Crawler index; no additional API contract |
| `https://api.discordbots.in/` | Landing page only; not an API index |
| `GET https://api.discordbots.in/bots`, `/servers`, `/categories` | Public list envelope, pagination, item fields, cache headers |
| `GET https://api.discordbots.in/bots/:clientIdOrId` | Public detail envelope and full field set |
| `GET https://api.discordbots.in/servers/:guildIdOrId` | Public server detail envelope and full field set |
| `GET https://api.discordbots.in/api/v1/bots` without a key | 401 envelope and exact message |
| `GET https://api.discordbots.in/api/v1/bots` with a fake key | 401 invalid-key envelope |
| `GET https://api.discordbots.in/bots/notanid` | 404 envelope |
| `POST https://bot-monitor.discordbots.in/api/v1/heartbeat` | 401 shapes, CORS headers, 405 on GET |
| `@discordbots/sdk` npm tarball 1.0.8 | Base URLs, methods, headers, webhook handling, errors, public client, `discord.js` support |
| `discordbots-sdk` PyPI wheel 1.0.8 | Base URLs, sync/async methods, webhook handling, errors, `discord.py` support |
| `github.com/discordbots-in/golang-sdk` `main` | Bot/server clients, heartbeat, autopost, webhook verifier, error parsing |

Local research copies used during the build:

- `research/docs.md`, `research/docs.html`, `research/faq.html`
- `research/js/package/**` (`@discordbots/sdk@1.0.8`)
- `research/py/discordbots/**` (`discordbots-sdk==1.0.8`)
- `research/go/golang-sdk-main/**`

## API surface

- Root API: `https://api.discordbots.in`.
- Authenticated bot base: `https://api.discordbots.in/api/v1/bots`; alias
  `https://api.discordbots.in/api/bots`.
- Authenticated server base: `https://api.discordbots.in/api/v1/servers`; alias
  `https://api.discordbots.in/api/servers`.
- Public directory base: `https://api.discordbots.in` with `/bots`,
  `/servers`, `/categories`. No key required. Verified with live 200 responses.
- Heartbeat: `https://bot-monitor.discordbots.in/api/v1/heartbeat`.
- Public routes and authenticated routes are different surfaces. Public detail
  responses put the entity directly in `data`; authenticated profile responses
  put it under `data.bot` or `data.server` and add vote totals/commands.

## Authentication

- Generate a key from `/account` → the bot or server listing → **API Keys &
  Webhooks** tab (`/account/listings/<id>?tab=developer`) → **Generate API Key**
  (`docs.md`, `docs` HTML).
- Supported headers:
  - `Authorization: Bearer <key>`
  - `x-api-key: <key>`
  Both are named in the live 401 message and in both doc sources.
- `bot_sec_` keys are scoped to `/api/v1/bots`; `srv_sec_` keys are scoped to
  `/api/v1/servers` (`docs.md`, §1).
- HTTPS is required. The Go SDK enforces an HTTPS base URL with no credentials,
  query, or fragment (`api/client.go`).
- The API's CORS origin is `https://discordbots.in` (observed on live API
  responses), so browser calls from another origin are not a supported way to
  use a secret key. The monitor sends `Access-Control-Allow-Origin: *`.

## Error envelope

Current live shape:

```json
{
  "success": false,
  "error": "UNAUTHORIZED",
  "message": "Invalid API key. Please check your bot API key or generate a new one in the dashboard."
}
```

Verified variants:

- Missing key: `{ "success": false, "error": "UNAUTHORIZED", "message": "Missing API key. Provide 'Authorization: Bearer <bot_api_key>' or 'x-api-key: <bot_api_key>' header." }`
- Invalid key: `{ "success": false, "error": "UNAUTHORIZED", "message": "Invalid API key. Please check your bot API key or generate a new one in the dashboard." }`
- Unknown object: `{ "success": false, "error": "NOT_FOUND", "message": "Bot not found" }`
- Unknown route: `{ "success": false, "error": "NOT_FOUND", "message": "Route not found: DELETE /api/v1/bots" }`
- Monitor missing key: `{ "error": "apiKey is required" }`
- Monitor invalid key: `{ "error": "invalid apiKey" }`

The older `docs.md` §3 example wraps the code in an object:

```json
{ "success": false, "error": { "code": "UNAUTHORIZED", "message": "...", "details": null }, "message": "..." }
```

The rendered docs, the live API, and the Go error parser all accept the string
form. The SDKs' error parsers handle `message`, string `error`, and nested
`error.code`. Documentation uses the live string form as canonical and notes the
legacy form.

Status codes documented in the rendered docs: 200, 201, 400, 401, 403, 404,
409, 429, 500. Codes: `BAD_REQUEST`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`,
`CONFLICT`, `TOO_MANY_REQUESTS`, `INTERNAL_SERVER_ERROR`.

## Rate limits

Rendered docs:

- Default: 60 requests/minute per API key.
- Stats and command sync: 30 requests/minute per API key.
- 429 includes `Retry-After: 60`, `X-RateLimit-Limit: 60`,
  `X-RateLimit-Remaining: 0`, `X-RateLimit-Reset: <timestamp>`.

`docs.md` says 60/min for `POST /api/v1/bots/stats`, while the rendered docs and
the Go SDK README say 30/min for stats. Documentation uses 30/min and records
the discrepancy.

Heartbeat (`docs.md` and rendered docs):

- 3/min per key.
- 100/min per IP.
- 429 on excess.

## Public directory API (live probes)

### `GET /bots`

- Query parameters that changed results: `page`, `limit`, `category`, `sort`.
- Observed sort values: `votes`, `newest`, `servers`, `name`, `trending`.
- `limit=0` and `limit=abc` fell back to 20; `limit=101` returned all available
  (35 at probe time). Documented behavior is the observed default of 20 and a
  maximum of 100.
- `search`, `certified`, and `featured` were accepted but did not change the
  result set in probes. They are exposed by the JS SDK type but are not
  documented as confirmed behavior.
- Response: `{ success, data: [...], pagination: { page, limit, total, totalPages, hasNextPage, hasPrevPage } }`.
- Item keys observed: `id`, `clientId`, `name`, `avatar`, `banner`,
  `shortDesc`, `vanity`, `prefix`, `serverCount`, `votesCount`, `weeklyVotes`,
  `isFeatured`, `isCertified`, `createdAt`, `avatarUrl`, `bannerUrl`,
  `categories`.
- Cache: `public, max-age=30, s-maxage=300, stale-while-revalidate=120`.

### `GET /bots/:idOrClientId`

- Both the internal UUID and the Discord client ID returned 200.
- Response: `{ success: true, data: { ... } }`.
- Detail fields observed: `id`, `clientId`, `name`, `avatar`, `banner`,
  `prefix`, `shortDesc`, `longDesc`, `inviteUrl`, `supportUrl`, `websiteUrl`,
  `githubUrl`, `donateUrl`, `vanity`, `serverCount`, `shardCount`,
  `votesCount`, `weeklyVotes`, `monthlyVotes`, `status`, `isApproved`,
  `isPublic`, `isFeatured`, `isCertified`, `createdAt`, `updatedAt`, `owner`,
  `avatarUrl`, `bannerUrl`, `categories`, `reviews`.
- `owner`: `{ id, name, avatar, discordId }`.
- `categories`: `{ name, slug, icon }` in live responses (the authenticated
  profile docs show `{ id, name, slug }`).
- `reviews`: `{ count, averageStars }`.
- 404: `{ success: false, error: "NOT_FOUND", message: "Bot not found" }`.

### `GET /servers`

- Query parameters that changed results: `page`, `limit`, `category`, `sort`.
- Observed sort values: `newest`, `members`, `votes`.
- Response shape matches `/bots`: `{ success, data, pagination }`.
- Item keys: `id`, `guildId`, `name`, `icon`, `banner`, `shortDesc`,
  `inviteUrl`, `vanity`, `memberCount`, `onlineCount`, `votesCount`,
  `weeklyVotes`, `isFeatured`, `isPartner`, `createdAt`, `iconUrl`, `bannerUrl`,
  `categories`.

### `GET /servers/:idOrGuildId`

- Both UUID and guild ID returned 200.
- Detail fields observed: `id`, `guildId`, `name`, `icon`, `banner`,
  `shortDesc`, `longDesc`, `inviteUrl`, `vanity`, `memberCount`, `onlineCount`,
  `votesCount`, `weeklyVotes`, `monthlyVotes`, `status`, `isApproved`,
  `isPublic`, `isFeatured`, `isPartner`, `createdAt`, `updatedAt`,
  `websiteUrl`, `donateUrl`, `language`, `owner`, `iconUrl`, `bannerUrl`,
  `socials`, `categories`, `reviews`.

### `GET /categories`

- Response: `{ success: true, data: [...] }`.
- Category fields observed: `id`, `name`, `slug`, `description`, `icon`,
  `type` (`BOT` or `SERVER`), `isPopular`.

## Bot API (`/api/v1/bots`)

### `GET /api/v1/bots` or `/:idOrClientId`

- Aliases: `/api/v1/bots/stats`, `/api/v1/bots/profile`.
- Returns `data.bot`, `data.votes` (`total`, `weekly`, `monthly`, `today`), and
  `data.commands`.
- Bot fields in the published example: `id`, `clientId`, `name`, `avatar`,
  `avatarUrl`, `prefix`, `shortDesc`, `serverCount`, `shardCount`,
  `isApproved`, `isCertified`, `isFeatured`, `owner`, `categories`.
- Rate: 60/min.

### `PUT /api/v1/bots/commands` (or `POST`)

- Path alternative `/:idOrClientId/commands`.
- Body is an array of `{ name, description, category?, usage? }`.
- Response: `data.botId`, `clientId`, `count`, `updatedAt`, `commands`.
- Rate: 30/min.

### `GET /api/v1/bots/votes/:discordId`

- Alias: `/api/v1/bots/check/:discordId`.
- Path alternative: `/:idOrClientId/votes/:discordId`.
- Snowflake must be 17–20 digits (rendered docs and Python SDK validation).
- Current fields: `discordId`, `userId`, `username`, `hasVoted`, `voted`
  (0 or 1), `canVote`, `lastVoteAt`, `voteWeight`, `expiresAt`, `remainingMs`,
  `userTotalVotes`.
- Older `docs.md` fields: `lastVotedAt`, `nextVoteAt`, `isWeekend`,
  `multiplier`. The Go model carries both sets.
- Rate: 60/min.

### `POST /api/v1/bots/stats`

- Path alternative `/:idOrClientId/stats`.
- Aliases: `POST /api/v1/bots/servers`, `/:idOrClientId/servers`.
- Body: `serverCount` required integer ≥ 0; `shardCount` optional integer ≥ 0.
- Rendered docs say aliases `server_count`/`servers` and `shard_count`/`shards`
  are accepted. `docs.md` also shows an array-valued `"shards": [460, 462, ...]`
  alongside `shardCount`; that array form is not described by the rendered docs
  and is treated as unverified.
- Response: `data.botId`, `clientId`, `name`, `serverCount`, `shardCount`,
  `updatedAt`.
- Rate: 30/min (rendered docs, Go README); `docs.md` says 60/min.

### Heartbeat

- `POST https://bot-monitor.discordbots.in/api/v1/heartbeat`.
- Auth by any of `X-API-Key`, `Authorization: Bearer`, or JSON
  `{"apiKey":"..."}`. Verified with live 401 responses.
- Expected every 1 minute; two consecutive misses mark the bot offline.
- Rate: 3/min per key, 100/min per IP.
- 200 body: `{ "discordbotId": "...", "status": "online" }`.
- Errors: 401 missing/invalid, 429 limit.
- `GET` returns 405; CORS allows `*`.

## Server API (`/api/v1/servers`)

### `GET /api/v1/servers` or `/:idOrGuildId`

- Aliases: `/stats`, `/profile`.
- Returns `data.server` and `data.votes`.
- Server fields in the published example: `id`, `guildId`, `name`, `icon`,
  `iconUrl`, `banner`, `bannerUrl`, `shortDesc`, `longDesc`, `inviteUrl`,
  `vanity`, `memberCount`, `onlineCount`, `isApproved`, `isPartner`,
  `isFeatured`, `owner`, `categories`.
- Rate: 60/min.

### `POST /api/v1/servers/stats`

- Path alternative `/:idOrGuildId/stats`.
- Aliases: `POST /api/v1/servers/members`, `PUT /api/v1/servers/stats`.
- Body: `memberCount` required integer ≥ 0; `onlineCount` optional integer ≥ 0.
- Aliases `member_count`/`members` and `online_count`/`online`.
- Response: `serverId`, `guildId`, `name`, `memberCount`, `onlineCount`,
  `updatedAt`.
- Rate: 30/min.

### `GET /api/v1/servers/votes/:discordId`

- Alias: `/api/v1/servers/check/:discordId`.
- Path alternative: `/:idOrGuildId/votes/:discordId`.
- Same vote fields as the bot vote check.
- Rate: 60/min.

## Webhooks

From the rendered docs and SDK sources:

- HMAC-SHA256 over the raw UTF-8 request body.
- Header `X-Webhook-Signature-256`, lowercase hex. The JS and Go SDKs also
  accept an optional `sha256=` prefix.
- Header `X-Webhook-Timestamp`, ISO 8601 UTC. Reject outside a five-minute
  window.
- Header `X-Webhook-Event` and `X-Webhook-Delivery` are read by the SDKs.
- Fallback header `Authorization` contains the plain webhook secret.
- Signature takes precedence: a present but invalid signature is rejected even
  if `Authorization` matches (JS handler, Go verifier).
- Payload envelope:
  - `{ event: "VOTE", type: "BOT_VOTE", botId, bot, user, vote, timestamp }`
  - `{ event: "VOTE", type: "SERVER_VOTE", serverId, server, user, vote, timestamp }`
  - `{ event: "TEST", type: "BOT_TEST" | "SERVER_TEST", target, message, timestamp }`
- `vote`: `{ id, weight, cooldownExpiresAt }`.
- `user`: `{ id, discordId, name, avatar }`.
- `bot`: `{ id, clientId, name, votesCount, weeklyVotes, monthlyVotes }`.
- `server`: `{ id, guildId, name, votesCount, weeklyVotes, monthlyVotes }`.
- `target`: `{ id, name, type: "BOT" | "SERVER" }`.
- SDK listener names: `vote`, `botVote`, `serverVote`, `test`, `any`.
- Go checks `event.Event == "VOTE"`.
- JS handler returns 200 `{received:true}` on success, 400 for timestamp/JSON
  problems, 401 for auth, 500 for listener errors.
- Go verifier caps bodies at 1 MiB, returns 413 for larger bodies, 400 for bad
  timestamp/JSON, 401 for auth, 500 for callback errors.

## Official SDKs

### JavaScript / TypeScript

- Package: `@discordbots/sdk@1.0.8`; Node.js ≥ 18.
- Default API base: `https://api.discordbots.in/api/v1`.
- Monitor base: `https://bot-monitor.discordbots.in/api/v1`.
- Public directory base: `https://discordbots.in/api`.
- Auth option: `Authorization: Bearer` by default, `x-api-key` via
  `authHeader: "x-api-key"`.
- Methods: `getBot`, `getProfile`, `syncCommands`, `checkVote`, `hasVoted`,
  `postStats`, `autoPost`, `heartbeat`, `startHeartbeat`, `directory`.
- `startHeartbeat` clamps the interval to at least 25 s.
- `autoPost` clamps to at least 60 s and only posts when stats change.
- Subpaths: `/webhook`, `/express`, `/fastify`, `/types`.
- Public client methods: `getBots`, `getBot`, `getServers`, `getServer`,
  `getCategories`.
- **Known mismatch:** the published public client uses
  `https://discordbots.in/api` and normalizes `{items}`/`{bots}`/arrays, while
  the live API is `https://api.discordbots.in` and returns `{success, data,
  pagination}`. Live probes of `https://discordbots.in/api/bots` returned 404.
  Documented raw endpoints are authoritative.

### Python

- Package: `discordbots-sdk==1.0.8`; Python ≥ 3.9; requires `httpx`.
- Default API base: `https://api.discordbots.in/api/v1`.
- Monitor base: `https://bot-monitor.discordbots.in/api/v1`.
- Sync `DiscordBots` and async `AsyncDiscordBots`.
- Methods: `get_bot`, `get_profile`, `sync_commands`, `check_vote`,
  `has_voted`, `post_stats`, `auto_post`, `heartbeat`, `start_heartbeat`.
- Heartbeat minimum 20 s; default 60 s.
- No public-directory or server client.
- Webhook integrations: standalone, FastAPI, Flask, aiohttp.

### Go

- Module: `github.com/discordbots-in/golang-sdk`; Go 1.22+.
- Default base: `https://api.discordbots.in`; monitor:
  `https://bot-monitor.discordbots.in`.
- HTTPS-only base URL validation; 15 s HTTP timeout; redirects disabled.
- Bot client: `Profile`, `CheckVote`, `UpdateStats`, `SyncCommands`,
  `Heartbeat`, `NewAutoPoster`, `NewHeartbeater`.
- Server client: `Profile`, `UpdateStats`, `CheckVote`.
- No public-directory client.
- Webhook verifier: `Verifier.Verify` / `Verifier.Handler`, 1 MiB cap,
  optional `RequireSignature`, optional `RequireTimestamp`.
- Env names in README: `DISCORDBOTS_BOT_API_KEY`,
  `DISCORDBOTS_WEBHOOK_SECRET`.

## Security requirements trace

The mandatory webhook security guidance in the docs is based on:

- Raw-body HMAC: rendered docs, `webhooks/security`.
- Constant-time comparison: rendered docs; JS `timingSafeEqualString`, Python
  `hmac.compare_digest`, Go `hmac.Equal`.
- Five-minute replay window: rendered docs; JS `DEFAULT_MAX_TIMESTAMP_AGE_MS`,
  Python handler, Go verifier.
- Idempotency: Go README (`event.Vote.ID`), SDK `X-Webhook-Delivery` context.
- No client-side keys: API auth model plus live CORS origin.
- Secret rotation: dashboard generation flow; no expiry documented.
- HTTPS: `docs.md` §1 and Go base URL validation.
- Fast 200 + async processing: JS handler returns 200 before the caller's
  background work only if the listener resolves; docs recommend acknowledging
  quickly. The docs page explains the pattern without claiming platform retry
  behavior.
