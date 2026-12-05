    export async function discordBotsRequest(
      url: string,
      init: RequestInit,
    ): Promise<unknown> {
      const response = await fetch(url, init);

      if (response.status === 429) {
        const retryAfter = Number(response.headers.get('retry-after') ?? '60');
        throw new Error(`rate limited; retry after ${retryAfter}s`);
      }

      const body = (await response.json()) as {
        success?: boolean;
        error?: string;
        message?: string;
      };

      if (!response.ok || body.success === false) {
        throw new Error(body.message ?? body.error ?? `HTTP ${response.status}`);
      }

      return body;
    }
    