import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const UA = "BuildMate-ElectronicsProbe/0.1 (+https://github.com/ddk220-light/BuildMate)";
const TIMEOUT_MS = 20000;

async function fetchSafe(url, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
  const started = Date.now();
  try {
    const res = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: { "User-Agent": UA, ...(options.headers || {}) },
    });
    const text = await res.text();
    return {
      ok: res.ok,
      status: res.status,
      contentType: res.headers.get("content-type") || "",
      ms: Date.now() - started,
      bytes: text.length,
      text,
      error: null,
    };
  } catch (err) {
    return {
      ok: false,
      status: null,
      contentType: "",
      ms: Date.now() - started,
      bytes: 0,
      text: "",
      error: String(err?.message || err),
    };
  } finally {
    clearTimeout(timer);
  }
}

function tryJson(t) {
  try {
    return JSON.parse(t);
  } catch {
    return null;
  }
}

function extractJsonLd(html) {
  const matches = [...html.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
  const parsed = [];
  for (const m of matches) {
    const obj = tryJson(m[1].trim());
    if (obj) parsed.push(obj);
  }
  return parsed;
}

async function probeAdafruit() {
  // 1. Public product list endpoint (single call, respects 5 req/min rule)
  const listRes = await fetchSafe("https://www.adafruit.com/api/products", {
    headers: { Accept: "application/json" },
  });
  const listJson = tryJson(listRes.text);
  const isArr = Array.isArray(listJson);

  let breadboards = [];
  let leds = [];
  let resistors = [];
  let jumpers = [];
  if (isArr) {
    const active = listJson.filter((p) => !p.product_discontinued && p.product_discontinued !== "1");
    breadboards = active.filter((p) => /breadboard/i.test(p.product_name || ""));
    leds = active.filter((p) => /\b(led|neopixel|dotstar|ws2812)\b/i.test(p.product_name || ""));
    resistors = active.filter((p) => /\bresistor\b/i.test(p.product_name || ""));
    jumpers = active.filter((p) => /\bjumper\b/i.test(p.product_name || ""));
  }

  // 2. Single product detail endpoint (Half-size breadboard ID 64)
  const detailRes = await fetchSafe("https://www.adafruit.com/api/product/64", {
    headers: { Accept: "application/json" },
  });
  const detailJson = tryJson(detailRes.text);

  // 3. Check Adafruit Learn Guides public JSON feed/API
  const learnRes = await fetchSafe("https://learn.adafruit.com/api/guides.json?per_page=3", {
    headers: { Accept: "application/json" },
  });
  const learnJson = tryJson(learnRes.text);

  return {
    retailer: "Adafruit",
    domain: "adafruit.com",
    apiEndpoint: "https://www.adafruit.com/api/products",
    listProbe: {
      status: listRes.status,
      ms: listRes.ms,
      bytes: listRes.bytes,
      totalProducts: isArr ? listJson.length : null,
      breadboardsCount: breadboards.length,
      ledsCount: leds.length,
      resistorsCount: resistors.length,
      jumpersCount: jumpers.length,
      sampleBreadboards: breadboards.slice(0, 3).map((p) => ({
        id: p.product_id,
        name: p.product_name,
        price: p.product_price,
        stock: p.product_stock,
      })),
      sampleLeds: leds.slice(0, 3).map((p) => ({
        id: p.product_id,
        name: p.product_name,
        price: p.product_price,
        stock: p.product_stock,
      })),
    },
    detailProbe: {
      status: detailRes.status,
      ms: detailRes.ms,
      productName: detailJson?.product_name || null,
      price: detailJson?.product_price || null,
      stock: detailJson?.product_stock || null,
      fields: detailJson ? Object.keys(detailJson) : null,
    },
    learnGuidesApi: {
      status: learnRes.status,
      ms: learnRes.ms,
      accessible: learnRes.ok && Boolean(learnJson),
      sampleKeys: learnJson && Array.isArray(learnJson) ? Object.keys(learnJson[0] || {}) : learnJson ? Object.keys(learnJson) : null,
    },
    notes: "Public unauthenticated JSON API, 5 req/min documented limit on detail calls; single /api/products call returns full catalog index.",
  };
}

async function probeSparkFun() {
  // Check UCP/MCP (unlikely), sitemap, a classic breadboard product page (PRT-12002), and Learn/Hookup Guide
  const ucpRes = await fetchSafe("https://www.sparkfun.com/.well-known/ucp");
  const robotsRes = await fetchSafe("https://www.sparkfun.com/robots.txt");
  const prodRes = await fetchSafe("https://www.sparkfun.com/breadboard-full-size-bare.html");
  // Fallback known SparkFun breadboard URL if slug differs
  const prod2Res = prodRes.ok
    ? prodRes
    : await fetchSafe("https://www.sparkfun.com/products/12615");
  const jsonLd = extractJsonLd(prod2Res.text || "");
  const productLd = jsonLd.flatMap((x) => (Array.isArray(x) ? x : [x])).find((x) => x["@type"] === "Product" || (Array.isArray(x["@type"]) && x["@type"].includes("Product")));

  // Check SparkFun search or Magento GraphQL (SparkFun migrated to Magento/Adobe Commerce!)
  const gqlRes = await fetchSafe("https://www.sparkfun.com/graphql", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      query: `{ products(search: "breadboard", pageSize: 3) { total_count items { sku name url_key stock_status price_range { minimum_price { regular_price { value currency } } } } } }`,
    }),
  });
  const gqlJson = tryJson(gqlRes.text);

  // Check Learn Hookup Guide page
  const learnRes = await fetchSafe("https://learn.sparkfun.com/tutorials/how-to-use-a-breadboard");

  return {
    retailer: "SparkFun",
    domain: "sparkfun.com",
    ucpStatus: ucpRes.status,
    robotsSitemaps: (robotsRes.text.match(/^Sitemap:.*$/gim) || []).slice(0, 5),
    magentoGraphQL: {
      url: "https://www.sparkfun.com/graphql",
      status: gqlRes.status,
      ms: gqlRes.ms,
      accessible: Boolean(gqlJson?.data?.products?.items?.length),
      totalBreadboardHits: gqlJson?.data?.products?.total_count ?? null,
      samples: gqlJson?.data?.products?.items || null,
      errors: gqlJson?.errors || (!gqlJson ? gqlRes.text.slice(0, 200) : null),
    },
    productPageJsonLd: {
      status: prod2Res.status,
      hasProductJsonLd: Boolean(productLd),
      productName: productLd?.name || null,
      sku: productLd?.sku || null,
      price: productLd?.offers?.price || productLd?.offers?.[0]?.price || null,
    },
    learnTutorials: {
      status: learnRes.status,
      accessible: learnRes.ok,
      bytes: learnRes.bytes,
    },
  };
}

async function probeDigiKey() {
  // Check official OAuth token endpoint reachability (without credentials), developer portal, and public product page behavior
  const oauthRes = await fetchSafe("https://sandbox-api.digikey.com/v1/oauth2/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
  });
  const prodApiRes = await fetchSafe("https://api.digikey.com/products/v4/search/keyword", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ Keywords: "breadboard", Limit: 3 }),
  });
  const webRes = await fetchSafe("https://www.digikey.com/en/products/filter/solderless-breadboards/638");

  return {
    retailer: "DigiKey",
    domain: "digikey.com",
    oauthSandboxEndpoint: {
      url: "https://sandbox-api.digikey.com/v1/oauth2/token",
      status: oauthRes.status,
      ms: oauthRes.ms,
      responseSnippet: oauthRes.text.slice(0, 220),
    },
    productInfoV4Endpoint: {
      url: "https://api.digikey.com/products/v4/search/keyword",
      status: prodApiRes.status,
      ms: prodApiRes.ms,
      requiresAuth: prodApiRes.status === 401 || prodApiRes.status === 403,
      responseSnippet: prodApiRes.text.slice(0, 220),
    },
    publicWebPage: {
      status: webRes.status,
      botBlocked: webRes.status === 403 || /akamai|access denied|captcha|robot/i.test(webRes.text.slice(0, 2000)),
      bytes: webRes.bytes,
    },
    envKeysPresent: {
      DIGIKEY_CLIENT_ID: Boolean(process.env.DIGIKEY_CLIENT_ID),
      DIGIKEY_CLIENT_SECRET: Boolean(process.env.DIGIKEY_CLIENT_SECRET),
    },
    notes: "Official Product Information v4 REST API (OAuth 2.0 Client Credentials, free Sandbox + Production key via developer.digikey.com). Public HTML is Akamai-protected — use the official API only.",
  };
}

async function main() {
  mkdirSync(__dirname, { recursive: true });
  const [adafruit, sparkfun, digikey] = await Promise.all([
    probeAdafruit(),
    probeSparkFun(),
    probeDigiKey(),
  ]);

  const out = { probedAt: new Date().toISOString(), adafruit, sparkfun, digikey };
  const outPath = join(__dirname, "probe-results.json");
  writeFileSync(outPath, JSON.stringify(out, null, 2), "utf8");
  console.log(`Saved to ${outPath}\n`);
  console.log(JSON.stringify(out, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
