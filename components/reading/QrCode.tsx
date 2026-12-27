import { useMemo } from "react";
import { qrPath } from "@/lib/qr";

/** The address as a square a camera can read. Drawn here; no outside service sees it. */
export default function QrCode({ address, label, className = "" }: { address: string; label: string; className?: string }) {
  const { d, size } = useMemo(() => qrPath(address), [address]);
  return (
    <svg role="img" aria-label={label} viewBox={`-4 -4 ${size + 8} ${size + 8}`} shapeRendering="crispEdges" className={className}>
      <rect x="-4" y="-4" width={size + 8} height={size + 8} fill="#fff" />
      <path d={d} fill="#0d0b0a" />
    </svg>
  );
}
