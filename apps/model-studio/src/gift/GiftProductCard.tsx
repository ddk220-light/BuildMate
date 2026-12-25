import type { HydratedProduct } from "./types";
import { fmtMoney, hexToRgba, personalizationLabel, withUtm } from "./types";

export interface GiftProductCardProps {
  product: HydratedProduct | undefined;
  productId: string;
  currencySymbol: string;
  accent: string;
  layout?: "lane" | "row" | "mini";
  liked?: boolean;
  rejected?: boolean;
  onLike?: (id: string) => void;
  onReject?: (id: string) => void;
  onProductClick?: (product: HydratedProduct) => void;
  badge?: string;
  subtitle?: string;
  note?: string;
  muted?: boolean;
}

export function GiftProductCard({
  product,
  productId,
  currencySymbol,
  accent,
  layout = "lane",
  liked = false,
  rejected = false,
  onLike,
  onReject,
  onProductClick,
  badge,
  subtitle,
  note,
  muted = false,
}: GiftProductCardProps) {
  const sym = product?.currency_symbol || currencySymbol;
  const title = product?.title || `Product ${productId}`;
  const pers = personalizationLabel(product?.personalization);
  const href = product?.url ? withUtm(product.url) : undefined;
  const eta = product?.eta_days;
  const etaText = eta
    ? eta.express !== null
      ? `~${eta.express}d exp / ${eta.standard ?? eta.express}d std`
      : eta.standard !== null
        ? `~${eta.standard}d delivery`
        : null
    : null;

  const handleLink = () => {
    if (product && onProductClick) onProductClick(product);
  };

  if (layout === "mini") {
    return (
      <div
        className="flex items-center gap-2.5 rounded-xl border bg-white p-2 min-w-0"
        style={{ borderColor: "#e6dfd4" }}
      >
        {product?.image_url ? (
          <img
            src={product.image_url}
            alt={title}
            loading="lazy"
            className="w-11 h-11 rounded-lg object-cover shrink-0 bg-[#f4efe7]"
          />
        ) : (
          <div className="w-11 h-11 rounded-lg bg-[#f4efe7] shrink-0 flex items-center justify-center text-[#9c9184] text-[10px]">
            Gift
          </div>
        )}
        <div className="min-w-0 flex-1">
          <div className="text-[11px] font-semibold text-[#1c1917] leading-tight truncate">{title}</div>
          <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
            {product && (
              <span className="text-[11px] font-bold tabular-nums" style={{ color: accent }}>
                {fmtMoney(sym, product.price_min, product.price_max)}
              </span>
            )}
            {pers && (
              <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-full bg-[#f4efe7] text-[#574f46]">
                {pers}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (layout === "row") {
    return (
      <div
        className="flex gap-3 rounded-2xl border bg-white p-3 transition-all"
        style={{
          borderColor: liked ? accent : "#e6dfd4",
          boxShadow: liked ? `0 0 0 1px ${hexToRgba(accent, 0.25)}` : "0 1px 2px rgba(28,25,23,0.03)",
          opacity: rejected || muted ? 0.52 : 1,
        }}
      >
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleLink}
            className="shrink-0 block rounded-xl overflow-hidden bg-[#f4efe7] w-20 h-20"
            aria-label={`View ${title}`}
          >
            {product?.image_url ? (
              <img src={product.image_url} alt={title} loading="lazy" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[11px] text-[#9c9184]">Gift</div>
            )}
          </a>
        ) : (
          <div className="shrink-0 rounded-xl overflow-hidden bg-[#f4efe7] w-20 h-20">
            {product?.image_url ? (
              <img src={product.image_url} alt={title} loading="lazy" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[11px] text-[#9c9184]">Gift</div>
            )}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              {badge && (
                <span
                  className="inline-block text-[10px] font-bold uppercase tracking-[0.08em] px-2 py-0.5 rounded-full mb-1"
                  style={{ backgroundColor: hexToRgba(accent, 0.12), color: accent }}
                >
                  {badge}
                </span>
              )}
              {href ? (
                <a
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={handleLink}
                  className="block text-[13px] font-semibold text-[#1c1917] leading-snug hover:underline"
                >
                  {title}
                </a>
              ) : (
                <div className="text-[13px] font-semibold text-[#1c1917] leading-snug">{title}</div>
              )}
            </div>
            {product && (
              <span className="text-[13px] font-bold whitespace-nowrap tabular-nums" style={{ color: accent }}>
                {fmtMoney(sym, product.price_min, product.price_max)}
              </span>
            )}
          </div>
          {subtitle && <p className="text-[11.5px] text-[#4b433b] leading-relaxed mt-1">{subtitle}</p>}
          {note && (
            <p className="text-[11px] text-[#60564b] mt-1.5 rounded-lg bg-[#faf7f2] border border-[#ebe4d9] px-2.5 py-1.5">
              {note}
            </p>
          )}
          <div className="flex flex-wrap items-center gap-1.5 mt-2">
            {pers && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#f4efe7] text-[#4b433b]">
                {pers}
              </span>
            )}
            {etaText && (
              <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#eef5f0] text-[#28593d]">
                {etaText}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Horizontal "lane" card
  return (
    <div
      className="group relative flex flex-col w-[164px] sm:w-[172px] shrink-0 snap-start rounded-2xl border bg-white overflow-hidden transition-all"
      style={{
        borderColor: liked ? accent : rejected ? "#d6cec3" : "#e6dfd4",
        boxShadow: liked
          ? `0 6px 18px -6px ${hexToRgba(accent, 0.35)}, 0 0 0 1.5px ${accent}`
          : "0 2px 6px -2px rgba(28,25,23,0.06)",
        opacity: rejected ? 0.45 : 1,
      }}
    >
      <div className="relative h-[132px] w-full bg-[#f4efe7] overflow-hidden">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleLink}
            className="block w-full h-full"
            aria-label={`View ${title}`}
          >
            {product?.image_url ? (
              <img
                src={product.image_url}
                alt={title}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-xs text-[#9c9184]">No photo</div>
            )}
          </a>
        ) : product?.image_url ? (
          <img src={product.image_url} alt={title} loading="lazy" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-xs text-[#9c9184]">No photo</div>
        )}

        {pers && (
          <span
            className="absolute left-2 bottom-2 text-[9.5px] font-semibold px-2 py-0.5 rounded-full backdrop-blur-sm"
            style={{ backgroundColor: "rgba(255,255,255,0.92)", color: "#2d2823" }}
          >
            {pers}
          </span>
        )}

        {(onLike || onReject) && (
          <div className="absolute top-2 right-2 flex items-center gap-1">
            {onLike && (
              <button
                type="button"
                onClick={() => onLike(productId)}
                aria-label={liked ? `Remove like from ${title}` : `Love ${title}`}
                aria-pressed={liked}
                className="w-7 h-7 rounded-full flex items-center justify-center border transition-transform active:scale-90 cursor-pointer shadow-sm"
                style={{
                  backgroundColor: liked ? accent : "rgba(255,255,255,0.95)",
                  borderColor: liked ? accent : "rgba(28,25,23,0.12)",
                  color: liked ? "#ffffff" : "#3f3831",
                }}
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2.1">
                  <path d="M12 20.4c-.3 0-.6-.1-.8-.3C6.1 15.8 3 12.9 3 9.2 3 6.5 5.1 4.5 7.7 4.5c1.6 0 3.1.8 4.3 2.1 1.2-1.3 2.7-2.1 4.3-2.1C18.9 4.5 21 6.5 21 9.2c0 3.7-3.1 6.6-8.2 10.9-.2.2-.5.3-.8.3Z" />
                </svg>
              </button>
            )}
            {onReject && (
              <button
                type="button"
                onClick={() => onReject(productId)}
                aria-label={rejected ? `Undo dismiss for ${title}` : `Dismiss ${title}`}
                aria-pressed={rejected}
                className="w-7 h-7 rounded-full flex items-center justify-center border transition-transform active:scale-90 cursor-pointer shadow-sm"
                style={{
                  backgroundColor: rejected ? "#1c1917" : "rgba(255,255,255,0.95)",
                  borderColor: rejected ? "#1c1917" : "rgba(28,25,23,0.12)",
                  color: rejected ? "#ffffff" : "#574f46",
                }}
              >
                <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            )}
          </div>
        )}
      </div>

      <div className="p-2.5 flex-1 flex flex-col justify-between gap-1.5">
        {href ? (
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleLink}
            className="text-[11.5px] font-semibold text-[#1c1917] leading-snug line-clamp-2 hover:underline"
          >
            {title}
          </a>
        ) : (
          <div className="text-[11.5px] font-semibold text-[#1c1917] leading-snug line-clamp-2">{title}</div>
        )}
        <div className="flex items-center justify-between gap-1 pt-0.5">
          {product && (
            <span className="text-[12px] font-bold tabular-nums" style={{ color: accent }}>
              {fmtMoney(sym, product.price_min, product.price_max)}
            </span>
          )}
          {etaText && (
            <span className="text-[9.5px] font-medium text-[#2f6244] truncate">{etaText.split(" / ")[0]}</span>
          )}
        </div>
      </div>
    </div>
  );
}
