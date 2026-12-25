import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));

const STORES = [
  { name: "Zoci Voci", domain: "zocivoci.com", vertical: "gifts", testQuery: "photo lamp" },
  { name: "Zwende", domain: "zwende.com", vertical: "gifts", testQuery: "nameplate" },
  { name: "Lemonade India", domain: "lemonadeindia.com", vertical: "gifts", testQuery: "embosser" },
  { name: "Oye Happy", domain: "oyehappy.com", vertical: "gifts", testQuery: "anniversary" },
  { name: "Confetti Gifts", domain: "confettigifts.in", vertical: "gifts", testQuery: "gift box" },
  { name: "Pimoroni", domain: "shop.pimoroni.com", vertical: "electronics", testQuery: "breadboard" },
  { name: "Robocraze", domain: "robocraze.com", vertical: "electronics", testQuery: "breadboard" },
];

const UA = "BuildMate-CatalogProbe/0.1 (+https://github.com/ddk220-light/BuildMate)";
const TIMEOUT_MS = 15000;

async function fetchWithTimeout(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const started = Date.now();
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        "User-Agent": UA,
        ...(options.headers || {}),
      },
    });
    const text = await res.text();
    return {
      ok: res.ok,
      status: res.status,
      finalUrl: res.url,
      contentType: res.headers.get("content-type") || "",
      ms: Date.now() - started,
      text,
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      status: null,
      finalUrl: url,
      contentType: "",
      ms: Date.now() - started,
      text: "",
      error: err?.name === "AbortError" ? `Timeout after ${TIMEOUT_MS}ms` : String(err?.message || err),
    };
  } finally {
    clearTimeout(timer);
  }
}

function tryJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

async function probeMcpEndpoint(baseUrl, path, extraHeaders = {}, extraParams = {}) {
  const url = `${baseUrl}${path}`;
  const body = {
    jsonrpc: "2.0",
    id: 1,
    method: "tools/list",
    params: extraParams,
  };
  const res = await fetchWithTimeout(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  });

  let parsed = tryJson(res.text);
  if (!parsed && res.text.includes("data:")) {
    // Handle SSE response format if returned
    const dataLine = res.text
      .split(/\r?\n/)
      .find((l) => l.startsWith("data:"));
    if (dataLine) parsed = tryJson(dataLine.slice(5).trim());
  }

  const tools = parsed?.result?.tools?.map((t) => ({
    name: t.name,
    description: (t.description || "").slice(0, 120),
  })) || null;

  return {
    url,
    status: res.status,
    ms: res.ms,
    error: res.error,
    rpcError: parsed?.error || null,
    tools,
    snippet: !tools && !parsed?.error ? res.text.slice(0, 220).replace(/\s+/g, " ") : null,
  };
}

async function callMcpCatalogTool(baseUrl, path, toolName, query, extraHeaders = {}) {
  const url = `${baseUrl}${path}`;
  const args =
    toolName === "search_shop_catalog"
      ? { query, context: "customer browsing for a product" }
      : { query };

  const body = {
    jsonrpc: "2.0",
    id: 2,
    method: "tools/call",
    params: {
      name: toolName,
      arguments: args,
    },
  };

  const res = await fetchWithTimeout(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json, text/event-stream",
      ...extraHeaders,
    },
    body: JSON.stringify(body),
  });

  let parsed = tryJson(res.text);
  if (!parsed && res.text.includes("data:")) {
    const dataLine = res.text.split(/\r?\n/).find((l) => l.startsWith("data:"));
    if (dataLine) parsed = tryJson(dataLine.slice(5).trim());
  }

  const contentText = parsed?.result?.content?.[0]?.text || "";
  const contentJson = tryJson(contentText);

  return {
    toolName,
    query,
    status: res.status,
    ms: res.ms,
    error: res.error,
    rpcError: parsed?.error || null,
    resultCount: Array.isArray(contentJson?.products)
      ? contentJson.products.length
      : Array.isArray(contentJson?.items)
        ? contentJson.items.length
        : null,
    sampleTitles: Array.isArray(contentJson?.products)
      ? contentJson.products.slice(0, 3).map((p) => p.title || p.name)
      : null,
    snippet: contentText ? contentText.slice(0, 300).replace(/\s+/g, " ") : res.text.slice(0, 220).replace(/\s+/g, " "),
  };
}

async function probeStore(store) {
  const baseUrl = `https://${store.domain}`;

  // 1. /.well-known/ucp
  const ucpWellKnownRes = await fetchWithTimeout(`${baseUrl}/.well-known/ucp`, {
    headers: { Accept: "application/json" },
  });
  const ucpWellKnownJson = tryJson(ucpWellKnownRes.text);
  const ucpWellKnown = {
    status: ucpWellKnownRes.status,
    ms: ucpWellKnownRes.ms,
    error: ucpWellKnownRes.error,
    isJson: Boolean(ucpWellKnownJson),
    keys: ucpWellKnownJson ? Object.keys(ucpWellKnownJson) : null,
    snippet: ucpWellKnownJson
      ? JSON.stringify(ucpWellKnownJson).slice(0, 300)
      : ucpWellKnownRes.text.slice(0, 160).replace(/\s+/g, " "),
  };

  // 2. /api/mcp (Storefront MCP)
  const storefrontMcp = await probeMcpEndpoint(baseUrl, "/api/mcp");

  // 3. /api/ucp/mcp (UCP MCP)
  const ucpMcp = await probeMcpEndpoint(
    baseUrl,
    "/api/ucp/mcp",
    { "UCP-Agent": 'profile="https://buildmate.example/.well-known/ucp"' },
    { _meta: { "ucp-agent": { profile: "https://buildmate.example/.well-known/ucp" } } }
  );

  // If either MCP endpoint exposes a catalog search tool, run 1 test query
  let mcpSearchTest = null;
  const searchToolCandidates = ["search_shop_catalog", "search_catalog", "catalog_search"];
  for (const [path, probe] of [
    ["/api/ucp/mcp", ucpMcp],
    ["/api/mcp", storefrontMcp],
  ]) {
    const found = probe.tools?.find((t) => searchToolCandidates.includes(t.name));
    if (found) {
      mcpSearchTest = await callMcpCatalogTool(
        baseUrl,
        path,
        found.name,
        store.testQuery,
        path === "/api/ucp/mcp" ? { "UCP-Agent": 'profile="https://buildmate.example/.well-known/ucp"' } : {}
      );
      break;
    }
  }

  // 4. /products.json?limit=5
  const productsRes = await fetchWithTimeout(`${baseUrl}/products.json?limit=5`, {
    headers: { Accept: "application/json" },
  });
  const productsJson = tryJson(productsRes.text);
  const products = Array.isArray(productsJson?.products) ? productsJson.products : null;
  const productsProbe = {
    status: productsRes.status,
    ms: productsRes.ms,
    error: productsRes.error,
    accessible: Boolean(products && products.length > 0),
    sampleCount: products ? products.length : 0,
    samples: products
      ? products.slice(0, 3).map((p) => ({
          id: p.id,
          title: p.title,
          product_type: p.product_type,
          vendor: p.vendor,
          price: p.variants?.[0]?.price,
          variantCount: p.variants?.length || 0,
          options: (p.options || []).map((o) => `${o.name}(${(o.values || []).length})`),
          tagsSample: Array.isArray(p.tags) ? p.tags.slice(0, 6) : [],
          hasBodyHtml: Boolean(p.body_html && p.body_html.length > 0),
        }))
      : null,
  };

  // 5. /collections.json?limit=10
  const collectionsRes = await fetchWithTimeout(`${baseUrl}/collections.json?limit=10`, {
    headers: { Accept: "application/json" },
  });
  const collectionsJson = tryJson(collectionsRes.text);
  const collections = Array.isArray(collectionsJson?.collections) ? collectionsJson.collections : null;
  const collectionsProbe = {
    status: collectionsRes.status,
    accessible: Boolean(collections && collections.length > 0),
    sampleCount: collections ? collections.length : 0,
    sampleTitles: collections ? collections.slice(0, 6).map((c) => `${c.title} (${c.products_count ?? "?"})`) : null,
  };

  // 6. Product count estimate via /sitemap.xml -> product sitemaps
  const sitemapRes = await fetchWithTimeout(`${baseUrl}/sitemap.xml`);
  let productSitemapCount = 0;
  let estimatedProducts = null;
  if (sitemapRes.ok && sitemapRes.text.includes("<loc>")) {
    const productSitemaps = [...sitemapRes.text.matchAll(/<loc>([^<]*sitemap_products[^<]*)<\/loc>/g)].map(
      (m) => m[1]
    );
    productSitemapCount = productSitemaps.length;
    if (productSitemaps.length > 0) {
      const firstProdSitemap = await fetchWithTimeout(productSitemaps[0]);
      if (firstProdSitemap.ok) {
        const urls = (firstProdSitemap.text.match(/<url>/g) || []).length;
        // Subtract 1 if homepage URL is included
        estimatedProducts = productSitemaps.length === 1 ? Math.max(0, urls - 1) : `~${urls * productSitemaps.length}+ (${productSitemaps.length} sitemaps)`;
      }
    }
  }

  return {
    ...store,
    probedAt: new Date().toISOString(),
    ucpWellKnown,
    storefrontMcp,
    ucpMcp,
    mcpSearchTest,
    productsProbe,
    collectionsProbe,
    sitemap: {
      status: sitemapRes.status,
      productSitemapCount,
      estimatedProducts,
    },
  };
}

async function main() {
  const results = await Promise.all(STORES.map(probeStore));
  const outPath = join(__dirname, "probe-results.json");
  writeFileSync(outPath, JSON.stringify({ probedAt: new Date().toISOString(), results }, null, 2), "utf8");

  console.log(`\nSaved detailed probe output to ${outPath}\n`);
  for (const r of results) {
    const mcpTools = r.storefrontMcp.tools?.map((t) => t.name).join(", ") || `none (HTTP ${r.storefrontMcp.status ?? r.storefrontMcp.error})`;
    const ucpTools = r.ucpMcp.tools?.map((t) => t.name).join(", ") || `none (HTTP ${r.ucpMcp.status ?? r.ucpMcp.error})`;
    const ucpWk = r.ucpWellKnown.isJson ? `YES (keys: ${r.ucpWellKnown.keys.join(",")})` : `NO (HTTP ${r.ucpWellKnown.status ?? r.ucpWellKnown.error})`;
    const prodJson = r.productsProbe.accessible ? `YES (est. ${r.sitemap.estimatedProducts ?? "?"} products)` : `NO (HTTP ${r.productsProbe.status ?? r.productsProbe.error})`;
    console.log(`=== ${r.name} (${r.domain}) [${r.vertical}] ===`);
    console.log(`  /.well-known/ucp : ${ucpWk}`);
    console.log(`  /api/mcp         : ${mcpTools}`);
    console.log(`  /api/ucp/mcp     : ${ucpTools}`);
    if (r.mcpSearchTest) {
      console.log(`  MCP search test  : ${r.mcpSearchTest.toolName}("${r.mcpSearchTest.query}") -> HTTP ${r.mcpSearchTest.status}, count=${r.mcpSearchTest.resultCount}, samples=${JSON.stringify(r.mcpSearchTest.sampleTitles)}`);
    }
    console.log(`  /products.json   : ${prodJson}`);
    console.log(`  /collections.json: ${r.collectionsProbe.accessible ? `YES (${r.collectionsProbe.sampleTitles?.slice(0, 3).join("; ")})` : `NO (HTTP ${r.collectionsProbe.status})`}`);
    if (r.productsProbe.samples) {
      console.log(`  Sample product   : ${r.productsProbe.samples[0].title} | price=${r.productsProbe.samples[0].price} | variants=${r.productsProbe.samples[0].variantCount} | options=${r.productsProbe.samples[0].options.join(", ")}`);
    }
    console.log("");
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
