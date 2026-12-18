"use client";
import { useState } from "react";
/** Image with a neutral fallback that keeps the product name visible if the file fails. */
export function Img({ src, alt, name, className = "", eager, ...rest }: { src: string; alt: string; name?: string; className?: string; eager?: boolean } & Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src" | "alt">) {
  const [failed, setFailed] = useState<string | null>(null);
  if (failed === src) return <div className={`img-fallback ${className}`} role="img" aria-label={alt}><span>{name ?? alt}</span></div>;
   
  return <img src={src} alt={alt} className={className} loading={eager ? "eager" : "lazy"} decoding="async" onError={() => setFailed(src)} draggable={false} {...rest} />;
}
