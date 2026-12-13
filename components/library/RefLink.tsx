import Link from "next/link";
import { referenceHref } from "@/lib/reference";

/**
 * A Scripture reference that links to the passage and inherits its colour from the caller —
 * for night surfaces, where the shared ScriptureRef's flame text would be too dark.
 */
export default function RefLink({
  reference,
  className = "",
}: {
  reference: string;
  className?: string;
}) {
  const href = referenceHref(reference);
  if (!href) return <span className={className}>{reference}</span>;
  return (
    <Link href={href} className={`underline-offset-4 hover:underline ${className}`}>
      {reference}
    </Link>
  );
}
