import { DiscordBots } from "@discordbots/sdk";
const sdk = new DiscordBots({ apiKey: process.env.DISCORDBOTS_API_KEY! });
const result = await sdk.postStats({ serverCount: 1520, shardCount: 2 });
console.log(result.serverCount, result.updatedAt);
