/** A name under a window, set smaller when it is long so that it never breaks in the middle. */
export default function Name({ n }: { n: string }) {
  const long = Math.max(...n.split(/[\s-]/).map((w) => w.length));
  return <b data-long={long > 11 ? 2 : long > 8 ? 1 : undefined}>{n}</b>;
}
