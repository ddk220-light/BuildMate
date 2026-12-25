/**
 * Make Tailwind v4 output safe inside a Shadow DOM on arbitrary merchant pages:
 *  1. `@property` rules are ignored inside shadow roots, so the --tw-* custom properties they register would have
 *     no initial values (shadows/rings/transforms silently break). Re-declare them on every element in an early layer.
 *  2. Merchant themes often change the root font-size (Shopify Dawn uses 62.5%), which would shrink every rem-based
 *     utility. Convert rem to px so the widget renders identically everywhere.
 */
export function toShadowCss(css: string): string {
  const inits: string[] = [];
  let out = css.replace(/@property\s+(--[\w-]+)\s*\{([^}]*)\}/g, (_m, name: string, body: string) => {
    const iv = body.match(/initial-value\s*:\s*([^;]+);?/);
    if (iv) inits.push(`${name}:${iv[1].trim()}`);
    return "";
  });
  out = out.replace(/(-?\d*\.?\d+)rem\b/g, (_m, n: string) => `${+(parseFloat(n) * 16).toFixed(3)}px`);
  const reset = inits.length ? `@layer properties{:host,*,::before,::after,::backdrop{${inits.join(";")}}}` : "";
  return `@layer properties,theme,base,components,utilities;${reset}${out}`;
}
