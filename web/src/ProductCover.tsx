// 商品主图 in the 商城版 (App.tsx): the picture an owner uploads for a product (brands.cover_url), on the product cards, the 精选推荐
// cards and the top of the product page. No picture, or one that does not load: the fallback (the logo), never a broken image.
import { useEffect, useState, type ReactNode } from "react";

export function ProductCover({ src, alt = "", className, lazy = true, fallback = null }: { src: string | null | undefined; alt?: string; className: string; lazy?: boolean; fallback?: ReactNode }) {
  const [failed, setFailed] = useState(false);
  useEffect(() => setFailed(false), [src]);
  if (!src || failed) return <>{fallback}</>;
  return <span className={className}><img src={src} alt={alt} loading={lazy ? "lazy" : "eager"} decoding="async" onError={() => setFailed(true)} /></span>;
}
