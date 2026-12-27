import { bookWindow, glass } from "@/lib/windows";

/**
 * A book's own window. With `lit` below 1 the glass is dark and the light
 * stands as high as the share of the book that has been read.
 */
export default function BookPane({ book, lit = 1, className = "" }: { book: string; lit?: number; className?: string }) {
  const src = glass(bookWindow(book));
  return (
    <span className={`book-pane ${className}`} aria-hidden>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" width={600} height={800} loading="lazy" decoding="async" data-dark={lit < 1 || undefined} />
      {lit > 0 && lit < 1 && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" width={600} height={800} loading="lazy" decoding="async" className="book-pane-lit" style={{ clipPath: `inset(${Math.round((1 - lit) * 100)}% 0 0 0)` }} />
      )}
    </span>
  );
}
