import { RootProvider } from 'fumadocs-ui/provider/next';
import './global.css';
import { Inter } from 'next/font/google';
import type { Metadata } from 'next';
import { siteUrl } from '@/lib/shared';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'DiscordBots.in Developer Docs',
    template: '%s | DiscordBots.in Docs',
  },
  description:
    'Developer documentation for the DiscordBots.in bot and server APIs, vote webhooks, heartbeat monitor, and official SDKs.',
  applicationName: 'DiscordBots.in Docs',
  openGraph: {
    type: 'website',
    siteName: 'DiscordBots.in Docs',
    title: 'DiscordBots.in Developer Docs',
    description:
      'Post stats, sync commands, verify votes, and receive signed vote webhooks.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'DiscordBots.in Developer Docs',
    description:
      'Post stats, sync commands, verify votes, and receive signed vote webhooks.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={inter.className} suppressHydrationWarning>
      <body className="flex flex-col min-h-screen">
        <RootProvider
          theme={{
            defaultTheme: 'dark',
            enableSystem: true,
          }}
        >
          {children}
        </RootProvider>
      </body>
    </html>
  );
}
