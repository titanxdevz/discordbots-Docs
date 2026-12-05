import { generateOGImage } from 'fumadocs-ui/og';

export const alt = 'DiscordBots.in Developer Docs';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Image() {
  return generateOGImage({
    title: 'DiscordBots.in Developer Docs',
    description:
      'Bot and server APIs, vote webhooks, heartbeat monitoring, and official SDKs.',
    site: 'DiscordBots.in',
    primaryColor: '#a7e0b8',
    primaryTextColor: '#0d1510',
  });
}
