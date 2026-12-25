import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const STORES = [
  {
    name: "Zoci Voci",
    domain: "zocivoci.com",
    vertical: "gifts",
    searchQuery: "personalized photo lamp",
    askQuery: "How do I send photos for customization and how many days does shipping take?",
  },
  {
    name: "Zwende",
    domain: "zwende.com",
    vertical: "gifts",
    searchQuery: "custom nameplate",
    askQuery: "Can I customize colors or text on nameplates and what is the return policy for custom orders?",
  },
  {
    name: "Lemonade India",
    domain: "lemonadeindia.com",
    vertical: "gifts",
    searchQuery: "custom paper embosser",
    askQuery: "What customization options and dispatch timelines apply to personalized gifts?",
  },
  {
    name: "Oye Happy",
    domain: "oyehappy.com",
    vertical: "gifts",
    searchQuery: "anniversary photo gift",
    askQuery: "Do you offer same-day or express delivery for personalized gifts?",
  },
  {
    name: "Confetti Gifts",
    domain: "confettigifts.in",
    vertical: "gifts",
    searchQuery: "personalized gift box",
    askQuery: "Can I customize the items inside a gift box and add a personal note?",
  },
  {
    name: "Pimoroni",
    domain: "shop.pimoroni.com",
    vertical: "electronics",
    searchQuery: "breadboard LED",
    askQuery: "Do you ship internationally and what is your return policy on electronic components?",
  },
  {
    name: "Robocraze",
    domain: "robocraze.com",
    vertical: "electronics",
    searchQuery: "breadboard LED resistor",
    askQuery: "What are your shipping times across India and warranty terms on electronic components?",
  },
];

const UA = "BuildMate-UCPClient/0.1 (+https://github.com/ddk220-light/BuildMate)";
const TIMEOUT_MS = 20000;

function getProfileUrl() {
  const idx = process.argv.indexOf("--profile");
  if (idx !== -1 && process.argv[idx + 1]) return process.argv[idx + 1];
  if (process.env.UCP_AGENT_PROFILE) return process.env.UCP_AGENT_PROFILE;
  throw new Error("Provide --profile <https-url> or UCP_AGENT_PROFILE env var");
}

function tryJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function callUcpTool(domain, toolName, toolArgs, rpcId = 1) {
  const url = `https://${domain}/api/ucp/mcp`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const started = Date.now();
  try {
    const res = await fetch(url, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "User-Agent": UA,
        "Content-Type": "application/json",
        Accept: "application/json, text/event-stream",
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: rpcId,
        method: "tools/call",
        params: {
          name: toolName,
          arguments: toolArgs,
        },
      }),
    });
    const text = await res.text();
    let rpc = tryJson(text);
    if (!rpc && text.includes("data:")) {
      const dataLine = text.split(/\r?\n/).find((l) => l.startsWith("data:"));
      if (dataLine) rpc = tryJson(dataLine.slice(5).trim());
    }
    const structured =
      rpc?.result?.structuredContent ||
      tryJson(rpc?.result?.content?.[0]?.text || "") ||
      null;

    return {
      status: res.status,
      ms: Date.now() - started,
      error: null,
      rpcError: rpc?.error || null,
      isError: Boolean(rpc?.result?.isError),
      structured,
      rawText: !structured ? (rpc?.result?.content?.[0]?.text || text).slice(0, 400) : null,
    };
  } catch (err) {
    return {
      status: null,
      ms: Date.now() - started,
      error: String(err?.message || err),
      rpcError: null,
      isError: true,
      structured: null,
      rawText: null,
    };
  } finally {
    clearTimeout(timer);
  }
}

function formatPrice(p) {
  if (!p || typeof p.amount !== "number") return null;
  const zeroDec = ["JPY", "KRW"].includes(p.currency);
  const val = zeroDec ? p.amount : (p.amount / 100).toFixed(2);
  return `${p.currency} ${val}`;
}

async function testStore(store, profileUrl) {
  const meta = { "ucp-agent": { profile: profileUrl } };

  // 1. search_catalog
  const searchRes = await callUcpTool(
    store.domain,
    "search_catalog",
    {
      meta,
      catalog: {
        query: store.searchQuery,
        filters: { available: true },
        pagination: { limit: 5 },
      },
    },
    1
  );

  const products = searchRes.structured?.products || [];
  const topProduct = products[0] || null;

  // 2. get_product on the #1 hit
  let getProductRes = null;
  if (topProduct?.id) {
    getProductRes = await callUcpTool(
      store.domain,
      "get_product",
      {
        meta,
        catalog: { id: topProduct.id },
      },
      2
    );
  }

  // 3. ask_business (optionally grounded on topProduct.id)
  const askArgs = {
    meta,
    ask: {
      query: store.askQuery,
      ...(topProduct?.id ? { ids: [topProduct.id] } : {}),
    },
  };
  const askRes = await callUcpTool(store.domain, "ask_business", askArgs, 3);

  const gp = getProductRes?.structured?.product || null;

  return {
    name: store.name,
    domain: store.domain,
    vertical: store.vertical,
    searchQuery: store.searchQuery,
    search: {
      status: searchRes.status,
      ms: searchRes.ms,
      ok: searchRes.status === 200 && !searchRes.rpcError && !searchRes.isError && products.length > 0,
      rpcError: searchRes.rpcError,
      rawText: searchRes.rawText,
      hitCount: products.length,
      totalCount: searchRes.structured?.pagination?.total_count ?? null,
      topHits: products.slice(0, 3).map((p) => ({
        id: p.id,
        title: p.title,
        priceMin: formatPrice(p.price_range?.min),
        priceMax: formatPrice(p.price_range?.max),
        url: p.url,
        variantCount: p.variants?.length ?? 0,
      })),
    },
    getProduct: getProductRes
      ? {
          status: getProductRes.status,
          ms: getProductRes.ms,
          ok: getProductRes.status === 200 && !getProductRes.rpcError && Boolean(gp),
          rpcError: getProductRes.rpcError,
          id: gp?.id || null,
          title: gp?.title || null,
          variantCount: gp?.variants?.length ?? 0,
          options: (gp?.options || []).map((o) => `${o.name}(${(o.values || []).length})`),
          firstVariantCheckoutUrl: gp?.variants?.[0]?.checkout_url || null,
          availableVariants: (gp?.variants || []).filter((v) => v.availability?.available).length,
          imageCount: gp?.media?.length ?? 0,
        }
      : null,
    askBusiness: {
      status: askRes.status,
      ms: askRes.ms,
      ok: askRes.status === 200 && !askRes.rpcError && Boolean(askRes.structured?.answer?.plain),
      rpcError: askRes.rpcError,
      rawText: askRes.rawText,
      answerSnippet: (askRes.structured?.answer?.plain || "").slice(0, 260).replace(/\s+/g, " "),
      linkCount: askRes.structured?.links?.length ?? 0,
    },
  };
}

async function main() {
  const profileUrl = getProfileUrl();
  console.log(`Testing live Shopify UCP MCP across 7 stores using profile:\n  ${profileUrl}\n`);
  const results = await Promise.all(STORES.map((s) => testStore(s, profileUrl)));

  const outPath = join(__dirname, "ucp-live-results.json");
  writeFileSync(
    outPath,
    JSON.stringify({ testedAt: new Date().toISOString(), profileUrl, results }, null, 2),
    "utf8"
  );

  console.log(`Saved full output to ${outPath}\n`);
  for (const r of results) {
    console.log(`=== ${r.name} (${r.domain}) ===`);
    console.log(
      `  search_catalog("${r.searchQuery}"): ${r.search.ok ? `OK (${r.search.hitCount} hits, ${r.search.ms}ms)` : `FAIL (HTTP ${r.search.status}) ${JSON.stringify(r.search.rpcError || r.search.rawText)}`}`
    );
    if (r.search.topHits.length > 0) {
      for (const h of r.search.topHits) {
        console.log(`    - ${h.title} [${h.priceMin}] (${h.variantCount} vars)`);
      }
    }
    if (r.getProduct) {
      console.log(
        `  get_product: ${r.getProduct.ok ? `OK (${r.getProduct.ms}ms) | ${r.getProduct.variantCount} vars (${r.getProduct.availableVariants} avail) | checkout_url=${Boolean(r.getProduct.firstVariantCheckoutUrl)}` : `FAIL ${JSON.stringify(r.getProduct.rpcError)}`}`
      );
    }
    console.log(
      `  ask_business: ${r.askBusiness.ok ? `OK (${r.askBusiness.ms}ms, ${r.askBusiness.linkCount} links) -> "${r.askBusiness.answerSnippet}..."` : `FAIL (HTTP ${r.askBusiness.status}) ${JSON.stringify(r.askBusiness.rpcError || r.askBusiness.rawText)}`}`
    );
    console.log("");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
