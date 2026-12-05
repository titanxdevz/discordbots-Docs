import type { BaseLayoutProps } from 'fumadocs-ui/layouts/shared';

export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: (
        <span className="font-semibold tracking-tight">
          DiscordBots.in{' '}
          <span className="font-normal text-fd-muted-foreground">Docs</span>
        </span>
      ),
    },
    links: [
      { type: 'main', text: 'API Reference', url: '/docs/api-reference' },
      { type: 'main', text: 'SDKs', url: '/docs/sdks' },
      {
        type: 'button',
        text: 'Support',
        url: 'https://discord.gg/bothub',
        external: true,
      },
    ],
  };
}
