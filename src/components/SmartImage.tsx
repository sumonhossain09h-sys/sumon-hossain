import { useState } from "react";
import { Shirt } from "lucide-react";

export interface SmartImageProps {
  src?: string;
  alt?: string;
  className?: string;
  fallbackTitle?: string;
  loading?: "eager" | "lazy";
  referrerPolicy?: string;
  style?: Record<string, string | number>;
  onClick?: (e: any) => void;
  [key: string]: any;
}

export default function SmartImage({
  src,
  alt = "",
  className = "",
  fallbackTitle,
  loading,
  style,
  onClick,
  ...props
}: SmartImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        className={`w-full h-full bg-gradient-to-br from-[#161925] via-[#11131b] to-[#1d1420] flex flex-col items-center justify-center p-4 text-center border border-white/10 ${className}`}
        role="img"
        aria-label={alt || fallbackTitle || "Swapnokutir Apparel"}
        onClick={onClick}
      >
        <div className="w-11 h-11 rounded-xl bg-white/[0.06] border border-white/10 flex items-center justify-center mb-2 text-amber-400">
          <Shirt className="w-5 h-5" />
        </div>
        <span className="text-xs font-medium text-zinc-300 line-clamp-2 max-w-[180px]">
          {fallbackTitle || alt || "Redbird Export Quality"}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      style={style}
      onClick={onClick}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
      {...props}
    />
  );
}
