import Link from 'next/link';
import { Card, Cards } from 'fumadocs-ui/components/card';
import { Callout } from 'fumadocs-ui/components/callout';

export default function HomePage() {
  return (
    <main className="flex flex-1 flex-col">
      <section className="relative overflow-hidden border-b">
        <div className="fd-hero-grid pointer-events-none absolute inset-0" />
        <div className="relative mx-auto w-full max-w-5xl px-6 py-20 text-center sm:py-28">
          <p className="mb-5 inline-flex items-center gap-2 rounded-full border bg-fd-card px-3 py-1 text-xs text-fd-muted-foreground">
            <span className="size-1.5 rounded-full bg-[var(--fd-brand)]" />
            Developer API v1
          </p>
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-semibold tracking-tight sm:text-5xl">
            Build on DiscordBots.in
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base text-fd-muted-foreground sm:text-lg">
            Publish live bot and server stats, sync slash commands, verify votes,
            and receive signed vote webhooks. One HTTPS API, three official SDKs,
            and a heartbeat monitor.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/docs/quickstart"
              className="inline-flex h-10 items-center rounded-md bg-fd-primary px-5 text-sm font-medium text-fd-primary-foreground transition-opacity hover:opacity-90"
            >
              Start building
            </Link>
            <Link
              href="/docs/api-reference"
              className="inline-flex h-10 items-center rounded-md border bg-fd-card px-5 text-sm font-medium transition-colors hover:bg-fd-accent"
            >
              Browse API reference
            </Link>
          </div>
          <div className="mx-auto mt-8 w-fit max-w-full overflow-x-auto rounded-lg border bg-fd-card px-4 py-2 font-mono text-xs text-fd-muted-foreground sm:text-sm">
            npm install @discordbots/sdk
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 py-14">
        <div className="grid gap-4 sm:grid-cols-2">
          <Card
            title="Quickstart"
            description="Create a listing key, post stats, and check a vote in minutes."
            href="/docs/quickstart"
          />
          <Card
            title="Authentication"
            description="Bot and server key scopes, headers, rotation, and safe storage."
            href="/docs/authentication"
          />
          <Card
            title="Vote system"
            description="12-hour vote cycles, cooldown fields, weekend weight, and rewards."
            href="/docs/voting"
          />
          <Card
            title="Webhooks"
            description="Verify HMAC signatures and handle bot, server, and test events."
            href="/docs/webhooks"
          />
          <Card
            title="Official SDKs"
            description="TypeScript, Python, and Go clients with framework integrations."
            href="/docs/sdks"
          />
          <Card
            title="Errors and rate limits"
            description="Status codes, error envelopes, 429 headers, and retry behavior."
            href="/docs/errors"
          />
        </div>

        <div className="mt-10">
          <Callout title="What this documentation covers" type="info">
            These pages document the public directory API, the authenticated bot
            and server APIs, the bot-monitor heartbeat, vote webhooks, and the
            published SDKs. Every field is taken from the published docs, live
            endpoint probes, or the official SDK source. Items that could not be
            verified are called out inline and tracked in the project&apos;s
            UNVERIFIED.md.
          </Callout>
        </div>
      </section>
    </main>
  );
}
