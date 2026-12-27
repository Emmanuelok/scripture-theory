/** Panes cut by the glass workshop (scripts/glass): one path for each colour. */
export type Panes = [colour: string, d: string][];

export default function GlassPanes({ panes }: { panes: Panes }) {
  return (
    <>
      {panes.map(([c, d]) => (
        <path key={c} fill={`#${c}`} d={d} />
      ))}
    </>
  );
}
