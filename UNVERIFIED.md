# Unverified or unresolved items

These items are either not documented by DiscordBots.in, could not be exercised
without a real listing key, or conflict between the two published doc versions.
They are also called out inline where they affect a page.

## Contract and documentation gaps

1. **No OpenAPI document exists.**
   `https://discordbots.in/openapi.json`, `/openapi.yaml`, and
   `https://api.discordbots.in/openapi.json` returned 404 on 2026-12-05.
   The API reference is derived from the rendered docs, `docs.md`, live public
   probes, and SDK source.

2. **Error envelope conflict.**
   `docs.md` shows a nested `error: { code, message, details }` object.
   The rendered docs and live API return `error: "CODE"` plus a top-level
   `message`. The docs use the string form. Whether the server ever returns the
   nested form (or includes `details`) was not observed.

3. **Stats rate limit conflict.**
   `docs.md` says 60 requests/minute for `POST /api/v1/bots/stats`; the rendered
   docs and Go SDK README say 30/minute for stats and command sync. The docs use
   30/minute and note the older figure.

4. **Stats request alias conflict.**
   The rendered docs say `shards` is an alias for the numeric `shardCount`.
   `docs.md` shows both `"shardCount": 4` and an array `"shards": [460, 462,
   459, 464]`. The array form is not documented by the rendered docs and was
   not tested. The docs document `shardCount` and mention the aliases without
   claiming array support.

5. **Vote response field versions.**
   The rendered docs use `lastVoteAt`, `expiresAt`, `remainingMs`,
   `voteWeight`, and `userTotalVotes`. `docs.md` uses `lastVotedAt`,
   `nextVoteAt`, `isWeekend`, and `multiplier`. The Go model carries both sets,
   so the API may return both, but this could not be checked without a key.
   The docs treat the rendered fields as current and the older fields as
   optional legacy aliases.

6. **Authenticated profile key/ID behavior.**
   The docs say a key may target `/:idOrClientId`, and 403 means the key belongs
   to another listing. The exact response when a valid bot key targets another
   bot, or when a server key calls a bot route, was not exercised.

7. **`srv_sec_` scoping evidence.**
   The `bot_sec_`/`srv_sec_` prefix rule appears only in `docs.md` §1. The
   rendered docs describe separate bot and server keys but do not spell out the
   prefixes. The rule is documented with that caveat.

8. **Key rotation and revocation UI.**
   The dashboard flow documents **Generate API Key**. The docs recommend
   rotation, but an explicit revoke/expiry control was not observed. Treat keys
   as long-lived until the dashboard shows otherwise.

## Public API gaps

9. **Public search and filters.**
   `GET /bots` and `GET /servers` accept `search`, `certified`, and `featured`
   according to the JS SDK type, but live probes did not change the result set.
   Only `page`, `limit`, `category`, and `sort` were confirmed to change
   results. The public endpoint pages document only confirmed parameters.

10. **Public default sort and maximum limit.**
    `limit=0` and `limit=abc` fell back to 20; `limit=101` returned all
    available records. This is observed behavior, not a published contract.
    The docs state 20 as the observed default and 100 as the documented maximum
    where applicable.

11. **Public rate limits.**
    No public rate limit is documented. Responses carried cache headers
    (`public, max-age=30, s-maxage=300, stale-while-revalidate=120`) but no
    rate-limit headers were observed on successful public requests.

12. **Public JavaScript SDK mismatch.**
    `@discordbots/sdk@1.0.8` uses `https://discordbots.in/api` for
    `PublicDirectoryClient`. Live requests to `/api/bots`, `/api/servers`, and
    `/api/categories` returned 404; the working routes are
    `https://api.discordbots.in/bots|servers|categories`. The client also
    normalizes `{items}`, `{bots}`, or arrays, while the live API returns
    `{success, data, pagination}`. The raw public API is documented as
    authoritative; the SDK page flags the mismatch.

## Webhook gaps

13. **Retry and timeout policy.**
    The platform's retry schedule, request timeout, and whether a non-2xx
    response is retried are not documented. The docs require idempotency because
    a delivery can be repeated, without claiming a specific retry schedule.

14. **`X-Webhook-Event` and `X-Webhook-Delivery` guarantees.**
    Both headers are read by the official SDKs, and `X-Webhook-Delivery` is the
    Go verifier's delivery ID. The rendered webhook guide only documents the
    signature and timestamp headers. The docs describe the event/delivery
    headers as SDK-read headers, not as a fully documented platform guarantee.

15. **Signature fallback precedence.**
    The JS and Go implementations reject a present but invalid signature
    instead of falling back to `Authorization`. This is SDK behavior; the
    platform's own precedence is not documented. The security page recommends
    treating the HMAC header as authoritative.

16. **Webhook test delivery origin.**
    The `TEST` payload types and Go comment describe dashboard test deliveries.
    The exact dashboard control was not exercised.

## SDK and environment gaps

17. **Go SDK release version.**
    The source was read from the `main` branch on 2026-12-05. A tagged module
    version was not independently verified.

18. **Python and JavaScript server API coverage.**
    Neither the Python nor the JavaScript SDK exposes the server profile/stats/
    vote endpoints. The Go SDK does. This is a feature gap, not an API gap.

19. **JavaScript SDK package repository.**
    npm metadata points at `github.com/harshcodezzz/discordbots-sdk`; Python
    points at `github.com/discordbots-in/python-sdk`. The npm repository was not
    used as the source of truth; the published tarball was.

20. **Monitor authentication precedence.**
    Header `X-API-Key`, `Authorization: Bearer`, and JSON `apiKey` are all
    documented. Precedence when multiple are supplied was not tested.

21. **Monitor response details.**
    The success body is documented as `{discordbotId, status}`. Other possible
    fields, status values beyond `online`, and the exact offline transition
    payload were not observed.

## Product facts intentionally not imported

- No top.gg endpoint, field, header, limit, or error behavior is used.
- No traffic, user, bot, server, or uptime statistics are presented as
  DiscordBots.in facts. Live probe counts (for example, 35 public bots on
  2026-12-05) are not published as product metrics.
