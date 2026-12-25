const DEFAULT_UCP_PROFILE =
  process.env.UCP_AGENT_PROFILE ||
  'https://gist.githack.com/ddk220-light/c2132cd71dd8f9bf63b3f5d4e48d7d70/raw/ucp-agent-profile.json';

const ZOCI_UCP_ENDPOINT = 'https://zocivoci.com/api/ucp/mcp';

interface UcpProductEnrichment {
  checkoutUrl: string | null;
  available: boolean | null;
}

export async function fetchUcpProductEnrichment(productId: string): Promise<UcpProductEnrichment | null> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3500);
  try {
    const res = await fetch(ZOCI_UCP_ENDPOINT, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json, text/event-stream',
        'User-Agent': 'BuildMate-ZociAdvisor/0.1',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'tools/call',
        params: {
          name: 'get_product',
          arguments: {
            meta: { 'ucp-agent': { profile: DEFAULT_UCP_PROFILE } },
            catalog: { id: `gid://shopify/Product/${productId}` },
          },
        },
      }),
    });
    if (!res.ok) return null;
    const text = await res.text();
    const rpc = JSON.parse(text);
    const structured =
      rpc?.result?.structuredContent ||
      (rpc?.result?.content?.[0]?.text ? JSON.parse(rpc.result.content[0].text) : null);
    const prod = structured?.product;
    if (!prod) return null;
    const firstAvail = (prod.variants || []).find((v: any) => v.availability?.available) || prod.variants?.[0];
    return {
      checkoutUrl: firstAvail?.checkout_url || null,
      available: typeof firstAvail?.availability?.available === 'boolean' ? firstAvail.availability.available : null,
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}
